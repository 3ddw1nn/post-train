// Check that generic record lookups stay indexed — run with `npm run check:indexes`.
//
// records.ts answers any {table, filters} lookup. Without a matching index that is
// a read of the whole table, which is how every dashboard page used to load. This
// finds each filtered findRecord/listRecords/patchRecords/deleteRecords call in the
// app and fails if its table has no index for any of its filters.
import { createRequire } from "module";
import { readFileSync, globSync } from "node:fs";
const require = createRequire(import.meta.url);
const { pickIndex } = require("../node_modules/.cache/checks/convex/pickIndex.js");
const schema = require("../node_modules/.cache/checks/convex/schema.js").default;
let pass = 0, fail = 0;
const ok = (label, cond) => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${label}`); };

const indexes = [
  { indexDescriptor: "a", fields: ["a"] },
  { indexDescriptor: "a_b", fields: ["a", "b"] },
  { indexDescriptor: "a_b_c", fields: ["a", "b", "c"] },
];
ok("prefers the longest fully matched index", pickIndex(indexes, { a: 1, b: 2 })?.indexDescriptor === "a_b");
ok("skips partially matched indexes", pickIndex(indexes, { a: 1 })?.indexDescriptor === "a");
ok("null is a real filter value", pickIndex(indexes, { a: null })?.indexDescriptor === "a");
ok("no filters means a scan", pickIndex(indexes, {}) === null);

const CALL = /\b(?:findRecord|listRecords|patchRecords|deleteRecords)(?:<[^(]*>)?\(\s*"(\w+)",\s*\{([^}]*)\}/g;
const calls = new Set();
for (const file of globSync("{app,components,lib}/**/*.{ts,tsx}")) {
  for (const [, table, body] of readFileSync(file, "utf8").matchAll(CALL)) {
    calls.add(`${table}: ${body.split(",").map((part) => part.split(":")[0].trim()).filter(Boolean).join(", ")}`);
  }
}
ok("found the app's filtered lookups", calls.size > 10);
for (const call of [...calls].sort()) {
  const [table, fields] = call.split(": ");
  const filters = Object.fromEntries(fields.split(", ").map((field) => [field, 1]));
  ok(call, pickIndex(schema.tables[table][" indexes"](), filters) !== null);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
