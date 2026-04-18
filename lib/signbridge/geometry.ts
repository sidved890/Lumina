import type { LandmarkPoint } from "@/lib/types";

export function distance(a: LandmarkPoint, b: LandmarkPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function angle(a: LandmarkPoint, b: LandmarkPoint, c: LandmarkPoint) {
  const ab = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const cb = { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z };

  const dot = ab.x * cb.x + ab.y * cb.y + ab.z * cb.z;
  const magAB = Math.hypot(ab.x, ab.y, ab.z);
  const magCB = Math.hypot(cb.x, cb.y, cb.z);

  if (!magAB || !magCB) {
    return 0;
  }

  const value = Math.min(1, Math.max(-1, dot / (magAB * magCB)));
  return (Math.acos(value) * 180) / Math.PI;
}

export function average(values: number[]) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function normalize(value: number, min: number, max: number) {
  if (max === min) {
    return 0;
  }

  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

export function vectorDistance(a: number[], b: number[]) {
  if (a.length !== b.length) {
    return Number.POSITIVE_INFINITY;
  }

  let sum = 0;
  for (let index = 0; index < a.length; index += 1) {
    const delta = a[index] - b[index];
    sum += delta * delta;
  }

  return Math.sqrt(sum);
}
