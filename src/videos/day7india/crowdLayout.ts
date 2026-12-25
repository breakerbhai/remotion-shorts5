// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") BATTLEFIELD & CHARACTER LAYOUT
// - ZERO dark silhouette cutouts, ZERO blurry crowd clones.
// - Wide Weapon Spacing (>= 24m): BrahMos (-26,-4), S-400 (+26,-4), Agni-5 (0,-18).
// - 48 articulated Indian soldiers (Hero @indiakifauj, Golden Jasoos @gumnaam_a_333,
//   + 46 unique @username followers from followers.json) at MIN_SOLDIER_SPACING >= 2.35m.
// - 3-Nation Enemy Ridge (z = -36m) with Pakistan (-18), China (0), USA (+18)
//   flags, flag-badged articulated soldiers, tanks & missile launchers.

import followersRaw from "../../data/followers.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.35;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const JASOOS_POS = { x: 2.55, z: 5.2 };

export const ARJUN_TANK_POS = {
  x: -2.9,
  z: 0.5,
  rotationY: -0.78,
  turretYaw: 0.14,
};

// Wide Weapon Spacing (>= 24m apart horizontally so solo orbits isolate each system)
export const BRAHMOS_POS = { x: -26.0, z: -4.0 };
export const S400_POS = { x: 26.0, z: -4.0 };
export const AGNI5_POS = { x: 0.0, z: -18.0 };
export const MILESTONE_BOARD_POS = { x: 4.8, z: -3.8, rotY: -0.22 };
export const INDIA_WATCHTOWER_POS = { x: -29.0, z: -11.5 };

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "enemy";
  role: "hero" | "jasoos" | "follower" | "enemy_army";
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

export interface NationalFlagSlot {
  id: string;
  country: "india" | "pakistan" | "china" | "usa";
  side: "india" | "enemy";
  x: number;
  y: number;
  z: number;
  poleHeight: number;
  flagWidth: number;
  flagHeight: number;
}

export interface EnemyUnitSlot {
  id: string;
  country: "pakistan" | "china" | "usa";
  tankX: number;
  tankZ: number;
  tankRotY: number;
  launcherX: number;
  launcherZ: number;
  smokeX: number;
  smokeZ: number;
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

function buildIndiaDetailedSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

  // 1. Hero @indiakifauj strictly centered at front (x = 0, z = +6.4)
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

  // 2. Golden Jasoos @gumnaam_a_333 on Hero's right flank (2.82m from Hero)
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

  // 3. 46 articulated Indian follower jawans across ALL zones (>= 2.35m spacing everywhere)
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Center Camp Symmetrical Flanking Squads (14 soldiers within x in [-5.2..+5.2], z in [-4.8..+5.2])
    [-2.55, 5.2, "flag", "ready"],
    [-3.6, 2.8, "rifle", "ready"],
    [-1.1, 2.8, "shield_grenade", "ready"],
    [1.3, 2.8, "rifle", "ready"],
    [3.8, 2.8, "flag", "ready"],

    [-5.2, 0.2, "rifle", "march"],
    [0.0, 0.2, "shield_grenade", "ready"],
    [2.6, 0.2, "rifle", "salute"],
    [5.1, 0.2, "flag", "ready"],

    [-5.0, -3.2, "flag", "ready"],
    [-2.4, -4.6, "rifle", "salute"],
    [0.4, -4.6, "shield_grenade", "ready"],
    [2.4, -2.5, "rifle", "ready"],
    [5.0, -6.4, "rifle", "march"],

    // BrahMos Left Wing Guard Squad around x = -26, z = -4 (8 soldiers)
    [-29.2, -1.0, "rifle", "ready"],
    [-26.0, 1.3, "flag", "ready"],
    [-22.8, -1.0, "shield_grenade", "ready"],
    [-29.6, -4.2, "shield_grenade", "ready"],
    [-22.4, -4.2, "flag", "ready"],
    [-29.2, -7.4, "rifle", "salute"],
    [-26.0, -8.3, "rifle", "ready"],
    [-22.8, -7.4, "rifle", "salute"],

    // S-400 Right Wing Guard Squad around x = +26, z = -4 (8 soldiers)
    [22.8, -1.0, "rifle", "salute"],
    [26.0, 1.3, "shield_grenade", "ready"],
    [29.2, -1.0, "flag", "ready"],
    [22.4, -4.2, "flag", "ready"],
    [29.6, -4.2, "shield_grenade", "ready"],
    [22.8, -7.4, "rifle", "ready"],
    [26.0, -8.3, "rifle", "salute"],
    [29.2, -7.4, "rifle", "ready"],

