mod websocket;
mod commands;

use websocket::state::WsState;
use commands::ws_commands::{ws_connect, ws_disconnect, ws_send};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .manage(WsState::new())
        .invoke_handler(tauri::generate_handler![ws_connect, ws_disconnect, ws_send])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
