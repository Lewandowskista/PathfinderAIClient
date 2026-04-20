import { ModuleLink } from "@/components/shared/ModuleLink";
import { useUiStore, type AppView } from "@/stores/uiStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useConnection } from "@/hooks/useConnection";

const NAV_ITEMS: {
  id: AppView;
  label: string;
  requiresConnection?: boolean;
  requiresCharacter?: boolean;
}[] = [
  { id: "connect", label: "lobby.exe" },
  { id: "chargen", label: "CharGen.sys", requiresConnection: true },
  { id: "game", label: "Narrative.log", requiresConnection: true, requiresCharacter: true },
];

export function Sidebar() {
  const { activeView, setView, openSettings } = useUiStore();
  const { status, gamePhase } = useConnectionStore();
  const { disconnect } = useConnection();

  const isConnected = status === "connected";
  const hasCharacter = isConnected && gamePhase !== "lobby";

  return (
    <aside className="flex flex-col h-full bg-[#0a0e17] border-r border-[#1a2a3a] w-[200px] flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-[#1a2a3a]">
        <div className="font-mono">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[#00ff88] text-lg font-bold">&gt;_</span>
            <span className="text-[#c8d8e8] text-sm font-bold tracking-wider">ARCANE</span>
          </div>
          <div className="text-[#6a7a8a] text-[10px] tracking-[0.3em] ml-8">CLI v0.1</div>
        </div>
      </div>

      {/* System Modules header */}
      <div className="px-3 pt-4 pb-1">
        <span className="text-[10px] font-mono tracking-widest text-[#3a4a5a] uppercase">
          System Modules
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-0.5 px-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const disabled =
            (item.requiresConnection && !isConnected) ||
            (item.requiresCharacter && !hasCharacter);
          return (
            <ModuleLink
              key={item.id}
              label={item.label}
              active={activeView === item.id}
              disabled={disabled}
              onClick={() => setView(item.id)}
            />
          );
        })}
      </nav>

      {/* Bottom area */}
      <div className="border-t border-[#1a2a3a]">
        {/* Settings button */}
        <button
          onClick={openSettings}
          className="w-full flex items-center gap-2 px-3 py-2 font-mono text-xs text-[#6a7a8a] hover:text-[#c8d8e8] hover:bg-[#141b2a] transition-colors border-b border-[#1a2a3a]"
        >
          <span className="text-[#3a4a5a]">⚙</span>
          <span>config.ini</span>
        </button>

        {/* Disconnect button (only when connected) */}
        {isConnected && (
          <button
            onClick={() => { disconnect(); setView("connect"); }}
            className="w-full flex items-center gap-2 px-3 py-2 font-mono text-xs text-[#6a7a8a] hover:text-[#ff4455] hover:bg-[#ff4455]/5 transition-colors border-b border-[#1a2a3a]"
          >
            <span className="text-[#3a4a5a]">⏻</span>
            <span>disconnect</span>
          </button>
        )}

        {/* Status */}
        <div className="px-3 py-3">
          <div className="font-mono">
            <div className="text-[#3a4a5a] text-[9px] tracking-widest uppercase mb-0.5">
              SYS_ADMIN_99
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  isConnected ? "bg-[#00ff88]" :
                  status === "reconnecting" ? "bg-[#ffaa00]" :
                  "bg-[#3a4a5a]"
                }`}
              />
              <span className={`text-[10px] ${
                isConnected ? "text-[#00ff88]" :
                status === "reconnecting" ? "text-[#ffaa00]" :
                "text-[#6a7a8a]"
              }`}>
                {isConnected ? "Root_Access" : status === "reconnecting" ? "Reconnecting..." : "Offline"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
