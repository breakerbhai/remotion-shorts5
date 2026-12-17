// Cast styles, expressive faces (eyes: "O", lid: 1.0), and RMS talk() lip-sync for Day13KarkhanaShort
import type { Style3 } from "../../kit/character/build";
import type { Face, MouthShape } from "../../kit/character/skeleton";
import { MOUTHS } from "../../kit/character/motion";

export interface CastDef {
  style: Style3;
  face: Face;
}

export const HERO_CAST: CastDef = {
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
    eyes: "O",
    lid: 1.0,
    mouth: "line",
    brows: { ang: 0.06, height: 0.024 },
  },
};

export const FRIEND_CASUAL: CastDef = {
  style: {
    stripeA: "#0F766E",
    stripeB: "#134E4A",
    bandana: "#0F766E",
    dots: "#CCFBF1",
    skin: "#CE9674",
    skinShade: [0.87, 0.81, 0.86],
    width: 1.0,
    hat: null,
    hair: {
      color: "#1A171E",
      theta: 1.12,
      amp: 0.09,
      spikes: 7,
      tufts: 4,
      vol: 0.04,
      fall: { phi: -0.25, width: 0.24, length: 0.16 },
    },
    clothes: [
      { t: "plain", color: "#0F766E" },
      { t: "band", s0: 0.96, s1: 1.08, color: "#F59E0B" },
      { t: "panel", s0: 0.28, s1: 0.56, a: 0.42, color: "#115E59" },
      { t: "band", s0: 0.0, s1: 0.22, color: "#1F2937" },
    ],
  },
  face: {
    eyes: "O",
    lid: 1.0,
    mouth: "smile",
    brows: { ang: 0.04, height: 0.026 },
  },
};

export const MANAGER_CAST: CastDef = {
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
      amp: 0.06,
      spikes: 6,
      tufts: 3,
      vol: 0.032,
      fall: { phi: -0.2, width: 0.22, length: 0.14 },
    },
    clothes: [
      { t: "plain", color: "#93C5FD" },
      { t: "open", s0: 0.88, s1: 1.12, a0: 0.06, a1: 0.16, inner: "#E0F2FE" },
      { t: "buttons", ang: 0.0, s0: 0.36, s1: 0.92, n: 4, r: 0.022, color: "#1E3A5F" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#111827" },
    ],
  },
  face: {
    eyes: "O",
    lid: 1.0,
    mouth: "line",
    brows: { ang: 0.04, height: 0.022 },
  },
};

export function periodicBlink(frame: number, period = 105, offset = 0): number {
  const m = (((frame + offset) % period) + period) % period;
  if (m < 3) return [0.65, 1.0, 0.5][Math.floor(m)];
  return 0;
}

/** Maps normalized audio RMS (0..1) + frame cadence to crisp character MouthShape */
export function talk(rms: number, frame: number): { talking: boolean; shape: MouthShape } {
  if (rms < 0.08) return { talking: false, shape: MOUTHS.closed };
  const cycle = Math.floor(frame / 2) % 4;
  if (rms > 0.58) return { talking: true, shape: cycle % 2 === 0 ? MOUTHS.A : MOUTHS.O };
  if (rms > 0.32) return { talking: true, shape: cycle === 0 ? MOUTHS.E : cycle === 1 ? MOUTHS.L : MOUTHS.A };
  return { talking: true, shape: cycle % 2 === 0 ? MOUTHS.I : MOUTHS.M };
}

export const FACE_PRESETS = {
  neutral: { eyes: "O", lid: 1.0, mouth: "line", brows: { ang: 0.06, height: 0.024 } } satisfies Face,
  shocked: { eyes: "O", lid: 1.0, mouth: "o", mouthOpen: 0.55, brows: { ang: 0.26, height: 0.048 } } satisfies Face,
  worried: { eyes: "O", lid: 1.0, mouth: "wavy", mouthTilt: -0.05, brows: { ang: 0.24, height: 0.042 } } satisfies Face,
  angry: { eyes: "O", lid: 1.0, mouth: "wavy", mouthTilt: -0.08, brows: { ang: -0.32, height: 0.015 } } satisfies Face,
  grin: { eyes: "O", lid: 1.0, mouth: "laugh", mouthOpen: 0.4, brows: { ang: 0.14, height: 0.032 } } satisfies Face,
  smile: { eyes: "O", lid: 1.0, mouth: "smile", brows: { ang: 0.1, height: 0.028 } } satisfies Face,
  thoughtful: { eyes: "O", lid: 1.0, mouth: "line", mouthTilt: -0.03, brows: { ang: 0.16, height: 0.034 } } satisfies Face,
};
