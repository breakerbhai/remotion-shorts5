// Day12Short · CAST: Strict Character Continuity for 12-Scene Storyboard
//   1. RAJU (Factory Worker, ~26yo): medium brown skin, short black hair, wide-open eyes (lid = 1.0)
//      - Scenes 01-09: Red-and-black checkered shirt, dark charcoal trousers
//      - Scenes 10-12: Clean festive kurta/shirt after changing at home
//   2. MANAGER (Middle-aged Indian man): medium brown skin, short black hair, neat moustache, light blue button-up shirt & dark trousers
//   3. MISTRI / MECHANIC (Scene 11): Middle-aged Indian man in grey work shirt & dark trousers
//   4. MOTHER (Scene 10 Home), WEDDING GUESTS (Scene 12 Dawat)
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

export interface CastDef {
  style: Style3;
  face: Face;
}

/** 1a. Raju — Factory Outfit (Scenes 01–09): Exact red-and-black checkered shirt, dark charcoal trousers */
export const RAJU_FACTORY: CastDef = {
  style: {
    stripeA: "#C8232C",
    stripeB: "#18181C",
    bandana: "#18181C",
    dots: "#F5E6D3",
    skin: "#D9A483",
    skinShade: [0.87, 0.81, 0.86],
    width: 0.96,
    hat: null,
    hair: {
      color: "#17141A",
      theta: 1.14,
      amp: 0.11,
      spikes: 8,
      tufts: 5,
      vol: 0.045,
      fall: { phi: -0.32, width: 0.28, length: 0.18 },
    },
    clothes: [
      { t: "check", a: "#C8232C", b: "#18181C" },
      { t: "open", s0: 0.84, s1: 1.12, a0: 0.06, a1: 0.16, inner: "#F1ECE6" },
      { t: "buttons", ang: 0.0, s0: 0.36, s1: 0.84, n: 4, r: 0.022, color: "#1F2937" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#1E222A" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 1.0,
    mouth: "line",
    brows: { ang: 0.08, height: 0.022 },
  },
};

/** 1b. Raju — Clean Festive Kurta Outfit (Scenes 10b–12) */
export const RAJU_FESTIVE: CastDef = {
  style: {
    stripeA: "#F2D492",
    stripeB: "#D9A441",
    bandana: "#9E2A2B",
    dots: "#FFF8E7",
    skin: "#D9A483",
    skinShade: [0.87, 0.81, 0.86],
    width: 0.96,
    hat: null,
    hair: RAJU_FACTORY.style.hair,
    clothes: [
      { t: "plain", color: "#F5E1B8" },
      { t: "panel", s0: 0.56, s1: 1.06, a: 0.14, color: "#B83B2B" },
      { t: "buttons", ang: 0.0, s0: 0.60, s1: 0.98, n: 3, r: 0.022, color: "#FDE68A" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#1E222A" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 1.0,
    mouth: "line",
    brows: { ang: 0.06, height: 0.022 },
  },
};

export const RAJU_STUNNED: Face = {
  eyes: "O",
  lid: 1.0,
  mouth: "o",
  mouthOpen: 0.45,
  brows: { ang: 0.24, height: 0.045 },
};

export const RAJU_REFUSE: Face = {
  eyes: "moon",
  lid: 1.0,
  mouth: "line",
  mouthTilt: -0.05,
  brows: { ang: 0.18, height: 0.028 },
};

export const RAJU_ANGRY: Face = {
  eyes: "moon",
  lid: 1.0,
  mouth: "wavy",
  mouthTilt: -0.08,
  brows: { ang: -0.26, height: 0.015 },
};

export const RAJU_THOUGHTFUL: Face = {
  eyes: "moon",
  lid: 1.0,
  mouth: "line",
  mouthTilt: -0.03,
  brows: { ang: 0.16, height: 0.030 },
};

/** 2. Manager (Middle-aged Indian man): light blue button-up shirt, dark trousers, neat moustache */
export const MANAGER: CastDef = {
  style: {
    stripeA: "#86BEEB",
    stripeB: "#D6ECFC",
    bandana: "#1E3A5F",
    dots: "#EFF6FF",
    skin: "#D19B7A",
    skinShade: [0.87, 0.81, 0.86],
    width: 1.06,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#1E1A22",
      theta: 1.18,
      amp: 0.05,
      spikes: 6,
      tufts: 2,
      vol: 0.024,
    },
    clothes: [
      { t: "plain", color: "#86BEEB" },
      { t: "open", s0: 0.86, s1: 1.14, a0: 0.08, a1: 0.19, inner: "#C7E3FA" },
      { t: "buttons", ang: 0.0, s0: 0.36, s1: 0.84, n: 4, r: 0.022, color: "#E2E8F0" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 1.0,
    mouth: "smile",
    brows: { ang: 0.08, height: 0.024 },
  },
};

export const MANAGER_SMIRK: Face = {
  eyes: "moon",
  lid: 1.0,
  mouth: "smirk",
  mouthTilt: 0.08,
  brows: { ang: -0.14, height: 0.028 },
};

export const MANAGER_PERSUASIVE: Face = {
  eyes: "moon",
  lid: 1.0,
  mouth: "smile",
  mouthScale: 1.08,
  brows: { ang: 0.16, height: 0.032 },
};

/** 3. Mechanic / Mistri (Scene 11): Middle-aged Indian man in grey work shirt & dark trousers */
export const MISTRI: CastDef = {
  style: {
    stripeA: "#6B7280",
    stripeB: "#CBD5E1",
    bandana: "#374151",
    dots: "#F3F4F6",
    skin: "#CC9472",
    skinShade: [0.87, 0.81, 0.86],
    width: 1.02,
    mark: { t: "mustache" },
    hat: null,
    hair: {
      color: "#221E24",
      theta: 1.16,
      amp: 0.07,
      spikes: 6,
      tufts: 3,
      vol: 0.03,
    },
    clothes: [
      { t: "plain", color: "#6B7280" },
      { t: "open", s0: 0.86, s1: 1.12, a0: 0.06, a1: 0.16, inner: "#9CA3AF" },
      { t: "buttons", ang: 0.0, s0: 0.38, s1: 0.84, n: 4, r: 0.022, color: "#E5E7EB" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 1.0,
    mouth: "smile",
    brows: { ang: 0.08, height: 0.022 },
  },
};

/** 4. Mother (Scene 10 Home): Indian household saree/kurti */
export const MOTHER: CastDef = {
  style: {
    stripeA: "#9B2C2C",
    stripeB: "#F59E0B",
    bandana: "#7F1D1D",
    dots: "#FEF3C7",
    skin: "#DBA988",
    skinShade: [0.88, 0.82, 0.87],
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
      { t: "open", s0: 0.14, s1: 1.1, a0: 0.45, a1: 0.14, inner: "#B45309" },
      { t: "band", s0: 0.0, s1: 0.16, color: "#7F1D1D" },
    ],
  },
  face: {
    eyes: "moon",
    lid: 1.0,
    mouth: "line",
    brows: { ang: 0.18, height: 0.03 },
  },
};

/** 5. Wedding Guests (Scene 12 Dawat) */
export const GUEST_MAROON: CastDef = {
  style: {
    stripeA: "#7F1D1D",
    stripeB: "#F59E0B",
    bandana: "#450A0A",
    dots: "#FEF3C7",
    skin: "#D49E7C",
    skinShade: [0.87, 0.81, 0.86],
    width: 1.0,
    hat: null,
    hair: { color: "#1F1B22", theta: 1.18, amp: 0.06, spikes: 6, tufts: 3, vol: 0.03 },
    clothes: [
      { t: "plain", color: "#7F1D1D" },
      { t: "panel", s0: 0.52, s1: 1.06, a: 0.13, color: "#D97706" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#1E293B" },
    ],
  },
  face: { eyes: "moon", lid: 1.0, mouth: "smile", brows: { ang: 0.08, height: 0.02 } },
};

export const GUEST_BLUE: CastDef = {
  style: {
    stripeA: "#1E3A8A",
    stripeB: "#E0E7FF",
    bandana: "#172554",
    dots: "#EFF6FF",
    skin: "#CF9674",
    skinShade: [0.87, 0.81, 0.86],
    width: 0.98,
    hat: null,
    hair: { color: "#221D24", theta: 1.15, amp: 0.08, spikes: 7, tufts: 4, vol: 0.034 },
    clothes: [
      { t: "plain", color: "#1E40AF" },
      { t: "panel", s0: 0.54, s1: 1.06, a: 0.12, color: "#F59E0B" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#18181B" },
    ],
  },
  face: { eyes: "moon", lid: 1.0, mouth: "smile", brows: { ang: 0.06, height: 0.02 } },
};
