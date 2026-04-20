# Pathfinder AI DM — Client

Desktop client for the Pathfinder AI DM system. Built with Tauri v2, React, TypeScript, and Tailwind CSS.

## Repo layout

```
PathfinderAI Client/
├── pathfinder-client/       ← this repo (Stefan's frontend)
├── pathfinder-dm-server/    ← game server (Georgi's backend)
└── pathfinder-mcp/          ← rules + game state MCP (Georgi's backend)
```

## Prerequisites

- Node.js ≥ 20, Rust toolchain (stable)
- Python 3.11+
- A running local LLM on an OpenAI-compatible endpoint (e.g. llama.cpp or Ollama)

## Full-stack dev boot sequence

Open **three terminals**:

**Terminal 1 — MCP server** (consumed by the game server, not the client):
```bash
cd ../pathfinder-mcp/mcp-server
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]"
# No need to start manually — the game server spawns it via stdio
```

**Terminal 2 — Game server**:
```bash
cd ../pathfinder-dm-server
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]"
# Edit config/default.yaml to point at your LLM endpoint and the MCP path
.venv/bin/python -m server.main
# Confirm: curl http://localhost:8766/health
```

**Terminal 3 — Client**:
```bash
cd pathfinder-client
npm install
npm run tauri dev
```

Connect with `ws://localhost:8765`, your player name, and a session ID (e.g. `default`).

## Offline dev (no backend)

The mock server emulates `pathfinder-dm-server` locally:

```bash
npm run mock-server   # terminal 1
npm run tauri dev     # terminal 2
```

## IDE setup

VS Code + [Tauri extension](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)
