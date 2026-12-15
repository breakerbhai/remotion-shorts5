// Day11Short · CAST: 4 Distinct High-Detail Characters Only (Raju, Seth Ji, Senior Mistri, 1 Background Karigar).
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** 1. Raju (Hero Worker / Narrator): dusty work shirt + utility vest, spiky dark hair */
export const RAJU: CastDef = {
  style: {
    stripeA: "#C98A3B",
    stripeB: "#F3D39C",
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
      { t: "plain", color: "#D69E54" },
      { t: "open", s0: 0.16, s1: 1.12, a0: 0.42, a1: 0.28, inner: "#334155" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#27303F" },
      { t: "buttons", ang: 0.36, s0: 0.42, s1: 0.88, n: 2, r: 0.03, color: "#EAB308" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.78,
    mouth: "line",
    brows: { ang: 0.08, height: 0.02 },
  },
};

export const RAJU_EMPATHY: Face = {
  eyes: "moon",
  lid: 0.72,
  mouth: "wavy",
  brows: { ang: 0.18, height: 0.032 },
};

/** 2. Seth Ji (Factory Owner): spectacles, mustache, crisp formal shirt + tailored waistcoat */
export const SETH: CastDef = {
  style: {
    stripeA: "#3B2F2A",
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
      { t: "plain", color: "#F8F4EC" },
      { t: "open", s0: 0.16, s1: 1.14, a0: 0.36, a1: 0.22, inner: "#3B2F2A" },
      { t: "band", s0: 0.0, s1: 0.18, color: "#2D2522" },
      { t: "buttons", ang: 0.36, s0: 0.36, s1: 0.9, n: 3, r: 0.03, color: "#D4A039" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.78,
    mouth: "line",
    brows: { ang: 0.18, height: 0.028 },
    glasses: true,
  },
};

/** Open worried eyes, inner-tilted-up brows (ang > 0), tense frown, spectacles — NEVER closed/happy eyes */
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

/** 3. Senior Mistri (Artisan holding pocket hisaab diary near cabin door) */
export const MISTRI: CastDef = {
  style: {
    stripeA: "#475569",
    stripeB: "#F1F5F9",
    bandana: "#1E3A5F",
    dots: "#F8FAFC",
    skin: "#F5EAD9",
    skinShade: [0.9, 0.86, 0.92],
    width: 1.02,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#52525B",
      theta: 1.16,
      amp: 0.07,
      spikes: 7,
      tufts: 3,
      vol: 0.03,
    },
    clothes: [
      { t: "stripes", a: "#475569", b: "#E2E8F0" },
      { t: "open", s0: 0.16, s1: 1.1, a0: 0.35, a1: 0.22, inner: "#334155" },
      { t: "band", s0: 0.0, s1: 0.2, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.74,
    mouth: "line",
    brows: { ang: 0.14, height: 0.024 },
  },
};

/** 4. Background Karigar (working quietly on upholstery in far background) */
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
    lid: 0.72,
    mouth: "line",
    brows: { ang: 0.04, height: 0.015 },
  },
};
