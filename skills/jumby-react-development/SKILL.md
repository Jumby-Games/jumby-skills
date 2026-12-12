---
name: jumby-react-development
description: Build or adapt a React browser game for Jumby without tying the SDK lifecycle to component renders. Use when adding React UI, integrating an existing React game, or diagnosing duplicate initialization.
---

# Build a React game

1. Use the React template if the installed CLI lists it; otherwise add React to the default Vite starter or integrate it into the existing React project. Deliver a static browser entry point; do not require a server-side render, server routes, or access to the player page.
2. Own SDK initialization in the game bootstrap or a stable game service, not in a component body. Pass the initialized service to the UI with props or context. Hot reload and development Strict Mode can remount components; make effect subscriptions and cleanup repeatable without duplicating the runtime handshake.
3. Drive lifecycle from actual game state transitions, not render counts. Report `game.ready` after handshake, assets, and committed interactive UI are ready. Keep simulation timing in a controller or stable refs rather than rendering a large component tree on every frame.
4. Clean up event listeners, animation frames, and timers in the component or service that owns them. Pause the simulation as well as UI updates, and reset round state without reinitializing the SDK.
5. Test remounts and restarts for duplicate events, then check keyboard focus, pointer/touch, sizing, production asset URLs, and lifecycle in the player using `jumby-game-validation`.
