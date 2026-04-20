import { useEffect, useRef, useState } from "react";
import { parseNarrationMarkdown } from "@/lib/utils";
import { useUiStore } from "@/stores/uiStore";

interface NarrationChunkProps {
  text: string;
  isStreaming?: boolean;
}

export function NarrationChunk({ text, isStreaming = false }: NarrationChunkProps) {
  const { typewriterSpeed } = useUiStore();
  const [displayed, setDisplayed] = useState(isStreaming ? "" : text);
  const indexRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    if (!isStreaming) {
      setDisplayed(text);
      return;
    }

    const charsPerMs = typewriterSpeed / 1000;

    function tick(ts: number) {
      const elapsed = ts - lastFrameRef.current;
      const charsToAdd = Math.floor(elapsed * charsPerMs);

      if (charsToAdd > 0) {
        lastFrameRef.current = ts;
        indexRef.current = Math.min(indexRef.current + charsToAdd, text.length);
        setDisplayed(text.slice(0, indexRef.current));
      }

      if (indexRef.current < text.length) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [text, isStreaming, typewriterSpeed]);

  const parts = parseNarrationMarkdown(displayed);

  return (
    <p className="font-mono text-sm text-[#c8d8e8] leading-relaxed">
      {parts.map((part, i) =>
        part.bold ? (
          <strong key={i} className="text-[#ffaa00] font-bold">
            {part.text}
          </strong>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
      {isStreaming && indexRef.current < text.length && (
        <span className="text-[#00ff88] cursor-blink">█</span>
      )}
    </p>
  );
}
