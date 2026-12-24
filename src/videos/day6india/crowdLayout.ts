// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") BATTLEFIELD & CHARACTER LAYOUT
// STRICT QUALITY:
// - ZERO dark silhouette cutouts, ZERO blurry crowd clones, ZERO looping idle shadows.
// - Every single Indian Fauji gets a UNIQUE real @username from src/data/followers.json.
// - Hero strictly @indiakifauj (z = +6.2, > maxFollowerZ + 4.0) & Golden Jasoos @gumnaam_a_333.
// - Minimum spacing >= 2.20m across ALL detailed soldiers.
// - All 4 national flagpoles (China, Pakistan, India, USA) separated >= 5.0m horizontally.

import followersRaw from "../../data/followers.json";
import npcsRaw from "../../data/npcs.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.2;
export const HERO_POS = { x: 0.0, z: 6.2 };
export const JASOOS_POS = { x: 2.45, z: 3.4 };
export const INDIA_HERO_TANK_POS = {
  x: -7.5,
  z: -1.5,
  rotationY: -1.05,
  turretYaw: 0.15,
};
export const BORDER_COUNTDOWN_POS = { x: 0.0, z: -8.5 };
export const INDIA_WATCHTOWER_POS = { x: -17.5, z: -9.8 };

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
  id: "india" | "china" | "pakistan" | "usa";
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

export interface CampPropSlot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale?: number;
}

const rawFollowers = followersRaw as string[];
const npcs = (npcsRaw as Array<{ username: string; name: string }>).map((n) => n.username);

// Build unique real follower handles from followers.json (clean length <= 15 for zero nameplate overlap)
export function getUniqueFollowerHandles(count: number): string[] {
  const seen = new Set<string>(["indiakifauj", "gumnaam_a_333"]);
  const picked: string[] = [];
  const cleanPool = rawFollowers.filter((u) => {
    const clean = u.trim();
    return clean.length >= 4 && clean.length <= 15 && /^[a-z0-9._]+$/i.test(clean);
  });
  const step = Math.max(1, Math.floor(cleanPool.length / (count * 2)));
  for (let i = 0; i < cleanPool.length && picked.length < count; i += step) {
    const handle = cleanPool[i].trim();
    if (!seen.has(handle)) {
      seen.add(handle);
      picked.push(handle);
    }
  }
  for (let i = 0; i < rawFollowers.length && picked.length < count; i++) {
    const handle = rawFollowers[i].trim();
    if (handle.length > 0 && !seen.has(handle)) {
      seen.add(handle);
      picked.push(handle);
    }
  }
  return picked;
}

/** Border line Z coordinate used by `battlefield.ts`: zLine(x) = -12.5 - x * 0.14 */
export function getBorderLineZ(x: number): number {
  return -12.5 - x * 0.14;
}

function buildIndiaDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // Hero @indiakifauj strictly in front (z = +6.2)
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

  // Golden Jasoos @gumnaam_a_333 behind Hero's right flank (3.72m from Hero)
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

  // 26 crisp India follower jawans balanced left-to-right strictly behind Hero (z <= +1.6 <= heroZ - 4.0)
  // Carefully clear of Hero Battle Tank [-7.5, -1.5] and Flank Tank [12.8, -3.0]
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Forward flank wings (z = +1.6)
    [-11.8, 1.6, "rifle", "ready"],
    [-4.2, 1.6, "shield_grenade", "ready"],
    [5.2, 1.6, "flag", "ready"],
    [8.4, 1.6, "rifle", "march"],
    [11.6, 1.6, "shield_grenade", "ready"],

    // Midline formation (z = -1.2)
    [-13.5, -1.2, "flag", "ready"],
    [-2.4, -1.2, "rifle", "ready"],
    [0.6, -1.2, "flag", "ready"],
    [3.6, -1.2, "rifle", "salute"],
    [6.8, -1.2, "rifle", "ready"],
    [9.8, -1.2, "shield_grenade", "ready"],

    // Second row (z = -4.0)
    [-13.8, -4.0, "rifle", "march"],
    [-3.2, -4.0, "shield_grenade", "ready"],
    [-0.2, -4.0, "rifle", "salute"],
    [2.8, -4.0, "rifle", "ready"],
    [5.8, -4.0, "flag", "ready"],
    [8.8, -4.0, "rifle", "march"],

    // Rear border guard line (z = -6.8)
    [-13.2, -6.8, "shield_grenade", "ready"],
    [-10.2, -6.8, "rifle", "salute"],
    [-7.2, -6.8, "flag", "ready"],
    [-4.2, -6.8, "rifle", "ready"],
    [-1.2, -6.8, "rifle", "salute"],
    [1.8, -6.8, "flag", "ready"],
    [4.8, -6.8, "rifle", "ready"],
    [7.8, -6.8, "shield_grenade", "ready"],
    [10.8, -6.8, "rifle", "salute"],
  ];

  const uniqueHandles = getUniqueFollowerHandles(coords.length);

  coords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `india_follower_${idx}`,
      side: "india",
      role: "follower",
      faction: "india",
      username: uniqueHandles[idx],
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

  // Pakistan Front Guard Soldiers (tightly grouped around [-2.2 .. +3.2] so they never photobomb China Scene 2B)
  const pakCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-2.1, -21.6, "rifle", "laugh"],
    [3.1, -21.6, "flag", "laugh"],
    [-2.5, -24.2, "shield_grenade", "ready"],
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

  // China Army (Left flank x <= -7.2, cleanly separated from Pakistan & center)
  const chinaCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [-7.4, -21.5, "rifle", "ready"],
    [-10.2, -21.5, "flag", "ready"],
    [-13.0, -21.5, "shield_grenade", "ready"],
    [-15.8, -21.5, "rifle", "march"],
    [-8.6, -24.5, "rifle", "ready"],
    [-11.4, -24.5, "rifle", "march"],
    [-14.2, -24.5, "shield_grenade", "ready"],
    [-17.0, -24.5, "flag", "ready"],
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

  // America (USA) Army (Right flank x >= +6.2)
  const usaCoords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [6.4, -21.5, "rifle", "ready"],
    [9.2, -21.5, "flag", "ready"],
    [12.0, -21.5, "shield_grenade", "ready"],
    [14.8, -21.5, "rifle", "march"],
    [7.6, -24.5, "rifle", "ready"],
    [10.4, -24.5, "rifle", "march"],
    [13.2, -24.5, "shield_grenade", "ready"],
    [16.0, -24.5, "flag", "ready"],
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
    x: 13.5,
    y: getBattlefieldGroundHeight(13.5, -3.2),
    z: -3.2,
    rotationY: 0.28,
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
    x: -18.5,
    y: getBattlefieldGroundHeight(-18.5, -29.2),
    z: -29.2,
    scale: 3.3,
  },
  {
    id: "china_missile_2",
    serial: "DF-26",
    x: -13.5,
    y: getBattlefieldGroundHeight(-13.5, -30.2),
    z: -30.2,
    scale: 3.1,
  },
  {
    id: "china_missile_3",
    serial: "CJ-10",
    x: -8.8,
    y: getBattlefieldGroundHeight(-8.8, -29.5),
    z: -29.5,
    scale: 2.9,
  },
];

