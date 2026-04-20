import type { Player } from "@/protocol/types";
import { useConnectionStore } from "@/stores/connectionStore";

interface PlayersListProps {
  players?: Player[];
}

export function PlayersList({ players }: PlayersListProps) {
  const storeP = useConnectionStore((s) => s.players);
  const list = players ?? storeP;

  if (list.length === 0) {
    return (
      <p className="font-mono text-xs text-[#3a4a5a] italic">
        No players connected
      </p>
    );
  }

  return (
    <ul className="space-y-1">
      {list.map((p) => (
        <li key={p.player_id} className="flex items-center gap-2 font-mono text-sm">
          <span className="w-2 h-2 rounded-full bg-[#00ff88]" />
          <span className="text-[#c8d8e8]">{p.player_name}</span>
          {p.has_character && (
            <span className="text-[10px] text-[#6a7a8a] border border-[#1a2a3a] px-1">
              CHR
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
