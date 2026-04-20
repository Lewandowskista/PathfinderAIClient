import { useConnectionStore, type ConnectionStatus as Status } from "@/stores/connectionStore";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const STATUS_CONFIG: Record<
  Status,
  { label: string; color: string; spinning: boolean }
> = {
  disconnected: { label: "DISCONNECTED", color: "text-[#6a7a8a]", spinning: false },
  connecting: { label: "CONNECTING...", color: "text-[#ffaa00]", spinning: true },
  connected: { label: "CONNECTED", color: "text-[#00ff88]", spinning: false },
  reconnecting: { label: "RECONNECTING...", color: "text-[#ffaa00]", spinning: true },
  error: { label: "ERROR", color: "text-[#ff4455]", spinning: false },
};

export function ConnectionStatus() {
  const { status, errorMessage } = useConnectionStore();
  const config = STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      {config.spinning ? (
        <LoadingSpinner color="amber" size="sm" />
      ) : (
        <span
          className={`w-2 h-2 rounded-full ${
            status === "connected" ? "bg-[#00ff88]" :
            status === "error" ? "bg-[#ff4455]" :
            "bg-[#6a7a8a]"
          }`}
        />
      )}
      <span className={config.color}>{config.label}</span>
      {errorMessage && (
        <span className="text-[#ff4455] ml-2">{errorMessage}</span>
      )}
    </div>
  );
}
