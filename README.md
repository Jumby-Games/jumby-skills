# Jumby Skills

> **Archived / Deprecated:** This repository is no longer maintained. Jumby skills are now served from the hosted catalog via MCP and the Jumby CLI:
> - **MCP:** Connect to `https://mcp.jumby.games/mcp` and use `list_skills` / `read_skill` ([MCP setup guide](https://docs.jumby.games/mcp/)).
> - **CLI:** Run `jumby skills list` and `jumby skills read <slug>` ([CLI guide](https://docs.jumby.games/cli/)).
> - **Docs:** See the [Agent Skills guide](https://docs.jumby.games/agent-skills/).

Jumby skills are Markdown instructions that help coding agents build, polish, validate, and publish browser games. Get the current skills on demand through MCP or the CLI; see the [Agent Skills guide](https://docs.jumby.games/agent-skills/). This repository holds the original public skill pack for browsing or manual installation; it is not a mirror of the hosted catalog. Installing these files does not install the CLI or SDK.

## Use the hosted skills

### MCP

Connect your agent to `https://mcp.jumby.games/mcp` and sign in to Jumby. See the [MCP setup guide](https://docs.jumby.games/mcp/) for client configuration. No skill files need to be installed.

1. Call `list_skills` to find the guide for your task.
2. Call `read_skill` with its `slug` to get the Markdown. To include supporting files, pass their paths from `referencedFiles` in the optional `files` array.

### CLI

Install the CLI using the [CLI guide](https://docs.jumby.games/cli/), then run:

```sh
jumby skills list
jumby skills read jumby-game-development
jumby skills read jumby-game-validation player-funnel.md
```

No login or game project is required. `read` takes a slug followed by any referenced file paths you want to include. Both commands accept `--json` for structured output.

### Find the right guide

The expanded bundled catalog groups guidance into four layers. Use `list_skills` or `jumby skills list` to see what's available on your server.

| Layer | Start here |
| --- | --- |
| Platform | `jumby-game-development` and `jumby-sdk-integration` for project setup and the SDK; `jumby-cli-usage` and `jumby-game-publishing` for the release workflow. |
| Renderer | `jumby-vanilla-dom-development`, `jumby-react-development`, `jumby-phaser-development`, or `jumby-pixi-development` for your stack. |
| Craft | `jumby-core-feel-and-retention` for controls, feedback, onboarding, and replay; `jumby-mobile-performance-and-audio` for frame rate, touch, and sound; `jumby-art-direction-and-3d-readability` for visual clarity, including threats and landings. |
| Quality | `jumby-game-validation` for build and player checks; `jumby-loading-and-splash`, `levels`, and `jumby-multiplayer` for specific features. |

Not sure which guide you need? Where the expanded bundle is available, open `fix-my-game` from your client's MCP prompt picker and give it a player-visible symptom, such as “the jump feels delayed on phones.” The prompt includes `jumby-skill-router`, which points to a focused guide and playtest. You can also read the router directly with `read_skill` or `jumby skills read jumby-skill-router`.

For a new game, follow the [Jumby quickstart](https://docs.jumby.games/quickstart/). The current `jumby init my-game` default is plain HTML and JavaScript with the hosted SDK and no build step. Some of the original guides below still describe the older Vite and TypeScript default; use the current CLI guide for scaffolding.

## Install the public skill pack manually

From the root of your **game project**, run the shell commands below. Set `skill_dir` to the path for your agent and repeat for another agent if needed.

| Agent | Project path | User-wide path |
| --- | --- | --- |
| Claude Code | `.claude/skills` | `$HOME/.claude/skills` |
| Cursor | `.cursor/skills` | `$HOME/.cursor/skills` |
| Codex | `.agents/skills` | `$HOME/.agents/skills` |

```sh
skill_dir=".claude/skills" # Change this to your agent's path above.
source_dir="$(mktemp -d)" &&
  git clone --depth 1 https://github.com/Jumby-Games/jumby-skills.git "$source_dir" &&
  mkdir -p "$skill_dir" &&
  cp -R "$source_dir"/skills/* "$skill_dir"/
```

To install just one skill, replace the glob with the skill folder you want (for example, `"$source_dir/skills/jumby-game-development"`). Keep each folder intact as `<skill_dir>/<skill-name>/SKILL.md`. Start a new agent session if the skills do not appear immediately, then ask it to use a skill by name, e.g., “Use `jumby-game-development` to scaffold this game.” Repeat the copy from a fresh checkout to update installed skills; this overwrites files with matching names.

## Public skill catalog

| Skill | When to use it |
| --- | --- |
| [jumby-game-development](skills/jumby-game-development/SKILL.md) | Scaffold or adapt a browser game, configure its build, and choose a renderer. |
| [jumby-sdk-integration](skills/jumby-sdk-integration/SKILL.md) | Integrate `@jumby/game-sdk`, the runtime handshake, and game lifecycle. |
| [levels](skills/levels/SKILL.md) | Build level, stage, chapter, and daily-puzzle progression with `jumby.levels`. |
| [jumby-loading-and-splash](skills/jumby-loading-and-splash/SKILL.md) | Report load progress, configure the platform splash, and hand off to a custom loader. |
| [jumby-multiplayer](skills/jumby-multiplayer/SKILL.md) | Build multiplayer rooms, invite players, handle host failover, and test in two tabs. |
| [jumby-cli-usage](skills/jumby-cli-usage/SKILL.md) | Use `@jumby/cli` to init, develop, validate, build, and publish. |
| [jumby-game-validation](skills/jumby-game-validation/SKILL.md) | Debug build, asset, and player compatibility issues before release. |
| [jumby-game-publishing](skills/jumby-game-publishing/SKILL.md) | Authenticate, release a validated game, and interpret publish status. |
| [jumby-vanilla-dom-development](skills/jumby-vanilla-dom-development/SKILL.md) | Build without a rendering framework using DOM or Canvas. |
| [jumby-react-development](skills/jumby-react-development/SKILL.md) | Wire a React UI to game state and to a stable SDK instance. |
| [jumby-phaser-development](skills/jumby-phaser-development/SKILL.md) | Integrate Phaser scenes, loading, and lifecycle. |
| [jumby-pixi-development](skills/jumby-pixi-development/SKILL.md) | Integrate PixiJS rendering, assets, and ticker behavior. |

## Repository layout

| Path | Purpose |
| --- | --- |
| [`skills/`](skills/) | One directory per public skill, with a `SKILL.md` entry point. |
| [`scripts/validate-skills.js`](scripts/validate-skills.js) | Checks the directory layout and skill format. |
| [`test/validate-skills.test.js`](test/validate-skills.test.js) | Tests the validator against valid and invalid skills. |
| [`.github/workflows/validate-skills.yml`](.github/workflows/validate-skills.yml) | Runs validation and tests on pushes and pull requests. |

## Contributing

To update this public pack, edit the relevant skill directory and open a pull request. Update the public catalog above if you add or rename a skill. Follow the [Agent Skills specification](https://agentskills.io/specification). This repository's validator checks that:

- `skills/` contains at least one directory and no loose files, and every skill directory contains a `SKILL.md` file.
- `SKILL.md` starts with a YAML mapping between `---` delimiters. The YAML must parse without errors or warnings; duplicate keys are invalid.
- `name` matches the directory name and is 1–64 characters long. Use lowercase ASCII letters and digits, with single hyphens between segments.
- `description` is a nonblank string of at most 1,024 characters. Describe what the skill does and when to use it.
- Nonblank Markdown instructions follow the frontmatter.

From the repository root, use Node.js 24 to run the same checks as CI:

```sh
npm ci
npm run lint
npm test
```

## License

[MIT](LICENSE).
