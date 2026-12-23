// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") BATTLEFIELD & CHARACTER LAYOUT
// STRICT CHARACTER QUALITY:
// - ZERO dark silhouette cutouts, ZERO blurry crowd clones, ZERO looping idle shadows.
// - Every single character (Hero, Golden Jasoos, Pakistan, China, America, Indian soldiers)
//   uses a crisp articulated 2.5D rig (`soldier.ts` / `createGoldenJasoos`).
// - Hero @indiakifauj strictly in front (heroZ > maxFollowerZ + 4.0).
// - Minimum spacing >= 2.15m across ALL detailed soldiers.

import followersRaw from "../../data/followers.json";
import npcsRaw from "../../data/npcs.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.15;
export const HERO_POS = { x: 0.0, z: 5.5 };
export const JASOOS_POS = { x: 2.45, z: 2.9 };
export const INDIA_HERO_TANK_POS = {
  x: -8.5,
  z: -1.5,
  rotationY: -1.05,
  turretYaw: 0.15,
};
export const BORDER_COUNTDOWN_POS = { x: 0.0, z: -8.5 };

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "enemy";
  role: "hero" | "jasoos" | "follower" | "pak_commander" | "enemy_army";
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
  unitNumber: string;
}

export interface BallisticMissileSlot {
  id: string;
  serial: string;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface NationalFlagSlot {
  id: "china" | "pakistan" | "usa";
  x: number;
  y: number;
  z: number;
  poleHeight: number;
}

export interface FlankTargetMarker {
  id: string;
  x: number;
  y: number;
  z: number;
  revealFrame: number;
  slotTag: string;
}

const followers = followersRaw as string[];
const npcs = (npcsRaw as Array<{ username: string; name: string }>).map((n) => n.username);

/** Border line Z coordinate used by `battlefield.ts`: zLine(x) = -12.5 - x * 0.14 */
export function getBorderLineZ(x: number): number {
  return -12.5 - x * 0.14;
}

function buildIndiaDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Hero @indiakifauj strictly in front (z = +5.5)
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
    blinkSeed: 3,
  });

  // Golden Jasoos @gumnaam_a_333 behind Hero's right flank (3.57m from Hero)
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
    blinkSeed: 11,
  });

  // 22 crisp India follower jawans strictly behind Hero (z <= -1.2 <= heroZ - 4.0)
  // Carefully clear of the Hero Battle Tank footprint at [-8.5, -1.5]
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-14.5, -1.2, "rifle", "march"],
    [-2.2, -1.2, "shield_grenade", "ready"],
    [1.0, -1.2, "flag", "ready"],
    [4.2, -1.2, "rifle", "ready"],
    [7.4, -1.2, "rifle", "salute"],
    [10.6, -1.2, "flag", "ready"],

    [-14.8, -3.8, "flag", "ready"],
    [-3.0, -3.8, "rifle", "ready"],
    [0.0, -3.8, "rifle", "salute"],
    [3.0, -3.8, "shield_grenade", "ready"],
    [6.0, -3.8, "rifle", "ready"],
    [9.0, -3.8, "rifle", "march"],

    [-11.0, -6.4, "rifle", "ready"],
    [-14.2, -6.4, "shield_grenade", "ready"],
    [-5.0, -6.4, "flag", "ready"],
    [-2.0, -6.4, "rifle", "salute"],
    [1.0, -6.4, "rifle", "ready"],
    [4.0, -6.4, "flag", "ready"],
    [7.0, -6.4, "rifle", "ready"],
    [10.0, -6.4, "shield_grenade", "ready"],
    [13.0, -6.4, "rifle", "salute"],
    [16.0, -6.4, "rifle", "march"],
  ];

  coords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `india_follower_${idx}`,
      side: "india",
      role: "follower",
      faction: "india",
      username: followers[(idx * 29 + 11) % followers.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.0,
      blinkSeed: 17 + idx * 3,
    });
  });

  return slots;
}

function buildEnemyDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Pakistan Commander laughing & pointing arrogantly in center frontline
  slots.push({
    id: "pak_commander",
    side: "enemy",
    role: "pak_commander",
    faction: "pakistan",
    username: "pak_cmdr",
    x: 0.5,
    y: getBattlefieldGroundHeight(0.5, -19.5),
    z: -19.5,
    loadout: "none",
    pose: "laugh",
    scale: 1.15,
    blinkSeed: 5,
  });

  // Pakistan Front Guard Soldiers
  const pakCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-2.2, -21.5, "rifle", "laugh"],
    [3.2, -21.5, "flag", "laugh"],
    [-3.6, -23.5, "shield_grenade", "ready"],
    [2.6, -24.2, "rifle", "point"],
  ];
  pakCoords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `pak_soldier_${idx}`,
      side: "enemy",
      role: "enemy_army",
      faction: "pakistan",
      username: npcs[idx % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.02,
      blinkSeed: 41 + idx * 4,
    });
  });

  // China Army (Left flank x < -4.5)
  const chinaCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-5.5, -21.5, "rifle", "ready"],
    [-8.2, -21.5, "flag", "ready"],
    [-11.0, -21.5, "shield_grenade", "ready"],
    [-13.8, -21.5, "rifle", "march"],
    [-6.8, -24.5, "rifle", "ready"],
    [-9.6, -24.5, "rifle", "march"],
    [-12.4, -24.5, "shield_grenade", "ready"],
    [-15.2, -24.5, "flag", "ready"],
  ];
  chinaCoords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `china_soldier_${idx}`,
      side: "enemy",
      role: "enemy_army",
      faction: "china",
      username: npcs[(idx + 12) % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.02,
      blinkSeed: 61 + idx * 5,
    });
  });

  // America (USA) Army (Right flank x > 4.5)
  const usaCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [5.8, -21.5, "rifle", "ready"],
    [8.6, -21.5, "flag", "ready"],
    [11.4, -21.5, "shield_grenade", "ready"],
    [14.2, -21.5, "rifle", "march"],
    [7.0, -24.5, "rifle", "ready"],
    [9.8, -24.5, "rifle", "march"],
    [12.6, -24.5, "shield_grenade", "ready"],
    [15.4, -24.5, "flag", "ready"],
  ];
  usaCoords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `usa_soldier_${idx}`,
      side: "enemy",
      role: "enemy_army",
      faction: "usa",
      username: npcs[(idx + 24) % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.03,
      blinkSeed: 89 + idx * 5,
    });
  });

  return slots;
}

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildIndiaDetailedSoldiers();
export const ENEMY_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildEnemyDetailedSoldiers();
export const ALL_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = [
  ...INDIA_DETAILED_SOLDIERS,
  ...ENEMY_DETAILED_SOLDIERS,
];

