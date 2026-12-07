# Privacy

The Fontego plugin is a set of files that tell your agent where Fontego's MCP server is and how to use Fontego. It
has no code of its own that runs, collects nothing, and sends nothing to the Fontego project or to anyone else.

- **Your agent talks only to the Fontego server you give it:** the address you enter in Claude Code, or the one the
  `fontego` CLI is signed in to. That server is run by you or your team, and what it keeps (your account, your
  workspaces, a log of what each person and agent did) is governed by whoever runs it.
- **Signing in** happens in your browser, on that server's own page. In Claude Code, the agent keeps the token the
  server gives it; with the CLI, the token stays in the CLI's configuration on your computer.
- **`npx -y fontego`** downloads the `fontego` CLI from npm (registry.npmjs.org), under npm's own terms. The CLI only
  talks to the Fontego servers you sign in to.
- **Your agent's provider** (Anthropic, OpenAI, GitHub, Google, Cursor…) sees what the Fontego tools return, as with
  any tool: what you let it reach on your server becomes part of your conversation with it.

Questions: hello@fontego.ai.
