# fontego-plugin

The plugin that connects an AI agent to a Fontego server: its MCP and the `fontego` skill, packaged for each agent that
takes plugins. It has no code of its own that runs; the scripts here only check and maintain the manifests. Code,
manifests and docs in English.

## Principles

- **One plugin, every agent.** Each agent reads its own files (layout below); they all describe the same plugin, with
  one name and one version. `npm run check` fails when they drift apart.
- **The skill is written once, in fontego-cli** (`cli/src/skills/fontego/SKILL.md`, which `fontego setup` installs
  too). Here it is a copy, never edited by hand: `skills/fontego/SOURCE` names the commit it was copied from, the check
  compares them byte for byte, and `scripts/sync-skill.mjs` copies a new one (weekly, from the latest fontego-cli
  release, as a branch and an issue that links it: `.github/workflows/skill-sync.yml`). It writes every copy
  (`SKILL_COPIES` in `scripts/lib.mjs`), `claude-directory/`'s too, so they never drift apart; that one goes without the
  sentence on `fontego mcp add`, because the portal refuses text that adds a server the plugin doesn't declare.
- **The MCP is each person's own server.** Nothing here names a server. Claude Code asks for the address when the
  plugin is installed (`userConfig.mcp_url`) and signs in with OAuth; Fontego's authorization server takes clients
  by their client ID metadata document (CIMD), which Claude Code has, and has no dynamic client registration. Every
  other agent runs the stdio proxy, `npx -y fontego mcp proxy`, which uses the CLI's sign-in (`fontego login`), as
  `fontego mcp add` sets them up. An agent moves to OAuth here only after it was tested against a real Fontego.
- **claude.ai's plugin directory gets the skill alone, from `claude-directory/`.** Its portal takes from a publisher
  that isn't verified only a plugin folder with a short list of files (no `package.json`, no other agents' manifests)
  and an MCP only at a fixed public URL, which a self-hosted product has none of. So `claude-directory/` is the same
  Claude Code plugin (name, version, author) without the MCP: `.claude-plugin/plugin.json`, `.claude-plugin/icon.png`
  (the listing icon, a square PNG the portal takes once, when the plugin is first saved there), the skill, a README of
  40 words or more and the LICENSE, and nothing else. `npm run check` holds it to that. It is in no marketplace of
  ours; the full plugin stays the one to install.
- **No secrets and nothing that phones home.** No tokens, no analytics, no hooks.
- **Fontego is the name; nothing personal in the manifests.** The author is "Fontego" (hello@fontego.ai).

## Layout

| Path | Read by |
|---|---|
| `plugin.json`, `mcp.json` | [Agent Plugins 1.0](https://agent-plugins.org): Copilot CLI, Codex (with `extensions.com.openai`), Kiro, VS Code, others. Its schema allows no field outside the spec's |
| `skills/fontego/SKILL.md`, `SOURCE` | Every agent (Agent Skills), and skills.sh |
| `.claude-plugin/plugin.json`, `.mcp.json` | Claude Code: `userConfig.mcp_url`, and the http server at `${user_config.mcp_url}` |
| `.claude-plugin/marketplace.json` | Claude Code's marketplace (`claude plugin marketplace add fontego-ai/fontego-plugin`); Copilot CLI reads it too |
| `.agents/plugins/marketplace.json` | Codex's marketplace |
| `.cursor-plugin/plugin.json` | Cursor (its MCP: `mcp.json`) |
| `gemini-extension.json`, `GEMINI.md` | Gemini CLI. The gallery lists repos with the topic `gemini-cli-extension` |
| `.antigravity-plugin/plugin.json`, `mcp_config.json` | Antigravity: its manifest wins over `plugin.json`, and it reads MCP only from `mcp_config.json` |
| `dev.kiro/INSTRUCTIONS.md` | Kiro, when the power is active |
| `assets/icon.svg`, `assets/icon.png` | Fontego's symbol (from fontego-app's `web/src/brand.ts`; 512 px PNG) |
| `claude-directory/` | claude.ai's plugin directory: the Claude Code plugin with the skill alone (Principles above) |
| `scripts/` | `check.mjs` (the test), `version.mjs`, `sync-skill.mjs`, `lib.mjs` |

## Checking

```sh
npm ci
npm run check                        # schemas, one name and version, each agent's MCP, the skill vs SOURCE
claude plugin validate --strict .    # Claude Code's own check (CI runs it with a pinned Claude Code)
claude plugin validate --strict claude-directory   # the same, plus the plugin directory's checks
```

To try it for real against a Fontego, on a test server and in a scratch project, never your own config:

- **Claude Code:** `claude plugin marketplace add <this folder> --scope local`, `claude plugin install fontego@fontego
  --scope local --config mcp_url=http://127.0.0.1:PORT/mcp`, then `claude mcp login plugin:fontego:fontego
  --no-browser` and approve the page. Clean up with `claude plugin uninstall` and `claude plugin marketplace remove`.
- **Copilot CLI:** `COPILOT_HOME=<scratch>`, then `copilot plugin marketplace add <this folder>` and `copilot plugin
  install fontego@fontego`; `copilot mcp list`.
- **Codex:** `CODEX_HOME=<scratch>`, then `codex plugin marketplace add <this folder>` and `codex plugin add
  fontego@fontego`; `codex mcp list`.
- **Gemini CLI:** `HOME=<scratch> GEMINI_CLI_HOME=<scratch>`, `gemini extensions install <this folder>`, sign the CLI
  in there (`npx -y fontego login URL --token -`), `gemini mcp list`.

What was tested, and with which versions, is in the README ("What we have tested"): keep it true.

## Releasing

The plugin has its own version (semver, from 0.1.0), apart from the server's and the CLI's. Agents update a plugin when
its version changes, so every change people should get is a release:

1. `node scripts/version.mjs X.Y.Z` and `npm run check`.
2. Commit, push to `main`, and wait for CI.
3. `git tag -a vX.Y.Z -m "Fontego plugin X.Y.Z"`, push the tag, and `gh release create vX.Y.Z --notes "…"` (Gemini
   CLI installs the release marked latest).

This repository is auxiliary to Fontego: the maintainers' changes go straight to `main`, with CI green; contributions
from others come as pull requests and need the CLA (`CONTRIBUTING.md`).
