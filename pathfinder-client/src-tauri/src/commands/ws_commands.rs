use tauri::{AppHandle, State};
use crate::websocket::{connection, heartbeat, state::WsState};

#[tauri::command]
pub async fn ws_connect(
    url: String,
    player_id: String,
    player_name: String,
    session_id: String,
    state: State<'_, WsState>,
    app: AppHandle,
) -> Result<(), String> {
    let inner = state.0.clone();
    // Start heartbeat on first connect
    heartbeat::start_heartbeat(inner.clone(), app.clone());
    connection::connect(url, player_id, player_name, session_id, inner, app).await
}

#[tauri::command]
pub async fn ws_disconnect(
    state: State<'_, WsState>,
    app: AppHandle,
) -> Result<(), String> {
    connection::disconnect(state.0.clone(), app).await;
    Ok(())
}

#[tauri::command]
pub async fn ws_send(
    message: String,
    state: State<'_, WsState>,
) -> Result<(), String> {
    connection::send_raw(state.0.clone(), message).await
}
