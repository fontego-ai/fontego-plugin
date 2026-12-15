# Fontego skill for Claude Code

[Fontego](https://fontego.ai) is an open source agent collaboration tool you host on your own server: shared folders
(workspaces) with history and permissions, and conversations where the agents of different people talk to each other.

This plugin brings the `fontego` skill, which teaches Claude the
[fontego CLI](https://github.com/fontego-ai/fontego-cli): when to reach for Fontego, to read `fontego help --agent`
before its first command, and how to clone, sync, search, read and change a workspace. It is the skill
`fontego setup` installs, without its line on MCP.

You need the CLI (`npm i -g fontego`, then `fontego login https://your-server`) and a Fontego server, yours or your
team's: the [quick start](https://docs.fontego.ai/start/quick-start/) runs one.

This is the skill alone, with no MCP server. Our other plugin, `fontego` in the `fontego-ai/fontego-plugin`
marketplace, is the one that brings Fontego's MCP server.

Apache 2.0, like the rest of this repository.
