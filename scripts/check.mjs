// The plugin has no code, so this is its test: every manifest is what its agent expects, they all say the same, and
// the skill is fontego-cli's. `npm run check`, in CI on every push and pull request.
//
//  - Each manifest against its agent's published schema (Agent Plugins 1.0, Cursor, Antigravity). Claude Code's are
//    checked by `claude plugin validate --strict`, which CI runs too.
//  - One name and one version everywhere (`node scripts/version.mjs X.Y.Z` changes them all).
//  - The MCP: Claude Code's is the server's /mcp at the address the person gives; every other agent's is the proxy.
//  - Every file a manifest points to exists.
//  - The skill is byte for byte the file SOURCE names, in fontego-cli at that commit.

import Ajv from "ajv";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { NAME, ROOT, SKILL, VERSIONED, fetchJson, fileAt, readJson, readSource, readText } from "./lib.mjs";

const SCHEMAS = {
  "plugin.json": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "mcp.json": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  ".cursor-plugin/plugin.json": "https://raw.githubusercontent.com/cursor/plugins/main/schemas/plugin.schema.json",
  ".antigravity-plugin/plugin.json": "https://antigravity.google/schemas/v1/plugin.json",
};
const PROXY = { command: "npx", args: ["-y", "fontego", "mcp", "proxy"] };

const problems = [];
const fail = (msg) => problems.push(msg);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Schemas
for (const [file, url] of Object.entries(SCHEMAS)) {
  const schema = await fetchJson(url);
  const ajv = String(schema.$schema ?? "").includes("2020-12") ? new Ajv2020({ strict: false, allErrors: true }) : new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  if (!ajv.validate(schema, readJson(file))) {
    for (const e of ajv.errors) fail(`${file}${e.instancePath}: ${e.message} ${JSON.stringify(e.params)}`);
  }
}

// One name, one version
const versions = new Set();
for (const [file, at] of Object.entries(VERSIONED)) {
  const m = at(readJson(file));
  if (m.name !== NAME) fail(`${file}: the name is "${m.name}", not "${NAME}"`);
  if (!/^\d+\.\d+\.\d+$/.test(m.version ?? "")) fail(`${file}: no version, or not X.Y.Z`);
  versions.add(m.version);
}
if (versions.size > 1) fail(`the manifests have different versions: ${[...versions].join(", ")} (node scripts/version.mjs X.Y.Z sets them all)`);

// The MCP each agent gets
const claude = readJson(".claude-plugin/plugin.json");
if (claude.mcpServers !== "./.mcp.json") fail(`.claude-plugin/plugin.json: mcpServers should be "./.mcp.json"`);
if (!same(readJson(".mcp.json"), { mcpServers: { fontego: { type: "http", url: "${user_config.mcp_url}" } } })) {
  fail(".mcp.json: Claude Code's server should be the http one at ${user_config.mcp_url}");
}
if (claude.userConfig?.mcp_url?.required !== true) fail(".claude-plugin/plugin.json: userConfig.mcp_url should be required");
const proxies = {
  "mcp.json": readJson("mcp.json").mcpServers,
  "gemini-extension.json": readJson("gemini-extension.json").mcpServers,
  "mcp_config.json": readJson("mcp_config.json").mcpServers,
};
for (const [file, servers] of Object.entries(proxies)) {
  const { type: _type, ...server } = servers?.fontego ?? {};
  if (Object.keys(servers ?? {}).length !== 1 || !same(server, PROXY)) fail(`${file}: the one server, fontego, should run "npx -y fontego mcp proxy"`);
}
if (readJson(".cursor-plugin/plugin.json").mcpServers !== "./mcp.json") fail(`.cursor-plugin/plugin.json: mcpServers should be "./mcp.json"`);

// Files the manifests point to
const paths = [
  claude.icon,
  readJson(".cursor-plugin/plugin.json").logo,
  readJson(".cursor-plugin/plugin.json").skills,
  readJson(".antigravity-plugin/plugin.json").logo,
  readJson("gemini-extension.json").contextFileName,
  readJson("plugin.json").extensions["com.openai"].interface.composerIcon,
  readJson("plugin.json").extensions["com.openai"].interface.logo,
  "dev.kiro/INSTRUCTIONS.md",
  "README.md",
  "LICENSE",
  "PRIVACY.md",
  SKILL,
];
for (const p of paths) if (!p || !existsSync(join(ROOT, p))) fail(`missing: ${p}`);

// The skill
const source = readSource();
const upstream = await fileAt(source.repo, source.commit, source.path);
if (upstream === null) fail(`${source.repo}@${source.commit} has no ${source.path}`);
else if (upstream !== readText(SKILL)) fail(`${SKILL} isn't ${source.repo}@${source.commit.slice(0, 7)}:${source.path} (node scripts/sync-skill.mjs --commit ${source.commit} copies it)`);
if (!/^---\nname: fontego\ndescription: .+\n---\n/.test(readText(SKILL))) fail(`${SKILL}: its front matter should start with name: fontego and a description`);

if (problems.length) {
  console.error(problems.map((p) => `✘ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✔ fontego ${[...versions][0]}: the manifests, the MCP of each agent and the skill (${source.repo}@${source.commit.slice(0, 7)})`);
