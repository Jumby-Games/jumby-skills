---
name: jumby-loading-and-splash
description: Build a Jumby loading screen, theme the platform splash, or hand off early to a custom game loader. Use when wiring SDK loading hooks or debugging a blank frame during startup.
---

# Load a Jumby game

## Report loading separately from play

Use a v1 SDK build that exports the loading hooks. After `await jumby.initialize({ gameId })`, call `jumby.loadingStart()` once per load cycle, report `jumby.loadingProgress(progress)` as milestones complete, and call `jumby.loadingFinished()` once the cycle completes. Progress is a finite fraction from 0 to 1, not a percentage; repeated progress calls are allowed during an active cycle. Skip progress updates if the total is unknown. Finish a cycle before starting another.

Loading is independent of run state. Finishing does not dismiss the shell splash or start the game. Only `jumby.ready()` hands off the initial splash; call it once. `jumby.start()` still belongs to the actual first round. Later loads can use the same hooks without another `ready()` or an automatic lifecycle transition.

## Set splash metadata

Add the optional top-level `splash` object to `jumby.config.json` when using a CLI release that supports splash metadata. `jumby validate` checks the object, and `jumby publish` (without `--dry-run`) syncs it to the game record via `PATCH /v1/games/:id`. To update the same game record outside a release, send this object with an authenticated creator PATCH:

```json
{
  "splash": {
    "mode": "platform",
    "backgroundColor": "#101820",
    "accentColor": "#65e6b6",
    "showCover": true
  }
}
```

All fields are optional, but unknown keys are rejected. `mode` is `"platform"` or `"custom"`, colors must be six-digit hex strings prefixed by `#` (normalized to lowercase), and `showCover` is a boolean. If you edit the game record directly, keep the project's splash object in sync: publishing a configured `splash` replaces the stored theme, while omitting it leaves the theme unchanged.

Platform mode is the default. It shows the game title, cover when available and enabled (`showCover` defaults to true), and a loading indicator. Drive that indicator with the loading hooks and call `ready()` when the game is playable.

Custom mode shows only a plain backdrop in the configured background color with a delayed fallback spinner (or an error message if startup fails). It does not show the cover, title, or platform progress bar. Use the same background color for the in-game loader so the shell fade does not flash.

## Hand off to a custom loader

1. Put the loading UI and critical CSS inline in `index.html`, before the module or engine starts. Include a viewport meta tag, a visible loading status, and a background that matches the shell. Make `html` and `body` fill the iframe with zero margin and no page scrollbars; keep the loader inside those bounds.
2. Initialize the SDK, then let the inline loader paint before handing off. For example, with the markup already in the document:

   ```ts
   await jumby.initialize({ gameId });
   await new Promise<void>((resolve) => {
     requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
   });
   jumby.ready();
   ```

3. Keep the custom loader visible while the engine and assets finish. Use the loading hooks for those phases and update the loader's own progress UI: after `ready()`, loading reports do not bring back the shell splash. Yield between heavy startup steps so the UI can paint. Remove the loader and enable play only when the game is actually usable; do not call `ready()` again.
4. In the hosted player, test with a slow startup and a real failure: the handoff should not show a blank frame or scrollbars. Do not leave an infinite spinner on fatal errors.
