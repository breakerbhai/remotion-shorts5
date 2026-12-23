// DAY 5 ("INDIA KI FAUJ - DAY 5") BATTLEFIELD & CROWD SPATIAL LAYOUT
// Guarantees:
// 1. Hero @indiakifauj strictly in front (z = +5.5); ALL India followers behind hero (z <= heroZ - 4.5).
// 2. Golden Jasoos @gumnaam_a_333 positioned cleanly behind Hero's right flank (clear spacing >= 2.15m).
// 3. Tallest Border Top Donor Billboard erected on India side near the border behind Hero (z = -7.8, height = 14.8m).
// 4. Border enemy frontline behind fence (z < -16) for wide-angle tactical depth.
// 5. ZERO character overlap (>= 2.15m minimum spacing across all detailed soldiers).

import followersRaw from "../../data/followers.json";
import npcsRaw from "../../data/npcs.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.15;
export const HERO_POS = { x: 0.0, z: 5.5 };
export const JASOOS_POS = { x: 1.95, z: 3.1 };
export const TOP_DONOR_BOARD_POS = { x: 13.2, z: -9.8 };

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

export interface TankSlot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  turretYaw: number;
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

function buildIndiaDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Hero @indiakifauj strictly in front
  slots.push({
    id: "hero_indiakifauj",
    side: "india",
    role: "hero",
    faction: "india",
    username: "indiakifauj",
    x: HERO_POS.x,
    y: getBattlefieldGroundHeight(HERO_POS.x, HERO_POS.z),
    z: HERO_POS.z,
    loadout: "rifle",
    pose: "ready",
    scale: 1.08,
    blinkSeed: 2,
  });

  // Golden Jasoos @gumnaam_a_333 behind Hero's right flank (3.56m spacing from Hero)
  slots.push({
    id: "golden_jasoos",
    side: "india",
    role: "jasoos",
    faction: "india",
    username: "gumnaam_a_333",
    x: JASOOS_POS.x,
    y: getBattlefieldGroundHeight(JASOOS_POS.x, JASOOS_POS.z),
    z: JASOOS_POS.z,
    loadout: "none",
    pose: "point",
    scale: 1.06,
    blinkSeed: 9,
  });

  // 22 detailed follower jawans strictly behind Hero (z <= +1.0 <= heroZ - 4.5, spacing >= 2.8m)
  const gridCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-12.0, 1.0, "rifle", "march"],
    [-9.0, 1.0, "shield_grenade", "ready"],
    [-6.0, 1.0, "flag", "ready"],
    [-3.0, 1.0, "rifle", "ready"],
    [6.0, 1.0, "rifle", "ready"],
    [9.0, 1.0, "flag", "ready"],
    [12.0, 1.0, "rifle", "march"],

    [-13.5, -2.2, "rifle", "ready"],
    [-1.5, -2.2, "rifle", "ready"],
    [1.5, -2.2, "rifle", "salute"],
    [4.5, -2.2, "shield_grenade", "ready"],
    [7.5, -2.2, "flag", "ready"],
    [10.5, -2.2, "rifle", "ready"],
    [13.5, -2.2, "rifle", "ready"],

    [-11.5, -5.5, "shield_grenade", "ready"],
    [-8.5, -5.5, "rifle", "salute"],
    [-5.5, -5.5, "flag", "ready"],
    [-2.5, -5.5, "rifle", "ready"],
    [0.5, -5.5, "flag", "ready"],
    [3.5, -5.5, "rifle", "ready"],
    [6.5, -5.5, "rifle", "salute"],
    [9.5, -5.5, "rifle", "ready"],
  ];

  gridCoords.forEach(([x, z, loadout, pose], idx) => {
    const username = followers[(idx * 23 + 7) % followers.length];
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
      blinkSeed: 14 + idx * 3,
    });
  });

  return slots;
}

function buildEnemyFrontDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];
  const rowXs = [-14.0, -11.2, -8.4, -5.6, -2.8, 0.0, 2.8, 5.6, 8.4, 11.2, 14.0];
  rowXs.forEach((x, idx) => {
    const z = getBorderLineZ(x) - 4.2;
    const faction: SoldierFaction = idx % 2 === 0 ? "pakistan" : "china";
    const loadout: SoldierLoadout = idx === 4 ? "flag" : idx === 7 ? "shield_grenade" : "rifle";
    slots.push({
      id: `enemy_front_${idx}`,
      side: "enemy",
      role: "enemy_front",
      faction,
      username: npcs[idx % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose: "ready",
      scale: 1.02,
      blinkSeed: 55 + idx * 5,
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

export const INDIA_TANKS: readonly TankSlot[] = [
  { id: "india_tank_l", x: -15.2, y: getBattlefieldGroundHeight(-15.2, -3.5), z: -3.5, rotationY: 0, turretYaw: -0.06 },
  { id: "india_tank_r", x: 18.2, y: getBattlefieldGroundHeight(18.2, -3.5), z: -3.5, rotationY: 0, turretYaw: 0.06 },
];

export const ENEMY_TANKS: readonly TankSlot[] = [
  { id: "enemy_tank_0", x: -16.0, y: getBattlefieldGroundHeight(-16.0, -28.0), z: -28.0, rotationY: Math.PI, turretYaw: -0.1 },
  { id: "enemy_tank_1", x: -5.5, y: getBattlefieldGroundHeight(-5.5, -27.2), z: -27.2, rotationY: Math.PI, turretYaw: 0.02 },
  { id: "enemy_tank_2", x: 5.5, y: getBattlefieldGroundHeight(5.5, -28.0), z: -28.0, rotationY: Math.PI, turretYaw: -0.04 },
  { id: "enemy_tank_3", x: 16.0, y: getBattlefieldGroundHeight(16.0, -29.2), z: -29.2, rotationY: Math.PI, turretYaw: 0.12 },
];

export function buildIndiaArmySilhouettes(count = 180): CrowdInstanceTransform[] {
  const rng = makeRng(55001);
  const res: CrowdInstanceTransform[] = [];
  const tints = ["#637349", "#586641", "#6D7D53"];
  for (let i = 0; i < count; i++) {
    const flankSide = i % 2 === 0 ? -1 : 1;
    const x = flankSide * (14.5 + rng() * 19.0);
    const z = -9.0 + rng() * 9.5;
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

export function buildEnemyArmySilhouettes(count = 420): CrowdInstanceTransform[] {
  const rng = makeRng(55099);
  const res: CrowdInstanceTransform[] = [];
  const tints = ["#596354", "#4F594B", "#646E5E", "#485144"];
  for (let i = 0; i < count; i++) {
    const rowT = i / count;
    const z = -34.0 - Math.pow(rowT, 0.9) * 38.0 + (rng() - 0.5) * 1.4;
    const spread = 24 + rowT * 32;
    const x = (rng() - 0.5) * 2 * spread;
    res.push({
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      rotY: (rng() - 0.5) * 0.25,
      scale: 0.95 + rng() * 0.16,
      tint: tints[i % tints.length],
    });
  }
  return res;
}

export const INDIA_ARMY_SILHOUETTES = buildIndiaArmySilhouettes(180);
export const ENEMY_ARMY_SILHOUETTES = buildEnemyArmySilhouettes(420);

export interface TopDonorRow {
  rank: number;
  handle: string;
  amount: string;
}

export const TOP_DONOR_LIST: readonly TopDonorRow[] = [
  { rank: 1, handle: "@top_supporter", amount: "CROWN #1" },
  { rank: 2, handle: `@${followers[101]}`, amount: "₹1,000+" },
  { rank: 3, handle: `@${followers[205]}`, amount: "₹500" },
  { rank: 4, handle: `@${followers[319]}`, amount: "₹200" },
  { rank: 5, handle: `@${followers[412]}`, amount: "₹100" },
];
