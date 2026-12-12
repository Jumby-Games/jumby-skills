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

   Use the generated config and keep the installed SDK on the supported v1 range declared there. The config slug does not substitute for the assigned runtime game ID.

4. Keep game logic separate from rendering and player-shell communication. For engine details, use `jumby-vanilla-dom-development`, `jumby-react-development`, `jumby-phaser-development`, or `jumby-pixi-development`. The SDK core is engine-agnostic.
5. Build for the embedded browser player. Bundle game assets or use runtime-compatible URLs; check asset resolution beneath a versioned URL prefix rather than assuming the web root. Do not depend on the parent page's DOM, auth cookies, or privileged credentials. Test keyboard focus, touch controls, iframe resizing, and audio after user interaction.
6. In browser bootstrap, use `import { jumby } from "@jumby/game-sdk"` and `await jumby.initialize({ gameId })`. Call `jumby.ready()` when playable, `jumby.start()` on the first round, and `jumby.restart()` after `jumby.over()` when starting another. Wire shell pause/resume and mute without echoing events. See `jumby-sdk-integration` for the full state machine and callbacks.
7. Keep the game playable in standalone mode and without optional shell services. Use `jumby.save` for explicit versioned progress and `jumby.economy` for currency and inventory if needed; use `jumby.ads` rather than bundling any ad network. Play through with `jumby dev`, produce the browser artifact with `jumby build`, and run `jumby validate`. Follow `jumby-game-validation` for standalone and shell checks and `jumby-game-publishing` when asked to release.
