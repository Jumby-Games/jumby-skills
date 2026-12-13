---
name: jumby-game-publishing
description: Publish a validated Jumby browser game through @jumby/cli and interpret upload, validation, and publication states. Use when preparing a release, checking creator access, or investigating publish status.
---

# Publish a Jumby game

1. Verify that the production artifact includes the v1 SDK, uses the assigned game ID, and does not contain third-party ad integrations. Run `jumby build` and `jumby validate`, then follow `jumby-game-validation` to confirm shell-mode initialization, the strict lifecycle, and pause/resume and mute. For optional features the game uses, confirm it plays when shell capabilities are missing. Verify that Jumby progress uses the versioned `jumby.save` API or the economy helper. Do not treat standalone play or missing shell validation as a pass.
2. For an authorized release, verify the target game in the project configuration and check the current creator identity with `jumby whoami`. Use `jumby login` if needed. Keep CLI authentication and storage credentials out of source, browser bundles, logs, and chat.
3. From the game root, run `jumby publish`. The v1 architecture specifies CLI publishing with local validation and direct artifact upload to Cloudflare R2; use the CLI, not a manual upload or dashboard publish. The PRD's server-side build processing is not required by the v1 decision.
4. Read the status returned by the CLI. The architecture models the states `uploaded`, `validating`, and `published`; it does not guarantee that each intermediate state is visible in every release. An upload is not publication. Confirm `published` before reporting a released game, and include any release identifier or play URL that the CLI or Jumby Studio provides. Use the CLI's documented status output or build history in Studio; do not invent a polling command.
5. If publishing fails, use the reported stage to distinguish local validation/build errors from authentication, upload, or platform status issues. Before retrying an interrupted upload, check whether it already created a build. Fix defects in source and publish a new validated build rather than modifying an immutable release.

## Set catalogue and splash metadata

- In the game's Jumby Studio details, set a concise description (up to 1,000 characters), a category, and up to 10 tags of up to 24 characters each. These are game-record fields, not inferred from the game bundle.
- Prepare a **512 × 512 square cover** for catalogue tiles and the optional platform splash cover. Upload it in Studio as JPEG, PNG, or WebP, at most 5 MB. The upload checks file type and size, not dimensions; check the crop and dimensions before uploading. Keep key artwork readable at thumbnail size.
- With CLI releases that support metadata sync, configure `splash` in `jumby.config.json` and run `jumby validate` before publishing. `jumby publish` syncs configured splash and catalogue metadata through `PATCH /v1/games/:id` and attempts to upload `assets.cover`, if set. You can also edit the splash on the game's Studio record directly through the same authenticated PATCH API. See `jumby-loading-and-splash` for exact keys and defaults.
- Verify the saved catalogue entry, cover, and splash in the hosted player. Also confirm the mobile stage has no page scrollbars and the game's own leaderboard and rewarded action, if present, work inside the iframe.
