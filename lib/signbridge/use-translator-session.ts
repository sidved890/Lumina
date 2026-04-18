"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import type { PredictionResult } from "@/lib/types";

const COMMIT_THRESHOLD = 0.62;
const STABLE_WINDOW_MS = 950;
const COMMIT_COOLDOWN_MS = 1700;
const MIN_EMPTY_GAP_MS = 500;

export function useTranslatorSession() {
  const [transcript, setTranscript] = useState("");
  const [recentPredictions, setRecentPredictions] = useState<PredictionResult[]>([]);
  const [currentPrediction, setCurrentPrediction] = useState<PredictionResult | null>(null);
  const [stablePrediction, setStablePrediction] = useState<PredictionResult | null>(null);
  const candidateRef = useRef<{ label: string; startedAt: number } | null>(null);
  const lastCommittedRef = useRef<{ label: string; at: number } | null>(null);
  const lastEmptyAtRef = useRef<number>(0);

  const pushHistory = useCallback((prediction: PredictionResult) => {
    setRecentPredictions((history) => [prediction, ...history].slice(0, 8));
  }, []);

  const commitLetter = useCallback((label: string) => {
    setTranscript((current) => current + label);
  }, []);

  const handlePrediction = useCallback(
    (prediction: PredictionResult | null) => {
      setCurrentPrediction(prediction);

      if (!prediction) {
        candidateRef.current = null;
        setStablePrediction(null);
        lastEmptyAtRef.current = Date.now();
        return;
      }

      pushHistory(prediction);

      const now = Date.now();
      if (prediction.confidence < COMMIT_THRESHOLD) {
        candidateRef.current = null;
        setStablePrediction(null);
        return;
      }

      if (!candidateRef.current || candidateRef.current.label !== prediction.label) {
        candidateRef.current = { label: prediction.label, startedAt: now };
        setStablePrediction(null);
        return;
      }

      if (now - candidateRef.current.startedAt < STABLE_WINDOW_MS) {
        return;
      }

      setStablePrediction(prediction);
      const lastCommit = lastCommittedRef.current;
      const cooldownActive =
        lastCommit &&
        lastCommit.label === prediction.label &&
        now - lastCommit.at < COMMIT_COOLDOWN_MS;
      const needsFreshGap = now - lastEmptyAtRef.current < MIN_EMPTY_GAP_MS;

      if (!cooldownActive && !needsFreshGap) {
        commitLetter(prediction.label);
        lastCommittedRef.current = { label: prediction.label, at: now };
      }
    },
    [commitLetter, pushHistory]
  );

  const actions = useMemo(
    () => ({
      addSpace: () => setTranscript((current) => `${current} `),
      deleteLast: () => setTranscript((current) => current.slice(0, -1)),
      clear: () => setTranscript("")
    }),
    []
  );

  return {
    transcript,
    currentPrediction,
    stablePrediction,
    recentPredictions,
    handlePrediction,
    setTranscript,
    ...actions
  };
}
