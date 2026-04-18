import type { LandmarkPoint, PredictionResult } from "@/lib/types";
import { average, angle, distance, normalize } from "@/lib/signbridge/geometry";
import { SUPPORTED_GESTURES, type SupportedGesture } from "@/lib/signbridge/gesture-library";

type FingerMetrics = {
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
  curlAverage: number;
  openAverage: number;
  cShape: number;
  thumbSpread: number;
};

type GestureScore = {
  label: SupportedGesture;
  score: number;
};

function fingerOpenness(
  landmarks: LandmarkPoint[],
  mcp: number,
  pip: number,
  dip: number,
  tip: number
) {
  const bendAngle = angle(landmarks[mcp], landmarks[pip], landmarks[tip]);
  const extension = normalize(bendAngle, 70, 175);
  const reach = normalize(
    distance(landmarks[tip], landmarks[0]),
    distance(landmarks[pip], landmarks[0]) * 0.95,
    distance(landmarks[mcp], landmarks[0]) * 2.1
  );

  return average([extension, reach]);
}

function thumbOpenness(landmarks: LandmarkPoint[]) {
  const bendAngle = angle(landmarks[1], landmarks[2], landmarks[4]);
  const extension = normalize(bendAngle, 40, 155);
  const spread = normalize(
    distance(landmarks[4], landmarks[5]),
    distance(landmarks[2], landmarks[5]) * 0.55,
    distance(landmarks[2], landmarks[5]) * 1.8
  );

  return average([extension, spread]);
}

function computeMetrics(landmarks: LandmarkPoint[]): FingerMetrics {
  const thumb = thumbOpenness(landmarks);
  const index = fingerOpenness(landmarks, 5, 6, 7, 8);
  const middle = fingerOpenness(landmarks, 9, 10, 11, 12);
  const ring = fingerOpenness(landmarks, 13, 14, 15, 16);
  const pinky = fingerOpenness(landmarks, 17, 18, 19, 20);
  const palmCenter = {
    x: average([landmarks[0].x, landmarks[5].x, landmarks[9].x, landmarks[13].x, landmarks[17].x]),
    y: average([landmarks[0].y, landmarks[5].y, landmarks[9].y, landmarks[13].y, landmarks[17].y]),
    z: average([landmarks[0].z, landmarks[5].z, landmarks[9].z, landmarks[13].z, landmarks[17].z])
  };
  const palmScale = Math.max(distance(landmarks[0], landmarks[9]), 0.0001);
  const tipDistances = [8, 12, 16, 20].map((tip) => distance(landmarks[tip], palmCenter) / palmScale);
  const cShape = 1 - Math.abs(average(tipDistances) - 1.25);
  const thumbSpread = distance(landmarks[4], landmarks[8]) / palmScale;

  return {
    thumb,
    index,
    middle,
    ring,
    pinky,
    curlAverage: average([1 - index, 1 - middle, 1 - ring, 1 - pinky]),
    openAverage: average([index, middle, ring, pinky]),
    cShape: normalize(cShape, 0.15, 0.95),
    thumbSpread: normalize(thumbSpread, 0.5, 2.4)
  };
}

function scoreAgainst(metrics: FingerMetrics, target: Partial<Record<keyof FingerMetrics, number>>) {
  const dimensions = Object.entries(target) as Array<[keyof FingerMetrics, number]>;

  const closeness = dimensions.map(([key, value]) => 1 - Math.abs(metrics[key] - value));
  return average(closeness.map((item) => Math.max(0, item)));
}

const prototypes: Record<SupportedGesture, Partial<Record<keyof FingerMetrics, number>>> = {
  A: {
    thumb: 0.7,
    index: 0.18,
    middle: 0.16,
    ring: 0.16,
    pinky: 0.2,
    curlAverage: 0.82
  },
  B: {
    thumb: 0.18,
    index: 0.95,
    middle: 0.95,
    ring: 0.9,
    pinky: 0.88,
    openAverage: 0.92
  },
  C: {
    thumb: 0.72,
    index: 0.62,
    middle: 0.62,
    ring: 0.56,
    pinky: 0.52,
    cShape: 0.92
  },
  D: {
    thumb: 0.55,
    index: 0.98,
    middle: 0.18,
    ring: 0.14,
    pinky: 0.14
  },
  I: {
    thumb: 0.16,
    index: 0.16,
    middle: 0.14,
    ring: 0.16,
    pinky: 0.94
  },
  L: {
    thumb: 0.9,
    index: 0.98,
    middle: 0.14,
    ring: 0.14,
    pinky: 0.14,
    thumbSpread: 0.9
  },
  Y: {
    thumb: 0.95,
    index: 0.1,
    middle: 0.1,
    ring: 0.12,
    pinky: 0.94,
    thumbSpread: 0.96
  },
  ILY: {
    thumb: 0.95,
    index: 0.95,
    middle: 0.12,
    ring: 0.12,
    pinky: 0.94,
    thumbSpread: 0.9
  }
};

export class HeuristicGesturePredictor {
  describeCoverage() {
    return "Prototype coverage: A, B, C, D, I, L, Y, and ILY.";
  }

  predict(landmarks: LandmarkPoint[]): PredictionResult | null {
    if (landmarks.length < 21) {
      return null;
    }

    const metrics = computeMetrics(landmarks);
    const scores: GestureScore[] = SUPPORTED_GESTURES.map((label) => ({
      label,
      score: scoreAgainst(metrics, prototypes[label])
    })).sort((a, b) => b.score - a.score);

    const best = scores[0];
    const confidence = Math.max(0, Math.min(0.99, best.score));

    if (confidence < 0.45) {
      return null;
    }

    return {
      label: best.label,
      confidence,
      scores: scores.slice(0, 4).map((entry) => ({ label: entry.label, score: entry.score })),
      source: "heuristic"
    };
  }
}
