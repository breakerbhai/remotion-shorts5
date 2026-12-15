// Day11Short · CAST: 2 Lead Characters (Raju & Seth Ji) + 20 Karigar Style3 definitions.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";
import { KARIGARS, type KarigarStation } from "./layout";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** Lead 1 — Raju: Narrator Karigar in mustard-ochre work shirt + navy carpenter apron, spiky dark hair */
export const RAJU: CastDef = {
  style: {
    stripeA: "#B8862D",
    stripeB: "#F5C249",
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
      { t: "plain", color: "#D48C28" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#364152" },
      { t: "panel", s0: 0.06, s1: 0.96, a: 0.72, color: "#1E3A5F" },
      { t: "buttons", ang: 0.25, s0: 0.48, s1: 0.85, n: 2, r: 0.03, color: "#F5D061" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.76,
    mouth: "line",
    brows: { ang: 0.08, height: 0.02 },
  },
};

export const RAJU_EMPATHY: Face = {
  eyes: "moon",
  lid: 0.65,
  mouth: "wavy",
  brows: { ang: -0.14, height: 0.035 },
};

/** Lead 2 — Seth Ji: Factory Owner in crisp cream kurta + charcoal-brown tailored vest, salt-and-pepper hair + mustache */
export const SETH: CastDef = {
  style: {
    stripeA: "#4B3621",
    stripeB: "#F6F1E7",
    bandana: "#7C2D12",
    dots: "#FEF3C7",
    skin: "#F8EFE4",
    skinShade: [0.89, 0.85, 0.91],
    width: 1.1,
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
      { t: "plain", color: "#F6F1E7" },
      { t: "open", s0: 0.14, s1: 1.14, a0: 0.38, a1: 0.24, inner: "#3B332E" },
      { t: "band", s0: 0.0, s1: 0.18, color: "#3B332E" },
      { t: "buttons", ang: 0.38, s0: 0.35, s1: 0.92, n: 3, r: 0.032, color: "#D4A039" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.54,
    mouth: "line",
    brows: { ang: 0.12, height: 0.01 },
  },
};

export const SETH_WEARY: Face = {
  eyes: "line",
  mouth: "wavy",
  brows: { ang: -0.16, height: 0.025 },
};

export const SETH_RESOLUTE: Face = {
  eyes: "moon",
  lid: 0.64,
  mouth: "line",
  brows: { ang: -0.06, height: 0.02 },
};

export function makeKarigarStyle(k: KarigarStation, idx: number): Style3 {
  const hasBandana = idx % 3 === 1;
  return {
    stripeA: k.shirtA,
    stripeB: k.shirtB,
    bandana: idx % 2 === 0 ? "#1E3A5F" : "#9E472A",
    dots: "#FAF3E8",
    skin: idx % 2 === 0 ? "#FBF4EB" : "#F5EAD9",
    skinShade: [0.9, 0.86, 0.92],
    width: 0.96 + (idx % 3) * 0.04,
    mark: idx % 4 === 0 ? { t: "mustache" } : undefined,
    hat: hasBandana ? undefined : null,
    hair: hasBandana
      ? undefined
      : {
          color: idx % 5 === 0 ? "#3F3D46" : "#1E1B24",
          theta: 1.14,
          amp: 0.09,
          spikes: 7 + (idx % 3),
          tufts: 3,
          vol: 0.035,
        },
    clothes:
      idx % 2 === 0
        ? [
            { t: "plain", color: k.shirtA },
            { t: "panel", s0: 0.05, s1: 0.94, a: 0.68, color: "#334155" },
            { t: "band", s0: 0.0, s1: 0.2, color: "#27272A" },
          ]
        : [
            { t: "stripes", a: k.shirtA, b: k.shirtB },
            { t: "band", s0: 0.0, s1: 0.22, color: "#3F3F46" },
          ],
  };
}

export const KARIGAR_CAST: { station: KarigarStation; style: Style3; face: Face }[] = KARIGARS.map((k, idx) => ({
  station: k,
  style: makeKarigarStyle(k, idx),
  face: {
    eyes: "moon",
    lid: 0.68 + (idx % 3) * 0.06,
    mouth: idx % 3 === 0 ? "smirk" : "line",
    brows: { ang: idx % 2 === 0 ? 0.06 : -0.04, height: 0.015 },
  },
}));
