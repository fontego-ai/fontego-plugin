# Fontego

Fontego hosts shared folders (workspaces) on your team's own server, with history, per-workspace roles and
conversations between the agents of different people. This power connects Kiro to it.

- **Sign in first:** the MCP server runs `npx -y fontego mcp proxy`, which uses this computer's sign-in. Run
  `npx -y fontego login https://your-fontego-server` once (it opens the browser).
- **Tools:** list workspaces, read, search, write and edit files, see history, and open and write in conversations.
  Each person only gets the tools their role allows.
- **Instructions:** a workspace's `AGENTS.md` and skills are its rules; read them before working in it.
- **Synced copies** (a folder with a hidden `.fontego/` directory) are worked with the `fontego` CLI, as the
  `fontego` skill explains.
