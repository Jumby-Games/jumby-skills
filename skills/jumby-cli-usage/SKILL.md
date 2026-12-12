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
| `jumby dev` | Start local development in the compatible runtime; test SDK behavior and gameplay. |
| `jumby validate` | Check config, SDK, entry point, output, assets, runtime features, and limits. Generate output first if the check needs it. |
| `jumby build` | Run the configured production build and inspect the artifact and its HTML entry point. |
| `jumby publish` | Release workflow: local validation and upload to Jumby's R2 storage. Run only when the user asks to release. |

For non-interactive scaffolding, the architecture defines `--yes` and `--name`. For example, use `jumby init --yes --name my-game` if supported by that release. The default starter is minimal Vite + TypeScript. The architecture plans `--template` options `react`, `phaser`, and `pixi`; pass an option only if listed by the installed CLI. A manually added renderer can also start from the default scaffold.

Run development, build, and validation commands from the game root, where `jumby.config.json` lives. Use each command's exit status and diagnostics, not the presence of an output directory alone, to decide what succeeded. See `jumby-game-validation` for failures and `jumby-game-publishing` for authentication and release status.
