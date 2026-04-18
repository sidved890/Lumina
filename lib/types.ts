export type DatasetSummary = {
  entries: number;
  totalInstances: number;
  glossExamples: string[];
  schema: {
    entryFields: string[];
    instanceFields: string[];
  };
  splitCounts: Record<string, number>;
  topSources: Array<[string, number]>;
  notes: string[];
};

export type LandmarkPoint = {
  x: number;
  y: number;
  z: number;
};

export type PredictionResult = {
  label: string;
  confidence: number;
  scores: Array<{ label: string; score: number }>;
  source: "heuristic" | "mock" | "trained";
};

export type PredictorStatus = "idle" | "loading" | "ready" | "error";

export type LandmarkFrame = LandmarkPoint[];

export type LandmarkSample = {
  label: string;
  source: string;
  frames: LandmarkFrame[];
  metadata?: Record<string, string | number | boolean | null>;
};

export type TrainedGestureModel = {
  version: string;
  labels: string[];
  featureLength: number;
  centroids: Record<string, number[]>;
  metadata: {
    sampleCount: number;
    description: string;
    createdAt: string;
  };
};
