import fs from "node:fs";
import path from "node:path";

const sourcePath = path.resolve("WLASL_v0.3.json");
const outputPath = path.resolve("data/training/wlasl-training-manifest.json");
const targetGlosses = new Set(["book", "drink", "family", "hello", "love", "school"]);

const raw = fs.readFileSync(sourcePath, "utf8");
const data = JSON.parse(raw);

const manifest = data
  .filter((entry) => targetGlosses.has(entry.gloss))
  .map((entry) => ({
    gloss: entry.gloss,
    instanceCount: entry.instances.length,
    instances: entry.instances.map((instance) => ({
      split: instance.split,
      source: instance.source,
      signer_id: instance.signer_id,
      variation_id: instance.variation_id,
      frame_start: instance.frame_start,
      frame_end: instance.frame_end,
      bbox: instance.bbox,
      url: instance.url,
      video_id: instance.video_id
    }))
  }));

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2));
console.log(`Wrote ${outputPath}`);
