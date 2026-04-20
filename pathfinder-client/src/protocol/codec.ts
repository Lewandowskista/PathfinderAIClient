import type { ClientMessage, ServerMessage } from "./types";
import { generateUUID } from "@/lib/utils";

export function encodeMessage(msg: ClientMessage): string {
  return JSON.stringify(msg);
}

export function decodeMessage(raw: string): ServerMessage | null {
  try {
    const parsed = JSON.parse(raw) as ServerMessage;
    if (!parsed.type) return null;
    return parsed;
  } catch {
    console.error("[codec] Failed to decode message:", raw);
    return null;
  }
}

export function generateMessageId(): string {
  return generateUUID();
}
