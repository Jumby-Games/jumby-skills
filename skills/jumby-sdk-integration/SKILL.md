---
name: jumby-sdk-integration
description: Integrate the required @jumby/game-sdk runtime handshake and lifecycle in a Jumby browser game. Use when wiring game bootstrap, checking SDK compatibility, or adding optional platform features.
---

# Integrate the Jumby Game SDK

1. Use the `@jumby/game-sdk` dependency installed by the CLI, or add it if integrating manually. Check that its installed version is supported by the target runtime and matches the declaration in `jumby.config.json`.
2. Own one SDK instance per game runtime. Initialize it at browser bootstrap with the actual game ID provided by the project's integration, not the display name or slug. Below is the PRD's illustrative API; check the installed package's public docs and TypeScript declarations before coding against it:

   ```ts
   import { Jumby } from "@jumby/game-sdk";

   const jumby = new Jumby();
   await jumby.initialize({ gameId: "game_123" });
   ```

   Do not hardcode the example ID. Handle failed initialization explicitly and check runtime availability, compatibility, and supported capabilities through the SDK. Use the SDK bridge, not a custom `postMessage` protocol or direct access to the parent page.
3. Use the installed SDK's documented lifecycle interface. The PRD specifies event names, not the method signatures or payloads for reporting them:

   | Event | Game transition |
   | --- | --- |
   | `game.ready` | Handshake complete and assets, controls, and UI ready |
   | `game.start` | A round actually starts |
   | `game.pause` | Gameplay stops advancing |
   | `game.resume` | Paused gameplay resumes |
   | `game.over` | The round reaches its terminal state |
   | `game.restart` | The game resets for another round |
   | `game.error` | The game hits a reportable failure |

   Report transitions once, not every frame or render. Apply supported shell controls through the documented SDK integration. Remove subscriptions and game-owned resources when the runtime is torn down.
4. Add optional features only when needed and available. The PRD illustrates `jumby.analytics.track(...)`, `jumby.ads.showRewarded()`, `jumby.save.set(...)` / `jumby.save.get(...)`, and `jumby.player.getProfile()`; verify signatures and availability in your version. Handle absent capabilities and failures without breaking the core game. Grant a rewarded-ad benefit only for SDK-confirmed completion, use JSON-compatible values for saves, and use only permitted player context. Multiplayer is future scope, not an MVP dependency.
5. Exercise the built game in a compatible test runtime. Confirm the actual handshake and lifecycle transitions, not just a successful import, build, or standalone browser launch.
