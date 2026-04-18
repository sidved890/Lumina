import type { PredictionResult } from "@/lib/types";
import { SUPPORTED_GESTURES } from "@/lib/signbridge/gesture-library";

export class MockGesturePredictor {
  private startedAt = Date.now();

  predict(): PredictionResult {
    const elapsed = Date.now() - this.startedAt;
    const index = Math.floor(elapsed / 1800) % SUPPORTED_GESTURES.length;
    const label = SUPPORTED_GESTURES[index];

    return {
      label,
      confidence: 0.87,
      scores: SUPPORTED_GESTURES.slice(0, 4).map((entry, position) => ({
        label: entry,
        score: entry === label ? 0.87 : Math.max(0.15, 0.5 - position * 0.09)
      })),
      source: "mock"
    };
  }
}
