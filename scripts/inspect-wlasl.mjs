import fs from "node:fs";
import path from "node:path";

const sourcePath = path.resolve("WLASL_v0.3.json");
const outputPath = path.resolve("data/wlasl-summary.json");

const raw = fs.readFileSync(sourcePath, "utf8");
const data = JSON.parse(raw);

const entryFields = [...new Set(data.flatMap((entry) => Object.keys(entry)))];
const instanceFields = [
  ...new Set(
    data.flatMap((entry) => (entry.instances ?? []).flatMap((instance) => Object.keys(instance)))
  )
];

const splitCounts = {};
const sourceCounts = {};

for (const entry of data) {
  for (const instance of entry.instances ?? []) {
    splitCounts[instance.split] = (splitCounts[instance.split] ?? 0) + 1;
    sourceCounts[instance.source] = (sourceCounts[instance.source] ?? 0) + 1;
  }
}

const summary = {
  entries: data.length,
  totalInstances: data.reduce((sum, entry) => sum + (entry.instances?.length ?? 0), 0),
  glossExamples: data.slice(0, 6).map((entry) => entry.gloss),
  schema: {
    entryFields,
    instanceFields
  },
  splitCounts,
  topSources: Object.entries(sourceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6),
  notes: [
    "The downloaded Kaggle file is WLASL metadata rather than raw landmarks or bundled training images.",
    "Each gloss maps to multiple video instances with bounding boxes, timing offsets, signer IDs, source URLs, and split labels.",
    "This MVP uses the JSON for inspection and product honesty, while the live demo uses browser-side hand landmark extraction and a swappable classifier interface."
  ]
};

fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2));
console.log(`Wrote ${outputPath}`);
