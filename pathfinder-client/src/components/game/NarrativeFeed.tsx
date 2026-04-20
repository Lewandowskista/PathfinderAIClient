import { useEffect, useRef } from "react";
import { useGameStore } from "@/stores/gameStore";
import { NarrationChunk } from "./NarrationChunk";

export function NarrativeFeed() {
  const { narrationLog, currentStream, isStreaming } = useGameStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new content
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [narrationLog.length, currentStream]);

  return (
    <div className="h-full overflow-y-auto px-4 py-4 space-y-3">
      {narrationLog.length === 0 && !isStreaming && (
        <div className="font-mono text-xs text-[#3a4a5a] space-y-1 pt-2">
          <div><span className="text-[#00ff88]">▶</span> Pathfinder AI DM — v0.1</div>
          <div className="text-[#1a2a3a]">──────────────────────────────</div>
          <div>Awaiting narration from game server...</div>
          <div className="text-[#1a2a3a] mt-2">Type an action below to begin.</div>
        </div>
      )}

      {narrationLog.map((entry) => (
        <div key={entry.id} className="fade-in">
          {entry.type === "narration" && (
            <div className="border-l-2 border-[#1a2a3a] pl-3 hover:border-l-[#00ff88]/20 transition-colors">
              <NarrationChunk text={entry.text} isStreaming={false} />
            </div>
          )}
          {entry.type === "system" && (
            <div className="flex items-start gap-2">
              <span className="text-[#6a7a8a] font-mono text-xs mt-0.5 flex-shrink-0 select-none">
                &gt;
              </span>
              <p className="font-mono text-xs text-[#ffaa00] leading-relaxed">{entry.text}</p>
            </div>
          )}
          {entry.type === "roll" && (
            <div className="border-l-2 border-[#3a4a5a]/50 pl-3">
              <p className="font-mono text-xs text-[#6a7a8a] leading-relaxed">{entry.text}</p>
            </div>
          )}
          {entry.type === "error" && (
            <div className="flex items-start gap-2 border border-[#ff4455]/20 bg-[#ff4455]/5 px-3 py-1.5">
              <span className="text-[#ff4455] text-xs flex-shrink-0">✗</span>
              <p className="font-mono text-xs text-[#ff4455] leading-relaxed">{entry.text}</p>
            </div>
          )}
        </div>
      ))}

      {/* Currently streaming narration */}
      {isStreaming && currentStream && (
        <div className="border-l-2 border-[#00ff88]/30 pl-3">
          <NarrationChunk text={currentStream} isStreaming={true} />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
