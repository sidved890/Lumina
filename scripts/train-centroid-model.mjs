import fs from "node:fs";
import path from "node:path";

const samplePath = path.resolve("data/training/landmark-samples.json");
const outputPath = path.resolve("public/models/signbridge-centroid-model.json");

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function normalizeLandmarks(landmarks) {
  const wrist = landmarks[0];
  const palmScale = Math.max(distance(landmarks[0], landmarks[9]), 0.0001);
  return landmarks.map((point) => ({
    x: (point.x - wrist.x) / palmScale,
    y: (point.y - wrist.y) / palmScale,
    z: (point.z - wrist.z) / palmScale
  }));
}

const importantConnections = [
  [0, 4],
  [0, 8],
  [0, 12],
  [0, 16],
  [0, 20],
  [4, 8],
  [4, 20],
  [5, 8],
  [9, 12],
  [13, 16],
  [17, 20],
  [5, 17],
  [8, 12],
  [12, 16],
  [16, 20]
];

function landmarksToFeatureVector(landmarks) {
  const normalized = normalizeLandmarks(landmarks);
  const flattened = normalized.flatMap((point) => [point.x, point.y, point.z]);
  const distances = importantConnections.map(([from, to]) =>
    distance(normalized[from], normalized[to])
  );
  return [...flattened, ...distances];
}

if (!fs.existsSync(samplePath)) {
  console.error(`Missing ${samplePath}. Add landmark samples first.`);
  process.exit(1);
}

const samples = JSON.parse(fs.readFileSync(samplePath, "utf8"));
const perLabel = new Map();

for (const sample of samples) {
  const vectors = (sample.frames ?? []).map(landmarksToFeatureVector);
  if (!vectors.length) {
    continue;
  }

  const featureLength = vectors[0].length;
  const aggregate = new Array(featureLength).fill(0);
  for (const vector of vectors) {
    for (let index = 0; index < featureLength; index += 1) {
      aggregate[index] += vector[index];
    }
  }
  const averaged = aggregate.map((value) => value / vectors.length);
  const entries = perLabel.get(sample.label) ?? [];
  entries.push(averaged);
  perLabel.set(sample.label, entries);
}

const labels = [...perLabel.keys()].sort();
if (!labels.length) {
  console.error("No labeled landmark samples found.");
  process.exit(1);
}

const centroids = {};
const featureLength = perLabel.get(labels[0])[0].length;
let sampleCount = 0;

for (const label of labels) {
  const vectors = perLabel.get(label);
  sampleCount += vectors.length;
  const centroid = new Array(featureLength).fill(0);
  for (const vector of vectors) {
    for (let index = 0; index < featureLength; index += 1) {
      centroid[index] += vector[index];
    }
  }
  centroids[label] = centroid.map((value) => value / vectors.length);
}

const model = {
  version: "0.1.0",
  labels,
  featureLength,
  centroids,
  metadata: {
    sampleCount,
    description: "Centroid classifier trained from normalized hand-landmark samples.",
    createdAt: new Date().toISOString()
  }
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(model, null, 2));
console.log(`Wrote ${outputPath}`);
