import {
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult
} from "@mediapipe/tasks-vision";

let instancePromise: Promise<HandLandmarker> | null = null;

export async function getHandLandmarker() {
  if (!instancePromise) {
    instancePromise = (async () => {
      const filesetResolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm"
      );

      return HandLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
        },
        numHands: 1,
        runningMode: "VIDEO"
      });
    })();
  }

  return instancePromise;
}

export async function detectHands(video: HTMLVideoElement, nowMs: number) {
  const landmarker = await getHandLandmarker();
  return landmarker.detectForVideo(video, nowMs) as HandLandmarkerResult;
}
