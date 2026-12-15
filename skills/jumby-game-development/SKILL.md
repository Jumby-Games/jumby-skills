---
name: jumby-game-development
description: Create a browser game for Jumby or adapt an existing game to the Jumby project, SDK, and player-shell requirements. Use when starting a project, choosing a renderer, or preparing a game for its first validation.
---

# Develop a Jumby game

1. For a new project, run `jumby init my-game` using `@jumby/cli` (see `jumby-cli-usage`). The default is a minimal Vite + TypeScript starter with `index.html`, `src/main.ts`, `jumby.config.json`, and `@jumby/game-sdk` wired up. Choose a renderer after scaffolding unless your CLI release offers the template you want.
2. In an existing project, use `jumby init` from its root. Existing-project mode adds the config and installs the SDK without wiring or rewriting gameplay. Preserve the existing engine and build pipeline; integrate the SDK into the game's bootstrap yourself.
3. Match the config to the actual production build. The versioned schema covers metadata, engine, SDK, entry point, build command/output, and any asset or runtime requirements. Use the installed CLI's schema; this is the PRD's illustrative Phaser config:

   ```json
   {
     "schemaVersion": 1,
     "name": "My Racing Game",
     "slug": "my-racing-game",
     "engine": "phaser",
     "entry": "dist/index.html",
     "sdk": {
       "package": "@jumby/game-sdk",
       "version": "^1.0.0"
     },
     "build": {
       "command": "npm run build",
       "output": "dist"
     }
   }
   ```

   Use the generated config and keep the installed SDK on the supported v1 range declared there. The config slug does not substitute for the assigned runtime game ID. For any level, stage, chapter, or daily-puzzle game, follow `levels` to set `"progression": "levels"` and use `jumby.levels` instead of custom progression saves.

4. Keep game logic separate from rendering and player-shell communication. For engine details, use `jumby-vanilla-dom-development`, `jumby-react-development`, `jumby-phaser-development`, or `jumby-pixi-development`. The SDK core is engine-agnostic.
5. Build for the embedded browser player. Bundle assets or use runtime-compatible URLs, and check asset resolution beneath a versioned URL prefix. Do not depend on the parent DOM, auth cookies, or privileged credentials. Fill the available iframe rather than assuming a fixed 16:9 stage. On mobile, use a viewport meta tag, no page scrollbars, touch-friendly controls, and layouts that adapt to portrait, landscape, and fullscreen. Keep interactive UI away from screen edges. The mobile game page hides the normal shell Pause button; provide an in-game pause control if play needs one, and still handle shell pause/resume and mute for ads.
6. In browser bootstrap, use `import { jumby } from "@jumby/game-sdk"` and `await jumby.initialize({ gameId })`. Follow `jumby-loading-and-splash` to report loading and call `jumby.ready()` when playable or when a painted custom loader can take over. Call `jumby.start()` only when play actually begins, and `jumby.restart()` after `jumby.over()` when starting another round.
7. Keep the game playable in standalone mode and without optional shell services. Use `jumby.save` for explicit versioned progress and `jumby.economy` for currency and inventory if needed. If offering scores, render the board inside the game with `jumby.leaderboards`; there is no platform sidebar. For voluntary rewards use `jumby.ads.showRewarded()` and grant only on completion. See `jumby-sdk-integration` for both flows. For multiplayer lobbies, host failover, and local two-tab testing, use `jumby-multiplayer`.
8. Play through with `jumby dev`, build with `jumby build`, and run `jumby validate`. Use `jumby-game-validation` for standalone and hosted-shell checks. For release, prepare a 512 × 512 square cover, description, category, tags, and splash metadata using `jumby-game-publishing`.
