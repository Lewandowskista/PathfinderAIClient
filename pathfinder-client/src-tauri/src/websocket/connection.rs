use std::sync::Arc;
use tokio::sync::Mutex;
use futures_util::{SinkExt, StreamExt};
use tokio_tungstenite::{connect_async, tungstenite::Message};
use tauri::{AppHandle, Emitter};
use serde_json::json;

use super::state::{ConnectionStatus, WsStateInner};

pub async fn connect(
    url: String,
    player_id: String,
    player_name: String,
    session_id: String,
    state: Arc<Mutex<WsStateInner>>,
    app: AppHandle,
) -> Result<(), String> {
    {
        let mut s = state.lock().await;
        s.status = ConnectionStatus::Connecting;
        s.server_url = url.clone();
        s.player_id = player_id.clone();
        s.player_name = player_name.clone();
        s.session_id = session_id.clone();
        s.should_reconnect = true;
    }
    emit_status(&app, ConnectionStatus::Connecting, None);

    match connect_async(&url).await {
        Ok((ws_stream, _)) => {
            let (sink, mut stream) = ws_stream.split();

            {
                let mut s = state.lock().await;
                s.sender = Some(sink);
                s.status = ConnectionStatus::Connected;
                s.reconnect_attempts = 0;
                s.last_pong = std::time::Instant::now();
            }
            emit_status(&app, ConnectionStatus::Connected, None);

            // Send join message
            let join_msg = json!({
                "type": "join",
                "player_id": player_id,
                "player_name": player_name,
                "session_id": session_id,
                "protocol_version": "1.0"
            })
            .to_string();

            send_raw(state.clone(), join_msg).await.ok();

            // Spawn read loop — returns when connection closes
            let state_clone = state.clone();
            let app_clone = app.clone();
            tokio::spawn(async move {
                while let Some(msg_result) = stream.next().await {
                    match msg_result {
                        Ok(Message::Text(text)) => {
                            if text.contains("\"pong\"") {
                                let mut s = state_clone.lock().await;
                                s.last_pong = std::time::Instant::now();
                            }
                            let _ = app_clone.emit("ws-message", text.to_string());
                        }
                        Ok(Message::Close(_)) | Err(_) => break,
                        _ => {}
                    }
                }

                // Connection lost
                let (should_reconnect, url, pid, pname, sid) = {
                    let mut s = state_clone.lock().await;
                    s.status = ConnectionStatus::Disconnected;
                    s.sender = None;
                    (
                        s.should_reconnect,
                        s.server_url.clone(),
                        s.player_id.clone(),
                        s.player_name.clone(),
                        s.session_id.clone(),
                    )
                };

                if should_reconnect {
                    emit_status(&app_clone, ConnectionStatus::Reconnecting, None);
                    reconnect_loop(url, pid, pname, sid, state_clone, app_clone).await;
                } else {
                    emit_status(&app_clone, ConnectionStatus::Disconnected, None);
                }
            });

            Ok(())
        }
        Err(e) => {
            let mut s = state.lock().await;
            s.status = ConnectionStatus::Error;
            drop(s);
            let msg = format!("Connection failed: {e}");
            emit_status(&app, ConnectionStatus::Error, Some(&msg));
            Err(msg)
        }
    }
}

/// Called from the read loop task — reconnects with backoff.
/// Does NOT call `connect` recursively to avoid Send issues.
async fn reconnect_loop(
    url: String,
    player_id: String,
    player_name: String,
    session_id: String,
    state: Arc<Mutex<WsStateInner>>,
    app: AppHandle,
) {
    loop {
        let (attempts, should) = {
            let s = state.lock().await;
            (s.reconnect_attempts, s.should_reconnect)
        };

        if !should {
            emit_status(&app, ConnectionStatus::Disconnected, None);
            return;
        }

        let delay = (1u64 << attempts.min(5)).min(30);
        tokio::time::sleep(tokio::time::Duration::from_secs(delay)).await;

        {
            let mut s = state.lock().await;
            s.reconnect_attempts += 1;
        }

        match connect_async(&url).await {
            Ok((ws_stream, _)) => {
                let (sink, mut stream) = ws_stream.split();
                {
                    let mut s = state.lock().await;
                    s.sender = Some(sink);
                    s.status = ConnectionStatus::Connected;
                    s.reconnect_attempts = 0;
                    s.last_pong = std::time::Instant::now();
                }
                emit_status(&app, ConnectionStatus::Connected, None);

                // Resend join
                let join_msg = json!({
                    "type": "join",
                    "player_id": player_id,
                    "player_name": player_name,
                    "session_id": session_id,
                    "protocol_version": "1.0"
                })
                .to_string();
                send_raw(state.clone(), join_msg).await.ok();

                // Read loop until next disconnect
                while let Some(msg_result) = stream.next().await {
                    match msg_result {
                        Ok(Message::Text(text)) => {
                            if text.contains("\"pong\"") {
                                let mut s = state.lock().await;
                                s.last_pong = std::time::Instant::now();
                            }
                            let _ = app.emit("ws-message", text.to_string());
                        }
                        Ok(Message::Close(_)) | Err(_) => break,
                        _ => {}
                    }
                }

                // Disconnected again — loop and retry
                {
                    let mut s = state.lock().await;
                    s.status = ConnectionStatus::Disconnected;
                    s.sender = None;
                }
                emit_status(&app, ConnectionStatus::Reconnecting, None);
            }
            Err(_) => {
                // Still can't connect — loop again
            }
        }
    }
}

pub async fn disconnect(state: Arc<Mutex<WsStateInner>>, app: AppHandle) {
    let mut s = state.lock().await;
    s.should_reconnect = false;
    s.status = ConnectionStatus::Disconnected;
    s.sender = None;
    drop(s);
    emit_status(&app, ConnectionStatus::Disconnected, None);
}

pub async fn send_raw(state: Arc<Mutex<WsStateInner>>, message: String) -> Result<(), String> {
    let mut s = state.lock().await;
    if let Some(sink) = s.sender.as_mut() {
        sink.send(Message::Text(message.into()))
            .await
            .map_err(|e| format!("Send error: {e}"))
    } else {
        Err("Not connected".to_string())
    }
}

fn emit_status(app: &AppHandle, status: ConnectionStatus, error: Option<&str>) {
    let payload = json!({ "status": status, "error": error }).to_string();
    let _ = app.emit("ws-status-change", payload);
}
