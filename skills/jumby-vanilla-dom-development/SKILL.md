---
name: jumby-vanilla-dom-development
description: Build a Jumby game with plain TypeScript or JavaScript, DOM controls, or HTML5 Canvas without a framework. Use when choosing the default starter or adapting an existing lightweight browser game.
---

# Build a vanilla DOM or Canvas game

1. Start from the minimal Vite + TypeScript scaffold or keep the existing browser build. Use `index.html` as the page and one browser bootstrap such as `src/main.ts`. Put DOM controls and the optional canvas inside the game page, not the parent player document.
2. Use `import { jumby } from "@jumby/game-sdk"` (or `window.JumbySDK` from the classic bundle). Register `jumby.on("game.pause", onPause)`, `jumby.on("game.resume", onResume)`, and `jumby.on("game.audioMute", ({ muted }) => onAudioMute(muted))` before `await jumby.initialize({ gameId })`. These callbacks update the game, not the SDK lifecycle. See `jumby-sdk-integration`.
3. Report asset loading with the SDK hooks. Call `jumby.ready()` after setup, or once a custom inline loader has painted (see `jumby-loading-and-splash`). Use `jumby.start()` on the first user-triggered round and use that gesture to unlock audio. Use one animation loop for a real-time game, stop simulation on pause, and reset the timing baseline on resume. Apply mute to game audio. Report `jumby.over()` at round end and `jumby.restart()` for another round without reinitializing.
4. Fill the iframe without document scrollbars. Size the canvas backing buffer for device pixel ratio and map pointer coordinates from displayed bounds on each resize. Keep touch and keyboard controls usable; the normal shell Pause button is hidden on mobile. Render any leaderboard as DOM or canvas UI inside the game. The connected SDK handles Space, Arrow, and wheel scroll lock; don't add a second global handler.
5. Save progress explicitly with `jumby.save`, not a `localStorage` patch. Remove listeners and cancel scheduled work on teardown. Test standalone gameplay and repeat in the player with focus, touch, resizing, pause/resume, mute, and multiple restarts.
