---
name: jumby-vanilla-dom-development
description: Build a Jumby game with plain TypeScript or JavaScript, DOM controls, or HTML5 Canvas without a framework. Use when choosing the default starter or adapting an existing lightweight browser game.
---

# Build a vanilla DOM or Canvas game

1. Start from the minimal Vite + TypeScript scaffold or keep the existing browser build. Use `index.html` as the page and one browser bootstrap such as `src/main.ts`. Put DOM controls and the optional canvas inside the game page, not the parent player document.
2. Initialize the core SDK in bootstrap using `jumby-sdk-integration`. Signal readiness only after the handshake, required assets, and playable UI are ready. Use a pointer or keyboard action to start gameplay and unlock audio.
3. Keep game state separate from UI handlers. For turn-based games, update state in response to actions. For a real-time game, use a single `requestAnimationFrame` loop with elapsed time; stop simulation on pause and reset the timing baseline on resume. Report lifecycle on state transitions, not on animation frames.
4. For Canvas, size the backing buffer for device pixel ratio and map pointer coordinates using the canvas's displayed bounds. Keep touch and keyboard controls usable; avoid trapping focus or assuming the iframe receives keyboard events before the user focuses it.
5. Remove listeners and cancel scheduled work on reset or teardown before attaching replacements. Test focus, touch input, resizing, pause/resume, and multiple restarts, then build and validate the game in the compatible runtime.
