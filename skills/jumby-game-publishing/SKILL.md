---
name: jumby-game-publishing
description: Publish a validated Jumby browser game through @jumby/cli and interpret upload, validation, and publication states. Use when preparing a release, checking creator access, or investigating publish status.
---

# Publish a Jumby game

1. Verify that the game has the mandatory SDK wired up and that the production artifact passes local checks. Run `jumby build` and `jumby validate` and exercise the artifact in the test runtime using `jumby-game-validation`. Do not treat missing runtime validation as a pass.
2. For an authorized release, verify the target game in the project configuration and check the current creator identity with `jumby whoami`. Use `jumby login` if needed. Keep CLI authentication and storage credentials out of source, browser bundles, logs, and chat.
3. From the game root, run `jumby publish`. The v1 architecture specifies CLI publishing with local validation and direct artifact upload to Cloudflare R2; use the CLI, not a manual upload or dashboard publish. The PRD's server-side build processing is not required by the v1 decision.
4. Read the status returned by the CLI. The architecture models the states `uploaded`, `validating`, and `published`; it does not guarantee that each intermediate state is visible in every release. An upload is not publication. Confirm `published` before reporting a released game, and include any release identifier or play URL that the CLI or Jumby Studio provides. Use the CLI's documented status output or build history in Studio; do not invent a polling command.
5. If publishing fails, use the reported stage to distinguish local validation/build errors from authentication, upload, or platform status issues. Before retrying an interrupted upload, check whether it already created a build. Fix defects in source and publish a new validated build rather than modifying an immutable release.
