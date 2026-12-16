// Day11Short · CAST: 4 Distinct Front-Facing Characters:
//   1. Hero Raju: yellow/orange reflective safety vest over dark work shirt
//   2. Seth Ji: spectacles, mustache, striped shirt, dark waistcoat
//   3. Senior Mistri: older mustache artisan in white shirt w/ pocket hisaab diary
//   4. 1 Background Karigar: quiet upholstery work at far-left table
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** 1. Hero Raju: dark work shirt + bright yellow/orange reflective safety vest */
export const RAJU: CastDef = {
  style: {
    stripeA: "#EA580C",
    stripeB: "#1E293B",
    bandana: "#1E3A5F",
    dots: "#FAF3E8",
    skin: "#FBF4EB",
    skinShade: [0.9, 0.86, 0.92],
    width: 0.98,
    hat: null,
    hair: {
      color: "#221B24",
      theta: 1.12,
      amp: 0.14,
      spikes: 9,
      tufts: 6,
      vol: 0.055,
      fall: { phi: -0.35, width: 0.32, length: 0.22 },
    },
    clothes: [
      { t: "plain", color: "#1E293B" },
      { t: "panel", s0: 0.08, s1: 1.05, a: 1.18, color: "#EA580C" },
      { t: "band", s0: 0.32, s1: 0.42, color: "#FACC15" },
      { t: "band", s0: 0.62, s1: 0.72, color: "#FACC15" },
      { t: "open", s0: 0.12, s1: 1.12, a0: 0.18, a1: 0.14, inner: "#1E293B" },
      { t: "band", s0: 0.0, s1: 0.14, color: "#111827" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.8,
    mouth: "line",
    brows: { ang: 0.08, height: 0.02 },
  },
};

export const RAJU_EMPATHY: Face = {
  eyes: "moon",
  lid: 0.76,
  mouth: "wavy",
  brows: { ang: 0.18, height: 0.032 },
};

/** 2. Seth Ji: spectacles, mustache, striped shirt + dark waistcoat */
export const SETH: CastDef = {
  style: {
    stripeA: "#3B5978",
    stripeB: "#F8F4EC",
    bandana: "#7C2D12",
    dots: "#FEF3C7",
    skin: "#F8EFE4",
    skinShade: [0.89, 0.85, 0.91],
    width: 1.08,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#4B4952",
      theta: 1.2,
      amp: 0.05,
      spikes: 6,
      tufts: 2,
      vol: 0.025,
    },
    clothes: [
      { t: "stripes", a: "#3B5978", b: "#F8F4EC" },
      { t: "panel", s0: 0.14, s1: 1.12, a: 1.1, color: "#27272A" },
      { t: "open", s0: 0.16, s1: 1.14, a0: 0.34, a1: 0.22, inner: "#F8F4EC" },
      { t: "band", s0: 0.0, s1: 0.16, color: "#18181B" },
      { t: "buttons", ang: 0.34, s0: 0.34, s1: 0.9, n: 3, r: 0.03, color: "#D4A039" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.8,
    mouth: "line",
    brows: { ang: 0.16, height: 0.026 },
    glasses: true,
  },
};

/** Open worried eyes, inner-tilted-up brows, tense frown, spectacles */
export const SETH_WORRIED: Face = {
  eyes: "O",
  mouth: "wavy",
  mouthTilt: -0.05,
  brows: { ang: 0.24, height: 0.038 },
  glasses: true,
};

export const SETH_RESOLUTE: Face = {
  eyes: "moon",
  lid: 0.82,
  mouth: "line",
  brows: { ang: 0.14, height: 0.025 },
  glasses: true,
};

/** 3. Senior Mistri: older mustache artisan in crisp white shirt near office corner */
export const MISTRI: CastDef = {
  style: {
    stripeA: "#E2E8F0",
    stripeB: "#FFFFFF",
    bandana: "#1E3A5F",
    dots: "#F8FAFC",
    skin: "#F5EAD9",
    skinShade: [0.9, 0.86, 0.92],
    width: 1.02,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#6B7280",
      theta: 1.16,
      amp: 0.06,
      spikes: 6,
      tufts: 2,
      vol: 0.025,
    },
    clothes: [
      { t: "plain", color: "#F8FAFC" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#334155" },
      { t: "buttons", ang: 0.0, s0: 0.45, s1: 0.92, n: 3, r: 0.026, color: "#475569" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.78,
    mouth: "wavy",
    brows: { ang: 0.18, height: 0.03 },
  },
};

/** 4. Background Karigar: working quietly at far-left upholstery table */
export const BG_KARIGAR: CastDef = {
  style: {
    stripeA: "#1E40AF",
    stripeB: "#DBEAFE",
    bandana: "#9E472A",
    dots: "#FAF3E8",
    skin: "#F7EDE0",
    skinShade: [0.9, 0.86, 0.92],
    width: 0.98,
    clothes: [
      { t: "plain", color: "#2563EB" },
      { t: "panel", s0: 0.06, s1: 0.94, a: 0.68, color: "#1E293B" },
      { t: "band", s0: 0.0, s1: 0.2, color: "#18181B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.75,
    mouth: "line",
    brows: { ang: 0.04, height: 0.015 },
  },
};
