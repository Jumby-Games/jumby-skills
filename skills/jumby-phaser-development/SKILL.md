---
name: jumby-phaser-development
description: Build a Phaser game for Jumby and map game scene transitions to the SDK lifecycle. Use when scaffolding a Phaser project, loading game assets, or handling Phaser pause, resume, and restart.
---

# Build a Phaser game

1. Use the Phaser template if available, or add Phaser to the default starter. Construct one Phaser game into a container in the iframe. Use Phaser's scaling configuration (for example, fit with centering) where appropriate, and test pointer coordinates at different sizes.
2. Keep one Jumby SDK instance in the game bootstrap, outside scene instances. Preload assets using Phaser's loader and use URLs that resolve from the deployed game entry point. Check loader errors before declaring readiness.
3. Coordinate the SDK handshake with scene readiness. A playable scene's `create` phase can contribute to readiness, but do not report `game.ready` again for every gameplay scene created. Use intentional transitions for start, pause, resume, game over, and restart; do not report from `update`.
4. Route supported shell pause/resume through the SDK into the active gameplay scene and account for game-owned timers or audio outside that scene. Unsubscribe on scene shutdown and dispose game-wide resources on teardown; restarting a scene must not add another bridge handler.
5. Validate the actual production build with `jumby-game-validation`. Test loader URLs, scene changes, shell pause/resume, pointer scaling, and multiple restarts without duplicated SDK events.
