---
name: jumby-react-development
description: Build or adapt a React browser game for Jumby without tying the SDK lifecycle to component renders. Use when adding React UI, integrating an existing React game, or diagnosing duplicate initialization.
---

# Build a React game

1. Use the React template if the installed CLI lists it; otherwise add React to the default Vite starter or integrate it into the existing React project. Deliver a static browser entry point; do not require a server-side render, server routes, or access to the player page.
2. Use the named `jumby` import from `@jumby/game-sdk` and call `jumby.initialize({ gameId })` once in bootstrap or a stable game service, not in a component body or a remounting effect. Pass the service to the UI via props or context. Subscribe to `game.pause`, `game.resume`, and `game.audioMute` via `jumby.on(...)` before initialization; have the callbacks update the controller and its audio state rather than report events back.
3. Report loading through the stable service rather than from render. In platform splash mode, call `jumby.ready()` once after initialization, assets, and committed interactive UI are ready. For a custom splash, put the loader in `index.html` outside the React mount point, let it paint before early `ready()`, and remove it after the playable UI commits. See `jumby-loading-and-splash`. Call `jumby.start()` on the first round, `jumby.over()` at round end, and `jumby.restart()` for the next round. Do not let Strict Mode effects duplicate transitions.
4. Keep simulation timing in a controller or stable refs, and pause the simulation as well as UI updates. Clean up owned subscriptions, animation frames, and timers; unmounting a component must not dispose a still-active SDK singleton. Keep screens playable without data from optional shell services.
5. Use a stage-sized root without document scrollbars and make controls reachable by touch in portrait and landscape. Render any leaderboard as game-owned React UI. Test Strict Mode remounts, standalone fallbacks, repeated rounds, and hosted mobile controls using `jumby-game-validation`.
