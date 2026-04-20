# Pathfinder AI DM - Client

Comprehensive project README for the current repository state.

Last reviewed: 2026-04-20

## Overview

Pathfinder AI DM is a desktop client for a multiplayer Pathfinder 1st Edition AI Dungeon Master system. The long-term product is a three-part local stack:

- A Tauri desktop client in this repository.
- A Python game server that owns the WebSocket session, player actions, LLM agent loop, and broadcast state.
- A Python MCP server that owns Pathfinder rules lookup and game-state tools.

This repository currently contains the client application and the product requirements document. It does not contain the game server or MCP server implementations.

The current client is an early integration build. It has a Tauri v2 shell, a React 19 renderer, a Rust-side WebSocket connection layer, Zustand state stores, a local PF1e character builder, a game screen with narration and combat panels, persistent settings, character caching, and a mock WebSocket server for frontend development. Some protocol pieces are still in flux and are called out in [Known Gaps](#known-gaps).

## Product Intent

The project vision is a local-LLM-powered Pathfinder 1e Dungeon Master. Human players connect from desktop clients, while the server uses an LLM to narrate scenes and make rulings. Deterministic MCP tools provide rules lookup, state storage, character data, and combat mechanics.

The client is intentionally not rules-authoritative. It renders server-authoritative state, sends player intent, stores local preferences, and may cache the most recent character sheet for offline read-only viewing.

## Repository Layout

```text
PathfinderAI Client/
|-- README.md                         # This document
|-- Pathfinder_AI_DM_PRD_v2.md         # Product requirements and architecture draft
|-- package-lock.json                  # Empty/root lockfile placeholder
|-- pathfinder-client/                 # Tauri + React client application
    |-- README.md                      # App-local quickstart
    |-- package.json                   # npm scripts and frontend dependencies
    |-- package-lock.json              # Client dependency lockfile
    |-- vite.config.ts                 # Vite + React + Tailwind config
    |-- tsconfig.json                  # Renderer TypeScript config
    |-- index.html                     # Vite HTML entry point
    |-- public/                        # Static scaffold assets
    |-- dist/                          # Existing build output
    |-- src/                           # React renderer source
    |-- src-tauri/                     # Rust/Tauri backend source
    |-- tests/mock-server/             # Local WebSocket mock server
```

## Current Version

| Area | Value |
| --- | --- |
| npm package | `pathfinder-client` |
| npm version | `0.1.0` |
| Tauri product name | `Pathfinder AI DM` |
| Tauri identifier | `com.pathfinderai.client` |
| Tauri app version | `0.1.0` |
| Window title | `ARCANE CLI - Pathfinder AI DM` |
| Default dev URL | `http://localhost:1420` |
| Default game server URL | `ws://localhost:8765` |
| Protocol version sent by Rust join message | `1.0` |
| Current git branch when inspected | `master` |

## Tech Stack

### Client App

| Layer | Current Technology |
| --- | --- |
| Desktop shell | Tauri v2 |
| Rust async runtime | Tokio |
| WebSocket client | `tokio-tungstenite` |
| Frontend framework | React 19 |
| Frontend language | TypeScript 5.8 |
| Build tool | Vite 7 |
| Styling | Tailwind CSS 4 through `@tailwindcss/vite` |
| State management | Zustand 5 |
| UI icons | `lucide-react` dependency is installed, though the current UI mostly uses text/symbols |
| Animation library | `framer-motion` dependency is installed, though no active usage was found in inspected source |
| Local persistence | `@tauri-apps/plugin-store` |
| Tests | Vitest script exists; no test files were found during inspection |
| Mock backend | Node/TypeScript script using `ws` and `tsx` |

### Rust/Tauri

| Dependency | Purpose |
| --- | --- |
| `tauri` | Desktop runtime and command/event bridge |
| `tauri-plugin-store` | Local JSON-like settings/cache storage |
| `serde`, `serde_json` | Message serialization |
| `tokio` | Async tasks, timers, and networking runtime |
| `tokio-tungstenite` | WebSocket connection |
| `futures-util` | Stream/sink splitting and async helpers |

## Prerequisites

For client development:

- Node.js 20 or newer.
- npm.
- Rust stable toolchain.
- Tauri v2 system prerequisites for your operating system.

For full-stack development with the planned backend stack:

- Python 3.11 or newer.
- A sibling `pathfinder-dm-server` repository.
- A sibling `pathfinder-mcp` repository.
- A local OpenAI-compatible LLM endpoint, such as llama.cpp or Ollama, configured in the game server.

The full backend repositories are referenced by the PRD and existing app README, but they are not part of this repository.

## Installation

Install frontend dependencies from the client app directory:

```powershell
cd "C:\Users\Stefan\PathfinderAI Client\pathfinder-client"
npm install
```

On non-Windows shells:

```bash
cd pathfinder-client
npm install
```

## Development Commands

Run all commands from `pathfinder-client/` unless noted.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite renderer dev server on port 1420 |
| `npm run tauri dev` | Start the Tauri desktop app and Vite dev server |
| `npm run build` | Type-check with `tsc`, then build the Vite frontend |
| `npm run preview` | Preview the built frontend with Vite |
| `npm run tauri build` | Build the desktop app through the Tauri CLI |
| `npm run mock-server` | Start the local mock WebSocket server on `ws://localhost:8765` |
| `npm test` | Run Vitest once |

## Running the Client

### Normal Tauri Development

```powershell
cd "C:\Users\Stefan\PathfinderAI Client\pathfinder-client"
npm run tauri dev
```

The Tauri configuration starts Vite through `beforeDevCommand` and expects the renderer at `http://localhost:1420`.

### Frontend-Only Vite Development

```powershell
cd "C:\Users\Stefan\PathfinderAI Client\pathfinder-client"
npm run dev
```

This starts the renderer only. Browser-only execution may not fully work for features that call Tauri commands or the Tauri store plugin.

### Offline Mock Server Development

Terminal 1:

```powershell
cd "C:\Users\Stefan\PathfinderAI Client\pathfinder-client"
npm run mock-server
```

Terminal 2:

```powershell
cd "C:\Users\Stefan\PathfinderAI Client\pathfinder-client"
npm run tauri dev
```

Then connect to:

```text
ws://localhost:8765
```

Use any player name and a session ID such as `default`.

Important current-state note: the mock server exists and streams sample narration, but its message shapes are not fully aligned with the current React protocol handler. See [Known Gaps](#known-gaps).

## Full-Stack Development Topology

The intended complete system uses three processes:

```text
Tauri client <-> pathfinder-dm-server <-> pathfinder-mcp
                         |
                         +-> local OpenAI-compatible LLM endpoint
```

Expected sibling layout from the existing docs:

```text
PathfinderAI Client/
|-- pathfinder-client/
|-- ../pathfinder-dm-server/
|-- ../pathfinder-mcp/
```

Expected boot sequence from the current project docs:

1. Prepare `pathfinder-mcp` in its own Python virtual environment.
2. Start `pathfinder-dm-server`, configured to spawn or reach the MCP server and local LLM endpoint.
3. Start the Tauri client from this repository.
4. Connect the client to `ws://localhost:8765`.

The backend setup is documented in `Pathfinder_AI_DM_PRD_v2.md` and the older `pathfinder-client/README.md`, but the actual backend code is external to this repository.

## Application Architecture

### High-Level Flow

```text
React UI
  |
  | invoke("ws_connect" / "ws_send" / "ws_disconnect")
  v
Tauri Rust backend
  |
  | tokio-tungstenite
  v
Game server WebSocket
  |
  | Tauri events: "ws-status-change", "ws-message"
  v
React hooks and Zustand stores
  |
  v
Screens and components render current state
```

### React Entry Points

- `src/main.tsx` mounts the React app into `#root`.
- `src/App.tsx` loads global CSS, initializes settings and WebSocket listeners, wraps screens in `AppShell`, and selects the active screen from `useUiStore`.

### Main Screens

| Screen | File | Current Purpose |
| --- | --- | --- |
| Connect | `src/screens/ConnectScreen.tsx` | Server URL, player name, session ID, connect/disconnect controls |
| Lobby | `src/screens/LobbyScreen.tsx` | Connected players, session details, route to character builder or game |
| Character Builder | `src/screens/CharacterBuilderScreen.tsx` | Eight-step local PF1e character builder |
| Game | `src/screens/GameScreen.tsx` | Character sidebar, narrative feed, action bar, combat/party panel |

### Layout

| Component | File | Purpose |
| --- | --- | --- |
| App shell | `src/components/layout/AppShell.tsx` | Global shell with sidebar, top bar, main content, settings modal |
| Sidebar | `src/components/layout/Sidebar.tsx` | Module navigation and disconnect/settings controls |
| Top bar | `src/components/layout/TopBar.tsx` | Session path, phase, combat badge, connection status |
| Settings panel | `src/components/settings/SettingsPanel.tsx` | Edit server URL, player name, typewriter speed |

The visual style is currently an "ARCANE CLI" terminal-inspired dark UI with monospace typography, scanline overlay, dark panels, and green/amber/red status colors.

## State Management

The app uses Zustand stores.

### `useConnectionStore`

File: `src/stores/connectionStore.ts`

Tracks:

- Connection status: `disconnected`, `connecting`, `connected`, `reconnecting`, `error`.
- Last error message.
- Session info and player list.
- Local player ID and player name.
- Server URL and session ID.
- Current game phase: `lobby`, `exploration`, or `combat`.

### `useGameStore`

File: `src/stores/gameStore.ts`

Tracks:

- Narration log.
- Currently streaming narration text.
- Character sheet.
- Combat state and active combat flag.
- Turn state.
- Action pending flag.

### `useChargenStore`

File: `src/stores/chargenStore.ts`

Tracks the local character build wizard:

- Current wizard step.
- Character name.
- Race and class selection.
- Base ability scores.
- Skill ranks.
- Feats.
- Traits.
- Equipment.
- Gold.

Computed helpers include final ability scores, 20-point-buy cost, remaining points, used skill ranks, max skill ranks, and a serializable final build payload.

### `useUiStore`

File: `src/stores/uiStore.ts`

Tracks:

- Active app view.
- Sidebar collapsed flag.
- Settings modal visibility.
- Typewriter speed.

## Tauri Backend

The Rust backend lives under `pathfinder-client/src-tauri/`.

### Entry Points

| File | Purpose |
| --- | --- |
| `src-tauri/src/main.rs` | Native process entry point |
| `src-tauri/src/lib.rs` | Builds the Tauri app, registers plugins, manages WebSocket state, and registers commands |

Registered Tauri command handlers:

- `ws_connect`
- `ws_disconnect`
- `ws_send`

Registered plugin:

- `tauri-plugin-store`

### WebSocket State

File: `src-tauri/src/websocket/state.rs`

Stores:

- Connection status.
- Current WebSocket sink.
- Server URL.
- Player ID.
- Player name.
- Session ID.
- Last pong timestamp.
- Reconnect attempt count.
- Whether reconnect should continue.

### Connection Flow

File: `src-tauri/src/websocket/connection.rs`

Current behavior:

1. `ws_connect` sets the status to `connecting`.
2. Rust connects to the configured WebSocket URL with `tokio_tungstenite::connect_async`.
3. On success, it stores the sink, marks status `connected`, and emits `ws-status-change`.
4. It immediately sends a `join` JSON message with:

```json
{
  "type": "join",
  "player_id": "...",
  "player_name": "...",
  "session_id": "...",
  "protocol_version": "1.0"
}
```

5. It spawns a read loop.
6. Incoming text messages are emitted to React as `ws-message`.
7. Any incoming text containing `"pong"` updates `last_pong`.
8. On close/error, it either emits `disconnected` or starts the reconnect loop.

### Reconnect Behavior

The reconnect loop:

- Runs while `should_reconnect` is true.
- Uses exponential backoff in seconds: `1`, `2`, `4`, `8`, `16`, capped at `30`.
- Reconnects to the last server URL.
- Resends the same `join` message after reconnect.
- Emits `connected` when restored.

The React side responds to a restored connection by sending:

```json
{
  "type": "sync",
  "player_id": "..."
}
```

### Heartbeat Behavior

File: `src-tauri/src/websocket/heartbeat.rs`

Current behavior:

- Starts a Tokio interval on connect.
- Every 15 seconds, if connected, sends:

```json
{
  "type": "ping",
  "timestamp": 1234567890
}
```

- If `last_pong` is older than 25 seconds, it drops the sender and emits a reconnecting status with `Heartbeat timeout`.

Note: `src/lib/constants.ts` defines `HEARTBEAT_TIMEOUT_MS` as 10 seconds, but the Rust heartbeat currently uses a 25-second hardcoded timeout.

## Frontend Hooks

| Hook | File | Purpose |
| --- | --- | --- |
| `useConnection` | `src/hooks/useConnection.ts` | Registers Tauri event listeners, dispatches server messages into stores, exposes connect/disconnect/send helpers |
| `useSettings` | `src/hooks/useSettings.ts` | Loads and saves persisted player/server preferences |
| `useCharacter` | `src/hooks/useCharacter.ts` | Caches the latest character and loads it for offline read-only display |
| `useNarration` | `src/hooks/useNarration.ts` | Thin selector for narration state |

## Local Persistence

Persistence uses `@tauri-apps/plugin-store`.

### `settings.json`

Managed by `useSettings`.

Keys:

- `playerId`
- `playerName`
- `serverUrl`
- `sessionId`

If no `playerId` exists, the client generates and saves a UUID-like value.

### `game-cache.json`

Managed by `useCharacter`.

Keys:

- `cachedCharacter`

The latest character sheet is cached whenever the game store character changes. On mount, if no character exists in memory, the hook attempts to load the cached character.

## WebSocket Protocol: Current Client Implementation

The PRD defines a broader protocol. The code currently supports the following practical shapes.

### Client to Server

Defined in `src/protocol/types.ts`, plus the Rust-generated join message.

| Type | Fields | Current Use |
| --- | --- | --- |
| `join` | `player_id`, `player_name`, `session_id`, `protocol_version` from Rust | Sent automatically after `ws_connect` |
| `player_action` | `player_id`, `text`, optional `message_id` | Free-text action and character-finalization payload |
| `structured_action` | `player_id`, `action`, `params`, optional `message_id` | Quick action buttons such as attack/cast/skill/free |
| `get_character` | `player_id` | Sent when game screen mounts while connected |
| `sync` | `player_id` | Sent after reconnect |
| `ping` | `timestamp` | Sent by Rust heartbeat |

### Server to Client

Handled in `useConnection.ts`.

| Type | Current Effect |
| --- | --- |
| `player_joined` | Adds player to lobby; if it is the local player, sends `sync` and moves to lobby |
| `state_update` | Applies character, partial character diffs, combat state, players, and phase |
| `narration_chunk` | Appends text to the current streaming narration |
| `narration_end` | Finalizes current narration entry and clears action pending |
| `turn_start` | Updates turn state and logs a prompt when it is the local player's turn |
| `turn_wait` | Clears local turn state and logs the wait message |
| `combat_started` | Builds combat state from initiative order and logs combat start |
| `combat_ended` | Clears combat state and turn state |
| `session_saved` | Logs saved snapshot ID |
| `error` | Logs error and clears action pending |

The decoder accepts any JSON object with a `type` field and casts it to `ServerMessage`, so unhandled message types are effectively ignored by the switch statement.

## Character Builder

The character builder currently uses local static PF1e data under `src/lib/pf1e-data/`.

### Local Data Coverage

| File | Current Dataset |
| --- | --- |
| `races.ts` | 7 core ancestry/race options |
| `classes.ts` | 11 core class options |
| `skills.ts` | 35 PF1e skills |
| `feats.ts` | 21 feats |
| `traits.ts` | 15 traits |
| `equipment.ts` | 34 equipment entries |

### Wizard Steps

| Step | Component | Current Behavior |
| --- | --- | --- |
| 1 | `RaceSelector` | Selects a core race and racial ability modifiers |
| 2 | `ClassSelector` | Selects a core class with hit die, skills, role, and key ability |
| 3 | `AbilityScorePanel` | 20-point buy from base scores 7 to 18 |
| 4 | `SkillAllocator` | Level 1 skill rank allocation, max 1 rank per skill, class skill +3 display |
| 5 | `FeatSelector` | Searchable feats, basic score/BAB prerequisite filtering, human bonus feat |
| 6 | `TraitSelector` | Exactly 2 traits, one per category |
| 7 | `EquipmentPanel` | Equipment by category, class hit-die-based starting gold approximation |
| 8 | `ReviewPanel` | Character name, build review, validation, finalization |

### Finalization

`ReviewPanel` sends character completion as a `player_action` whose text is a JSON string:

```json
{
  "type": "FINALIZE_BUILD",
  "build": {
    "name": "...",
    "race": "...",
    "class": "...",
    "ability_scores": {},
    "skills": [],
    "feats": [],
    "traits": [],
    "equipment": [],
    "gold": 0
  }
}
```

After sending, the UI switches to the game screen.

Current limitation: the PRD recommends server-driven character options and validation. The current implementation is local-data-driven and only sends the final build as a text action.

## Game Screen

The game view is composed of:

- `CharacterSidebar`: cached/live character data, HP, AC, ability scores, active effects, equipped items, offline read-only banner.
- `NarrativeFeed`: logs narration, system entries, roll entries, and errors.
- `NarrationChunk`: typewriter effect and simple `**bold**` parsing.
- `ActionBar`: quick structured actions and free-text player actions.
- `CombatQueue`: combat initiative/HP/conditions when active, otherwise party roster.

When the game screen mounts while connected, it sends:

```json
{
  "type": "get_character",
  "player_id": "..."
}
```

The action bar sends free text as `player_action` and quick buttons as `structured_action`.

## Mock Server

The mock server lives at:

```text
pathfinder-client/tests/mock-server/index.ts
```

It starts a WebSocket server on:

```text
ws://localhost:8765
```

Current behavior:

- Accepts `join`.
- Tracks connected clients in memory.
- Responds to `ping` with `pong`.
- Provides a sample wizard character.
- Streams sample narration chunks.
- Emits occasional character updates.
- Detects `FINALIZE_BUILD` text and responds with a sample character update.

Current mismatch:

- The mock server sends `session_info` and `character_update`.
- The current React dispatcher does not handle `session_info` or `character_update`.
- The current React dispatcher expects `player_joined` and `state_update` for important state changes.

This means the mock server is useful as a development scaffold, but it is not fully aligned with the current frontend protocol handling.

## Styling

Primary styling is in:

```text
pathfinder-client/src/index.css
```

It defines:

- Tailwind import.
- Theme colors.
- Global dark background.
- Monospace font stack.
- Scrollbars.
- Selection colors.
- Cursor blink, pulse, and fade-in animations.
- Scanline overlay.
- Panel glow styles.
- Range slider styles.

`src/App.css` still contains default Tauri/Vite scaffold styles, but it is not imported by `src/App.tsx` in the current app path.

## Build and Bundle Configuration

### Vite

File: `pathfinder-client/vite.config.ts`

Key settings:

- React plugin enabled.
- Tailwind CSS Vite plugin enabled.
- `@` alias resolves to `src`.
- Dev server port is fixed at `1420`.
- `strictPort` is true.
- `TAURI_DEV_HOST` can override the Vite host and HMR host.
- Vite ignores `src-tauri` during watcher setup.

### TypeScript

File: `pathfinder-client/tsconfig.json`

Key settings:

- Target: `ES2020`.
- Module: `ESNext`.
- Module resolution: `bundler`.
- JSX: `react-jsx`.
- Strict mode enabled.
- No unused locals and no unused parameters enabled.
- No emit.
- Path alias: `@/*` -> `./src/*`.

### Tauri

File: `pathfinder-client/src-tauri/tauri.conf.json`

Key settings:

- `beforeDevCommand`: `npm run dev`
- `devUrl`: `http://localhost:1420`
- `beforeBuildCommand`: `npm run build`
- `frontendDist`: `../dist`
- Window size: 1280 x 800.
- Minimum window size: 1024 x 680.
- Bundle targets: all.
- CSP: null.

### Tauri Capabilities

File: `pathfinder-client/src-tauri/capabilities/default.json`

Current permissions:

- `core:default`
- `core:event:default`
- `store:allow-get`
- `store:allow-set`
- `store:allow-save`
- `store:allow-load`
- `store:allow-keys`

## Testing Status

Current scripts:

```json
{
  "test": "vitest run"
}
```

Testing dependencies are installed:

- `vitest`
- `@testing-library/react`
- `@testing-library/jest-dom`

Current repository state:

- No Vitest test files were found in the inspected source tree.
- No Playwright configuration or tests were found, even though the PRD mentions Playwright for future E2E coverage.
- The mock server is under `tests/mock-server`, but it is a dev utility rather than a Vitest test suite.

Recommended near-term tests:

- Protocol dispatch tests for `useConnection`.
- Store mutation tests for connection/game/chargen state.
- Character builder validation tests.
- Mock-server compatibility tests once message shapes are aligned.
- Basic Tauri command integration smoke tests if the project adds a supported harness.

## Documentation Files

| File | Purpose |
| --- | --- |
| `README.md` | Current comprehensive repository README |
| `Pathfinder_AI_DM_PRD_v2.md` | Product requirements, system architecture, protocol draft, phases, risks |
| `pathfinder-client/README.md` | App-local quickstart that points back to this full README |

The PRD is broader than the current implementation. It includes future phases, backend design, MCP tooling, combat, campaign memory, and architectural recommendations that are not all implemented in this client repository.

## Known Gaps

These are current-state gaps found by inspecting the repository.

### Protocol Alignment

- The PRD lists focused messages such as `session_info`, `character_update`, and `combat_update`.
- The mock server sends `session_info` and `character_update`.
- The current React dispatcher handles `state_update`, but not `session_info` or `character_update`.
- The TypeScript `ClientMessage` `join` type does not include `protocol_version`, while the Rust code sends it directly.
- The TypeScript `ServerMessage` union does not include `pong`, but Rust handles pong detection before the frontend dispatcher.

### Character Creation

- The PRD recommends server-driven options and server validation.
- The current character builder uses a local static subset of PF1e data.
- Finalization is sent as JSON text inside `player_action`, not as a dedicated typed protocol message.
- Server-side validation and option-fetch flows are not implemented in this repository.

### Tests

- `npm test` is configured, but no test files were found.
- No Playwright E2E setup was found.
- Protocol compatibility with the mock server is not covered by tests.

### Backend Availability

- The actual game server is not present in this repository.
- The actual MCP server is not present in this repository.
- Full-stack operation depends on sibling repositories and local LLM configuration.

### Constants and Duplication

- TypeScript constants define heartbeat/reconnect values, but Rust currently hardcodes its own heartbeat interval and timeout.
- `HEARTBEAT_TIMEOUT_MS` in TypeScript is 10 seconds, while Rust uses a 25-second timeout.

### Unused or Scaffolded Files

- `src/App.css` appears to be leftover scaffold CSS and is not imported by `App.tsx`.
- `@tauri-apps/plugin-opener`, `framer-motion`, and `lucide-react` are installed, but no active use was found in inspected source files.

## Near-Term Engineering Priorities

Based on the current source and PRD, the most useful next steps are:

1. Align the mock server, TypeScript protocol types, Rust join payload, and React dispatcher around one canonical protocol.
2. Add tests for protocol decoding and message dispatch.
3. Decide whether the client should keep handling generic `state_update` or switch to focused messages such as `session_info`, `character_update`, and `combat_update`.
4. Replace character finalization-as-text with a dedicated typed message if the backend protocol supports it.
5. Move heartbeat/reconnect constants into one shared or clearly duplicated source of truth.
6. Remove or wire unused scaffold/dependencies once the UI direction settles.
7. Add app-level smoke tests once Tauri integration expectations are stable.

## Team and Ownership

From the PRD:

| Area | Owner | Responsibility |
| --- | --- | --- |
| Frontend/client | Stefan | Tauri + React desktop app, WebSocket client, UI, local client state |
| Backend/MCP | Georgi | Game server, MCP rules/state tools, LLM integration, backend protocol |
| Protocol contract | Both | Message shapes, versioning, compatibility, migration |

## Glossary

| Term | Meaning |
| --- | --- |
| PF1e | Pathfinder 1st Edition |
| DM | Dungeon Master |
| MCP | Model Context Protocol; used here for deterministic rules/state tools |
| Tauri | Desktop app framework with Rust backend and web frontend |
| Renderer | The React frontend running inside the Tauri webview |
| Tauri command | Function exposed from Rust to the frontend through `invoke` |
| Tauri event | Message emitted from Rust and listened to by the frontend |
| State update | Current catch-all server message used by the React dispatcher for character, combat, player, and phase changes |
| Mock server | Local TypeScript WebSocket server used to develop the client without the real backend |
