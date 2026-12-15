---
name: jumby-sdk-integration
description: Integrate the required @jumby/game-sdk runtime handshake and lifecycle in a Jumby browser game. Use when wiring game bootstrap, checking SDK compatibility, or adding optional platform features.
---

# Integrate the Jumby Game SDK

## Bootstrap and shell controls

Use the v1 SDK from the CLI scaffold, or add `@jumby/game-sdk@^1.0.0`; match the declaration in `jumby.config.json`. Use one instance per game runtime: the named `jumby` singleton below, `import { Jumby } from "@jumby/game-sdk"` with `new Jumby()`, or `window.JumbySDK` after loading the package's classic `dist/jumby-sdk.global.js` bundle.

```ts
import { jumby } from "@jumby/game-sdk";

// onPause, onResume, and onAudioMute are game callbacks.
const unsubscribe = [
  jumby.on("game.pause", onPause),
  jumby.on("game.resume", onResume),
  jumby.on("game.audioMute", ({ muted }) => onAudioMute(muted)),
];
await jumby.initialize({ gameId });
// After assets, controls, and UI are playable:
jumby.ready();
// From the actual first-round start:
jumby.start();
```

Use the actual assigned `gameId` in the player, not the slug or display name. Attach handlers before initialization so an initial shell mute isn't missed. Top-level local play initializes without a shell (`jumby.mode === "standalone"`); embedded play must negotiate a session (`jumby.mode === "shell"`). `initialize({ gameId, shellOrigin?, timeoutMs?, save? })` resolves to the session. The default shell origin is `https://jumby.gg`; if testing another deployment, supply its exact trusted HTTP(S) origin including port, without a trailing slash. Surface handshake errors; embedded mode does not fall back to standalone. Do not implement a custom bridge or access the parent DOM.

Pause/resume handlers stop and resume simulation, input, and game-owned timers; mute handlers apply the provided boolean to game audio. The SDK dispatches both shell controls and locally reported pause/resume to the same listeners: make handlers idempotent and never call `jumby.pause()` or `jumby.resume()` from those listeners. They are not SDK methods named `onPause`, `onResume`, or `onAudioMute`. The connected SDK automatically prevents default Space, Arrow, and wheel scrolling while preserving interactive form key handling and modifier zoom; don't install a second global scroll lock. Run the unsubscribe functions at teardown. Call `jumby.dispose()` only when the runtime ends; use a fresh `Jumby` instance if reconnecting after disposal.

## Game-reported lifecycle

Report once per transition, never every frame or render. The strict state machine rejects invalid transitions and consecutive duplicate reports with `INVALID_LIFECYCLE`. Shell controls do not advance it.

| SDK call | Allowed transition |
| --- | --- |
| `jumby.ready()` | Loading → ready, once after initialization; call when playable for a platform splash or once a custom loader can take over |
| `jumby.start()` | Ready → running, on the first round |
| `jumby.pause()` | Running → paused, for a game-initiated pause |
| `jumby.resume()` | Paused → running, for a game-initiated resume |
| `jumby.over()` | Running or paused → over |
| `jumby.restart()` | Over → running; do not call `start()` or `ready()` again |
| `jumby.error({ code, message })` | Any initialized state; SDK state stays unchanged, but the player shell enters its error state |

`jumby.report({ type: "game.start" })` and other typed `game.*` events are the equivalent lower-level reporting API. Don't report an unavailable optional feature as a fatal game error.

Loading has a separate cycle: after initialization call `jumby.loadingStart()`, report finite fractions with `jumby.loadingProgress(progress)` from 0 to 1 as work completes, and call `jumby.loadingFinished()`. Progress can repeat within an active cycle; overlapping cycles and progress or finish without a start are invalid. These calls work before or after `ready()` and between levels without changing the run state. Only `ready()` dismisses the initial splash. See `jumby-loading-and-splash` for the custom-loader handoff.

## Optional features

Initialize first and check method capabilities with `jumby.hasCapability(name)` when a UI action depends on the shell. High-level modules fail open for unavailable features; unexpected errors (such as invalid data or rejected operations) can still surface. Handle them without breaking core gameplay.

For rooms, invites, and host-authoritative gameplay with `jumby.multiplayer`, use `jumby-multiplayer`.

### Saves and economy

For any level, stage, chapter, or daily-puzzle game, follow `levels` to set `"progression": "levels"` and manage progression with `jumby.levels` instead of custom saves.

