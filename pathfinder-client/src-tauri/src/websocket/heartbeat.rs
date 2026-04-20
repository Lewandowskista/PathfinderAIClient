use std::sync::Arc;
use tokio::sync::Mutex;
use tauri::{AppHandle, Emitter};
use serde_json::json;

use super::state::{ConnectionStatus, WsStateInner};
use super::connection::send_raw;

pub fn start_heartbeat(state: Arc<Mutex<WsStateInner>>, app: AppHandle) {
    tokio::spawn(async move {
        let mut interval = tokio::time::interval(tokio::time::Duration::from_secs(15));
        loop {
            interval.tick().await;

            let (is_connected, last_pong_elapsed) = {
                let s = state.lock().await;
                (
                    s.status == ConnectionStatus::Connected,
                    s.last_pong.elapsed().as_secs(),
                )
            };

            if !is_connected {
                continue;
            }

            // Heartbeat timeout: no pong in 25 seconds — drop sender so read loop errors and triggers reconnect_loop
            if last_pong_elapsed > 25 {
                {
                    let mut s = state.lock().await;
                    s.sender = None; // dropping the sink closes the connection at TCP level
                }
                let _ = app.emit(
                    "ws-status-change",
                    json!({
                        "status": ConnectionStatus::Reconnecting,
                        "error": "Heartbeat timeout"
                    })
                    .to_string(),
                );
                continue;
            }

            let ts = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis();

            let ping = json!({ "type": "ping", "timestamp": ts }).to_string();
            let _ = send_raw(state.clone(), ping).await;
        }
    });
}
