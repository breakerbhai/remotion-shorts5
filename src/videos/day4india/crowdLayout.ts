// CLEAN REBUILD: DAY 4 CROWD & BATTLEFIELD SPATIAL LAYOUT
// Guarantees:
// 1. Border enemy frontline has sharp detailed enemy jawans closest to camera (z ~ -15..-20).
// 2. ZERO enemy tanks (6), missiles, or China/Pakistan/USA flags in front of enemy jawans.
// 3. ZERO character overlap (>= 2.15m minimum spacing across all detailed soldiers).

import followersRaw from "../../data/followers.json";
import npcsRaw from "../../data/npcs.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.15;

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "enemy";
  role: "hero" | "jasoos" | "follower" | "enemy_front";
  faction: SoldierFaction;
  username?: string;
  x: number;
  y: number;
  z: number;
  loadout: SoldierLoadout;
  pose: SoldierPose;
  scale: number;
  blinkSeed: number;
}

export interface EnemyVehicleSlot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  turretYaw: number;
}

export interface EnemyMissileSlot {
  id: string;
  serial: string;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface EnemyFlagSlot {
  id: "china" | "pakistan" | "usa";
  label: string;
  x: number;
  y: number;
  z: number;
  poleHeight: number;
}

export interface CrowdInstanceTransform {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  tint: string;
}

const followers = followersRaw as string[];
const npcs = (npcsRaw as Array<{ username: string; name: string }>).map((n) => n.username);

function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Border line Z coordinate used by `battlefield.ts`: zLine(x) = -12.5 - x * 0.14 */
export function getBorderLineZ(x: number): number {
  return -12.5 - x * 0.14;
}

// ============================================================================
// 1. HERO + GOLDEN JASOOS + DETAILED INDIA FOLLOWERS (z >= -2.5, spacing >= 2.35m)
// ============================================================================
function buildIndiaDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Hero @indiakifauj on forward staging plain
  slots.push({
    id: "hero_indiakifauj",
    side: "india",
    role: "hero",
    faction: "india",
    username: "indiakifauj",
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, 2.0),
    z: 2.0,
    loadout: "rifle",
    pose: "ready",
    scale: 1.08,
    blinkSeed: 1,
  });

  // Golden Jasoos @gumnaam_a_333 (position animated dynamically in Scene 3 sprint, home pos at [2.8, y, 0.8])
  slots.push({
    id: "golden_jasoos",
    side: "india",
    role: "jasoos",
    faction: "india",
    username: "gumnaam_a_333",
    x: 2.8,
    y: getBattlefieldGroundHeight(2.8, 0.8),
    z: 0.8,
    loadout: "none",
    pose: "point",
    scale: 1.06,
    blinkSeed: 7,
  });

  // 22 detailed follower jawans arranged in clean staggered ranks (every slot >= 2.4m apart)
  const gridCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-3.2, 1.4, "flag", "ready"],
    [-6.0, 2.2, "rifle", "ready"],
    [5.8, 2.1, "rifle", "ready"],
    [-9.0, 3.0, "shield_grenade", "ready"],
    [8.8, 3.1, "flag", "ready"],
    [-12.0, 3.6, "rifle", "march"],
    [11.8, 3.7, "rifle", "march"],

    [-1.8, 4.8, "rifle", "ready"],
    [1.6, 5.0, "rifle", "salute"],
    [-4.8, 5.2, "rifle", "ready"],
    [4.6, 5.4, "shield_grenade", "ready"],
    [-8.0, 5.8, "flag", "ready"],
    [7.8, 5.9, "rifle", "ready"],
    [-11.2, 6.2, "rifle", "ready"],
    [11.0, 6.4, "rifle", "ready"],

    [-2.5, 8.0, "rifle", "ready"],
    [0.5, 8.2, "flag", "ready"],
    [3.4, 8.4, "rifle", "ready"],
    [-6.8, 8.6, "rifle", "salute"],
    [6.6, 8.8, "rifle", "salute"],
    [-10.2, 9.2, "shield_grenade", "ready"],
    [9.8, 9.4, "rifle", "ready"],
  ];

  gridCoords.forEach(([x, z, loadout, pose], idx) => {
    const username = followers[(idx * 17 + 3) % followers.length];
    slots.push({
      id: `india_follower_${idx}`,
      side: "india",
      role: "follower",
      faction: "india",
      username,
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.0,
      blinkSeed: 12 + idx * 3,
    });
  });

  return slots;
}

