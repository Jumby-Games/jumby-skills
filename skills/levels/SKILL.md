---
name: levels
description: Use jumby.levels for browser games with levels, stages, chapters, or daily puzzles. Choose a progression mode and persist unlocks, metrics, streaks, and checkpoints without hand-rolling saves.
---

# Level progression with Jumby

For any game with levels, stages, chapters, or daily puzzles, set the top-level `"progression": "levels"` in `jumby.config.json` and use `jumby.levels` instead of maintaining a separate progression save. The CLI with [progression support](https://github.com/Jumby-Games/jumby-cli/pull/5) accepts `"none"` or `"levels"` (the field is optional). With `"levels"` set, `jumby validate` reports the error `SDK_LEVELS_MISSING` if it detects no `jumby.levels` calls in `src/` or the configured build output.

The config flag does not configure the SDK at runtime. Use an SDK build with [Jumby SDK PR #6](https://github.com/Jumby-Games/jumby-sdk/pull/6) support and call `jumby.levels.configure({ mode?, levels?, metrics? })` in code before using the progression API. Initialize the SDK before reading or writing progress. The game still owns level content, rules, scoring, and UI.

## Choose a mode

| Mode | What unlocks |
| --- | --- |
| `sequential` (default) | With a manifest, each level after the first requires the previous one to be completed. Without a manifest, use procedural string IDs `"1"`, `"2"`, and so on with no fixed end. |
| `chapter` | Give every level a `chapter` ID. Chapters are ordered by first appearance; completing every level in the previous chapter makes the next chapter eligible. |
| `open` | All manifest levels are eligible unless they have prerequisites. |
| `manual` | Manifest levels start locked. Call `await jumby.levels.unlock(id)` after prerequisites are met; it returns `true` only for a new unlock. |
| `daily` | Do not pass a manifest. `current()` returns today's UTC `YYYY-MM-DD` ID. Past dates are playable; future dates are rejected. `getStreak()` returns `{ currentStreak, bestStreak }` in this mode. Only first-time completions or successful skips on the live UTC day count, not archive play. |

A manifest is an array of `{ id, chapter?, requires? }` with stable, unique string IDs. Each ID listed in `requires` must be completed, in addition to any mode-specific gate. Check that combined prerequisites and mode ordering don't make any levels unreachable.

## Wire the play loop

1. Await `jumby.levels.current()` for the first unlocked, unfinished ID (or `undefined` if none; daily mode always returns today). Use `await jumby.levels.get(id)` for a level-select screen. It returns `{ status, attempts, completedAt, metrics? }`, with status `"locked"`, `"unlocked"`, or `"completed"`. Completed levels are replayable.
2. Await `jumby.levels.start(id)` before opening an unlocked level. It increments attempts and returns the updated record. Locked levels cannot be started.
3. Await `jumby.levels.complete(id, metrics?)` on success, then refresh progression. It returns the updated record. Call `await jumby.levels.fail(id)` on failure; it reports the failure without adding an attempt or unlocking the next level.

Metrics are rating-agnostic: choose keys that suit the game, not stars by default. For example, configure `metrics: { score: "higher", seconds: "lower" }` and call `complete(id, { score: 240, seconds: 22.5, perfectRun: true })`. Directed metrics must be finite numbers and keep the best value per key. Other JSON-compatible metrics keep the latest supplied value; omitted keys are retained.

## Resume and rewarded actions

- Use `await jumby.levels.saveCheckpoint(id, data)` for JSON-compatible in-level state and `await jumby.levels.getCheckpoint(id)` to resume. An absent checkpoint returns `undefined`. Use `await jumby.levels.clearCheckpoint(id)` when the checkpoint is obsolete, such as after completing or skipping the level.
- `await jumby.levels.unlockHint(id, opts?)` and `await jumby.levels.skip(id, opts?)` use shell-owned rewarded ads. Both take optional `{ placement?, onStart? }`. Reveal the game-owned hint only on `true`; a successful skip marks the level complete without adding an attempt or metrics. An unavailable or unfinished ad grants nothing, and completed levels cannot be skipped. Handle rejections without blocking ordinary play.

The SDK owns the reserved `_jumby_levels` save key (v1). Do not write it directly or transform it in a save migration. It emits `level_start`, `level_complete`, `level_fail`, `level_unlock`, `level_hint_unlocked`, and `level_skip` automatically; don't send these events again for the same actions.
