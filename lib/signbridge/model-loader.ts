import type { TrainedGestureModel } from "@/lib/types";

let modelPromise: Promise<TrainedGestureModel | null> | null = null;

export async function loadTrainedGestureModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      try {
        const response = await fetch("/models/signbridge-centroid-model.json", {
          cache: "no-store"
        });

        if (!response.ok) {
          return null;
        }

        return (await response.json()) as TrainedGestureModel;
      } catch {
        return null;
      }
    })();
  }

  return modelPromise;
}