// ============================================================================
// 2. ENEMY FRONTLINE DETAILED JAWANS (Closest to border & camera: z = zLine(x) - 2.6 .. -5.6)
// ============================================================================
function buildEnemyFrontDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Row 1 (right behind barbed wire fence, closest to camera in Scene 2 tracking pass)
  const row1Xs = [-14.0, -11.2, -8.4, -5.6, -2.8, 0.0, 2.8, 5.6, 8.4, 11.2, 14.0];
  row1Xs.forEach((x, idx) => {
    const z = getBorderLineZ(x) - 2.65;
    const faction: SoldierFaction = idx % 2 === 0 ? "pakistan" : "china";
    const loadout: SoldierLoadout =
      idx === 3 || idx === 7 ? "shield_grenade" : idx === 5 ? "flag" : "rifle";
    slots.push({
      id: `enemy_front_r1_${idx}`,
      side: "enemy",
      role: "enemy_front",
      faction,
      username: npcs[idx % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose: "ready",
      scale: 1.04,
      blinkSeed: 60 + idx * 5,
    });
  });

  // Row 2 (staggered 2.85m behind Row 1, still strictly in front of tanks/missiles/flags)
  const row2Xs = [-12.6, -9.8, -7.0, -4.2, -1.4, 1.4, 4.2, 7.0, 9.8, 12.6];
  row2Xs.forEach((x, idx) => {
    const z = getBorderLineZ(x) - 5.55;
    const faction: SoldierFaction = idx % 2 === 1 ? "pakistan" : "china";
    const loadout: SoldierLoadout = idx === 2 || idx === 7 ? "flag" : "rifle";
    slots.push({
      id: `enemy_front_r2_${idx}`,
      side: "enemy",
      role: "enemy_front",
      faction,
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose: idx % 3 === 0 ? "point" : "ready",
      scale: 1.02,
      blinkSeed: 95 + idx * 7,
    });
  });

  return slots;
}

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildIndiaDetailedSoldiers();
export const ENEMY_FRONT_SOLDIERS: readonly DetailedSoldierSlot[] = buildEnemyFrontDetailedSoldiers();
export const ALL_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = [
  ...INDIA_DETAILED_SOLDIERS,
  ...ENEMY_FRONT_SOLDIERS,
];

// ============================================================================
// 3. ENEMY TANKS (6), STANDING MISSILES (5), & 3 ENEMY FLAGS (CHINA, PAK, USA)
//    Strictly placed FAR BEHIND ALL enemy frontline jawans (z <= -26.5)
// ============================================================================
export const ENEMY_TANKS: readonly EnemyVehicleSlot[] = [
  { id: "enemy_tank_0", x: -20.0, y: getBattlefieldGroundHeight(-20.0, -27.5), z: -27.5, rotationY: Math.PI, turretYaw: -0.14 },
  { id: "enemy_tank_1", x: -11.5, y: getBattlefieldGroundHeight(-11.5, -28.5), z: -28.5, rotationY: Math.PI, turretYaw: -0.06 },
  { id: "enemy_tank_2", x: -3.5, y: getBattlefieldGroundHeight(-3.5, -27.0), z: -27.0, rotationY: Math.PI, turretYaw: 0.02 },
  { id: "enemy_tank_3", x: 4.5, y: getBattlefieldGroundHeight(4.5, -28.2), z: -28.2, rotationY: Math.PI, turretYaw: -0.04 },
  { id: "enemy_tank_4", x: 12.8, y: getBattlefieldGroundHeight(12.8, -29.4), z: -29.4, rotationY: Math.PI, turretYaw: 0.1 },
  { id: "enemy_tank_5", x: 21.0, y: getBattlefieldGroundHeight(21.0, -30.5), z: -30.5, rotationY: Math.PI, turretYaw: 0.18 },
];

