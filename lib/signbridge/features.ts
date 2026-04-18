import type { LandmarkPoint } from "@/lib/types";
import { distance } from "@/lib/signbridge/geometry";

const IMPORTANT_CONNECTIONS: Array<[number, number]> = [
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

export function normalizeLandmarks(landmarks: LandmarkPoint[]) {
  if (landmarks.length !== 21) {
    return landmarks;
  }

  const wrist = landmarks[0];
  const palmScale = Math.max(distance(landmarks[0], landmarks[9]), 0.0001);

  return landmarks.map((point) => ({
    x: (point.x - wrist.x) / palmScale,
    y: (point.y - wrist.y) / palmScale,
    z: (point.z - wrist.z) / palmScale
  }));
}

export function landmarksToFeatureVector(landmarks: LandmarkPoint[]) {
  const normalized = normalizeLandmarks(landmarks);
  const flattened = normalized.flatMap((point) => [point.x, point.y, point.z]);
  const distances = IMPORTANT_CONNECTIONS.map(([from, to]) =>
    distance(normalized[from], normalized[to])
  );

  return [...flattened, ...distances];
}

export function averageFeatureVectors(vectors: number[][]) {
  if (!vectors.length) {
    return [];
  }

  const featureLength = vectors[0].length;
  const result = new Array<number>(featureLength).fill(0);

  for (const vector of vectors) {
    for (let index = 0; index < featureLength; index += 1) {
      result[index] += vector[index];
    }
  }

  return result.map((value) => value / vectors.length);
}
