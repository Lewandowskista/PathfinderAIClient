import { useState, useRef } from "react";
import { useGameStore } from "@/stores/gameStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useConnection } from "@/hooks/useConnection";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const QUICK_ACTIONS = [
  { id: "attack", label: "/attack" },
  { id: "cast", label: "/cast" },
  { id: "skill", label: "/skill" },
  { id: "free", label: "/free" },
];

export function ActionBar() {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { isActionPending, setActionPending } = useGameStore();
  const { playerId } = useConnectionStore();
  const { sendMessage } = useConnection();

  async function handleSubmit(text: string) {
    if (!text.trim() || isActionPending) return;
    setActionPending(true);
    setInput("");

    await sendMessage({
      type: "player_action",
      player_id: playerId,
      text: text.trim(),
    });

    inputRef.current?.focus();
  }

  async function handleStructuredAction(action: string) {
    if (isActionPending) return;
    setActionPending(true);

    await sendMessage({
      type: "structured_action",
      player_id: playerId,
      action,
      params: {},
    });
  }

  return (
    <div className="border-t border-[#1a2a3a] bg-[#0a0e17] flex-shrink-0">
      {/* Quick action buttons */}
      <div className="flex gap-1 px-3 pt-2">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.id}
            onClick={() => handleStructuredAction(action.id)}
            disabled={isActionPending}
            className={`
              font-mono text-xs px-2 py-1 border transition-colors
              ${isActionPending
                ? "border-[#1a2a3a] text-[#3a4a5a] cursor-not-allowed"
                : "border-[#1a2a3a] text-[#6a7a8a] hover:border-[#00ff88] hover:text-[#00ff88]"
              }
            `}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Text input */}
      <div className="flex items-center gap-2 px-3 py-2">
        <span className="font-mono text-sm text-[#00ff88] flex-shrink-0">&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit(input);
          }}
          disabled={isActionPending}
          placeholder={isActionPending ? "" : "Enter command or describe action..."}
          className="flex-1 bg-transparent font-mono text-sm text-[#c8d8e8] outline-none placeholder:text-[#3a4a5a] disabled:opacity-50"
        />
        {isActionPending ? (
          <LoadingSpinner color="amber" size="sm" label="Processing..." />
        ) : (
          <button
            onClick={() => handleSubmit(input)}
            disabled={!input.trim()}
            className="font-mono text-xs text-[#6a7a8a] hover:text-[#00ff88] disabled:opacity-30 transition-colors px-1"
          >
            ↵
          </button>
        )}
      </div>
    </div>
  );
}
