---
name: jumby-pixi-development
description: Build a PixiJS-rendered game for Jumby and manage its renderer, assets, ticker, and SDK lifecycle. Use when scaffolding PixiJS or diagnosing loading, scaling, or restart issues.
---

# Build a PixiJS game

1. Use the `pixi` template if available, or add PixiJS to the default starter. Follow the installed PixiJS major version's application and asset-loading API. Mount its canvas inside the game iframe and size it to the game container.
2. Treat PixiJS as rendering infrastructure; keep round state and the SDK in game-owned code. Use the named `jumby` import from `@jumby/game-sdk`, call `await jumby.initialize({ gameId })`, and call `jumby.ready()` once the renderer, required textures, and stage are playable.
3. Register `jumby.on("game.pause", ...)`, `jumby.on("game.resume", ...)`, and `jumby.on("game.audioMute", ({ muted }) => ...)` before initialization. Gate the gameplay ticker and input while paused, reset timing on resume, and apply mute to the game-owned audio system. Do not echo SDK events or use per-frame callbacks for reports.
4. Call `jumby.start()` on the first round, `jumby.over()` at round end, and `jumby.restart()` when starting the next round; don't create another renderer or SDK instance for it. Bundle textures and atlases, check deployed URLs, and update viewport and pointer mapping on resize. Unsubscribe and remove ticker and input callbacks on teardown.
5. Use `jumby-game-validation` to test texture loading, resizing, pointer mapping, pause/resume, mute, and restart in the player. Test standalone play without optional services; use the SDK's explicit save and optional feature APIs rather than depending on the parent page.
