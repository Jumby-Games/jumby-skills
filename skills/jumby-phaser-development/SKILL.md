---
name: jumby-phaser-development
description: Build a Phaser game for Jumby and map game scene transitions to the SDK lifecycle. Use when scaffolding a Phaser project, loading game assets, or handling Phaser pause, resume, and restart.
---

# Build a Phaser game

1. Use the Phaser template if available, or add Phaser to the default starter. Construct one Phaser game into a container in the iframe. Use Phaser's scaling configuration (for example, fit with centering) where appropriate, and test pointer coordinates at different sizes.
2. Use the named `jumby` import from `@jumby/game-sdk` and `await jumby.initialize({ gameId })` in game bootstrap, outside scene instances. Preload assets using Phaser's loader and URLs that resolve from the deployed entry point. Coordinate successful initialization with the playable scene's `create` phase and call `jumby.ready()` only once.
3. Call `jumby.start()` on the first round, `jumby.over()` at round end, and `jumby.restart()` when the next round starts. Use `jumby.pause()` and `jumby.resume()` for game-initiated transitions only. Do not report from `update` or call `start()` again after a scene restart.
4. Register `jumby.on("game.pause", ...)`, `jumby.on("game.resume", ...)`, and `jumby.on("game.audioMute", ({ muted }) => ...)` before initialization. Route shell pause/resume to the active gameplay scene and its timers without echoing reports; apply the mute state to the Phaser sound manager and any other game-owned audio. Keep game-level subscriptions outside the scenes and clean up scene-owned listeners on scene shutdown.
5. Validate standalone and the production build in the player with `jumby-game-validation`. Test loader URLs, scene changes, pause/resume, mute, pointer scaling, and multiple restarts without duplicate SDK events. Handle missing optional modules without blocking scene creation.
