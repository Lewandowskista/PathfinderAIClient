/** Generate a UUID v4 */
export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Format a modifier as +X or -X */
export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/** Calculate ability modifier from score */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Format a timestamp as HH:MM:SS */
export function formatTime(date: Date = new Date()): string {
  return date.toTimeString().slice(0, 8);
}

/** Parse bold markdown **text** in narration */
export function parseNarrationMarkdown(text: string): Array<{text: string; bold: boolean}> {
  const parts: Array<{text: string; bold: boolean}> = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), bold: false });
  }
  return parts.length > 0 ? parts : [{ text, bold: false }];
}
