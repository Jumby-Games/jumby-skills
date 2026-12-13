---
name: jumby-game-validation
description: Diagnose and validate a Jumby game's configuration, browser build, assets, SDK handshake, and lifecycle. Use when a build fails, a game is blank or stuck in the player, or a release needs a preflight check.
---

# Validate and debug a Jumby game

1. From the game root, run `jumby dev` and reproduce using the appropriate runtime. A top-level tab should initialize with `jumby.mode === "standalone"`; exercise full gameplay without ads, identity, or leaderboards, and check local save and share behavior if used. Record the first relevant error from the CLI, browser console, or network panel. If dev works but the release fails, reproduce using the production artifact rather than hot reload.
2. Run `jumby build` followed by `jumby validate`. Check the config schema, actual output directory, declared HTML entry point, packaged files, asset limits, and runtime features. Use limits reported by the installed CLI and official runtime documentation; the PRD does not give numeric limits.
3. Exercise the artifact in the Jumby player shell or a compatible test shell. Verify `jumby.mode === "shell"` with the assigned game ID and trusted shell origin. Drive `ready()` → `start()` → optional game-reported `pause()` / `resume()` → `over()` → `restart()` without an extra `start()`. Check shell pause/resume and mute actually stop/resume gameplay and toggle audio, with no echoed lifecycle events. Verify Space, Arrow, and wheel scroll lock while retaining form key handling and modifier zoom. A green build or standalone tab cannot prove any of these shell behaviors.
4. For used optional features, test both supported and unavailable capabilities. Check missing save keys, migration on read, and persistence where storage is available (an in-memory fallback cannot survive reload). Exercise an anonymous session and a signed-in session for remote saves and leaderboard submission/rank. Check that a declined or unavailable rewarded ad gives no reward and leaves the round playable. Verify shell share links and parameters through the SDK, not by reading the parent URL.

## Hosted player checks

- **Splash:** If using `jumby.config.json`, check the theme with `jumby validate` and confirm the hosted game record reflects it after `jumby publish` (a dry run does not sync). Throttle startup. In platform mode the indicator follows fractions reported before `ready()`; `loadingFinished()` alone must not dismiss it. In custom mode verify the matching backdrop fades to an already-painted inline loader, without a blank frame or scrollbars. Check repeated progress, a later load cycle, and the startup error path.
- **Headless leaderboard:** Open the game's own board on desktop and touch; the shell has no sidebar. Verify guest top scores, signed-in score submission/rank, and empty, unavailable, and failure states. Use consistent board IDs and period keys.
- **Rewarded ad:** From running or results, exercise completion and skip, especially on touch. Verify only completion grants the reward, only once. Check shell pause/mute and restoration, including when audio was already muted; ensure an unavailable or repeated request cannot block normal play.
- **Mobile:** Check a phone in portrait and landscape and enter/exit fullscreen. The game should fill the available stage with no document overflow or clipped controls. Ordinary shell Pause is hidden in the mobile game view; don't rely on it. Exercise touch gameplay, mute, and the ad flow even when the pause button is absent.

| Symptom | Check first |
| --- | --- |
| Build exits before creating output | The first compiler or bundler error, project dependencies, and the configured build command. |
| Artifact is missing its entry point | The exact location of the generated HTML relative to the project root and `build.output` in the config. |
| Blank game or missing textures/audio in the player | Failed network requests, root-relative URLs, filename case, and assets that were not copied into the build. Test beneath a nested path. |
| Player stays on its loading screen | The first runtime exception, assigned game ID, v1 SDK version, exact shell origin, successful initialization, and whether `jumby.ready()` fires after actual readiness. |
| `INVALID_LIFECYCLE` or broken pause/resume | Duplicate or out-of-order calls, echoing shell events, timers or simulation advancing while paused, and listeners left behind on restart. |
| Save fails or appears lost | Active storage scope, remote capability set, blocked local storage, migration, or the per-value 1,000,000 gzip-byte cap. Once remote saves are active, errors do not switch to local storage. |
| Works standalone but fails in the shell | Iframe assumptions, focus, audio gesture requirements, blocked resources, or unsupported shell capabilities. Never weaken containment to make a game load. |

Fix the first causal failure, rebuild, and repeat the failing check. Report the artifact tested, the CLI result, and which shell behavior was actually exercised. If a compatible test runtime is unavailable, report runtime validation as unverified. Do not upload a game to diagnose a local failure.
