// Check that no Convex function is public without the server secret — run with
// `npm run check:convex-lock`. Only convex/secured.ts may import Convex's own public
// builders; everything else gets `query` and `mutation` from there.
import { readFileSync, globSync } from "node:fs";
const PUBLIC = /\b(query|mutation|action|httpAction)(Generic)?\b/;
const IMPORT = /import\s+(type\s+)?(\{[^}]*\}|\*\s+as\s+\w+)\s+from\s+["'](?:convex\/server|\.\/_generated\/server)["']/g;
const files = globSync("convex/**/*.ts").filter((f) => !f.includes("_generated") && !f.endsWith("secured.ts"));
const bad = files.filter((file) =>
  [...readFileSync(file, "utf8").matchAll(IMPORT)].some(([, type, names]) => !type && (names.startsWith("*") || PUBLIC.test(names)))
);
for (const file of bad) console.log(`FAIL  ${file} imports a public builder; use ./secured instead`);
console.log(bad.length || !files.length ? "convex lock: failed" : `PASS  ${files.length} Convex files use only locked builders`);
process.exit(bad.length || !files.length ? 1 : 0);
