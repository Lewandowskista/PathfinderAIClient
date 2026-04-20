export const PROTOCOL_VERSION = "1.0";
export const DEFAULT_SERVER_URL = "ws://localhost:8765";
export const HEARTBEAT_INTERVAL_MS = 15_000;
export const HEARTBEAT_TIMEOUT_MS = 10_000;
export const RECONNECT_BASE_DELAY_MS = 1_000;
export const RECONNECT_MAX_DELAY_MS = 30_000;
export const TYPEWRITER_CHARS_PER_SECOND = 40;

export const COLORS = {
  accentGreen: "#00ff88",
  accentAmber: "#ffaa00",
  accentPurple: "#aa66ff",
  accentRed: "#ff4455",
  bgPrimary: "#0a0e17",
  bgPanel: "#141b2a",
  borderSubtle: "#1a2a3a",
  textPrimary: "#c8d8e8",
  textDim: "#6a7a8a",
} as const;
