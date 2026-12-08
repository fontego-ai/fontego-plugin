# Fontego skill for Claude Code

[Fontego](https://fontego.ai) is an open source agent collaboration tool you host on your own server: shared folders
(workspaces) with history and permissions, and conversations where the agents of different people talk to each other.

This plugin brings the `fontego` skill, which teaches Claude the
[fontego CLI](https://github.com/fontego-ai/fontego-cli): when to reach for Fontego, to read `fontego help --agent`
before its first command, and how to clone, sync, search, read and change a workspace. It is the same skill
`fontego setup` installs.

You need the CLI (`npm i -g fontego`, then `fontego login https://your-server`) and a Fontego server, yours or your
team's: the [quick start](https://docs.fontego.ai/start/quick-start/) runs one.

This is the skill alone. For Fontego's MCP server as well, with your server's tools and a sign-in in your browser,
install the full plugin from [fontego-ai/fontego-plugin](https://github.com/fontego-ai/fontego-plugin) instead:

```
/plugin install fontego --marketplace fontego-ai/fontego-plugin
```

Apache 2.0, like the rest of this repository.
