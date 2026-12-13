---
name: jumby-phaser-development
description: Build a Phaser game for Jumby and map game scene transitions to the SDK lifecycle. Use when scaffolding a Phaser project, loading game assets, or handling Phaser pause, resume, and restart.
---

# Build a Phaser game

1. Use the Phaser template if available, or add Phaser to the default starter. Construct one Phaser game into a full-stage container without document scrollbars. Use Phaser's scaling configuration where appropriate; test pointer coordinates and reachable in-game controls at different sizes, including portrait and landscape on mobile.
2. Use the named `jumby` import and `await jumby.initialize({ gameId })` in game bootstrap, outside scene instances. Preload using asset URLs relative to the deployed entry point; map the loader's progress fraction to `jumby.loadingProgress(progress)` between `loadingStart()` and `loadingFinished()`. For the platform splash, call `jumby.ready()` once the playable scene is ready. For a custom splash, paint the inline loader and call `ready()` before Phaser startup finishes, following `jumby-loading-and-splash`; don't call it again from scene `create`.
3. Call `jumby.start()` on the first round, `jumby.over()` at round end, and `jumby.restart()` when the next round starts. Use `jumby.pause()` and `jumby.resume()` for game-initiated transitions only. Do not report from `update` or call `start()` again after a scene restart.
4. Register `jumby.on("game.pause", ...)`, `jumby.on("game.resume", ...)`, and `jumby.on("game.audioMute", ({ muted }) => ...)` before initialization. Route shell pause/resume to the active gameplay scene and its timers without echoing reports; apply the mute state to the Phaser sound manager and any other game-owned audio. Keep game-level subscriptions outside the scenes and clean up scene-owned listeners on scene shutdown.
5. Validate standalone and the production build in the player with `jumby-game-validation`. Test loader URLs, scene changes, pause/resume, mute, pointer scaling, and multiple restarts without duplicate SDK events. Handle missing optional modules without blocking scene creation.