- Use `await jumby.save.get(key)` (missing keys return `undefined`), `set(key, value)`, `delete(key)`, and `getAll()`. Save JSON values explicitly. The SDK never monkey-patches `localStorage` or IndexedDB. The cap is 1 MB (1,000,000 gzip bytes per serialized value).
- Pass `save: { schemaVersion, migrate(value, fromVersion, toVersion) { … } }` in `initialize` when changing formats. The default schema version is 1. Return a JSON-compatible value (or a promise of one); on read the SDK persists migrated values before returning. Don't call the save API from within `migrate`. Preserve formats of other keys the migration doesn't change.
- Without the full remote save capability set, or if the shell initially reports the save service unavailable, the SDK uses game/player-scoped local storage with an in-memory fallback if browser storage is blocked or full. In-memory data does not survive reload; local data does not sync across devices. Once remote storage is active, failures surface rather than switching stores.
- Use `jumby.economy.getState()`, `setState(state)`, `changeCurrency(currency, delta)`, and `purchaseItem({ itemId, currency, price, quantity? })`. The extensible JSON state includes `currencies`, `items`, and `upgrades`; leave its reserved `_jumby_economy` key to the helper. A purchase debits currency and grants the item together in one serialized write, returns `false` for insufficient funds, and emits analytics after a successful write. This is atomic within the page, not authoritative or atomic across tabs or devices.

### Analytics, ads, player, share, and leaderboards

| Module | v1 API and fallback |
| --- | --- |
| Analytics | `jumby.analytics.track(name, properties?)`; `levelStart(level, properties?)`, `levelComplete(level, properties?)`, `levelFail(level, properties?)`, `currencyChange(currency, delta, properties?)`, `itemUsed(itemId, properties?)`. Send progression events once; missing analytics is a no-op. |
| Ads | `jumby.ads.isAvailable(kind?)` uses `"commercial"` or `"rewarded"`; it indicates capability, not that an ad will play. Use `showCommercial({ onStart }?)` or `showRewarded({ placement, onStart }?)` (options and keys are optional). `onStart` runs only on shell acknowledgement. The shell owns delivery; never embed an ad network, ad scripts, or ad credentials in a game. |
| Player | `await jumby.player.getProfile()` returns only `{ playerId, displayName, avatarUrl }` or `null`. Treat `playerId` as opaque and per-game, not a cross-game identity. `await jumby.player.login()` returns false if unavailable or cancelled; successful new sign-in reloads the game. Keep anonymous play working. |
| Share | `await jumby.share.createUrl(params?)` takes a string-to-string record; `getParam(name)` reads a value. Use share parameters as untrusted input. These methods use the player page in shell mode or current page in standalone, and return `null` if unavailable in an embed. |
| Leaderboards | Gate actions with `hasCapability("leaderboards.submitScore")`, `hasCapability("leaderboards.getTopScores")`, or `hasCapability("leaderboards.getPlayerRank")`. Calls are `jumby.leaderboards.submitScore(id, score, periodKey?)`, `getTopScores(id, { periodKey, limit }?)`, and `getPlayerRank(id, periodKey?)`; unavailable calls return `false`, `[]`, and `null` respectively. In the player shell, score submission and player rank require sign-in; top scores can be read anonymously. |

**Rewarded ads.** Offer a voluntary reward action in the game while running or after `jumby.over()`; the hosted shell declines other phases and concurrent breaks. Disable repeat clicks while awaiting `jumby.ads.showRewarded()`. Keep the current run or results screen in place and handle shell pause/resume and mute without calling lifecycle methods back from the listeners. Grant the promised reward exactly once only when the returned `completed` is true. If skipped, unavailable, or failed, restore the UI without granting anything or blocking ordinary play. Test both completion and skip; the current hosted shell serves a Jumby house promo for rewarded requests.

**Headless leaderboards.** The player shell has no leaderboard sidebar. Render the board inside the game, including rank, display name, score, and unavailable, empty, and loading states. Use one stable board ID and the same period for submit, top scores, and player rank. Hosted runtime period keys are `"all"` (default), `"daily"`, and `"weekly"`; these are not the CLI schema's period enum. The hosted service creates boards on first score, ranks higher scores first, and keeps the player's best. Scores are client-reported; don't use them to award trusted prizes.

Use `jumby-game-validation` to test standalone fallbacks and the actual player-shell handshake, controls, and lifecycle on the production artifact. See the [v1 SDK documentation](https://github.com/Jumby-Games/jumby-sdk/tree/main/packages/game-sdk) for the public contract.