// Strictly separated national flagpoles (>= 5.0m apart across X, zero overlap from any angle)
export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "china",
    x: -16.5,
    y: getBattlefieldGroundHeight(-16.5, -27.5),
    z: -27.5,
    poleHeight: 7.8,
  },
  {
    id: "pakistan",
    x: -3.2,
    y: getBattlefieldGroundHeight(-3.2, -27.0),
    z: -27.0,
    poleHeight: 7.6,
  },
  {
    id: "india",
    x: 5.2,
    y: getBattlefieldGroundHeight(5.2, -9.6),
    z: -9.6,
    poleHeight: 6.4,
  },
  {
    id: "usa",
    x: 16.2,
    y: getBattlefieldGroundHeight(16.2, -27.5),
    z: -27.5,
    poleHeight: 7.8,
  },
];

export const ENEMY_FLAGS: readonly NationalFlagSlot[] = NATIONAL_FLAGS.filter(
  (f) => f.id !== "india"
);

export const MAX_FLAGPOLE_TOP_Y = Math.max(
  ...NATIONAL_FLAGS.map((f) => f.y + f.poleHeight)
);
export const MIN_FLAG_Z = Math.min(...NATIONAL_FLAGS.map((f) => f.z));

// Scene 3B (frames 630..720) Empty Flank Target Markers tightened inside 1080x1920 safe zone
const TARGET_COORDS: Array<[number, number, string]> = [
  [-2.3, 2.2, "FAUJI +10K"],
  [2.3, 2.2, "FAUJI +10K"],
  [-3.2, -0.6, "SQUAD +10K"],
  [0.0, -0.6, "FAUJI +10K"],
  [3.2, -0.6, "SQUAD +10K"],
  [-3.7, -3.4, "SQUAD +10K"],
  [-1.3, -3.4, "UNIT +5K"],
  [1.3, -3.4, "UNIT +5K"],
  [3.7, -3.4, "SQUAD +10K"],
  [-3.9, -6.2, "UNIT +5K"],
  [0.0, -6.2, "FAUJI +10K"],
  [3.9, -6.2, "UNIT +5K"],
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

// Tactical Camp Props filling Indian flanks & rear yard (zero empty gaps, clear of soldiers/tanks)
const withGround = (id: string, x: number, z: number, rotY: number, scale = 1): CampPropSlot => ({
  id,
  x,
  y: getBattlefieldGroundHeight(x, z),
  z,
  rotY,
  scale,
});

export const CAMP_TENTS: readonly CampPropSlot[] = [
  withGround("tent_left_1", -18.5, 2.8, 0.32),
  withGround("tent_left_2", -19.2, -5.2, 0.18),
  withGround("tent_right_1", 16.5, 3.8, -0.35),
  withGround("tent_right_2", 18.2, -6.5, -0.22),
];

export const CAMP_TRUCKS: readonly CampPropSlot[] = [
  withGround("truck_left", -15.2, 5.2, -0.38, 1.0),
  withGround("truck_right", 16.4, 1.2, 0.44, 1.0),
];

export const CAMP_RADARS: readonly CampPropSlot[] = [
  withGround("radar_right", 10.6, -9.2, -0.25),
  withGround("radar_left", -14.8, -8.8, 0.35),
];

export const CAMP_CRATE_STACKS: readonly CampPropSlot[] = [
  withGround("crates_flank_l1", -10.8, 4.8, 0.2),
  withGround("crates_flank_r1", 7.8, 4.6, -0.3),
  withGround("crates_mid_l", -11.6, -4.6, 0.5),
  withGround("crates_mid_r", 11.8, -5.2, -0.4),
  withGround("crates_rear_c", -4.2, -8.6, 0.1),
  withGround("crates_rear_r", 2.8, -8.9, -0.2),
];

export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -8.8, 5.0, 0.22),
  withGround("sb_post_r", 6.2, 5.2, -0.25),
  withGround("sb_post_far_l", -15.5, 0.5, 0.4),
  withGround("sb_post_far_r", 15.2, -1.8, -0.35),
];
