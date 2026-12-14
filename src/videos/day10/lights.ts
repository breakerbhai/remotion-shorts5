// Time-of-day light presets for Day 10:
// night (cool moonlit indigo exterior + warm indoor bulbs/hotel glow), morning (golden morning sun), day (bright afternoon)
type C3 = [number, number, number];
export type LightMode = "night" | "morning" | "day";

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
  night: {
    az: 56, el: 34,
    lit: [0.95, 1.02, 1.30], shade: [0.22, 0.24, 0.36], lift: [0.09, 0.10, 0.17], lambert: 0.36, sideK: 0.84, term: 0.22,
    charTint: [0.93, 0.95, 1.0], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.80, 0.85, 1.0],
    blob: [0.48, 0.52, 0.66], actorShadow: true,
    top: "#0e152b", hor: "#223154", skyCurve: [0.0, 0.5, 0.6], fog: "#1b2747", fogNear: 20, fogFar: 210, sunDisc: "#e6efff",
    sunCol: "#9cbcff", sunI: 1.85, sky: "#3b5080", ground: "#2a2736", hemiI: 0.72,
    rimCol: "#ffe0a3", rimI: 1.55,
    bias: -0.00025, normalBias: 0.015,
  },
  morning: {
    az: 60, el: 38,
    lit: [1.60, 1.46, 1.20], shade: [0.30, 0.30, 0.38], lift: [0.06, 0.06, 0.12], lambert: 0.35, sideK: 0.85, term: 0.2,
    charTint: [1.0, 0.95, 0.90], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.90, 0.98],
    blob: [0.64, 0.58, 0.56], actorShadow: true,
    top: "#4588dc", hor: "#ffe2b0", skyCurve: [0.0, 0.5, 0.6], fog: "#efd6b5", fogNear: 24, fogFar: 260, sunDisc: "#ffe2a8",
    sunCol: "#FFF2D6", sunI: 3.05, sky: "#dceeff", ground: "#b99a74", hemiI: 0.62,
    rimCol: "#fff2cc", rimI: 1.5,
    bias: -0.00025, normalBias: 0.015,
  },
  day: {
    az: 74, el: 48,
    lit: [1.58, 1.50, 1.33], shade: [0.30, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.95, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.20, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 24, fogFar: 260, sunDisc: "#000000",
    sunCol: "#FFF2D6", sunI: 2.95, sky: "#dcecff", ground: "#b49a78", hemiI: 0.62,
    rimCol: "#fff8e8", rimI: 1.5,
    bias: -0.00025, normalBias: 0.015,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<LightMode, WorldLook> = {
  night: {
    sky: { c: ["#24355c", "#1a2747", "#131d38", "#0d1429", "#070b18"], e: [0, 4, 10, 20, 42] },
    cloud: { lit: "#4c5f87", mid: "#364566", shade: "#212b42" },
    bounce: [0.02, 0.015, 0.005],
    sat: 1.05,
  },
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
};
