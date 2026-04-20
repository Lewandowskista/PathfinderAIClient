# Pathfinder AI DM - Client App

This directory contains the Tauri + React desktop client.

For the comprehensive project README, current architecture, protocol notes, known gaps, and full setup details, see:

```text
../README.md
```

## Quick Start

```powershell
npm install
npm run tauri dev
```

The client defaults to:

```text
ws://localhost:8765
```

## Mock Server

Terminal 1:

```powershell
npm run mock-server
```

Terminal 2:

```powershell
npm run tauri dev
```

Current-state note: the mock server is useful for frontend development, but it still emits some message shapes that the current React dispatcher does not handle. The root README documents the protocol mismatch.

## Useful Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite only |
| `npm run tauri dev` | Start the desktop app in development |
| `npm run build` | Type-check and build the renderer |
| `npm run tauri build` | Build the desktop app |
| `npm run mock-server` | Start the local WebSocket mock server |
| `npm test` | Run Vitest |
