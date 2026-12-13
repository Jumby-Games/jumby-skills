---
name: jumby-multiplayer
description: Build a 2–8 player Jumby browser game with room invites, quick match, host-authoritative gameplay, bot fallback, and local two-tab testing. Use when adding multiplayer to a Jumby game.
---

# Build a Jumby multiplayer game

Use a v1 SDK build that exposes `jumby.multiplayer` and a multiplayer-enabled player shell for hosted play. The contract comes from [Jumby SDK PR #4](https://github.com/Jumby-Games/jumby-sdk/pull/4) and [Jumby Core PR #14](https://github.com/Jumby-Games/jumby-core/pull/14).

## Rooms and invites

Initialize the SDK as usual before entering a room. Treat the playable lobby as ready, not as the start of a round. Call `jumby.start()` when the first round actually starts.

| Call | Use |
| --- | --- |
| `jumby.multiplayer.createRoom({ maxPlayers, isPublic, metadata })` | Create a room. The options object and all fields are optional. Rooms default to four seats and are private unless `isPublic: true`. |
| `jumby.multiplayer.joinRoom(codeOrRoomId)` | Join with the room's code or ID. Private rooms can still be joined by invite; they aren't listed. |
| `jumby.multiplayer.quickMatch({ maxPlayers, metadata, mode })` | Join an open public room or create one if no room matches. Options are optional. Hosted matchmaking filters by capacity and mode when specified. `mode` is shorthand for `metadata.mode`; don't set conflicting values. |
| `jumby.multiplayer.listRooms()` | Discover open public rooms. The SDK's listing type has `id`, `code`, `playerCount`, `maxPlayers`, and `metadata`. |

For a 2–8 player game, pass the intended seat count explicitly and enforce your game's minimum and maximum in the lobby. These are game design limits, not the maximum of the hosted API, which accepts 2–16 seats. Keep room metadata small, JSON-compatible, and free of secrets.

After a room call succeeds, show `room.shareUrl` as the copyable invite and `room.code` for manual entry. Read invites with `await jumby.share.getParam("room")` and pass the returned code to `joinRoom(code)`. Don't pass the whole invite URL or construct the hosted invite from the iframe's URL.

In the shell, gate each action with its corresponding capability, such as `jumby.hasCapability("multiplayer.quickMatch")`. Missing capabilities can return `null` for room entry or `[]` for discovery. Also catch rejected requests (for example, room full, locked, not found, or transport unavailable), show a recovery action, and leave solo play usable. Verify hosted discovery with a nonempty public lobby before relying on it: the referenced Core implementation returns listing IDs as `roomId`, while the SDK expects `id` and a `metadata` object. Keep code invites and quick match available if discovery fails.

## Run the simulation on the host client

1. Use `room.players`, `room.selfId`, and `room.onPlayersChange((players) => …)` to render the lobby. Publish local lobby flags with `room.setPlayerState({ ready: true })`; don't treat another player's state as an authoritative game result.
2. Non-host clients send intents, not outcomes. Use `room.sendTo(hostId, "input", payload)`, where `hostId` comes from the current roster or host-change event. Broadcast to other players with `room.send(event, payload)`. In `room.onMessage((event, payload, fromPlayerId) => …)`, check the event shape, sender, and sequence or turn before accepting input. Apply the host's own input locally; broadcast does not echo to its sender.
3. Only the current host advances the simulation. Check `room.isHost` before each authoritative update. Publish a compact checkpoint with `room.setState(patch)` and reconcile views with `room.onStateChange((state, patch) => …)`. Patches shallow-merge; replace an entire nested field when it changes. Keep JSON frames under 4 KiB and the accumulated room state under 32 KiB. For live updates, prefer small snapshots at a bounded rate; if sent as messages, accept authoritative snapshots only from the current host.
4. Bind `room.onHostChange((newHostId, amIHost) => …)` before play. Stop the old host loop and retarget inputs on a change. The promoted client restores the last checkpoint from `room.state` (include round, tick/turn, and any seed needed to resume), then starts exactly one simulation loop. Peers discard stale gameplay messages from the old host. The relay does not enforce host-only writes to shared state, and `onStateChange` doesn't identify the writer; this authority is a game convention, not cheat prevention or proof for ranked rewards.
5. If a round does not allow late joins, the hosted room's host can call `room.lock()` to close entry to new players. Use `room.onDisconnect((reason) => …)` to stop simulation and input sends and show reconnection status. Hosted connections retry transient disconnects for up to ten seconds; a reconnect refreshes snapshots and calls state and player listeners even if the host did not change. Reconcile before resuming and check `room.isHost` again. Outgoing actions aren't queued during the outage. Unsubscribe room listeners and call `room.leave()` when exiting the lobby or match.

## Start a bot match after five seconds of low traffic

The SDK does not enqueue players for five seconds, create bots, or manage bot seats. Implement the fallback in the game:

1. After a successful `quickMatch()`, show a waiting lobby. If the host is starting a new lobby, set a five-second deadline; joining an existing waiting lobby doesn't reset it. Keep the deadline and lobby phase in the checkpoint so a promoted host can continue the same wait.
2. Start immediately if the game's human-player target is reached. At the deadline, re-read `room.players`, `room.isHost`, and the lobby phase. Only the current host fills seats still needed for the round, up to the game capacity, then transitions out of the waiting phase. Run bot decisions through the same simulator input path as human inputs; bots are not SDK room participants.
3. Cancel the timer on round start, disconnect, or exit, and re-evaluate it on host handoff. Prevent double starts on simultaneous joins and timeout; if you lock the lobby, still reconcile any arrivals around the transition. If room entry is unavailable, offer an explicitly offline bot match instead.

## Test locally and in the player

Open two top-level tabs at the **same localhost origin (including port)** with the same initialized game ID. Use the game URL, not the embedded CLI shell. In a browser with `BroadcastChannel`, standalone mode supplies the local transport with no backend. It will not connect different browsers or devices.

- In tab A, create a public room and copy the invite. In tab B, check discovery, open the invite or enter the code, and verify that both tabs agree on the roster and simulation state. Repeat with a private room: it should accept its invite without appearing in discovery.
- Leave or navigate away from the host tab. The second tab should receive `onHostChange`, retain the last checkpoint, and continue as host without a second simulation loop.
- Test quick match with one tab to exercise the five-second bot fallback, then have a second human join before the deadline to confirm no unnecessary bot is added. Local quick match checks discovered rooms but does not apply the hosted capacity or mode filter; test those cases in the hosted shell separately.
- In the hosted player, verify invites, disconnect and reconnect behavior, and host failover with two separate browser sessions. Do not use successful standalone testing as proof that hosted WebSocket play works.
