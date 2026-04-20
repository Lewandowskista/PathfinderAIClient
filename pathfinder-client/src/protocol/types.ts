// ─── Shared Data Types ────────────────────────────────────────────────────────

export interface Player {
  player_id: string;
  player_name: string;
  has_character?: boolean;
}

export interface AbilityScores {
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
}

export interface SaveBonuses {
  fort: number;
  ref: number;
  will: number;
}

export interface EquippedItem {
  name: string;
  slot?: string;
  bonus?: string;
}

export interface ActiveEffect {
  name: string;
  duration?: string;
  type?: "buff" | "debuff" | "condition";
}

export interface SpellSlots {
  [level: string]: { total: number; remaining: number };
}

export interface CharacterSheet {
  player_id: string;
  name: string;
  race: string;
  class: string;
  level: number;
  alignment?: string;
  hp_current: number;
  hp_max: number;
  ac: number;
  cmd?: number;
  initiative?: number;
  bab?: number;
  ability_scores: AbilityScores;
  ability_modifiers?: AbilityScores;
  saves?: SaveBonuses;
  skills?: Record<string, number>;
  feats?: string[];
  traits?: string[];
  equipped?: EquippedItem[];
  inventory?: EquippedItem[];
  active_effects?: ActiveEffect[];
  spell_slots?: SpellSlots;
  gold?: number;
  portrait_url?: string;
  [key: string]: unknown;
}

// Combatant entry as returned by start_combat / get_combat_state
export interface CombatantEntry {
  id: string;
  name: string;
  initiative: number;
  current_hp?: number;
  max_hp?: number;
  is_npc: boolean;
  player_id?: string;
  conditions?: string[];
}

export interface CombatState {
  round: number;
  current_turn: string;      // name of current combatant
  turn_order: CombatantEntry[];
  [key: string]: unknown;
}

// Partial character changes sent inside state_update.changes.characters[id]
export interface CharacterChanges {
  current_hp?: number;
  max_hp?: number;
  status?: string;
  conditions?: string[];
  inventory?: EquippedItem[];
  gold?: number;
  spell_slots?: SpellSlots;
  [key: string]: unknown;
}

// Shape of state_update.changes
export interface StateChanges {
  // Full character data (from get_character / sync)
  character?: CharacterSheet;
  // Partial per-character diffs keyed by character_id
  characters?: Record<string, CharacterChanges>;
  // Combat state (from start_combat / advance_turn)
  combat?: Partial<CombatState> & { ended?: boolean; summary?: unknown };
  // Full sync payload
  phase?: string;
  players?: Pick<Player, "player_id" | "player_name">[];
  [key: string]: unknown;
}

export interface Action {
  id: string;
  label: string;
  type: "attack" | "cast" | "move" | "skill" | "free" | "delay" | "ready" | "total_defense";
  disabled?: boolean;
}

export interface SessionInfo {
  session_id: string;
  session_name: string;
  players: Player[];
  game_phase: "lobby" | "exploration" | "combat";
}

// ─── Client → Server Messages ─────────────────────────────────────────────────

export type ClientMessage =
  | {
      type: "join";
      player_id: string;
      player_name: string;
      session_id: string;
    }
  | {
      type: "player_action";
      player_id: string;
      text: string;
      message_id?: string;
    }
  | {
      // params is a free-form object matching server's structured_action handler
      type: "structured_action";
      player_id: string;
      action: string;
      params: Record<string, unknown>;
      message_id?: string;
    }
  | {
      type: "get_character";
      player_id: string;
    }
  | {
      type: "sync";
      player_id: string;
    };

// ─── Server → Client Messages ─────────────────────────────────────────────────

export type ServerMessage =
  | {
      // Broadcast on every join; used to build lobby player list
      type: "player_joined";
      player_id: string;
      player_name: string;
    }
  | {
      // Your turn — act now
      type: "turn_start";
      player_id: string;
      prompt: string;
    }
  | {
      // Another player's turn — wait
      type: "turn_wait";
      current_player: string;
      message: string;
    }
  | {
      type: "narration_chunk";
      text: string;
    }
  | {
      type: "narration_end";
    }
  | {
      // All state updates arrive here: character, combat, hp diffs, sync, etc.
      type: "state_update";
      changes: StateChanges;
    }
  | {
      type: "combat_started";
      initiative_order: CombatantEntry[];
    }
  | {
      type: "combat_ended";
      summary: Record<string, unknown>;
    }
  | {
      type: "session_saved";
      snapshot_id: string;
    }
  | {
      type: "error";
      message: string;
      code?: string;
    };
