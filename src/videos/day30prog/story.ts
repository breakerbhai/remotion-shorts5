// 34.4-Second (1032 frames @ 30fps) Timeline for Day30ProgressionShort
import { evaluateCameraSteps, type CameraStep } from "../../utils/cameraRig";

export const FPS = 30;
export const TOTAL = 1032; // Math.round(34.4105 * 30) @ 30fps

export type StageId =
  | "hookRoad"
  | "hookTrain"
  | "hookStation"
  | "day1Flat"
  | "day9Cheap"
  | "day20Snow"
  | "day30Payoff"
  | "skillCard"
  | "reviewRain"
  | "editorPanels"
  | "ctaFlat"
  | "cta3D";

export function stageAt(f: number): StageId {
  const t = f / FPS;
  if (t < 1.2) return "hookRoad";
  if (t < 2.3) return "hookTrain";
  if (t < 3.6) return "hookStation";
  if (t < 6.4) return "day1Flat";
  if (t < 9.6) return "day9Cheap";
  if (t < 12.6) return "day20Snow";
  if (t < 18.4) return "day30Payoff";
  if (t < 22.8) return "skillCard";
  if (t < 24.8) return "reviewRain";
  if (t < 28.4) return "editorPanels";
  if (t < 31.8) return "ctaFlat";
  return "cta3D";
}

const STEPS: CameraStep[] = [
  { id: "hookRoad",    duration: 36,  pos: [0.25, 1.50, 5.10], look: [0.0, 1.28, -0.5], fov: 56, roll: -0.015, transitionFrames: 1 },
  { id: "hookTrain",   duration: 33,  pos: [0.0,  2.55, 5.25], look: [0.0, 2.05, 0.0],  fov: 58, roll: 0.015,  transitionFrames: 10 },
  { id: "hookStation", duration: 39,  pos: [0.35, 1.58, 5.05], look: [0.10, 1.25, -1.1], fov: 56, roll: -0.01,  transitionFrames: 6 },
  { id: "day1Flat",    duration: 84,  pos: [0.0,  1.45, 5.20], look: [0.0, 1.35, 0.0],  fov: 55, roll: 0.0,    transitionFrames: 4 },
  { id: "day9Cheap",   duration: 96,  pos: [0.35, 1.55, 5.25], look: [0.0, 1.25, -0.4], fov: 55, roll: 0.0,    transitionFrames: 4 },
  { id: "day20Snow",   duration: 90,  pos: [-0.45,1.52, 4.35], look: [0.0, 1.32, -0.4], fov: 58, roll: -0.012, transitionFrames: 6 },
  { id: "day30Payoff", duration: 174, pos: [0.05, 1.52, 5.20], look: [0.0, 1.32, -0.4], fov: 56, roll: 0.01,   transitionFrames: 8 },
  { id: "skillCard",   duration: 132, pos: [0.22, 1.48, 3.45], look: [0.18,1.38, 0.2],  fov: 52, roll: -0.01,  transitionFrames: 20 },
  { id: "reviewRain",  duration: 60,  pos: [0.0,  1.65, 5.25], look: [0.0, 1.15, -0.2], fov: 58, roll: 0.012,  transitionFrames: 16 },
  { id: "editorPanels",duration: 108, pos: [0.0,  1.58, 5.35], look: [0.0, 1.45, 0.0],  fov: 56, roll: -0.008, transitionFrames: 18 },
  { id: "ctaFlat",     duration: 102, pos: [0.0,  1.50, 5.45], look: [0.0, 1.35, 0.0],  fov: 56, roll: 0.0,    transitionFrames: 6 },
  { id: "cta3D",       duration: 78,  pos: [0.0,  1.52, 5.15], look: [0.0, 1.32, -0.4], fov: 56, roll: 0.012,  transitionFrames: 10 },
];

export function camAt(f: number) {
  const t = f / FPS;
  const c = evaluateCameraSteps(STEPS, f);
  // Subtle always-moving drift (Segment Zero camera rule)
  c.pos.x += Math.sin(t * 1.4) * 0.06;
  c.pos.y += Math.cos(t * 1.1) * 0.025;

  // 05.5s: Broken 2D Z-axis rotation/flip camera glitch
  if (t >= 5.5 && t < 6.4) {
    const g = (t - 5.5) / 0.9;
    c.roll += Math.sin(g * Math.PI * 3.5) * 0.85;
    c.pos.z += Math.sin(g * Math.PI * 2) * 1.1;
  }

  // 11.5s: Violent upward camera whip into white exposure flash (#FFFFFF)
  if (t >= 11.5 && t < 12.6) {
    const u = Math.min(1, (t - 11.5) / 0.85);
    c.look.y += u * 6.5;
    c.pos.y += u * 1.2;
    c.roll += u * 0.25;
  }
  return c;
}

export function whiteFlashAt(f: number): number {
  const t = f / FPS;
  if (t >= 11.9 && t < 12.6) return Math.min(1, (t - 11.9) / 0.35);
  if (t >= 12.6 && t < 13.05) return Math.max(0, 1 - (t - 12.6) / 0.45);
  if (t >= 31.78 && t < 32.02) return Math.max(0, 1 - Math.abs(t - 31.86) / 0.16) * 0.85;
  return 0;
}

export function whipBlurAt(f: number): number {
  const t = f / FPS;
  if (t >= 1.12 && t < 1.32) return 1.0;
  if (t >= 23.15 && t < 23.45) return 0.9;
  return 0;
}
