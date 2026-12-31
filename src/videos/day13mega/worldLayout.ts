// DAY 13 MEGA BATTLE — WORLD COORDINATE & HEIGHTMAP SPECIFICATION
// +Y: Up | +Z: North (Enemy Ridge) | -Z: South (Allied/Indian Base) | -X: West (Russia/Iran) | +X: East
// Inherits terrain heightmap noise character from day12india while strictly obeying Day 13 coordinates.

import { getDay12GroundHeight } from "../day12india/crowdLayout";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// Exact Day 13 landmark coordinates
export const ALLIED_BASE_POS = { x: 0, y: 0, z: -56 } as const;
export const BUNKER_SIREN_POS = { x: 0, y: 5.2, z: -56 } as const;
export const AGNI5_SILO_POS = { x: 0, y: 0, z: -38 } as const;
export const KALI5000_POS = { x: 14, y: 0, z: -44 } as const;
export const INDIA_RADAR_POS = { x: 4, y: 6.2, z: -44 } as const;
export const GUMNAM_POS = { x: 0, y: 0, z: -20.5 } as const;
export const HERO_CMDR_POS = { x: 0, y: 0, z: -21.5 } as const;

export const RUSSIA_S400_POSITIONS = [
  { x: -32, y: 0, z: -34 },
  { x: -27.5, y: 0, z: -32.8 },
  { x: -22.5, y: 0, z: -31.4 },
  { x: -18, y: 0, z: -30 },
] as const;

// Distant Iran Launch Ridge (-85, 8, -18) with 5 pads spaced 6m apart
export const IRAN_RIDGE_POS = { x: -85, y: 8, z: -18 } as const;
export const IRAN_FLAG_POS = { x: -85, y: 8, z: -18 } as const;
export const IRAN_PAD_POSITIONS = [0, 1, 2, 3, 4].map((i) => ({
  x: -85 + (i - 2) * 6,
  y: 8,
  z: -14,
}));

// Enemy Ridge (Z = +52 to +78, elevated Y = +4 to +10)
export const ENEMY_DEPOT_POS = { x: 4, y: 4, z: 68 } as const;
export const ENEMY_RADAR_POS = { x: 22, y: 9, z: 64 } as const;
export const USA_ARTILLERY_POSITIONS = [
  { x: -29, y: 5, z: 58 },
  { x: -24, y: 5, z: 58 },
  { x: -19, y: 5, z: 58 },
  { x: -14, y: 5, z: 58 },
] as const;
export const CHINA_TANK_POSITIONS = [
  { x: 10, y: 4, z: 54 },
  { x: 15, y: 4, z: 54 },
  { x: 20, y: 4, z: 54 },
  { x: 25, y: 4, z: 54 },
] as const;
export const ENEMY_FLAG_SPECS = [
  { country: "usa" as const, x: -18, y: 5, z: 62, poleHeight: 12.2 },
  { country: "israel" as const, x: -6, y: 8, z: 72, poleHeight: 12.6 },
  { country: "china" as const, x: 6, y: 4, z: 58, poleHeight: 12.2 },
  { country: "pakistan" as const, x: 18, y: 8, z: 72, poleHeight: 12.6 },
] as const;

export const INDIA_FLAG_SPECS = [
  { country: "india" as const, x: -42, y: 0, z: -52, poleHeight: 12.6 },
  { country: "india" as const, x: 28, y: 0, z: -52, poleHeight: 12.0 },
  { country: "india" as const, x: 18, y: 0, z: -62, poleHeight: 13.8 },
] as const;

export const RUSSIA_FLAG_POS = { x: -28, y: 0, z: -38 } as const;

export const PARKED_TRUCK_POSITIONS = [
  [-38, -68, 0.15],
  [30, -64, -0.18],
] as const;

export const WATCHTOWER_POS = { x: -36, z: -54 } as const;

export const CAMP_TENT_POSITIONS = [
  [-46, -60, 0.2],
  [32, -62, -0.35],
  [-44, -46, 0.45],
] as const;

export const BUNKER_POS = { x: 0, z: -59.5 } as const;

export interface SightlineObstacle {
  name: string;
  x: number;
  y: number;
  z: number;
  radius: number;
}

// Known poles, bunkers, trucks & props checked by checks.ts so none sit within 6m ahead of lens
export const CAMERA_OBSTACLES: readonly SightlineObstacle[] = [
  ...INDIA_FLAG_SPECS.map((f, i) => ({ name: `india_flag_${i}`, x: f.x, y: f.poleHeight * 0.5, z: f.z, radius: 1.5 })),
  ...ENEMY_FLAG_SPECS.map((f, i) => ({ name: `enemy_flag_${i}`, x: f.x, y: f.y + f.poleHeight * 0.5, z: f.z, radius: 1.5 })),
  { name: "russia_flag", x: RUSSIA_FLAG_POS.x, y: 6.0, z: RUSSIA_FLAG_POS.z, radius: 1.5 },
  { name: "iran_flag", x: IRAN_FLAG_POS.x, y: IRAN_FLAG_POS.y + 6.0, z: IRAN_FLAG_POS.z, radius: 1.5 },
  { name: "bunker", x: BUNKER_POS.x, y: 2.1, z: BUNKER_POS.z, radius: 4.0 },
  { name: "watchtower", x: WATCHTOWER_POS.x, y: 4.0, z: WATCHTOWER_POS.z, radius: 2.5 },
  ...PARKED_TRUCK_POSITIONS.map(([x, z], i) => ({ name: `truck_${i}`, x, y: 1.8, z, radius: 2.5 })),
  ...CAMP_TENT_POSITIONS.map(([x, z], i) => ({ name: `tent_${i}`, x, y: 1.8, z, radius: 2.5 })),
];

