// Day11Short · CAST: Exact Cast for 12-Scene Storyboard ("The Burden of a Factory Owner")
//   1. Seth Ji (Factory Owner, 45yo): medium build, short black hair, light moustache, spectacles, light blue formal shirt & dark trousers
//   2. Raju (Carpenter, 30yo): slim build, short dark hair, brown work shirt & dark trousers
//   3. 2 Background Carpenters (wide factory shots): quiet carpentry/upholstery work
//   4. Mother & Young Child (Scene 06 Indian Home Kitchen, frames 750–900 only)
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** 1. Factory Owner (Seth Ji — 45-year-old Indian man): light blue formal shirt, dark trousers, spectacles, light moustache */
export const SETH: CastDef = {
  style: {
    stripeA: "#8EC5F0",
    stripeB: "#D8ECFC",
    bandana: "#1E3A5F",
    dots: "#EFF6FF",
    skin: "#F4E5D6",
    skinShade: [0.89, 0.84, 0.89],
    width: 1.06,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#1F1B24",
      theta: 1.18,
      amp: 0.05,
      spikes: 6,
      tufts: 2,
      vol: 0.024,
    },
    clothes: [
      { t: "plain", color: "#8EC5F0" },
      // Subtle formal collar V + placket & buttons
      { t: "open", s0: 0.86, s1: 1.14, a0: 0.08, a1: 0.2, inner: "#CBE4FA" },
      { t: "buttons", ang: 0.0, s0: 0.36, s1: 0.84, n: 4, r: 0.022, color: "#E2E8F0" },
      // Dark formal trousers
      { t: "band", s0: 0.0, s1: 0.24, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.88,
    mouth: "line",
    brows: { ang: 0.14, height: 0.024 },
    glasses: true,
  },
};

export const SETH_CONCERNED: Face = {
  eyes: "moon",
  lid: 0.9,
  mouth: "line",
  mouthTilt: -0.06,
  brows: { ang: 0.22, height: 0.036 },
  glasses: true,
};

export const SETH_RESOLUTE: Face = {
  eyes: "moon",
  lid: 0.88,
  mouth: "line",
  mouthTilt: -0.02,
  brows: { ang: 0.12, height: 0.022 },
  glasses: true,
};

/** 2. Carpenter (Raju — 30-year-old Indian man): slim build, short dark hair, brown work shirt & dark trousers */
export const RAJU: CastDef = {
  style: {
    stripeA: "#7C4A2D",
    stripeB: "#A46B46",
    bandana: "#452719",
    dots: "#F5E6D3",
    skin: "#F2DFCE",
    skinShade: [0.89, 0.84, 0.89],
    width: 0.94,
    hat: null,
    hair: {
      color: "#1B171E",
      theta: 1.14,
      amp: 0.11,
      spikes: 8,
      tufts: 5,
      vol: 0.045,
      fall: { phi: -0.32, width: 0.28, length: 0.18 },
    },
    clothes: [
      { t: "plain", color: "#7C4A2D" },
      { t: "open", s0: 0.84, s1: 1.12, a0: 0.07, a1: 0.18, inner: "#9A6242" },
      { t: "buttons", ang: 0.0, s0: 0.42, s1: 0.82, n: 3, r: 0.022, color: "#4A2B18" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.88,
    mouth: "line",
    brows: { ang: 0.1, height: 0.02 },
  },
};

export const RAJU_EMPATHY: Face = {
  eyes: "moon",
  lid: 0.88,
  mouth: "line",
  mouthTilt: -0.04,
  brows: { ang: 0.18, height: 0.03 },
};

/** 3a. Background Carpenter 1: muted olive work shirt & dark trousers */
export const BG_CARPENTER_1: CastDef = {
  style: {
    stripeA: "#4B5E4A",
    stripeB: "#CBD5E1",
    bandana: "#334155",
    dots: "#F1F5F9",
    skin: "#F0DEC9",
    skinShade: [0.89, 0.85, 0.9],
    width: 0.96,
    hat: null,
    hair: {
      color: "#252028",
      theta: 1.16,
      amp: 0.06,
      spikes: 6,
      tufts: 2,
      vol: 0.028,
    },
    clothes: [
      { t: "plain", color: "#4B5E4A" },
      { t: "buttons", ang: 0.0, s0: 0.45, s1: 0.88, n: 3, r: 0.02, color: "#334155" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.88,
    mouth: "line",
    brows: { ang: 0.06, height: 0.016 },
  },
};

/** 3b. Background Carpenter 2: muted slate-grey work shirt & dark trousers */
export const BG_CARPENTER_2: CastDef = {
  style: {
    stripeA: "#64748B",
    stripeB: "#E2E8F0",
    bandana: "#1E293B",
    dots: "#F8FAFC",
    skin: "#F3E2D0",
    skinShade: [0.89, 0.85, 0.9],
    width: 1.0,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#3F3B45",
      theta: 1.18,
      amp: 0.05,
      spikes: 6,
      tufts: 2,
      vol: 0.024,
    },
    clothes: [
      { t: "plain", color: "#64748B" },
      { t: "buttons", ang: 0.0, s0: 0.45, s1: 0.88, n: 3, r: 0.02, color: "#475569" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#18181B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.88,
    mouth: "line",
    brows: { ang: 0.08, height: 0.018 },
  },
};

/** 4a. Mother (Scene 06 Indian Home Kitchen): modest Indian household saree/kurti in warm terracotta & gold */
export const MOTHER: CastDef = {
  style: {
    stripeA: "#9B2C2C",
    stripeB: "#F59E0B",
    bandana: "#7F1D1D",
    dots: "#FEF3C7",
    skin: "#F4E3D3",
    skinShade: [0.9, 0.85, 0.9],
    width: 0.94,
    hat: null,
    hair: {
      color: "#1B161E",
      theta: 1.24,
      amp: 0.03,
      spikes: 5,
      tufts: 2,
      vol: 0.028,
    },
    ponytail: { color: "#1B161E", band: "#D97706", az: Math.PI, length: 0.42 },
    clothes: [
      { t: "plain", color: "#9B2C2C" },
      // Modest saree/dupatta diagonal drape & golden border
      { t: "open", s0: 0.14, s1: 1.1, a0: 0.45, a1: 0.14, inner: "#B45309" },
      { t: "band", s0: 0.0, s1: 0.16, color: "#7F1D1D" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.88,
    mouth: "line",
    brows: { ang: 0.06, height: 0.018 },
  },
};

/** 4b. Young Child (Scene 06 Indian Home Kitchen): modest yellow/cream household shirt & dark trousers */
export const CHILD: CastDef = {
  style: {
    stripeA: "#EAB308",
    stripeB: "#FEF9C3",
    bandana: "#1E3A5F",
    dots: "#FFFFFF",
    skin: "#F6E7D8",
    skinShade: [0.9, 0.86, 0.91],
    width: 0.86,
    size: 0.68,
    hat: null,
    hair: {
      color: "#1E1922",
      theta: 1.15,
      amp: 0.09,
      spikes: 7,
      tufts: 4,
      vol: 0.038,
    },
    clothes: [
      { t: "plain", color: "#EAB308" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#334155" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.9,
    mouth: "line",
    brows: { ang: 0.04, height: 0.016 },
  },
};
