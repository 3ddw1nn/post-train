// nextQueueSlot must not skip the 23h day when clocks go forward.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const load = (file, stubs = {}) => {
  const src = readFileSync(new URL(`../lib/${file}`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  new Function("exports", "require", outputText)(exports, (id) => stubs[id]);
  return exports;
};

let days;
const { nextQueueSlot } = load("queue.ts", {
  "./tz": load("tz.ts"),
  "./db": { convexQuery: async (ref) => (ref === "slots" ? [{ id: 1, time_local: "09:00", days }] : false) },
  "@/convex/_generated/api": { api: { queue: { slotsForWorkspace: "slots", slotOccupied: "occupied" } } },
});
const next = async (d, after) => ((days = d), (await nextQueueSlot("w", "America/Los_Angeles", new Date(after))).toISOString());

// Sat Mar 7 2026 23:30 PST -> Sunday 9am PDT, not Monday or the next Sunday.
assert.equal(await next("1111111", "2026-03-08T07:30:00Z"), "2026-03-08T16:00:00.000Z");
assert.equal(await next("0000001", "2026-03-08T07:30:00Z"), "2026-03-08T16:00:00.000Z");
// Sat Oct 31 2026 23:30 PDT -> Sunday 9am PST (25h day).
assert.equal(await next("1111111", "2026-11-01T06:30:00Z"), "2026-11-01T17:00:00.000Z");
// Ordinary day: today's slot if still ahead, otherwise tomorrow's.
assert.equal(await next("1111111", "2026-01-07T16:00:00Z"), "2026-01-07T17:00:00.000Z");
assert.equal(await next("1111111", "2026-01-07T18:00:00Z"), "2026-01-08T17:00:00.000Z");
console.log("queue DST ok");