export const ENEMY_MISSILES: readonly EnemyMissileSlot[] = [
  { id: "enemy_msl_0", serial: "DF-41", x: -16.0, y: getBattlefieldGroundHeight(-16.0, -38.5), z: -38.5, scale: 2.85 },
  { id: "enemy_msl_1", serial: "SHAHEEN", x: -7.5, y: getBattlefieldGroundHeight(-7.5, -39.5), z: -39.5, scale: 3.1 },
  { id: "enemy_msl_2", serial: "ICBM-X", x: 0.5, y: getBattlefieldGroundHeight(0.5, -40.5), z: -40.5, scale: 3.35 },
  { id: "enemy_msl_3", serial: "DF-26", x: 8.5, y: getBattlefieldGroundHeight(8.5, -39.5), z: -39.5, scale: 3.05 },
  { id: "enemy_msl_4", serial: "AGM-90", x: 16.5, y: getBattlefieldGroundHeight(16.5, -38.8), z: -38.8, scale: 2.85 },
];

export const ENEMY_FLAGS: readonly EnemyFlagSlot[] = [
  { id: "china", label: "CHINA", x: -11.5, y: getBattlefieldGroundHeight(-11.5, -44.0), z: -44.0, poleHeight: 13.5 },
  { id: "pakistan", label: "PAKISTAN", x: 0.0, y: getBattlefieldGroundHeight(0.0, -45.0), z: -45.0, poleHeight: 14.0 },
  { id: "usa", label: "USA", x: 11.5, y: getBattlefieldGroundHeight(11.5, -44.0), z: -44.0, poleHeight: 14.5 },
];

// ============================================================================
// 4. INDIA TANKS (2) & AGNI-5 LAUNCHER POSITION
// ============================================================================
export const INDIA_TANKS: readonly EnemyVehicleSlot[] = [
  { id: "india_tank_l", x: -10.5, y: getBattlefieldGroundHeight(-10.5, 11.5), z: 11.5, rotationY: 0, turretYaw: -0.08 },
  { id: "india_tank_r", x: 10.5, y: getBattlefieldGroundHeight(10.5, 11.8), z: 11.8, rotationY: 0, turretYaw: 0.08 },
];

export const AGNI5_SITE = {
  x: -4.8,
  y: getBattlefieldGroundHeight(-4.8, 9.5),
  z: 9.5,
};

// ============================================================================
// 5. REAR INSTANCED ARMY SILHOUETTES (15,000 India scale vs 1,00,000+ Enemy scale)
// ============================================================================
export function buildEnemyArmySilhouettes(count = 760): CrowdInstanceTransform[] {
  const rng = makeRng(44001);
  const res: CrowdInstanceTransform[] = [];
  const tints = ["#3C4339", "#343B32", "#474E42", "#2C3129"];
  for (let i = 0; i < count; i++) {
    const rowT = i / count; // 0 = just behind detailed jawans, 1 = deep mountain valley
    const z = -21.5 - Math.pow(rowT, 0.92) * 56.0 + (rng() - 0.5) * 1.4;
    const spread = 24 + rowT * 36;
    const x = (rng() - 0.5) * 2 * spread;
    // Leave small lanes around the 6 tanks
    if (z > -32 && z < -25 && ENEMY_TANKS.some((t) => Math.abs(t.x - x) < 2.9)) continue;
    res.push({
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      rotY: (rng() - 0.5) * 0.25,
      scale: 0.92 + rng() * 0.16,
      tint: tints[i % tints.length],
    });
  }
  return res;
}

export function buildIndiaArmySilhouettes(count = 180): CrowdInstanceTransform[] {
  const rng = makeRng(15000);
  const res: CrowdInstanceTransform[] = [];
  const tints = ["#55633E", "#4A5636", "#616E48"];
  for (let i = 0; i < count; i++) {
    const z = 12.2 + rng() * 15.5;
    const x = (rng() - 0.5) * 44.0;
    if (Math.abs(x - AGNI5_SITE.x) < 2.8 && Math.abs(z - AGNI5_SITE.z) < 2.8) continue;
    res.push({
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      rotY: Math.PI + (rng() - 0.5) * 0.2,
      scale: 0.92 + rng() * 0.14,
      tint: tints[i % tints.length],
    });
  }
  return res;
}

export const ENEMY_ARMY_SILHOUETTES = buildEnemyArmySilhouettes(760);
export const INDIA_ARMY_SILHOUETTES = buildIndiaArmySilhouettes(180);
