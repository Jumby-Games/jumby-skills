---
name: jumby-pixi-development
description: Build a PixiJS-rendered game for Jumby and manage its renderer, assets, ticker, and SDK lifecycle. Use when scaffolding PixiJS or diagnosing loading, scaling, or restart issues.
---

# Build a PixiJS game

1. Use the `pixi` template if available, or add PixiJS to the default starter. Follow the installed PixiJS major version's application and asset-loading API. Mount its canvas inside the game iframe and size it to the game container.
2. Treat PixiJS as rendering infrastructure. Keep input, round state, and SDK integration in game-owned code. Wait for renderer initialization, required textures, a usable stage, and the SDK handshake before reporting `game.ready`.
3. Use one ticker or update loop for the game simulation. Gate gameplay updates while paused (or stop the gameplay ticker when appropriate), reset timing on resume, and emit lifecycle transitions outside per-frame callbacks.
4. Bundle textures and spritesheet images, checking that atlas references resolve from deployed URLs. Update the viewport and input mapping on resize. Remove ticker callbacks and input listeners and dispose game-owned objects on teardown; restarting a round should not create another renderer or SDK instance.
5. Use `jumby-game-validation` to test texture loading, resizing, pointer mapping, pause/resume, and restart against the production artifact in the player.
