import { VIDEO_FPS } from "../theme";

export const secToFrame = (sec: number): number => Math.round(sec * VIDEO_FPS);

export const frameToSec = (frame: number): number => frame / VIDEO_FPS;

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));
