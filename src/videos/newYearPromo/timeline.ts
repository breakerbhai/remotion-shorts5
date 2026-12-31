// NEW YEAR 2027 LIVE PROMO — 3D CAMERA & PATROL TIMELINE (33.0s / 990 FRAMES @ 30fps)
// 5 bold continuous cinematic camera moves across the sunlit 3D Indian border outpost!

import { Easing } from "remotion";
import {
  S1_END,
  S2_END,
  S3_END,
  S4_END,
  S5_END,
  clamp,
  lerp,
} from "./constants";

export const HERO_POS = { x: 0, z: -4.0 } as const;
export const FLAG_POS = { x: -7.5, z: -12.5 } as const;
export const AGNI5_POS = { x: 0, z: -29.0 } as const;
export const KALI_POS = { x: 28.0, z: -10.0 } as const;
export const S400_POS = { x: -22.0, z: -13.0 } as const;
export const TANK_POSITIONS = [
  { x: -14, z: -17 },
  { x: -5, z: -19 },
  { x: 4, z: -19 },
  { x: 13, z: -17 },
] as const;

export const PATROL_Z = 3.5;
export function evalPatrolX(frame: number): number {
  const t = clamp((frame - S3_END) / Math.max(1, S4_END - S3_END - 1), 0, 1);
  return lerp(-12.5, 12.5, t);
}

const easeInOut = Easing.inOut(Easing.cubic);
const easeOut = Easing.out(Easing.cubic);

export interface PromoCameraState {
  shot: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export function promoCamera(frame: number): PromoCameraState {
  const f = clamp(frame, 0, S5_END - 1);
  // Subtle handheld breathing drift so zero frames ever freeze
  const dx = 0.08 * Math.sin(f * 0.055);
  const dy = 0.06 * Math.sin(f * 0.043);
  const dz = 0.06 * Math.cos(f * 0.039);

  // SHOT 1 (f0-f150): Bright sunlit hero shot — Gumnam Bhai saluting center, flag & golden fireworks overhead!
  if (f < S1_END) {
    const t = easeInOut(f / Math.max(1, S1_END - 1));
    return {
      shot: 1,
      position: [lerp(1.5, -1.2, t) + dx, lerp(2.15, 2.45, t) + dy, lerp(5.4, 3.2, t) + dz],
      lookAt: [lerp(-0.2, -0.4, t), lerp(2.1, 2.5, t), -4.5],
      fov: 48,
    };
  }

  // SHOT 2 (f150-f330): Smooth armored pan across S-400, 4 Arjun tanks & Rafales -> Agni-5 open silo!
  if (f < S2_END) {
    const t = easeInOut((f - S1_END) / Math.max(1, S2_END - S1_END - 1));
    return {
      shot: 2,
      position: [lerp(-28.0, 12.0, t) + dx, lerp(4.8, 9.2, t) + dy, lerp(-1.5, -3.0, t) + dz],
      lookAt: [lerp(-18.0, 0.0, t), lerp(3.4, 8.6, t), lerp(-14.0, -29.0, t)],
      fov: 50,
    };
  }

  // SHOT 3 (f330-f540): Unobstructed 160° orbit around metallic KALI-5000 turret powering up (cyan core!)
  if (f < S3_END) {
    const t = easeInOut((f - S2_END) / Math.max(1, S3_END - S2_END - 1));
    const r = lerp(14.8, 12.8, t);
    const ang = lerp(-0.55, 2.25, t);
    return {
      shot: 3,
      position: [
        KALI_POS.x + Math.sin(ang) * r + dx,
        lerp(5.2, 6.4, t) + dy,
        KALI_POS.z + Math.cos(ang) * r + dz,
      ],
      lookAt: [KALI_POS.x, 2.6, KALI_POS.z],
      fov: 46,
    };
  }

  // SHOT 4 (f540-f750): Lateral tracking shot following Gumnam Bhai + Indian soldiers patrolling border fence!
  if (f < S4_END) {
    const px = evalPatrolX(f);
    const t = (f - S3_END) / Math.max(1, S4_END - S3_END - 1);
    return {
      shot: 4,
      position: [px + lerp(-2.4, -1.6, t) + dx, lerp(2.25, 2.45, t) + dy, PATROL_Z - 6.8 + dz],
      lookAt: [px + 1.2, 1.75, PATROL_Z + 1.0],
      fov: 46,
    };
  }

  // SHOT 5 (f750-f990): Epic sweeping border base pullback with tanks, soldiers saluting, flag, Rafales & fireworks!
  const u = (f - S4_END) / Math.max(1, S5_END - S4_END - 1);
  const eased = easeOut(u);
  const ang = lerp(0.0, 0.52, eased);
  const radius = lerp(10.5, 42.0, eased);
  return {
    shot: 5,
    position: [
      Math.sin(ang) * radius + dx,
      lerp(2.6, 17.5, eased) + dy,
      -4.0 + Math.cos(ang) * radius + dz,
    ],
    lookAt: [0, lerp(2.1, 4.4, eased), lerp(-4.5, -14.0, eased)],
    fov: 52,
  };
}