// Smooth realistic terrain heightmap honoring exact Day 13 elevations & Day 12 undulation
export function getDay13GroundHeight(x: number, z: number): number {
  // Subtle micro-undulation borrowed from day12india heightmap function (damped so flat bases stay crisp)
  const micro = (getDay12GroundHeight(x * 0.4, -z * 0.4) * 0.08) * (1 - smoothstep(-60, -24, z) * 0.6);

  // Enemy ridge rises smoothly from Z=+42 -> +56 (plateau Y=+4..+8)
  const enemyRamp = smoothstep(40, 56, z) * (1 - smoothstep(82, 108, z));
  const enemyHighCrown = smoothstep(62, 73, z) * (1 - smoothstep(78, 92, z)) * 4.0;
  const enemyRadarMound = Math.exp(-((x - 22) * (x - 22) + (z - 64) * (z - 64)) / 90) * 5.0;
  const enemyH = enemyRamp * 4.0 + enemyHighCrown + enemyRadarMound;

  // Iran ridge elevated plateau at (-85, 8, -18)
  const iranDist = Math.hypot((x + 85) * 0.72, (z + 18) * 1.1);
  const iranPlateau = (1 - smoothstep(14, 34, iranDist)) * 8.0;

  // Flat allied base & silo apron around (0, -45), KALI-5000 (14, -44), and Russia S-400 (-25, -32)
  const baseFlat =
    Math.max(
      1 - smoothstep(18, 30, Math.hypot(x - 2, z + 45)),
      1 - smoothstep(10, 18, Math.hypot(x + 25, z + 32))
    );

  // No-man's-land subtle shallow trench dip between Z=-12 and Z=+12
  const trenchDip =
    Math.exp(-(z * z) / 55) * (1 - smoothstep(45, 65, Math.abs(x))) * -0.45;

  const h = enemyH + iranPlateau + trenchDip + micro * (1 - baseFlat);
  return Number.isFinite(h) ? h : 0;
}

export interface SoldierPlacement {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  faction: "india" | "russia" | "enemy";
}

function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// Frontline Indian infantry behind trenches + rear reserve + enemy ridge troops
export function buildDay13SoldierPlacements(): SoldierPlacement[] {
  const out: SoldierPlacement[] = [];
  // Frontline Indian trench row facing North (+Z) at Z = -28 .. -24
  for (let row = 0; row < 3; row++) {
    for (let x = -24; x <= 24; x += 2.2) {
      if (Math.abs(x) < 3.0 && row === 0) continue; // slight center gap
      const sx = x + (seeded(out.length, 1) - 0.5) * 0.4;
      const sz = -27.5 - row * 2.1 + (seeded(out.length, 2) - 0.5) * 0.3;
      if (Math.hypot(sx - 14, sz + 44) < 18.5) continue; // Keep KALI-5000 360° orbit completely clear!
      out.push({ x: sx, y: getDay13GroundHeight(sx, sz), z: sz, rotY: 0, scale: 0.96 + seeded(out.length, 3) * 0.08, faction: "india" });
    }
  }
  // Allied Base perimeter guards around Agni-5 / Bunker / KALI (wide 18.5m clearance around KALI orbit!)
  for (let i = 0; i < 42; i++) {
    const sx = -20 + seeded(i, 10) * 44;
    const sz = -64 + seeded(i, 11) * 18;
    if (Math.hypot(sx - 14, sz + 44) < 18.5 || Math.hypot(sx, sz + 38) < 7.0) continue;
    out.push({ x: sx, y: getDay13GroundHeight(sx, sz), z: sz, rotY: (seeded(i, 12) - 0.5) * 0.4, scale: 0.98 + seeded(i, 13) * 0.06, faction: "india" });
  }
  // Russia S-400 crew
  for (let i = 0; i < 14; i++) {
    const sx = -35 + seeded(i, 21) * 20;
    const sz = -37 + seeded(i, 22) * 8;
    out.push({ x: sx, y: getDay13GroundHeight(sx, sz), z: sz, rotY: 0.15, scale: 1.0, faction: "russia" });
  }
  // Enemy Ridge infantry facing South (-Z)
  for (let row = 0; row < 2; row++) {
    for (let x = -32; x <= 32; x += 2.6) {
      const sx = x + (seeded(out.length, 31) - 0.5) * 0.5;
      const sz = 52.0 + row * 4.5 + (seeded(out.length, 32) - 0.5) * 0.4;
      out.push({ x: sx, y: getDay13GroundHeight(sx, sz), z: sz, rotY: Math.PI, scale: 0.96 + seeded(out.length, 33) * 0.08, faction: "enemy" });
    }
  }
  return out;
}