export const INDIA_TANKS: readonly TankSlot[] = [
  {
    id: "india_hero_tank",
    x: INDIA_HERO_TANK_POS.x,
    y: getBattlefieldGroundHeight(INDIA_HERO_TANK_POS.x, INDIA_HERO_TANK_POS.z),
    z: INDIA_HERO_TANK_POS.z,
    rotationY: INDIA_HERO_TANK_POS.rotationY,
    turretYaw: INDIA_HERO_TANK_POS.turretYaw,
    unitNumber: "ARJUN-01",
  },
  {
    id: "india_flank_tank",
    x: 14.5,
    y: getBattlefieldGroundHeight(14.5, -3.2),
    z: -3.2,
    rotationY: 0.25,
    turretYaw: -0.1,
    unitNumber: "T90-02",
  },
];

// America Armored Tank Lineup on Enemy Right Flank
export const AMERICA_TANKS: readonly TankSlot[] = [
  {
    id: "usa_tank_1",
    x: 7.5,
    y: getBattlefieldGroundHeight(7.5, -28.5),
    z: -28.5,
    rotationY: Math.PI + 0.14,
    turretYaw: -0.06,
    unitNumber: "USA-01",
  },
  {
    id: "usa_tank_2",
    x: 13.8,
    y: getBattlefieldGroundHeight(13.8, -29.2),
    z: -29.2,
    rotationY: Math.PI - 0.08,
    turretYaw: 0.04,
    unitNumber: "USA-02",
  },
  {
    id: "usa_tank_3",
    x: 20.0,
    y: getBattlefieldGroundHeight(20.0, -30.0),
    z: -30.0,
    rotationY: Math.PI - 0.18,
    turretYaw: 0.08,
    unitNumber: "USA-03",
  },
];

// China Ballistic Missile Launchers on Enemy Left Flank
export const CHINA_MISSILES: readonly BallisticMissileSlot[] = [
  {
    id: "china_missile_1",
    serial: "DF-41",
    x: -17.2,
    y: getBattlefieldGroundHeight(-17.2, -29.2),
    z: -29.2,
    scale: 3.3,
  },
  {
    id: "china_missile_2",
    serial: "DF-26",
    x: -12.2,
    y: getBattlefieldGroundHeight(-12.2, -30.2),
    z: -30.2,
    scale: 3.1,
  },
  {
    id: "china_missile_3",
    serial: "CJ-10",
    x: -7.5,
    y: getBattlefieldGroundHeight(-7.5, -29.5),
    z: -29.5,
    scale: 2.9,
  },
];

export const ENEMY_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "china",
    x: -13.2,
    y: getBattlefieldGroundHeight(-13.2, -27.2),
    z: -27.2,
    poleHeight: 8.8,
  },
  {
    id: "pakistan",
    x: 3.6,
    y: getBattlefieldGroundHeight(3.6, -26.5),
    z: -26.5,
    poleHeight: 8.4,
  },
  {
    id: "usa",
    x: 13.5,
    y: getBattlefieldGroundHeight(13.5, -27.2),
    z: -27.2,
    poleHeight: 8.8,
  },
];

// Scene 3 (frames 630..720) Empty Flank Positions filling with glowing tactical target markers
const TARGET_COORDS: Array<[number, number, string]> = [
  [-6.2, 2.0, "FAUJI +10K"],
  [-3.2, 2.0, "FAUJI +10K"],
  [3.2, 2.0, "FAUJI +10K"],
  [6.2, 2.0, "FAUJI +10K"],
  [9.2, 2.0, "FAUJI +10K"],
  [-4.5, -1.0, "SQUAD +10K"],
  [-1.5, -1.0, "SQUAD +10K"],
  [1.5, -1.0, "SQUAD +10K"],
  [4.5, -1.0, "SQUAD +10K"],
  [7.5, -1.0, "SQUAD +10K"],
  [-3.0, -4.0, "UNIT +5K"],
  [3.0, -4.0, "UNIT +5K"],
];

export const EMPTY_FLANK_TARGET_MARKERS: readonly FlankTargetMarker[] = TARGET_COORDS.map(
  ([x, z, slotTag], idx) => ({
    id: `flank_target_${idx}`,
    x,
    y: getBattlefieldGroundHeight(x, z),
    z,
    revealFrame: 632 + idx * 6,
    slotTag,
  })
);
