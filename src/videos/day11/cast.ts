// Day11Short · CAST: character data (Style3 + resting Face) using cartoon-shorts-kit patterns.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** Raju: young eager workshop apprentice in mustard-ochre shirt, dark blue work apron, spiky dark hair. */
export const RAJU: CastDef = {
  style: {
    stripeA: "#D9821E",
    stripeB: "#F5C249",
    bandana: "#1D4E89",
    dots: "#F7EFE2",
    skin: "#FBF4EB",
    skinShade: [0.91, 0.87, 0.93],
    width: 0.98,
    hat: null,
    hair: {
      color: "#221B24",
      theta: 1.12,
      amp: 0.14,
      spikes: 9,
      tufts: 6,
      vol: 0.06,
      fall: { phi: -0.35, width: 0.35, length: 0.24 },
    },
    clothes: [
      { t: "plain", color: "#E8A22C" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#3D495E" },
      { t: "panel", s0: 0.06, s1: 0.98, a: 0.72, color: "#274C77" },
      { t: "buttons", ang: 0.28, s0: 0.45, s1: 0.85, n: 2, r: 0.032, color: "#F5D061" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.78,
    mouth: "smirk",
    brows: { ang: 0.12, height: 0.02 },
  },
};

export const RAJU_SHOCK: Face = {
  eyes: "O",
  mouth: "o",
  mouthOpen: 0.95,
  brows: { ang: -0.25, height: 0.06 },
};

export const RAJU_LAUGH: Face = {
  eyes: "arc",
  mouth: "laugh",
  mouthOpen: 0.95,
  brows: { ang: -0.1, height: 0.04 },
};

/** Ustad Sharma Ji: calm senior master mechanic with striped indigo kurta/vest, handlebar mustache, neat silver-streaked cap. */
export const SHARMA: CastDef = {
  style: {
    stripeA: "#2E5A88",
    stripeB: "#ECE6DA",
    bandana: "#B83B2A",
    dots: "#F5E9D3",
    skin: "#F9F1E7",
    skinShade: [0.9, 0.86, 0.92],
    width: 1.12,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#3A3742",
      theta: 1.18,
      amp: 0.06,
      spikes: 7,
      tufts: 3,
      vol: 0.03,
    },
    clothes: [
      { t: "stripes", a: "#2E5A88", b: "#F3EDE2" },
      { t: "open", s0: 0.18, s1: 1.12, a0: 0.34, a1: 0.22, inner: "#5B3C2B" },
      { t: "band", s0: 0.0, s1: 0.2, color: "#3F3530" },
      { t: "buttons", ang: 0.36, s0: 0.36, s1: 0.88, n: 3, r: 0.03, color: "#E6B84D" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 0.62,
    mouth: "line",
    brows: { ang: 0.05, height: 0.015 },
  },
};

export const SHARMA_SMILE: Face = {
  eyes: "moon",
  lid: 0.72,
  mouth: "smile",
  brows: { ang: -0.05, height: 0.025 },
};
