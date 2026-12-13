---
name: jumby-cli-usage
description: Use @jumby/cli to initialize, develop, validate, build, and publish Jumby games. Use when selecting CLI commands, running a local workflow, or automating scaffolding.
---

# Use the Jumby CLI

Install the CLI using the documented npm package:

```sh
npm install -g @jumby/cli
jumby --help
```

Check `jumby <command> --help` before relying on a flag. If the package, command, or option is not available in the installed release, report that limitation rather than inventing a substitute.

| Command | Use |
| --- | --- |
| `jumby init my-game` | Scaffold a new project, then work from the generated project root. |
| `jumby init` | Run at the root of an existing project to add config and the SDK without changing game code. |
| `jumby dev` | Start the game dev server and local shell emulator. Use `jumby dev --no-shell` for standalone play in a top-level tab; test the hosted player for actual splash, ad, and mobile behavior. |
| `jumby validate` | Check config, SDK, entry point, output, assets, runtime features, and limits. Generate output with `jumby build` first if the check needs it. |
| `jumby build` | Run the configured production build and inspect the artifact and its HTML entry point. |
| `jumby publish` | Release workflow: local validation and upload to Jumby's R2 storage. Run only when the user asks to release. |

For non-interactive scaffolding, the architecture defines `--yes` and `--name`. For example, use `jumby init --yes --name my-game` if supported by that release. The default starter is minimal Vite + TypeScript. The architecture plans `--template` options `react`, `phaser`, and `pixi`; pass an option only if listed by the installed CLI. A manually added renderer can also start from the default scaffold.

Run development, build, and validation commands from the game root, where `jumby.config.json` lives. Use each command's exit status and diagnostics, not the presence of an output directory alone, to decide what succeeded. See `jumby-game-validation` for failures and `jumby-game-publishing` for authentication and release status.

For an existing project, adding the v1 SDK dependency is not integration: wire the `jumby` singleton, strict lifecycle, and shell event subscriptions using `jumby-sdk-integration`. Local sessions do not prove that shell capabilities or remote saves work. When testing against a different Jumby shell deployment, set the exact trusted `shellOrigin` in `jumby.initialize`, not a made-up CLI flag.

In `jumby.config.json`, optional `leaderboards` definitions can configure mock boards in the local shell; they do not publish leaderboard UI or set hosted ranking rules. Match the IDs to the SDK calls in the game's own leaderboard UI.

With CLI releases that support metadata sync, put `splash` in `jumby.config.json` (`mode`, `backgroundColor`, `accentColor`, `showCover`). Run `jumby validate` to check it and `jumby publish` to sync it through `PATCH /v1/games/:id`. Publish also syncs configured description, category, and tags, and attempts to upload a configured `assets.cover`. You can manage catalogue details in Studio or edit splash metadata directly through the authenticated creator API. See `jumby-loading-and-splash` and `jumby-game-publishing`.
