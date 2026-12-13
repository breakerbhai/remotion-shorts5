// 15-Second (360 frames @ 24fps) Storyboard for SnowTrainCodeReveal
// Uses evaluateCameraSteps from ../../utils/cameraRig (remotion-bits Step camera pattern)
import { evaluateCameraSteps, type CameraStep } from "../../utils/cameraRig";

export const FPS = 24;
export const TOTAL = 360; // 15.000s @ 24 fps
export const HORN_AT = 132; // 00:05.5 CHOO-CHOO!
export const SCAN_AT = 221; // 00:09.2 Laser Scan -> Wireframe Code Reveal
export const SCAN_MID = 232; // Color drain switches to #080C10 + glowing wireframes
export const SCAN_END = 245;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const STEPS: CameraStep[] = [
  // Step 1 (0..96 | 0.0-4.0s): Hero 3/4 establishing shot of charging steam train + snow valley + hero on roof
  {
    id: "establishing",
    duration: 96,
    pos: [4.1, 3.6, 6.4],
    look: [0.0, 2.25, 0.3],
    fov: 50,
    roll: -0.012,
    transitionFrames: 1,
  },
  // Step 2 (96..168 | 4.0-7.0s): Smooth glide closer to hero on coach roof (00:05.5 horn burst + ear gesture)
  {
    id: "hornReact",
    duration: 72,
    pos: [2.85, 3.35, 3.65],
    look: [0.0, 2.75, -1.25],
    fov: 49,
    roll: 0.010,
    transitionFrames: 28,
  },
  // Step 3 (168..221 | 7.0-9.2s): Heroic front-3/4 framing before twist ("Hai na? Par sach bataun...")
  {
    id: "preTwist",
    duration: 53,
    pos: [2.10, 3.25, 3.25],
    look: [0.0, 2.95, -1.35],
    fov: 49,
    roll: -0.008,
    transitionFrames: 24,
  },
  // Step 4 (221..360 | 9.2-15.0s): Laser Scan -> Wireframe Code Reveal wide orbit showing whole wireframe train + IK hero
  {
    id: "codeReveal",
    duration: 139,
    pos: [4.25, 3.75, 5.95],
    look: [0.0, 2.15, 0.15],
    fov: 50,
    roll: 0.010,
    transitionFrames: 30,
  },
];

export function camAt(f: number) {
  const base = evaluateCameraSteps(STEPS, f);
  // Subtle continuous forward breathing / rail rumble micro-motion
  const drift = Math.sin(f * 0.12) * 0.03;
  // Digital glitch shake right at 00:09.2 laser impact
  const glitch = f >= SCAN_AT && f < SCAN_AT + 8 ? Math.sin(f * 3.1) * 0.09 : 0;
  base.pos.x += drift + glitch;
  base.pos.y += Math.sin(f * 0.45) * 0.018;
  return base;
}

export function scanProgressAt(f: number): number {
  if (f < SCAN_AT) return -1;
  if (f > SCAN_END) return 2;
  return clamp01((f - SCAN_AT) / (SCAN_END - SCAN_AT));
}

export function isWireframeAt(f: number): boolean {
  return f >= SCAN_MID;
}
