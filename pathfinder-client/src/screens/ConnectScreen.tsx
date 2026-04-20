import { useState } from "react";
import { useConnection } from "@/hooks/useConnection";
import { useSettings } from "@/hooks/useSettings";
import { useConnectionStore } from "@/stores/connectionStore";
import { ConnectionStatus } from "@/components/connect/ConnectionStatus";
import { GlowButton } from "@/components/shared/GlowButton";

export function ConnectScreen() {
  const { status, serverUrl, playerName, sessionId, playerId } = useConnectionStore();
  const { connect, disconnect } = useConnection();
  const { savePlayerName, saveServerUrl, saveSessionId } = useSettings();

  const [localUrl, setLocalUrl] = useState(serverUrl || "ws://localhost:8765");
  const [localName, setLocalName] = useState(playerName || "");
  const [localSessionId, setLocalSessionId] = useState(sessionId || "default");

  const isConnecting = status === "connecting" || status === "reconnecting";
  const isConnected = status === "connected";

  async function handleConnect() {
    if (!localName.trim()) return;
    const sid = localSessionId.trim() || "default";
    await savePlayerName(localName);
    await saveServerUrl(localUrl);
    await saveSessionId(sid);
    useConnectionStore.getState().setPlayerInfo(playerId, localName);
    useConnectionStore.getState().setServerUrl(localUrl);
    useConnectionStore.getState().setSessionId(sid);
    await connect(localUrl, localName, sid);
  }

  async function handleDisconnect() {
    await disconnect();
  }

  return (
    <div className="h-full flex items-center justify-center bg-[#0a0e17] p-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 font-mono">
          <div className="text-[#00ff88] text-xs tracking-widest uppercase mb-1">
            // PATHFINDER AI DM
          </div>
          <h1 className="text-[#c8d8e8] text-2xl font-bold tracking-wide">
            SERVER_CONNECT
          </h1>
          <p className="text-[#6a7a8a] text-sm mt-1">
            Establish connection to game server
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4 panel-glow bg-[#0f1520] p-6">
          {/* Server URL */}
          <div>
            <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
              Server Address
            </label>
            <div className="flex items-center border border-[#1a2a3a] bg-[#0a0e17] focus-within:border-[#00ff88] transition-colors">
              <span className="font-mono text-xs text-[#3a4a5a] px-2 border-r border-[#1a2a3a]">
                ws://
              </span>
              <input
                type="text"
                value={localUrl.replace(/^ws:\/\//, "")}
                onChange={(e) => setLocalUrl(`ws://${e.target.value}`)}
                className="flex-1 bg-transparent font-mono text-sm text-[#c8d8e8] px-2 py-2 outline-none placeholder:text-[#3a4a5a]"
                placeholder="localhost:8765"
                disabled={isConnected || isConnecting}
              />
            </div>
          </div>

          {/* Player Name */}
          <div>
            <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
              Player Name
            </label>
            <input
              type="text"
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isConnected && handleConnect()}
              className="w-full bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-sm text-[#c8d8e8] px-3 py-2 outline-none transition-colors placeholder:text-[#3a4a5a]"
              placeholder="Enter your name..."
              disabled={isConnected || isConnecting}
            />
          </div>

          {/* Session ID */}
          <div>
            <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
              Session ID
            </label>
            <input
              type="text"
              value={localSessionId}
              onChange={(e) => setLocalSessionId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isConnected && handleConnect()}
              className="w-full bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-sm text-[#c8d8e8] px-3 py-2 outline-none transition-colors placeholder:text-[#3a4a5a]"
              placeholder="default"
              disabled={isConnected || isConnecting}
            />
          </div>

          {/* Status */}
          <div className="py-1">
            <ConnectionStatus />
          </div>

          {/* Action */}
          <div className="pt-1">
            {isConnected ? (
              <GlowButton variant="danger" className="w-full" onClick={handleDisconnect}>
                DISCONNECT
              </GlowButton>
            ) : (
              <GlowButton
                variant="primary"
                className="w-full"
                onClick={handleConnect}
                disabled={isConnecting || !localName.trim()}
              >
                {isConnecting ? "CONNECTING..." : "CONNECT"}
              </GlowButton>
            )}
          </div>
        </div>

        {/* Player ID */}
        <div className="mt-4 font-mono text-[10px] text-[#3a4a5a] text-center">
          PID: {playerId || "—"}
        </div>
      </div>
    </div>
  );
}
