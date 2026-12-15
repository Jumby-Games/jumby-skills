# Jumby Skills

Official Jumby agent skills for creating, integrating, validating, and publishing browser games with Claude Code, Cursor, and Codex. Skills are instructions for your coding agent; they do not install the Jumby CLI or SDK.

## Install from GitHub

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

## Skill catalog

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

The guides use the [v1 `@jumby/game-sdk` contract](https://github.com/Jumby-Games/jumby-sdk/tree/main/packages/game-sdk) and the Jumby player shell. For project config and template options, follow the generated config and the installed CLI's help output.

## Contributing

Put each skill in `skills/<skill-name>/SKILL.md`. Use YAML frontmatter with a `name` matching the directory, a nonempty `description` that tells agents when to use it, and Markdown instructions after the frontmatter. See the [Agent Skills specification](https://agentskills.io/specification). Use Node.js 24 to run the same checks as CI:

```sh
npm ci
npm run lint
npm test
```

Licensed under the [MIT License](LICENSE).
