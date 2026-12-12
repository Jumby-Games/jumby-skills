---
name: jumby-game-validation
description: Diagnose and validate a Jumby game's configuration, browser build, assets, SDK handshake, and lifecycle. Use when a build fails, a game is blank or stuck in the player, or a release needs a preflight check.
---

# Validate and debug a Jumby game

1. From the game root, run `jumby dev` and reproduce the failure in the compatible local runtime. Record the first relevant error from the CLI, game iframe console, or network panel. If dev works but the release fails, reproduce using the production artifact rather than hot reload.
2. Run `jumby build` followed by `jumby validate`. Check the config schema, actual output directory, declared HTML entry point, packaged files, asset limits, and runtime features. Use limits reported by the installed CLI and official runtime documentation; the PRD does not give numeric limits.
3. Exercise the artifact in a compatible test runtime. Confirm that supported SDK code actually initializes, establishes the handshake, and reports required lifecycle transitions. Check startup, play, pause/resume, game over, and restart, including shell controls where supported. A green bundler build or working standalone tab cannot prove runtime compatibility.

| Symptom | Check first |
| --- | --- |
| Build exits before creating output | The first compiler or bundler error, project dependencies, and the configured build command. |
| Artifact is missing its entry point | The exact location of the generated HTML relative to the project root and `build.output` in the config. |
| Blank game or missing textures/audio in the player | Failed network requests, root-relative URLs, filename case, and assets that were not copied into the build. Test beneath a nested path. |
| Player stays on its loading screen | The first runtime exception, correct game identity and SDK version, completed handshake, and whether `game.ready` fires after actual readiness. |
| Pause, resume, or restart is broken | Duplicate or missing lifecycle transitions, timers or simulation advancing while paused, and input/listeners left behind on restart. |
| Works standalone but fails in the shell | Iframe assumptions, focus, audio gesture requirements, blocked resources, or unsupported shell capabilities. Never weaken containment to make a game load. |

Fix the first causal failure, rebuild, and repeat the failing check. Report the artifact tested, the CLI result, and which shell behavior was actually exercised. If a compatible test runtime is unavailable, report runtime validation as unverified. Do not upload a game to diagnose a local failure.
