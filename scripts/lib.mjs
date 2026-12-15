// What the checks, the version bump and the skill sync share: the manifests, and where the skill comes from.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ROOT = join(import.meta.dirname, "..");
export const NAME = "fontego";

/** Every manifest that carries the plugin's version, and how to reach it */
export const VERSIONED = {
  "plugin.json": (m) => m,
  ".claude-plugin/plugin.json": (m) => m,
  ".claude-plugin/marketplace.json": (m) => m.plugins[0],
  ".cursor-plugin/plugin.json": (m) => m,
  "gemini-extension.json": (m) => m,
  ".antigravity-plugin/plugin.json": (m) => m,
  "claude-directory/.claude-plugin/plugin.json": (m) => m,
};

/**
 * The same plugin for Claude Code with the skill alone, for claude.ai's plugin directory: a folder with only the files
 * its portal takes from a publisher that isn't verified, and no MCP, since the portal wants a fixed public URL
 */
export const DIRECTORY = "claude-directory";
export const DIRECTORY_FILES = [
  ".claude-plugin/icon.png",
  ".claude-plugin/plugin.json",
  "LICENSE",
  "README.md",
  "skills/fontego/SKILL.md",
];

/** The skill: a copy of fontego-cli's, from the commit SOURCE names */
export const SKILL = "skills/fontego/SKILL.md";
/**
 * The directory folder's skill is the same without the sentence that sets up Fontego's MCP: the portal refuses a plugin
 * whose text has Claude or the user add a server the plugin doesn't declare ("Plugin text adds a server the plugin does
 * not declare")
 */
const ADDS_MCP = " `fontego mcp add` connects the agents on this machine.";
export function directorySkill(text) {
  const out = text.replace(ADDS_MCP, "");
  if (out.includes("mcp add")) throw new Error(`the skill still says "mcp add" for ${DIRECTORY}/: put its new wording in ADDS_MCP (scripts/lib.mjs)`);
  return out;
}
/** Every copy of it, all written by scripts/sync-skill.mjs, with what each one changes: path → text */
export const SKILL_COPIES = { [SKILL]: (text) => text, [`${DIRECTORY}/${SKILL}`]: directorySkill };
export const SKILL_SOURCE_FILE = "skills/fontego/SOURCE";
export const CLI_REPO = "fontego-ai/fontego-cli";
export const CLI_SKILL_PATH = "cli/src/skills/fontego/SKILL.md";
const SOURCE_RE = /^([\w.-]+\/[\w.-]+)@([0-9a-f]{40}) (\S+)(?: \((.+)\))?$/;

export function readText(path) {
  return readFileSync(join(ROOT, path), "utf8");
}

export function readJson(path) {
  return JSON.parse(readText(path));
}

export function writeJson(path, value) {
  writeFileSync(join(ROOT, path), `${JSON.stringify(value, null, 2)}\n`);
}

/** SOURCE is one line: `fontego-ai/fontego-cli@<commit> cli/src/skills/fontego/SKILL.md (<release or note>)` */
export function readSource() {
  const line = readText(SKILL_SOURCE_FILE).trim();
  const m = SOURCE_RE.exec(line);
  if (!m) throw new Error(`${SKILL_SOURCE_FILE} should read "${CLI_REPO}@<40-hex commit> ${CLI_SKILL_PATH} (note)", not "${line}"`);
  return { repo: m[1], commit: m[2], path: m[3], note: m[4] ?? "" };
}

export function writeSource({ repo, commit, path, note }) {
  writeFileSync(join(ROOT, SKILL_SOURCE_FILE), `${repo}@${commit} ${path}${note ? ` (${note})` : ""}\n`);
}

const HEADERS = { "user-agent": "fontego-plugin-checks" };

/** A file of a public GitHub repository at a commit, or null when it isn't there */
export async function fileAt(repo, commit, path) {
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/${commit}/${path}`, { headers: HEADERS });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${repo}@${commit}:${path}`);
  return await res.text();
}

/** GitHub's REST API, with the workflow's token when there is one */
export async function github(path) {
  const headers = { ...HEADERS, accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${path}`);
  return await res.json();
}

export async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return await res.json();
}
