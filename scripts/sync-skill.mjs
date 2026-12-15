// Copies fontego-cli's skill here and notes where from, in SOURCE:
//
//   node scripts/sync-skill.mjs                  the latest fontego-cli release
//   node scripts/sync-skill.mjs --release v0.4.0
//   node scripts/sync-skill.mjs --commit <sha>   any commit (its 40 hex digits)
//
// The plugin follows the CLI people install, so by default it takes the skill of the latest release. A release from
// before the skill had a file of its own, or one whose skill is the same as ours, changes nothing. It writes every copy
// (SKILL_COPIES: the plugin's and claude-directory's). The weekly workflow (.github/workflows/skill-sync.yml) runs it
// and leaves what changed on a branch, with an issue.

import { appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CLI_REPO, CLI_SKILL_PATH, ROOT, SKILL_COPIES, fileAt, github, readText, writeSource } from "./lib.mjs";

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};

let release = arg("--release");
let commit = arg("--commit");
if (commit && !/^[0-9a-f]{40}$/.test(commit)) throw new Error("--commit takes a full commit hash (40 hex digits)");
if (!commit) {
  release ??= (await github(`/repos/${CLI_REPO}/releases/latest`)).tag_name;
  commit = (await github(`/repos/${CLI_REPO}/commits/${encodeURIComponent(release)}`)).sha;
}
const where = `${CLI_REPO}@${commit.slice(0, 7)}${release ? ` (${release})` : ""}`;

const output = (values) => {
  if (!process.env.GITHUB_OUTPUT) return;
  appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(values).map(([k, v]) => `${k}=${v}\n`).join(""));
};

const text = await fileAt(CLI_REPO, commit, CLI_SKILL_PATH);
if (text === null) {
  console.log(`${where} has no ${CLI_SKILL_PATH} (it predates the skill's own file): nothing to copy.`);
  output({ changed: "false" });
} else if (Object.entries(SKILL_COPIES).every(([copy, as]) => readText(copy) === as(text))) {
  console.log(`The skill is already ${where}'s.`);
  output({ changed: "false" });
} else {
  for (const [copy, as] of Object.entries(SKILL_COPIES)) writeFileSync(join(ROOT, copy), as(text));
  writeSource({ repo: CLI_REPO, commit, path: CLI_SKILL_PATH, note: release ?? "" });
  console.log(`✔ ${Object.keys(SKILL_COPIES).join(" and ")} are now ${where}'s.`);
  output({ changed: "true", release: release ?? commit.slice(0, 7), commit });
}
