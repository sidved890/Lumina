import type { LandmarkPoint, PredictionResult, TrainedGestureModel } from "@/lib/types";
import { landmarksToFeatureVector } from "@/lib/signbridge/features";
import { vectorDistance } from "@/lib/signbridge/geometry";

export class TrainedCentroidPredictor {
  constructor(private model: TrainedGestureModel) {}

  predict(landmarks: LandmarkPoint[]): PredictionResult | null {
    const featureVector = landmarksToFeatureVector(landmarks);
    if (featureVector.length !== this.model.featureLength) {
      return null;
    }

    const ranked = this.model.labels
      .map((label) => ({
        label,
        distance: vectorDistance(featureVector, this.model.centroids[label] ?? [])
      }))
      .filter((entry) => Number.isFinite(entry.distance))
      .sort((a, b) => a.distance - b.distance);

    const best = ranked[0];
    if (!best) {
      return null;
    }

    const second = ranked[1]?.distance ?? best.distance + 1;
    const margin = Math.max(0, second - best.distance);
    const confidence = Math.max(0, Math.min(0.99, 0.45 + margin / (second + 0.001)));

    return {
      label: best.label,
      confidence,
      scores: ranked.slice(0, 4).map((entry) => ({
        label: entry.label,
        score: Math.max(0.01, 1 / (1 + entry.distance))
      })),
      source: "trained"
    };
  }
}
