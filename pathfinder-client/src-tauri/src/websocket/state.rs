use std::sync::Arc;
use tokio::sync::Mutex;
use futures_util::stream::SplitSink;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream};
use tokio::net::TcpStream;
use tokio_tungstenite::tungstenite::Message;

#[derive(Debug, Clone, PartialEq, serde::Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionStatus {
    Disconnected,
    Connecting,
    Connected,
    Reconnecting,
    Error,
}

pub type WsSink = SplitSink<WebSocketStream<MaybeTlsStream<TcpStream>>, Message>;

pub struct WsStateInner {
    pub status: ConnectionStatus,
    pub sender: Option<WsSink>,
    pub server_url: String,
    pub player_id: String,
    pub player_name: String,
    pub session_id: String,
    pub last_pong: std::time::Instant,
    pub reconnect_attempts: u32,
    pub should_reconnect: bool,
}

impl Default for WsStateInner {
    fn default() -> Self {
        Self {
            status: ConnectionStatus::Disconnected,
            sender: None,
            server_url: String::new(),
            player_id: String::new(),
            player_name: String::new(),
            session_id: String::new(),
            last_pong: std::time::Instant::now(),
            reconnect_attempts: 0,
            should_reconnect: false,
        }
    }
}

pub struct WsState(pub Arc<Mutex<WsStateInner>>);

impl WsState {
    pub fn new() -> Self {
        WsState(Arc::new(Mutex::new(WsStateInner::default())))
    }
}
