# Pathfinder AI Dungeon Master  
## Product Requirements Document

- **Version:** 2.0
- **Date:** 2026-04-10
- **Author:** Georgi Georgiev
- **Audience:** Georgi (Backend / MCP) & Stefan (Frontend / Client)
- **Status:** Draft — Pending review by Stefan

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Architecture Overview](#2-architecture-overview)
3. [WebSocket Protocol Contract](#3-websocket-protocol-contract)
4. [Client (Frontend) Requirements](#4-client-frontend-requirements)
5. [Server & MCP (Backend) Requirements](#5-server--mcp-backend-requirements)
6. [MCP Tool Surface](#6-mcp-tool-surface)
7. [Phase Breakdown & Milestones](#7-phase-breakdown--milestones)
8. [Open Decisions & Recommendations](#8-open-decisions--recommendations)
9. [Architectural Findings & Recommendations](#9-architectural-findings--recommendations)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Acceptance Criteria](#11-acceptance-criteria)
12. [Risks & Mitigations](#12-risks--mitigations)
13. [Glossary](#13-glossary)

## 1. Product Overview

### 1.1 Vision

Pathfinder AI DM is a multiplayer AI Dungeon Master for Pathfinder 1st Edition. A local-LLM-powered game server plays the role of the DM — narrating the story, adjudicating rules, tracking characters, and running combat — while human players connect via a desktop client.

The core design principle: the LLM is the DM’s brain; tools are the DM’s handbooks and notebook. The LLM reasons, improvises, and narrates; deterministic MCP tools handle rules lookup, state tracking, and mechanical resolution. Narrative trumps spreadsheets. House rules are a feature, not a bug.

### 1.2 Why Pathfinder 1e

Legal safety: Paizo publishes under OGL 1.0a and ORC. The entire PSRD is freely available.

Existing data: The `pathfinder-mcp` project already has a ~13 MB SQLite PF1e database with 21 MCP tools.

Depth: PF1e’s mechanical complexity is a poor fit for a hardcoded engine but excellent for an LLM that can reason about rules and consult a reference database on demand.

### 1.3 Stakeholders & Ownership

| Role | Owner | Responsibilities |
|---|---|---|
| Backend / MCP | Georgi | `pathfinder-mcp` (Repo 1), `pathfinder-dm-server` (Repo 2), LLM inference, agent loop, MCP tools, protocol design |
| Frontend / Client | Stefan | `pathfinder-client` (Repo 3), Tauri + React desktop app, WebSocket client, E2E tests |
| Protocol Contract | Both | WebSocket message shapes are the collaboration boundary. Changes require coordination. |

### 1.4 Client Approach: Fresh Build

The client will be built from scratch rather than adapted from Stefan’s existing DungeonAI project. While DungeonAI provides a polished D&D 5e UI shell, the scope of changes required (replacing the rules engine, session state machine, narration provider, and character builder, plus adding PF1e-specific complexity and multiplayer) makes adaptation more costly than a clean start.

The new client uses the same tech stack:

| Layer | Technology | Notes |
|---|---|---|
| Desktop shell | Tauri v2 | Rust backend process, smaller binary and memory footprint than Electron |
| Frontend | React + TypeScript | Same component model as DungeonAI |
| Styling | Tailwind CSS | Utility-first, rapid iteration |
| Build | Vite | Fast HMR, same as DungeonAI |
| WebSocket | Rust-side (Tauri backend) | Via `tauri-plugin-websocket` or `tokio-tungstenite`, exposed to React via Tauri commands |
| Testing | Vitest (unit) + Playwright (E2E) | Same test tooling |

DungeonAI remains a reference for UI/UX patterns (dark-fantasy aesthetic, narrative feed, dice animations) and Stefan’s spec-driven development workflow. Reusable ideas can be ported; the codebase is not a dependency.

## 2. Architecture Overview

### 2.1 System Topology

Three components: the MCP server (rules + state), the game server (agent loop + WebSocket), and one or more Tauri clients. All run locally or over a VPN.

| Connection | Protocol | Payload | Latency |
|---|---|---|---|
| Server ↔ MCP | stdio (local JSON-RPC) | Tool calls + results | < 1 ms |
| Server ↔ LLM | HTTP (local, OpenAI-compat) | Prompts + tool defs → token stream | 3–12 s |
| Server ↔ Clients | WebSocket (network) | Player actions in, narration + state diffs out | < 500 ms |

### 2.2 Agent Loop: Director + Narrator

A single LLM instance handles both roles via different system prompts (20 GB VRAM = one model in memory).

- **Director Mode:** Receives player actions, reasons about outcomes, calls MCP tools, returns structured state diff + scene summary. No prose output.
- **Narrator Mode:** Dramatizes the Director’s output into 2–4 sentences of vivid prose. Does **not** alter mechanics or state. Tone-configurable (gritty, heroic, comedic, horror).

### 2.3 Turn Flow

1. Player sends action via WebSocket.
2. Server dispatches to Director LLM call.
3. Director calls MCP tools (rules, state, combat).
4. Director returns state diff + scene summary.
5. Server dispatches to Narrator LLM call.
6. Narrator streams prose narration.
7. Server broadcasts state diff + narration chunks to all clients.

### 2.4 Estimated Turn Latency

| Phase | Estimate | Notes |
|---|---|---|
| Director call | 3–5 s | Reasoning + tool calls |
| MCP tool execution | < 500 ms | All calls combined |
| Narrator call | 4–6 s | ~300 tokens prose |
| Network + rendering | < 500 ms | WebSocket + React |
| Total (exploration) | ~8–12 s | Comparable to human DM |
| Total (combat) | ~15–25 s | 4–8 tool calls |

### 2.5 Hardware & Model

Server hardware: AMD RX 7900 XT (20 GB VRAM), Ryzen 9 9950X, 60 GB DDR5, `llama.cpp` with ROCm.

Primary model: Gemma 4 26B A4B MoE (`Q4_K_M`) — ~15 GB VRAM, 3.8B active params, 256K context, Apache 2.0.

Fallback: Qwen 3.5 14B.  
Tertiary: GLM-4.7-Flash.

Model swap is a config change (OpenAI-compatible HTTP endpoint).

## 3. WebSocket Protocol Contract

This is the primary collaboration boundary. All messages are JSON with a type discriminator. Both sides must agree on shapes before implementing.

### 3.1 Client → Server Messages

| Type | Fields | Description |
|---|---|---|
| `player_action` | `player_id`, `text`, `message_id?` | Free-text action |
| `structured_action` | `player_id`, `action`, `target`, `weapon`, `message_id?` | Structured action from action bar |
| `join` | `player_id`, `player_name`, `session_id`, `protocol_version` | Player joins session |
| `get_character` | `player_id` | Request character sheet refresh |
| `ping` | `timestamp` | Heartbeat (client → server) |

### 3.2 Server → Client Messages

| Type | Fields | Description |
|---|---|---|
| `session_info` | `session_id`, `protocol_version`, `session_name`, `players[]`, `game_phase` | Response to join; full session state |
| `narration_chunk` | `text` | Streamed narration (typewriter) |
| `narration_end` | `in_reply_to?` | End of narration stream |
| `character_update` | `player_id`, `character{...}` | Full character sheet push |
| `combat_update` | `combat {initiative_order, current_turn, round, combatants[]}` | Combat state push |
| `turn_start` | `player_id`, `available_actions[]` | Player’s turn begins |
| `player_joined` | `player_id`, `player_name` | Broadcast on join |
| `combat_started` | `initiative_order[]` | Combat begins |
| `combat_ended` | `summary`, `xp_awards{}` | Combat ends |
| `error` | `message`, `code?`, `in_reply_to?` | Server error |
| `pong` | `timestamp` | Heartbeat response |

### 3.3 Protocol Evolution

The `join` message includes `protocol_version` from day one. The server responds with its version in `session_info`. New optional fields can be added without a version bump. Removing or renaming fields is always a breaking change requiring coordination.

## 4. Client (Frontend) Requirements

**Owner:** Stefan  
**Stack:** Tauri v2 + React + TypeScript + Tailwind

The client is a renderer of server-authoritative state. It never computes game rules locally.

### 4.1 Connection Layer

The WebSocket connection lives in the Tauri Rust backend (not the React frontend). The Rust side manages:

- connection to the game server (configurable URL, default `ws://localhost:8765`)
- automatic reconnection with exponential backoff
- heartbeat via `ping` / `pong` messages
- exposure of Tauri commands to the React frontend for sending/receiving messages

### 4.2 Screens

#### 4.2.1 Connect / Lobby Screen

Server address input, session list, join/create session, connected players list, connection status indicator (`connecting` / `connected` / `disconnected` / `error`).

#### 4.2.2 Character Builder

Multi-step wizard over server-driven data. At each step the client calls the server to fetch valid options and validate selections.

Steps:

1. race (with alternate racial traits)
2. class + archetype (with compatibility checks)
3. ability scores (point-buy or rolled)
4. skill rank allocation
5. feat selection (with prerequisite validation)
6. trait selection (2 from different categories, optional drawbacks)
7. equipment/gold
8. review/finalize

#### 4.2.3 Game Screen

Narrative feed with streamed typewriter effect. Free-text + structured action bar. Character sheet sidebar updated reactively from `character_update` messages.

#### 4.2.4 Combat UI (Phase 2)

Initiative tracker with HP bars and condition icons. Turn indicator with waiting state. Combat action bar (`attack`, `full attack`, `cast spell`, `move`, `delay`, `ready`, `total defense`). Animated dice roll display (`d20` + modifier breakdown). Target selection.

#### 4.2.5 Campaign UI (Phase 3)

Quest log, NPC journal/relationship display, level-up wizard (class, feats, skills, spells, class options), session save/load UI, lobby for multiplayer session management.

### 4.3 Client Data Policy

No authoritative game state on client. All state received from server. Client may cache latest state for rendering but must request full refresh on reconnection.

Local persistence is limited to:

- connection preferences (server URL, player name)
- UI settings

The client should cache the last `character_update` for offline read-only viewing.

## 5. Server & MCP (Backend) Requirements

**Owner:** Georgi

Two repos:

- `pathfinder-mcp` (Python/FastMCP, rules + state)
- `pathfinder-dm-server` (Python, agent loop + WebSocket)

### 5.1 `pathfinder-mcp` (Repo 1)

Single source of truth for all PF1e rules and live game state. Stdio JSON-RPC (MCP protocol). Two SQLite databases:

- `pathfinder.db` (static rules)
- `game_state.db` (dynamic session data)

Retains standalone value for Claude Code, Discord bots, or any MCP client.

### 5.2 `pathfinder-dm-server` (Repo 2)

| Module | Responsibility |
|---|---|
| `main.py` | Entry point: spawns MCP, starts WebSocket server |
| `agent_loop.py` | Core loop: player input → Director → Narrator → broadcast |
| `director.py` | Director system prompt + tool orchestration |
| `narrator.py` | Narrator system prompt + prose generation |
| `llm_provider.py` | OpenAI-compatible HTTP client (`llama.cpp` / Ollama) |
| `session.py` | Game session: players, turn order, game phase |
| `protocol.py` | WebSocket message types (shared contract with client) |
| `mcp_client.py` | MCP client: spawns `pathfinder-mcp`, manages stdio |

### 5.3 Server Responsibilities

The server is authoritative for:

- turn order and action validation
- all game state (characters, combat, campaign memory)
- dice rolls (server-side by default)
- session lifecycle
- narration generation

The server must never expose raw MCP tool responses to clients.

### 5.4 Prompt Architecture

System prompts are external Markdown files in `config/prompts/`:

- `director_base.md` (exploration)
- `director_combat.md` (combat)
- `narrator.md` (tone-parameterized)

No hardcoded prompt strings.

## 6. MCP Tool Surface

### 6.1 Existing Tools (21)

Rules reference tools already working:

`search_spells`, `search_feats`, `search_classes`, `search_archetypes`, `search_items`, `search_equipment`, `search_races`, `search_class_options`, `get_skills`, `get_detail`, `check_feat_prerequisites`, `check_archetype_compatibility`, `search_guides`, `get_guide_index`, `get_reference`, `list_sample_characters`, `get_sample_character`, `compare_with_sample`, `generate_portrait_prompt`, `cache_entry`, `db_stats`.

### 6.2 New Tools — Character State

| Tool | Purpose | Phase |
|---|---|---|
| `create_character` | Create character with full validation | 1 |
| `get_character` | Full current state with computed stats | 1 |
| `list_characters` | Summary of all characters in session | 1 |
| `update_character_hp` | Damage/healing with type + resistance | 2 |
| `update_character_conditions` | Add/remove conditions with durations | 2 |
| `update_character_inventory` | Add/remove items, adjust gold | 2 |
| `update_character_spells` | Cast, prepare, restore spell slots | 2 |
| `apply_level_up` | Level-up: class, HP, skills, feats, ASI | 3 |

### 6.3 New Tools — Combat State

| Tool | Purpose | Phase |
|---|---|---|
| `start_combat` | Create encounter, sort initiative, register NPCs | 2 |
| `get_combat_state` | Full combat state: turns, HP, conditions, round | 2 |
| `resolve_attack` | Hit/damage/crit in one call (BAB, AC, mods) | 2 |
| `resolve_save` | Fort/Ref/Will save vs DC with breakdown | 2 |
| `resolve_skill_check` | Skill check vs DC with modifiers | 2 |
| `advance_turn` | Next combatant, decrement conditions | 2 |
| `end_combat` | Clean up, distribute XP and loot | 2 |

### 6.4 New Tools — Campaign Memory

| Tool | Purpose | Phase |
|---|---|---|
| `log_session_event` | Log events with type and significance | 1 |
| `recall_events` | Search/filter past events | 1 |
| `register_npc` | Register NPC with role, description, disposition | 1 |
| `update/get/list_npcs` | Manage NPC state | 1–3 |
| `add/update/list_quests` | Quest tracking with status | 3 |
| `add/get/resolve_foreshadow` | Narrative thread planting and payoff | 3 |

### 6.5 New Tools — Session Management

| Tool | Purpose | Phase |
|---|---|---|
| `create_session` | Create session with DM notes and tone | 1 |
| `join_session` | Register player in session | 1 |
| `get_session` | Metadata, players, game phase | 1 |
| `save/load_session` | Snapshot and restore all state | 3 |
| `list_sessions` | List available sessions | 1 |

## 7. Phase Breakdown & Milestones

### 7.1 Phase 1: Proof of Concept — Single Player, Basic Narrative

**Goal:** One player connects, creates a PF1e character, has a basic narrative adventure. No combat.

| Georgi (Backend) | Stefan (Frontend) |
|---|---|
| Game server with WebSocket + basic agent loop | Tauri app scaffolding (Tauri v2 + React + Tailwind) |
| LLM provider wired to `llama.cpp` (Gemma 4 26B MoE) | WebSocket connection layer in Rust backend |
| MCP client that spawns `pathfinder-mcp` | Connect / Lobby screen |
| New MCP tools: `create_character`, `get_character`, `create/join_session` | Character builder wizard (PF1e) |
| Campaign memory: `log_session_event`, `recall_events`, `register_npc` | Game screen with narrative feed + action bar |
| Protocol message handling + session management | Protocol message handlers + connection settings |

**Milestone:** Launch server, connect with Tauri client, create PF1e character, have a free-text narrative conversation with AI DM that persists NPCs and events across turns.

### 7.2 Phase 2: Combat

**Goal:** Full PF1e combat with initiative, attacks, saves, conditions, turn-based multiplayer.

| Georgi (Backend) | Stefan (Frontend) |
|---|---|
| Combat MCP tools (`start_combat` through `end_combat`) | Initiative tracker, HP bars, condition indicators |
| Combat-specialized Director prompt | Combat action bar (`attack`, `cast`, `move`, `delay`, `ready`) |
| Turn order management in session manager | Animated dice roll display (`d20` + modifiers) |
| Character state tools (HP, conditions, spells) | Turn indicator + waiting state |

**Milestone:** Full combat — initiative, PF1e math (BAB, iteratives, AoOs), saves, conditions, XP. Two players in same combat.

### 7.3 Phase 3: Full Campaign Play

**Goal:** Multi-session campaigns with world state, quests, NPC relationships, character progression.

| Georgi (Backend) | Stefan (Frontend) |
|---|---|
| Campaign memory tools (quests, foreshadowing, NPCs) | Quest log UI |
| `apply_level_up` with full PF1e validation | NPC journal / relationship display |
| Inventory management | Level-up wizard (class, feats, skills, spells) |
| Save/load session snapshots | Session save/load UI |
| Narrative threading prompt improvements | Lobby screen for multiplayer |

**Milestone:** Multi-session campaign with persistent memory, quest tracking, foreshadowing payoff, level 1–mid progression. Multiple players.

## 8. Open Decisions & Recommendations

Each item requires a decision before or during implementation.

### 8.1 Character Creation Flow

**Question:** How much is server-driven vs. client-driven?  
**RECOMMENDATION:** Hybrid: Server-Validated, Client-Presented

The client presents a multi-step wizard. At each step, it calls the server to fetch valid options (filtered by prerequisites) and validate selections using MCP tools. The final build is submitted to `create_character` for authoritative validation. Conversational LLM-guided chargen can be an alternative mode.

### 8.2 Dice Rolling Authority

**Question:** Server-side (authoritative) or client-side (tactile)?  
**RECOMMENDATION:** Server-Authoritative with Client Animation

Server rolls all dice by default. The client animates the roll using the server-provided result.

Per-session config:

```text
dice_authority: "server" | "client"
```

### 8.3 NPC Stat Blocks

**Question:** Director improvises stats or uses pre-built templates?  
**RECOMMENDATION:** Improvised Default, Planned for Bosses

For random encounters: Director improvises from race/class/level using MCP lookups. For boss fights: pre-build stat blocks via `register_npc_combatant` in campaign memory.

### 8.4 Gestalt Support

**Question:** When and how to support gestalt characters?  
**RECOMMENDATION:** Defer to Post-Phase 3, Design Schemas Permissively

Not needed for Phases 1–3. Use `classes` list (not a single field) in `create_character` and accept multiple class choices in `apply_level_up`. Current draft schemas already do this.

### 8.5 Map / Spatial Representation

**Question:** Grid-based spatial tracking or narrative positioning?  
**RECOMMENDATION:** Narrative-Only in Phase 2, Grid Deferred

Start with narrative positioning. Grid tracking is a full subsystem — defer to post-Phase 3. Design combat tool schemas with nullable `position` fields for future compatibility.

### 8.6 Offline Mode

**RECOMMENDATION:** Cache Character Sheet, No Offline Play

Cache the last `character_update` locally. Show read-only character sheet with an “offline” banner when the server is unreachable.

### 8.7 Voice / Audio

**RECOMMENDATION:** Out of Scope, Architecture Already Compatible

Streaming narration (chunked text over WebSocket) is already TTS-compatible. If pursued later, use a local TTS engine (Piper, Coqui) client-side.

## 9. Architectural Findings & Recommendations

The following issues were identified during a review of the collaboration plan. They are gaps in the current protocol and architecture design that, if left unaddressed, will cause integration pain or runtime failures. Each includes a severity level and a concrete recommendation.

### #1 [CRITICAL] State Update Schema Undefined

The `state_update` message is the most complex message in the protocol and the one both sides interact with most, but the plan only shows one ad-hoc example. Without a formal schema (required vs. optional keys, value types, nesting), Georgi and Stefan will inevitably build incompatible implementations.

**Action:** Define a typed schema for every field in the state update payload before Phase 1 coding begins. Consider using JSON Schema or a shared TypeScript/Python type definition that both sides generate from.

### #2 [CRITICAL] No Reconnection Protocol

The plan mentions “automatic reconnection with exponential backoff” but does not define what happens after reconnection. Does the client re-send `join`? Does the server push full state? What if the client missed turns while disconnected?

**Action:** Define a reconnection handshake: client sends `join` with a `last_seen_sequence` field; server responds with `session_info` + `character_update` + any missed narration. Add a monotonic `seq` field to server messages so the client knows what it missed.

### #3 [CRITICAL] No Character Creation Protocol Messages

The plan defines `create_character` as an MCP tool (server-internal) but does not define how the client drives the multi-step character builder over WebSocket. There are no messages for “give me available races,” “validate this feat selection,” or “here is my finished build.” Stefan cannot build the character builder wizard without these.

**Action:** Add chargen-specific message types:

- `chargen_options_request` — client asks for valid choices at a step
- `chargen_options_response` — server returns filtered options
- `chargen_validate` — client submits a partial or complete build
- `chargen_result` — server returns validation result or final character

### #4 [CRITICAL] Split `state_update` into Focused Message Types

The current design puts characters, combat, and inventory changes in a single `state_update` grab-bag. This forces the client to parse one giant object and figure out what actually changed.

**Action:** Replace with focused types: `character_update` (already proposed in v2 protocol), `combat_update`, and `inventory_update`. The server sends only the types that changed. Each type has its own schema, is independently testable, and maps cleanly to a React state slice or reducer.

### #5 [IMPORTANT] Exploration Turn Model Underspecified

Phase 1 is described as turn-based, but narrative exploration is not naturally turn-based — multiple players might want to act freely. The plan acknowledges this under “scaling considerations (deferred)” but does not say what Phase 1 exploration actually does. Does the server queue actions? Block all players while one resolves? This affects Stefan’s UI (does he show a “waiting” state during exploration?).

**Action:** Define Phase 1 exploration as “sequential processing with no blocking” — any player can submit an action at any time; the server queues them and processes one at a time in FIFO order. The client shows a “processing” indicator when its own action is in-flight but does not lock the input. This is the simplest model and avoids the awkwardness of forced turn-taking outside combat.

### #6 [IMPORTANT] No Heartbeat / Keepalive Messages

The plan mentions heartbeat detection but defines no `ping` / `pong` message type. Silent connection death (common on VPN) will not be detected for minutes without application-level heartbeats. WebSocket-level pings are not always reliable through proxies.

**Action:** Add `ping` (client → server) and `pong` (server → client) message types with a `timestamp` field. Client sends every 15 s; server responds immediately. If the server sees no `ping` for 45 s, mark the player as disconnected. These are already included in the updated protocol table in Section 3.

### #7 [IMPORTANT] Director Failure Mode Undefined

If the Director LLM call returns malformed JSON, hallucinates a non-existent MCP tool, or times out, the plan defines no fallback behavior. Without this, a single bad LLM response could leave the game stuck.

**Action:** Define a three-tier fallback:

1. Retry once with a tighter prompt (“You must call one of these tools: ...”).
2. If retry fails, send a `server_message` to all clients (“The DM is confused — please rephrase your action”) and allow the player to re-submit.
3. If three consecutive failures occur, log the full prompt/response for debugging and notify players.

Critically: never apply partial state changes from a failed Director call. Tool calls must be atomic — either all state changes from a turn are committed, or none are.

### #8 [NICE-TO-HAVE] No Message ID / Correlation

Client messages have no `id` field. If a player sends two actions quickly (or the UI double-fires), neither side can correlate responses to requests.

**Action:** Add an optional `message_id` (client-generated UUID) to all client messages and an `in_reply_to` field to relevant server responses (`narration_end`, `error`, `chargen_result`). The server should also reject or queue duplicate `message_id` values to prevent double-processing.

### #9 [NICE-TO-HAVE] Player ID Has No Uniqueness Enforcement

`player_id` is client-provided with no server validation. Two clients could send the same ID and corrupt each other’s state. Even in a trust-based VPN setup, accidental collisions are possible (for example, copy-pasting a config).

**Action:** Either have the server assign IDs on join (returned in `session_info`) or at minimum reject a join with a `player_id` that is already connected in the session.

## 10. Non-Functional Requirements

| Category | Requirement | Notes |
|---|---|---|
| Latency | Exploration < 15 s. Combat < 30 s. | Action send to narration complete |
| Concurrency | 2–4 players (Phase 1–2), up to 6 (Phase 3) | Sequential turns; LLM is bottleneck |
| Reliability | No crash on malformed messages. MCP crash does not crash server. | Process isolation, WS error handling |
| Security | Trust-based (Phase 1–2). Auth tokens deferred. | Tailscale/WireGuard recommended |
| Persistence | State survives restart. No data loss. | SQLite WAL mode |
| Testability | Server: `pytest` + mock LLM. Client: Vitest + Playwright. | Protocol conformance tests both sides |
| Observability | Server logs all LLM calls, tools, WS events. | Structured JSON logging |

## 11. Acceptance Criteria

### 11.1 Phase 1

1. Player launches Tauri client, enters server address, connects via WebSocket.
2. Player creates a valid PF1e character through the builder; server validates all selections.
3. Player enters game screen and sees opening narration from AI DM.
4. Player types free-text actions and receives responses within 15 seconds.
5. NPCs introduced by the DM persist across turns.
6. Session events are logged and recallable for narrative continuity.
7. Client reconnects automatically if connection drops and receives full state refresh.

### 11.2 Phase 2

1. DM initiates combat; client displays initiative tracker.
2. Players take turns with structured actions (`attack`, `cast`, `move`).
3. Attack resolution uses correct PF1e math (BAB + modifiers vs. AC).
4. Saving throws and skill checks use correct PF1e modifiers.
5. Conditions are applied, displayed, and expire correctly.
6. Two players participate in same combat with turn ordering.
7. Combat ends with XP distribution and narrative summary.

### 11.3 Phase 3

1. Campaign spans multiple sessions with save/load.
2. DM references quests, foreshadowing, and NPC relationships across sessions.
3. Level-up wizard works with full PF1e validation.
4. Multiple players join lobby, see each other, enter session together.
5. Quest log and NPC journal reflect campaign history accurately.

## 12. Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| LLM narrative quality is flat | High | Medium | Narrator prompt engineering; eval Qwen 3.5 and community fine-tunes; tone config |
| LLM tool-calling unreliability | High | Medium | Server-side param validation; combat prompts; retry logic (see Finding #7) |
| Combat latency > 30 s | Medium | Medium | Batched resolution tools; streaming narration; smaller Narrator model |
| Protocol drift between client and server | Medium | Low | Versioning; shared spec; mock server integration tests |
| PF1e complexity overwhelms LLM | Medium | Medium | MCP handles computation; Director scoped to decisions |
| Single point of failure (hardware) | High | Low | Save/load; cached char sheets; portability docs |
| Fresh client build takes longer than adaptation | Medium | Medium | Same tech stack reduces ramp-up; DungeonAI as UI/UX reference; phased delivery |

## 13. Glossary

| Term | Definition |
|---|---|
| PF1e | Pathfinder 1st Edition, tabletop RPG by Paizo Publishing |
| MCP | Model Context Protocol — standard for exposing tools to LLMs via JSON-RPC |
| Director | LLM in decision mode: reasons, calls tools, returns structured state diffs |
| Narrator | LLM in prose mode: dramatizes Director output into narration |
| Agent Loop | Server’s core cycle: action → Director → Narrator → broadcast |
| State Diff | JSON describing what changed after an action |
| BAB | Base Attack Bonus — PF1e combat stat from class + level |
| AoO | Attack of Opportunity — free attack triggered by specific actions |
| Gestalt | PF1e variant: characters advance in two classes simultaneously |
| PSRD | Pathfinder System Reference Document — free rules text |
| OGL / ORC | Open Gaming License / Open RPG Creative License |
| FastMCP | Python framework for building MCP servers |
| llama.cpp | C++ LLM inference engine for quantized models |
| MoE | Mixture of Experts — only a subset of params active per token |
| KV Cache | VRAM used to store attention state during LLM inference |
| Tauri | Framework for building desktop apps with a Rust backend and web frontend |

This document is a living specification. Stefan and Georgi should review, annotate, and update it as implementation reveals new constraints. The WebSocket protocol contract (Section 3) and the architectural findings (Section 9) should be resolved before Phase 1 implementation begins.
