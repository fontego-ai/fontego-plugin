# Contributing

Issues and pull requests are welcome. Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). A
security flaw goes privately, never in an issue: see [SECURITY.md](SECURITY.md).

- **The skill isn't edited here.** `skills/fontego/SKILL.md` and `claude-directory/skills/fontego/SKILL.md` are copies
  of fontego-cli's (`cli/src/skills/fontego/SKILL.md`), which is also what `fontego setup` installs: change it in
  [fontego-cli](https://github.com/fontego-ai/fontego-cli).
- **A change to one agent's files** says which agent and version it was tested with.
- **Check before you push:** `npm ci && npm run check`, and `claude plugin validate --strict .` and
  `claude plugin validate --strict claude-directory` if you have Claude Code.

`AGENTS.md` explains how the repository is laid out and released.

## The contributor agreement

Before your first contribution is merged, you accept the Fontego Contributor License Agreement ([CLA.md](CLA.md)).
Until there is a bot that asks for it, you do it by posting this comment on your first pull request, as you:

> I have read the Fontego Contributor License Agreement (CLA.md) and I accept it.

A pull request isn't merged until its author has posted it. You only do it once. Your contribution stays yours: you
give Fontego a license to use it, and you can use it for anything else.

## License

What you contribute is published under this repository's license, the Apache License 2.0 (`LICENSE`).
