// Cast style, expressive faces (eyes: "O", lid: 1.0), and RMS talk() lip-sync for Day14ViewsShort
import type { Style3 } from "../../kit/character/build";
import type { Face, MouthShape } from "../../kit/character/skeleton";
import { MOUTHS } from "../../kit/character/motion";

export interface CastDef {
  style: Style3;
  face: Face;
}

export const HERO_CAST: CastDef = {
  style: {
    stripeA: "#2563EB",
    stripeB: "#1E293B",
    bandana: "#1E293B",
    dots: "#F8FAFC",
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
      { t: "check", a: "#E11D48", b: "#18181B" },
      { t: "open", s0: 0.84, s1: 1.12, a0: 0.06, a1: 0.16, inner: "#F8FAFC" },
      { t: "buttons", ang: 0.0, s0: 0.36, s1: 0.84, n: 4, r: 0.022, color: "#1F2937" },
      { t: "band", s0: 0.0, s1: 0.24, color: "#1E293B" },
    ],
  },
  face: {
    eyes: "O",
    lid: 1.0,
    mouth: "smile",
    brows: { ang: 0.08, height: 0.026 },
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
  smile: { eyes: "O", lid: 1.0, mouth: "smile", brows: { ang: 0.1, height: 0.028 } } satisfies Face,
  grin: { eyes: "O", lid: 1.0, mouth: "laugh", mouthOpen: 0.42, brows: { ang: 0.16, height: 0.036 } } satisfies Face,
  shocked: { eyes: "O", lid: 1.0, mouth: "o", mouthOpen: 0.45, brows: { ang: 0.24, height: 0.048 } } satisfies Face,
  focused: { eyes: "O", lid: 1.0, mouth: "line", brows: { ang: 0.06, height: 0.022 } } satisfies Face,
  nervous: { eyes: "O", lid: 1.0, mouth: "wavy", mouthTilt: -0.05, brows: { ang: 0.22, height: 0.038 } } satisfies Face,
  tired: { eyes: "O", lid: 0.72, mouth: "wavy", mouthTilt: -0.06, brows: { ang: 0.2, height: 0.024 } } satisfies Face,
};