    // Agni-5 Center Rear Silo Guard Squad around x = 0, z = -18 (8 soldiers)
    [-5.2, -14.2, "rifle", "ready"],
    [-1.8, -13.6, "flag", "ready"],
    [1.8, -13.6, "shield_grenade", "ready"],
    [5.2, -14.2, "rifle", "salute"],
    [-5.2, -18.0, "shield_grenade", "ready"],
    [5.2, -18.0, "flag", "ready"],
    [-3.8, -21.8, "rifle", "salute"],
    [3.8, -21.8, "rifle", "ready"],

    // Deep Left & Right Flank Outposts (8 soldiers)
    [-16.5, 2.0, "rifle", "march"],
    [-14.0, 2.0, "flag", "ready"],
    [-16.5, -4.2, "shield_grenade", "ready"],
    [-14.0, -4.2, "rifle", "ready"],
    [14.0, 2.0, "flag", "ready"],
    [16.5, 2.0, "rifle", "march"],
    [14.0, -4.2, "rifle", "ready"],
    [16.5, -4.2, "shield_grenade", "ready"],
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

function buildEnemyRidgeSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];
  const enemyDefs: Array<[string, SoldierFaction, number, number, SoldierLoadout, SoldierPose]> = [
    // Pakistan Left Ridge (x = -18, z = -36) — spaced >= 2.45m apart
    ["pak_r1", "pakistan", -21.2, -33.6, "rifle", "ready"],
    ["pak_r2", "pakistan", -18.6, -33.2, "flag", "laugh"],
    ["pak_r3", "pakistan", -16.0, -33.2, "shield_grenade", "ready"],
    ["pak_r4", "pakistan", -13.5, -33.8, "rifle", "point"],

    // China Center Ridge (x = 0, z = -36)
    ["chn_r1", "china", -3.8, -33.6, "rifle", "ready"],
    ["chn_r2", "china", -1.2, -33.2, "flag", "ready"],
    ["chn_r3", "china", 1.4, -33.2, "shield_grenade", "ready"],
    ["chn_r4", "china", 3.9, -33.8, "rifle", "march"],

    // USA Right Ridge (x = +18, z = -36)
    ["usa_r1", "usa", 13.5, -33.8, "rifle", "ready"],
    ["usa_r2", "usa", 16.0, -33.2, "flag", "ready"],
    ["usa_r3", "usa", 18.6, -33.2, "shield_grenade", "ready"],
    ["usa_r4", "usa", 21.2, -33.6, "rifle", "march"],
  ];

  enemyDefs.forEach(([id, faction, x, z, loadout, pose], idx) => {
    slots.push({
      id,
      side: "enemy",
      role: "enemy_army",
      faction,
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.04,
      blinkSeed: 121 + idx * 5,
    });
  });

  return slots;
}

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildIndiaDetailedSoldiers();
export const ENEMY_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildEnemyRidgeSoldiers();
export const ALL_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = [
  ...INDIA_DETAILED_SOLDIERS,
  ...ENEMY_DETAILED_SOLDIERS,
];

// Indian Tiranga flagpoles & 3-Nation Enemy Ridge flagpoles (z = -37.8)
export const INDIA_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "india_main_tiranga",
    country: "india",
    side: "india",
    x: -2.0,
    y: getBattlefieldGroundHeight(-2.0, -2.2),
    z: -2.2,
    poleHeight: 6.8,
    flagWidth: 4.4,
    flagHeight: 2.75,
  },
  {
    id: "india_brahmos_tiranga",
    country: "india",
    side: "india",
    x: -29.2,
    y: getBattlefieldGroundHeight(-29.2, -8.5),
    z: -8.5,
    poleHeight: 6.2,
    flagWidth: 3.6,
    flagHeight: 2.25,
  },
  {
    id: "india_s400_tiranga",
    country: "india",
    side: "india",
    x: 29.2,
    y: getBattlefieldGroundHeight(29.2, -8.5),
    z: -8.5,
    poleHeight: 6.2,
    flagWidth: 3.6,
    flagHeight: 2.25,
  },
];

