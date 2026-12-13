// Time-of-day light presets for Day 8: morning (9:00-9:45 AM), day (11:00 AM-2:00 PM),
// sunset (5:00 PM kite ground & school gate), and night (screw flashback).
type C3 = [number, number, number];
export type LightMode = "morning" | "day" | "sunset" | "night";

export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  rimCol: string; rimI: number;
  bias: number; normalBias: number;
};

export const LIGHTS: Record<LightMode, LightPreset> = {
  morning: {
    az: 60, el: 38,
    lit: [1.62, 1.46, 1.18], shade: [0.30, 0.30, 0.39], lift: [0.06, 0.06, 0.12], lambert: 0.35, sideK: 0.85, term: 0.2,
    charTint: [1.0, 0.94, 0.88], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.90, 0.98],
    blob: [0.64, 0.58, 0.56], actorShadow: true,
    top: "#4588dc", hor: "#ffe2b0", skyCurve: [0.0, 0.5, 0.6], fog: "#f0d4b0", fogNear: 24, fogFar: 260, sunDisc: "#ffe2a8",
    sunCol: "#FFF2D6", sunI: 3.1, sky: "#dceeff", ground: "#b99a74", hemiI: 0.6,
    rimCol: "#fff2cc", rimI: 1.5,
    bias: -0.00025, normalBias: 0.015,
  },
  day: {
    az: 74, el: 48,
    lit: [1.58, 1.50, 1.33], shade: [0.30, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.20, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 24, fogFar: 260, sunDisc: "#000000",
    sunCol: "#FFF2D6", sunI: 2.95, sky: "#dcecff", ground: "#b49a78", hemiI: 0.62,
    rimCol: "#fff8e8", rimI: 1.5,
    bias: -0.00025, normalBias: 0.015,
  },
  sunset: {
    az: 12, el: 12,
    lit: [1.65, 1.24, 0.86], shade: [0.28, 0.26, 0.44], lift: [0.06, 0.05, 0.14], lambert: 0.36, sideK: 0.82, term: 0.18,
    charTint: [1.0, 0.91, 0.80], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.84, 0.98],
    blob: [0.62, 0.54, 0.66], actorShadow: true,
    top: "#4e5da8", hor: "#ffc47c", skyCurve: [0.0, 0.5, 0.6], fog: "#f0b484", fogNear: 36, fogFar: 280, sunDisc: "#ffcf9e",
    sunCol: "#FFB36B", sunI: 2.8, sky: "#ffd0a0", ground: "#8b6d54", hemiI: 0.55,
    rimCol: "#ffd89b", rimI: 1.55,
    bias: -0.00025, normalBias: 0.015,
  },
  night: {
    az: 18, el: 22,
    lit: [1.32, 0.84, 0.48], shade: [0.12, 0.14, 0.30], lift: [0.04, 0.06, 0.16], lambert: 0.35, sideK: 0.80, term: 0.10,
    charTint: [1.0, 0.88, 0.72], charShade: 0.88, charGrad: 0.10, bodyGrad: 0.25, sideTint: [0.74, 0.80, 0.98],
    blob: [0.66, 0.70, 0.92], actorShadow: true,
    top: "#0b0d28", hor: "#222554", skyCurve: [0.05, 0.6, 1.0], fog: "#1b1d45", fogNear: 40, fogFar: 320, sunDisc: "#9ab0ff",
    sunCol: "#7e96e8", sunI: 2.2, sky: "#283068", ground: "#54423a", hemiI: 0.45,
    rimCol: "#99b4ff", rimI: 1.5,
    bias: -0.0005, normalBias: 0.025,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<LightMode, WorldLook> = {
  morning: {
    sky: { c: ["#ffe3b8", "#c8d9f0", "#7fb0e8", "#5590dc", "#3875cc"], e: [0, 3, 9, 18, 40] },
    cloud: { lit: "#fffaf0", mid: "#f0e3d5", shade: "#d4c8db" },
    bounce: [0.02, 0.01, 0.0],
    sat: 1.08,
  },
  day: {
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  sunset: {
    sky: { c: ["#ffd28e", "#f7a278", "#c4748c", "#745a98", "#3e3c78"], e: [0, 3, 9, 18, 40] },
    cloud: { lit: "#ffe4b8", mid: "#e2a494", shade: "#8c6d92" },
    bounce: [0.04, 0.02, 0.01],
    sat: 1.10,
  },
  night: {
    sky: { c: ["#252758", "#1d1f4a", "#14173a", "#0e102c", "#08091c"], e: [0, 4, 10, 20, 40] },
    cloud: { lit: "#5a5c8e", mid: "#383b68", shade: "#1f2244" },
    bounce: [0.05, 0.03, 0.01],
    sat: 1.06,
  },
};
