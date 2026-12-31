// NEW YEAR 2027 LIVE PROMO — 3D CAMERA & PATROL TIMELINE (33.0s / 990 FRAMES @ 30fps)
// 5 bold continuous cinematic camera moves across the sunlit 3D Indian border outpost!

import { Easing } from "remotion";
import {
  MISSILE_IMPACT_F,
  MISSILE_LAUNCH_F,
  S1_END,
  S1_SWAP,
  S2_END,
  S3_END,
  S4_END,
  S5_END,
  clamp,
  lerp,
} from "./constants";

export const HERO_POS = { x: 0, z: -4.0 } as const;
export const ENEMY_TANK_POS = { x: 4.8, z: -11.5 } as const;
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
export const HERO_S4_POS = { x: 0, z: PATROL_Z } as const;

// Ballistic missile launch from Indian side -> enemy tank on midground/right
export function evalBaaroodMissile(frame: number): {
  pos: [number, number, number];
  next: [number, number, number];
  active: boolean;
  impacted: boolean;
} {
  const start: [number, number, number] = [-4.6, 2.9, -6.0];
  const end: [number, number, number] = [ENEMY_TANK_POS.x, 1.35, ENEMY_TANK_POS.z];
  if (frame < MISSILE_LAUNCH_F) return { pos: start, next: [start[0] + 1, start[1] + 0.3, start[2] - 0.5], active: false, impacted: false };
  if (frame >= MISSILE_IMPACT_F) return { pos: end, next: end, active: false, impacted: true };
  const evalAt = (u: number): [number, number, number] => {
    const c = clamp(u, 0, 1);
    const inv = 1 - c;
    const midX = 0.2;
    const midY = 5.4;
    const midZ = -8.2;
    return [
      inv * inv * start[0] + 2 * inv * c * midX + c * c * end[0],
      inv * inv * start[1] + 2 * inv * c * midY + c * c * end[1],
      inv * inv * start[2] + 2 * inv * c * midZ + c * c * end[2],
    ];
  };
  const u = (frame - MISSILE_LAUNCH_F) / Math.max(1, MISSILE_IMPACT_F - MISSILE_LAUNCH_F);
  return { pos: evalAt(u), next: evalAt(Math.min(1, u + 0.05)), active: true, impacted: false };
}

const easeInOut = Easing.inOut(Easing.cubic);

export interface PromoCameraState {
  shot: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export function promoCamera(frame: number): PromoCameraState {
  const f = clamp(frame, 0, S5_END - 1);
  // Subtle handheld breathing drift so zero frames ever freeze
  const dx = 0.06 * Math.sin(f * 0.055);
  const dy = 0.05 * Math.sin(f * 0.043);
  const dz = 0.05 * Math.cos(f * 0.039);

  // SHOT 1A (f0-f75): Centered IND hero (x=0) facing camera with golden fireworks bursting high behind him!
  if (f < S1_SWAP) {
    const t = easeInOut(f / Math.max(1, S1_SWAP - 1));
    return {
      shot: 1,
      position: [Math.sin(t * Math.PI) * 0.25 + dx, lerp(2.1, 2.25, t) + dy, lerp(4.7, 3.8, t) + dz],
      lookAt: [0, lerp(2.05, 2.2, t), HERO_POS.z],
      fov: 50,
    };
  }

  // SHOT 1B (f75-f165): Pull back & frame missile launching from Indian side straight into enemy tank explosion!
  if (f < S1_END) {
    const t = easeInOut((f - S1_SWAP) / Math.max(1, S1_END - S1_SWAP - 1));
    const boomAge = f - MISSILE_IMPACT_F;
    const shake = boomAge >= 0 && boomAge < 14 ? (1 - boomAge / 14) * 0.35 : 0;
    const sx = shake * Math.sin(f * 4.8);
    const sy = shake * Math.cos(f * 5.2);
    return {
      shot: 1,
      position: [lerp(0.2, 1.4, t) + dx + sx, lerp(2.25, 3.85, t) + dy + sy, lerp(3.8, 10.6, t) + dz],
      lookAt: [lerp(0.0, 2.2, t), lerp(2.15, 2.25, t), lerp(-4.5, -10.5, t)],
      fov: lerp(50, 56, t),
    };
  }

  // SHOT 2 (f165-f330): Smooth armored pan across S-400, 4 Arjun tanks & Rafales -> Agni-5 open silo!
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

  // SHOT 4 (f540-f750): Centered IND hero (x=0), pulled back cleanly (zero left-edge clip!), slow dolly push + arc!
  if (f < S4_END) {
    const t = (f - S3_END) / Math.max(1, S4_END - S3_END - 1);
    const arcX = lerp(-1.25, 1.25, t);
    const pushZ = lerp(PATROL_Z - 9.8, PATROL_Z - 7.8, t);
    return {
      shot: 4,
      position: [arcX + dx, lerp(2.15, 2.38, t) + dy, pushZ + dz],
      lookAt: [0, 1.85, PATROL_Z],
      fov: 48,
    };
  }

  // SHOT 5 (f750-f990): Continuous smooth cinematic pullback + upward crane ALL THE WAY through f989 (ZERO freeze!)
  const u = (f - S4_END) / Math.max(1, S5_END - S4_END - 1);
  const ang = lerp(-0.18, 0.62, u);
  const radius = lerp(10.0, 44.0, u);
  const height = lerp(2.8, 22.5, u);
  return {
    shot: 5,
    position: [
      Math.sin(ang) * radius + dx,
      height + dy,
      -4.0 + Math.cos(ang) * radius + dz,
    ],
    lookAt: [lerp(0.0, 1.0, u), lerp(2.0, 4.4, u), lerp(-4.5, -13.5, u)],
    fov: 52,
  };
}
