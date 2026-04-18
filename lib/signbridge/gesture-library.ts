export const SUPPORTED_GESTURES = ["A", "B", "C", "D", "I", "L", "Y", "ILY"] as const;

export type SupportedGesture = (typeof SUPPORTED_GESTURES)[number];

export const GESTURE_COPY: Record<SupportedGesture, string> = {
  A: "Closed fist with the thumb alongside the hand",
  B: "Open palm with fingers together and thumb tucked",
  C: "Curved hand forming a clear C shape",
  D: "Index finger up with the rest folded",
  I: "Pinky raised",
  L: "Index finger and thumb form an L",
  Y: "Thumb and pinky extended",
  ILY: "Index, pinky, and thumb extended"
};
