"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Camera,
  CameraOff,
  Hand,
  Keyboard,
  LoaderCircle,
  Mic,
  RefreshCcw,
  Trash2
} from "lucide-react";

import { AppButton } from "@/components/ui/app-button";
import { Chip } from "@/components/ui/chip";
import { getHandLandmarker } from "@/lib/signbridge/hand-landmarker";
import { HeuristicGesturePredictor } from "@/lib/signbridge/heuristic-predictor";
import { loadTrainedGestureModel } from "@/lib/signbridge/model-loader";
import { MockGesturePredictor } from "@/lib/signbridge/mock-predictor";
import { TrainedCentroidPredictor } from "@/lib/signbridge/trained-centroid-predictor";
import { useTranslatorSession } from "@/lib/signbridge/use-translator-session";
import { formatPercent } from "@/lib/utils";
import type { PredictorStatus } from "@/lib/types";

type CameraState = "idle" | "requesting" | "live" | "denied" | "error";

export function LiveTranslator() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const heuristicPredictorRef = useRef(new HeuristicGesturePredictor());
  const trainedPredictorRef = useRef<TrainedCentroidPredictor | null>(null);
  const mockPredictorRef = useRef(new MockGesturePredictor());
  const [predictorStatus, setPredictorStatus] = useState<PredictorStatus>("idle");
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isDemoPlaybackActive, setIsDemoPlaybackActive] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    transcript,
    currentPrediction,
    stablePrediction,
    recentPredictions,
    handlePrediction,
    addSpace,
    deleteLast,
    clear
  } = useTranslatorSession();

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraState("idle");
    setHandDetected(false);
  }, []);

  const stopDemoPlayback = useCallback(() => {
    setIsDemoPlaybackActive(false);
    handlePrediction(null);
  }, [handlePrediction]);

  const toggleDemoMode = useCallback(() => {
    setIsDemoMode((value) => {
      const next = !value;
      if (!next) {
        setIsDemoPlaybackActive(false);
        handlePrediction(null);
      }
      return next;
    });
  }, [handlePrediction]);

  const runLoop = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(() => {
        void runLoop();
      });
      return;
    }

    try {
      const landmarker = await getHandLandmarker();
      if (predictorStatus !== "ready") {
        setPredictorStatus("ready");
      }

      const result = landmarker.detectForVideo(video, performance.now());
      const landmarks = result.landmarks[0];
      setHandDetected(Boolean(landmarks));

      if (landmarks) {
        const trainedPrediction = trainedPredictorRef.current?.predict(landmarks) ?? null;
        const heuristicPrediction = heuristicPredictorRef.current.predict(landmarks);
        handlePrediction(trainedPrediction ?? heuristicPrediction);
      } else {
        handlePrediction(null);
      }
    } catch (error) {
      console.error(error);
      setPredictorStatus("error");
      setErrorMessage(
        "Hand landmark loading failed. You can still enable demo mode manually for the pitch."
      );
      handlePrediction(null);
    }

    rafRef.current = requestAnimationFrame(() => {
      void runLoop();
    });
  }, [handlePrediction, predictorStatus]);

  const startCamera = useCallback(async () => {
    stopCamera();
    setIsDemoPlaybackActive(false);
    setCameraState("requesting");
    setPredictorStatus("loading");
    setErrorMessage(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;
      setCameraState("live");

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      await getHandLandmarker();
      const trainedModel = await loadTrainedGestureModel();
      trainedPredictorRef.current = trainedModel
        ? new TrainedCentroidPredictor(trainedModel)
        : null;
      setPredictorStatus("ready");
      rafRef.current = requestAnimationFrame(() => {
        void runLoop();
      });
    } catch (error) {
      console.error(error);
      setCameraState("denied");
      setPredictorStatus("error");
      setErrorMessage(
        "Camera access was blocked. You can enable demo mode and still show the experience."
      );
      setIsDemoPlaybackActive(false);
      handlePrediction(null);
    }
  }, [handlePrediction, runLoop, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (!isDemoMode || !isDemoPlaybackActive || cameraState === "live") {
      return;
    }

    const interval = window.setInterval(() => {
      handlePrediction(mockPredictorRef.current.predict());
    }, 1600);

    return () => window.clearInterval(interval);
  }, [cameraState, handlePrediction, isDemoMode, isDemoPlaybackActive]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Backspace") {
        event.preventDefault();
        deleteLast();
      }

      if (event.key === " ") {
        event.preventDefault();
        addSpace();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addSpace, deleteLast]);

  const speakTranscript = useCallback(() => {
    if (!window.speechSynthesis || !transcript.trim()) {
      return;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(transcript));
  }, [transcript]);

  const statusChip = useMemo(() => {
    if (isDemoMode) {
      return <Chip tone="warning">{isDemoPlaybackActive ? "Demo playback" : "Demo ready"}</Chip>;
    }

    if (cameraState === "live" && handDetected) {
      return <Chip tone="success">Hand detected</Chip>;
    }

    if (cameraState === "live") {
      return <Chip>Camera ready</Chip>;
    }

    if (cameraState === "requesting") {
      return <Chip tone="accent">Requesting camera</Chip>;
    }

    return <Chip>Waiting to start</Chip>;
  }, [cameraState, handDetected, isDemoMode, isDemoPlaybackActive]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="card-surface rounded-[calc(var(--radius-card)+0.25rem)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted">
              Live translator
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[-0.05em]">
              Camera + landmark recognition
            </h2>
          </div>
          {statusChip}
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[1.8rem] bg-ink">
          <video
            ref={videoRef}
            className="aspect-[4/3] w-full object-cover"
            autoPlay
            muted
            playsInline
          />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_42%,rgba(18,23,29,0.18))]" />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
            <div className="rounded-full bg-white/14 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white backdrop-blur">
              {isDemoPlaybackActive && cameraState !== "live"
                ? "Demo playback"
                : handDetected
                  ? "Tracking hand"
                  : "Searching for hand"}
            </div>
            <div className="rounded-full bg-white/14 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white backdrop-blur">
              {predictorStatus}
            </div>
          </div>

          {(cameraState === "idle" || cameraState === "denied" || cameraState === "error") && (
            <div className="absolute inset-0 grid place-items-center p-6">
              <div className="max-w-md rounded-[1.8rem] bg-white/92 p-7 text-center shadow-soft">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accentSoft text-accent">
                  {cameraState === "denied" ? (
                    <CameraOff className="h-6 w-6" />
                  ) : (
                    <Camera className="h-6 w-6" />
                  )}
                </div>
                <h3 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
                  Start the translator feed
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted">
                  Allow camera access for real-time detection, or enable demo mode if
                  you need a safer stage-ready backup.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <AppButton onClick={() => void startCamera()}>Enable camera</AppButton>
                  <AppButton variant="secondary" onClick={toggleDemoMode}>
                    {isDemoMode ? "Disable demo mode" : "Enable demo mode"}
                  </AppButton>
                  {isDemoMode ? (
                    <AppButton
                      variant="secondary"
                      onClick={() => setIsDemoPlaybackActive((value) => !value)}
                    >
                      {isDemoPlaybackActive ? "Stop demo playback" : "Start demo playback"}
                    </AppButton>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>

        {errorMessage ? (
          <div className="mt-4 flex items-start gap-3 rounded-[1.35rem] bg-white/82 p-4 text-sm leading-6 text-[color:color-mix(in_oklab,var(--ink)_85%,white)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <AppButton variant="secondary" onClick={() => void startCamera()}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Restart camera
          </AppButton>
          <AppButton variant="secondary" onClick={stopCamera}>
            <CameraOff className="mr-2 h-4 w-4" />
            Stop
          </AppButton>
          <AppButton variant="ghost" onClick={toggleDemoMode}>
            {isDemoMode ? "Disable demo mode" : "Enable demo mode"}
          </AppButton>
          {isDemoMode ? (
            <AppButton variant="ghost" onClick={isDemoPlaybackActive ? stopDemoPlayback : () => setIsDemoPlaybackActive(true)}>
              {isDemoPlaybackActive ? "Stop demo playback" : "Start demo playback"}
            </AppButton>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6">
        <div className="card-surface rounded-[calc(var(--radius-card)+0.25rem)] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted">
                Conversation mode
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[-0.05em]">
                Readable output for shared spaces
              </h3>
            </div>
            <Hand className="h-6 w-6 text-accent" />
          </div>
          <div className="mt-6 rounded-[1.8rem] bg-white/86 p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-muted">
              Current prediction
            </p>
            <div className="mt-4 flex flex-wrap items-end gap-4">
              <div className="font-[family-name:var(--font-display)] text-7xl tracking-[-0.08em]">
                {currentPrediction?.label ?? "—"}
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted">
                  Confidence:{" "}
                  {currentPrediction ? formatPercent(currentPrediction.confidence) : "0%"}
                </p>
                <p className="text-sm text-muted">
                  Commit status: {stablePrediction ? "Stable" : "Waiting"}
                </p>
              </div>
            </div>
            <div className="mt-6 rounded-[1.5rem] bg-panel px-5 py-6">
              <p className="text-sm uppercase tracking-[0.24em] text-muted">
                Transcript
              </p>
              <motion.p
                key={transcript}
                initial={{ opacity: 0.7, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 min-h-24 text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-tight tracking-[-0.06em]"
              >
                {transcript || "Your text will appear here as stable gestures are committed."}
              </motion.p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <AppButton variant="secondary" onClick={addSpace}>
              <Keyboard className="mr-2 h-4 w-4" />
              Space
            </AppButton>
            <AppButton variant="secondary" onClick={deleteLast}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </AppButton>
            <AppButton variant="secondary" onClick={clear}>
              Clear output
            </AppButton>
            <AppButton onClick={speakTranscript}>
              <Mic className="mr-2 h-4 w-4" />
              Speak
            </AppButton>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-surface rounded-[calc(var(--radius-card)+0.15rem)] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted">
                  Recognition scope
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.05em]">
                  Honest prototype coverage
                </h3>
              </div>
              {predictorStatus === "loading" ? (
                <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
              ) : null}
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              This MVP currently recognizes a curated gesture set suited for a live
              hackathon demo: A, B, C, D, I, L, Y, and ILY. The classifier layer is
              isolated so it can be replaced with a trained landmark model, and the
              app will automatically prefer a local centroid model if one is added
              at `public/models/signbridge-centroid-model.json`.
            </p>
          </div>

          <div className="card-surface rounded-[calc(var(--radius-card)+0.15rem)] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted">
              Recent predictions
            </p>
            <div className="mt-4 grid gap-3">
              {recentPredictions.length ? (
                recentPredictions.map((entry, index) => (
                  <div
                    key={`${entry.label}-${index}-${entry.source}`}
                    className="flex items-center justify-between rounded-[1.25rem] bg-white/80 px-4 py-3"
                  >
                    <span className="text-lg font-semibold tracking-[-0.04em]">
                      {entry.label}
                    </span>
                    <div className="text-right text-sm text-muted">
                      <p>{formatPercent(entry.confidence)}</p>
                      <p>{entry.source}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.25rem] bg-white/80 px-4 py-5 text-sm leading-6 text-muted">
                  Recent predictions will appear once the camera or demo feed starts.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
