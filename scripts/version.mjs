// Sets the plugin's version in every manifest: `node scripts/version.mjs 0.2.0`. Agents update a plugin when its
// version changes, so a release bumps it, then tags v<version> (see AGENTS.md, "Releasing").

import { VERSIONED, readJson, writeJson } from "./lib.mjs";

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error("usage: node scripts/version.mjs X.Y.Z");
  process.exit(2);
}
for (const [file, at] of Object.entries(VERSIONED)) {
  const m = readJson(file);
  at(m).version = version;
  writeJson(file, m);
}
console.log(`✔ ${version} in ${Object.keys(VERSIONED).join(", ")}`);
