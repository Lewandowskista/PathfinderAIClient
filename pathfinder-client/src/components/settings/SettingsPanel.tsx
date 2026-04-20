import { useState, useEffect } from "react";
import { Modal } from "@/components/shared/Modal";
import { GlowButton } from "@/components/shared/GlowButton";
import { useUiStore } from "@/stores/uiStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { useSettings } from "@/hooks/useSettings";

export function SettingsPanel() {
  const { settingsOpen, closeSettings, typewriterSpeed, setTypewriterSpeed } = useUiStore();
  const { serverUrl, playerName, playerId } = useConnectionStore();
  const { savePlayerName, saveServerUrl } = useSettings();

  const [localUrl, setLocalUrl] = useState(serverUrl);
  const [localName, setLocalName] = useState(playerName);
  const [localSpeed, setLocalSpeed] = useState(typewriterSpeed);
  const [saved, setSaved] = useState(false);

  // Sync when store updates (e.g., on first load from disk)
  useEffect(() => {
    setLocalUrl(serverUrl);
    setLocalName(playerName);
  }, [serverUrl, playerName]);

  async function handleSave() {
    await savePlayerName(localName);
    await saveServerUrl(localUrl);
    setTypewriterSpeed(localSpeed);
    useConnectionStore.getState().setPlayerInfo(playerId, localName);
    useConnectionStore.getState().setServerUrl(localUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <Modal open={settingsOpen} onClose={closeSettings} title="⚙ SYSTEM_CONFIG">
      <div className="space-y-5">
        {/* Server URL */}
        <div>
          <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
            Default Server URL
          </label>
          <input
            type="text"
            value={localUrl}
            onChange={(e) => setLocalUrl(e.target.value)}
            className="w-full bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-sm text-[#c8d8e8] px-3 py-2 outline-none transition-colors"
          />
          <p className="font-mono text-[10px] text-[#3a4a5a] mt-1">
            Applied on next connection
          </p>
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
            className="w-full bg-[#0a0e17] border border-[#1a2a3a] focus:border-[#00ff88] font-mono text-sm text-[#c8d8e8] px-3 py-2 outline-none transition-colors"
          />
        </div>

        {/* Typewriter Speed */}
        <div>
          <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
            Typewriter Speed — {localSpeed} chars/sec
          </label>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={localSpeed}
            onChange={(e) => setLocalSpeed(Number(e.target.value))}
            className="w-full accent-[#00ff88]"
          />
          <div className="flex justify-between font-mono text-[10px] text-[#3a4a5a] mt-0.5">
            <span>Slow (10)</span>
            <span>Fast (120)</span>
          </div>
        </div>

        {/* Player ID (read-only) */}
        <div>
          <label className="font-mono text-[10px] text-[#6a7a8a] uppercase tracking-widest block mb-1.5">
            Player ID (read-only)
          </label>
          <div className="font-mono text-xs text-[#3a4a5a] border border-[#1a2a3a] px-3 py-2 bg-[#0a0e17] select-all">
            {playerId || "—"}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <GlowButton variant="primary" onClick={handleSave} className="flex-1">
            {saved ? "SAVED ✓" : "SAVE"}
          </GlowButton>
          <GlowButton variant="ghost" onClick={closeSettings} className="flex-1">
            CANCEL
          </GlowButton>
        </div>
      </div>
    </Modal>
  );
}
