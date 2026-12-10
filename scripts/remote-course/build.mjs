// Writes public/course/remote-<tag>.json: everything the store build (frozen in scripts/remote-course/baseline-<tag>.json)
// does not already have compiled in. The native app fetches it from GitHub Pages at launch (src/lib/remote-course.ts),
// so new topics/levels (L4-L7) appear without a new App Store build.
//   node --import ./scripts/remote-course/register.mjs scripts/remote-course/build.mjs           -> write delta
//   node --import ./scripts/remote-course/register.mjs scripts/remote-course/build.mjs --freeze  -> (re)write the baseline = what the next store build ships
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const TAG = "v1";
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const baselinePath = join(root, `scripts/remote-course/baseline-${TAG}.json`);
const outPath = join(root, `public/course/remote-${TAG}.json`);

const index = (await import("@/data/course-index.json")).default;
const stats = await import("@/data/course-stats");
const sets = {
  clipReady: (await import("@/lib/clip-ready")).CLIP_READY,
  clipFirst: (await import("@/lib/clip-first")).CLIP_FIRST_STILL,
  vocabIds: (await import("@/lib/vocab-clip-ids")).VOCAB_CLIP_IDS,
  slowIds: (await import("@/lib/slow-clip-ids")).SLOW_CLIP_IDS,
  vocabLessons: (await import("@/lib/clip-id")).VOCAB_CLIP_LESSONS,
};
const records = {
  enGloss: (await import("@/lib/en-gloss")).EN_GLOSS,
  courseGloss: (await import("@/lib/course-gloss")).COURSE_GLOSS,
  studio: (await import("@/lib/studio-pack")).STUDIO_PACKS,
};
const h = (value) => createHash("sha1").update(JSON.stringify(value)).digest("base64url").slice(0, 10);

if (process.argv.includes("--freeze")) {
  const baseline = { tag: TAG, frozen: new Date().toISOString(), sets: {}, records: {} };
  for (const [name, set] of Object.entries(sets)) baseline.sets[name] = [...set].sort();
  for (const [name, rec] of Object.entries(records)) baseline.records[name] = Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, h(v)]));
  writeFileSync(baselinePath, JSON.stringify(baseline));
  console.log("baseline frozen:", baselinePath);
}
if (!existsSync(baselinePath)) throw new Error(`missing ${baselinePath}; run with --freeze for the store build`);
const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const delta = { tag: TAG, built: new Date().toISOString(), index, wordCounts: stats.WORD_COUNTS, sentenceCounts: stats.SENTENCE_COUNTS, sets: {}, records: {} };
let added = 0;
for (const [name, set] of Object.entries(sets)) {
  const have = new Set(baseline.sets[name] ?? []);
  delta.sets[name] = [...set].filter((item) => !have.has(item));
  added += delta.sets[name].length;
}
for (const [name, rec] of Object.entries(records)) {
  const have = baseline.records[name] ?? {};
  delta.records[name] = Object.fromEntries(Object.entries(rec).filter(([k, v]) => have[k] !== h(v)));
  added += Object.keys(delta.records[name]).length;
}
writeFileSync(outPath, JSON.stringify(delta));
console.log(`remote course ${TAG}: ${index.levels.length} levels, ${added} new/changed entries, ${(JSON.stringify(delta).length / 1024).toFixed(0)} KB -> ${outPath}`);