export const ENEMY_RIDGE_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "ridge_pakistan_flag",
    country: "pakistan",
    side: "enemy",
    x: -18.0,
    y: getBattlefieldGroundHeight(-18.0, -37.8),
    z: -37.8,
    poleHeight: 7.4,
    flagWidth: 4.6,
    flagHeight: 2.85,
  },
  {
    id: "ridge_china_flag",
    country: "china",
    side: "enemy",
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, -37.8),
    z: -37.8,
    poleHeight: 7.6,
    flagWidth: 4.8,
    flagHeight: 2.95,
  },
  {
    id: "ridge_usa_flag",
    country: "usa",
    side: "enemy",
    x: 18.0,
    y: getBattlefieldGroundHeight(18.0, -37.8),
    z: -37.8,
    poleHeight: 7.4,
    flagWidth: 4.6,
    flagHeight: 2.85,
  },
];

export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  ...INDIA_FLAGS,
  ...ENEMY_RIDGE_FLAGS,
];

export const ENEMY_RIDGE_UNITS: readonly EnemyUnitSlot[] = [
  {
    id: "enemy_pakistan",
    country: "pakistan",
    tankX: -19.8,
    tankZ: -35.0,
    tankRotY: 0.14,
    launcherX: -15.8,
    launcherZ: -35.8,
    smokeX: -18.0,
    smokeZ: -36.0,
  },
  {
    id: "enemy_china",
    country: "china",
    tankX: -1.8,
    tankZ: -35.0,
    tankRotY: 0.0,
    launcherX: 2.2,
    launcherZ: -35.8,
    smokeX: 0.0,
    smokeZ: -36.0,
  },
  {
    id: "enemy_usa",
    country: "usa",
    tankX: 16.2,
    tankZ: -35.0,
    tankRotY: -0.14,
    launcherX: 20.2,
    launcherZ: -35.8,
    smokeX: 18.0,
    smokeZ: -36.0,
  },
];

export const MAX_FLAGPOLE_TOP_Y = Math.max(
  ...NATIONAL_FLAGS.map((f) => f.y + f.poleHeight)
);
export const MIN_INDIA_FLAG_Z = Math.min(...INDIA_FLAGS.map((f) => f.z));
export const ENEMY_RIDGE_Z = -36.0;

const withGround = (id: string, x: number, z: number, rotY: number, scale = 1): CampPropSlot => ({
  id,
  x,
  y: getBattlefieldGroundHeight(x, z),
  z,
  rotY,
  scale,
});

export const CAMP_TENTS: readonly CampPropSlot[] = [
  withGround("tent_left_1", -17.5, -1.0, 0.34),
  withGround("tent_left_2", -21.5, -10.5, 0.2),
  withGround("tent_right_1", 17.5, -1.0, -0.34),
  withGround("tent_right_2", 21.5, -10.5, -0.2),
];

export const CAMP_TRUCKS: readonly CampPropSlot[] = [
  withGround("truck_left", -15.0, 5.4, -0.35, 1.0),
  withGround("truck_right", 15.0, 5.4, 0.38, 1.0),
  withGround("truck_brahmos", -31.0, 1.8, -0.42, 1.0),
  withGround("truck_s400", 31.0, 1.8, 0.42, 1.0),
];

export const CAMP_RADARS: readonly CampPropSlot[] = [
  withGround("radar_left", -15.0, -10.5, 0.32),
  withGround("radar_right", 15.0, -10.5, -0.32),
];

export const CAMP_CRATE_STACKS: readonly CampPropSlot[] = [
  withGround("crates_center_l", -5.2, 4.4, 0.22),
  withGround("crates_center_r", 5.2, 3.8, -0.25),
  withGround("crates_brahmos", -22.8, -8.0, 0.35),
  withGround("crates_s400", 22.8, -8.0, -0.35),
  withGround("crates_agni_l", -6.5, -16.5, 0.12),
  withGround("crates_agni_r", 6.5, -16.5, -0.18),
];

export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -4.8, 5.2, 0.18),
  withGround("sb_post_r", 4.8, 5.2, -0.18),
  withGround("sb_brahmos_l", -29.0, -0.5, 0.28),
  withGround("sb_brahmos_r", -23.0, -0.5, -0.28),
  withGround("sb_s400_l", 23.0, -0.5, 0.28),
  withGround("sb_s400_r", 29.0, -0.5, -0.28),
  withGround("sb_agni_l", -4.8, -11.4, 0.18),
  withGround("sb_agni_r", 4.8, -11.4, -0.18),
];
