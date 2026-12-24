// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") BATTLEFIELD & CHARACTER LAYOUT
// - ZERO dark silhouette cutouts, ZERO blurry crowd clones.
// - Wide Weapon Spacing (>= 24m): BrahMos (-26,-4), S-400 (+26,-4), Agni-5 (0,-18).
// - 48 articulated Indian soldiers (Hero @indiakifauj, Golden Jasoos @gumnaam_a_333,
//   + 46 unique @username followers from followers.json) guarding ALL zones.
// - Separated Enemy Ridge (z = -38) with Pakistan (x = -18), China (x = 0), USA (x = +18) flags + compact enemy rows.

import followersRaw from "../../data/followers.json";
import npcsRaw from "../../data/npcs.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.2;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const JASOOS_POS = { x: 2.35, z: 4.1 };

export const ARJUN_TANK_POS = {
  x: -3.2,
  z: -1.8,
  rotationY: -0.92,
  turretYaw: 0.14,
};

// Wide Weapon Spacing (>= 24m apart horizontally so solo orbits isolate each system)
export const BRAHMOS_POS = { x: -26.0, z: -4.0 };
export const S400_POS = { x: 26.0, z: -4.0 };
export const AGNI5_POS = { x: 0.0, z: -18.0 };
export const MILESTONE_BOARD_POS = { x: 6.4, z: 2.2, rotY: -0.34 };
export const INDIA_WATCHTOWER_POS = { x: -35.0, z: -14.0 };

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "enemy";
  role: "hero" | "jasoos" | "follower" | "enemy_army";
  faction: SoldierFaction;
  username: string;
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

export interface CampPropSlot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale?: number;
}

const rawFollowers = followersRaw as string[];
const npcs = (npcsRaw as Array<{ username: string }>).map((n) => n.username);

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

  // 1. Hero @indiakifauj strictly in front (z = +6.4)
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

  // 2. Golden Jasoos @gumnaam_a_333 on Hero's right flank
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

  // 3. 46 articulated Indian follower jawans across ALL zones (Hero camp, BrahMos wing, S-400 wing, Agni-5 silo)
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Center Forward Staging & Camp (18 soldiers, clear of Arjun Tank (-4.4,0.4) & Milestone Board (6.4,2.2))
    [-12.2, 2.2, "rifle", "ready"],
    [-9.6, 2.2, "flag", "ready"],
    [-1.4, 2.0, "rifle", "ready"],
    [1.4, 2.0, "shield_grenade", "ready"],
    [10.2, 2.2, "rifle", "march"],
    [12.8, 2.2, "flag", "ready"],

    [-12.6, -0.8, "flag", "ready"],
    [-9.8, -0.8, "rifle", "salute"],
    [0.0, -0.8, "shield_grenade", "ready"],
    [2.8, -0.8, "rifle", "salute"],
    [5.4, -0.8, "rifle", "ready"],
    [10.0, -0.8, "shield_grenade", "ready"],
    [12.8, -0.8, "rifle", "march"],

    [-12.2, -4.0, "rifle", "march"],
    [-9.2, -4.0, "shield_grenade", "ready"],
    [2.6, -4.0, "flag", "ready"],
    [9.2, -4.0, "rifle", "ready"],
    [12.2, -4.0, "shield_grenade", "ready"],

    // BrahMos Left Wing Guard Squad around x = -26, z = -4 (8 soldiers)
    [-30.5, -1.2, "rifle", "ready"],
    [-27.5, 1.5, "flag", "ready"],
    [-24.2, 1.5, "shield_grenade", "ready"],
    [-21.2, -1.2, "rifle", "salute"],
    [-30.8, -5.5, "shield_grenade", "ready"],
    [-21.2, -5.5, "flag", "ready"],
    [-28.2, -8.8, "rifle", "salute"],
    [-23.8, -8.8, "rifle", "ready"],

    // S-400 Right Wing Guard Squad around x = +26, z = -4 (8 soldiers)
    [21.2, -1.2, "rifle", "salute"],
    [24.2, 1.5, "shield_grenade", "ready"],
    [27.5, 1.5, "flag", "ready"],
    [30.5, -1.2, "rifle", "ready"],
    [21.2, -5.5, "flag", "ready"],
    [30.8, -5.5, "shield_grenade", "ready"],
    [23.8, -8.8, "rifle", "ready"],
    [28.2, -8.8, "rifle", "salute"],

    // Agni-5 Center Rear Silo Guard Squad around x = 0, z = -18 (8 soldiers)
    [-5.4, -13.8, "rifle", "ready"],
    [-2.0, -13.4, "flag", "ready"],
    [2.0, -13.4, "shield_grenade", "ready"],
    [5.4, -13.8, "rifle", "salute"],
    [-5.6, -18.0, "shield_grenade", "ready"],
    [5.6, -18.0, "flag", "ready"],
    [-4.2, -22.2, "rifle", "salute"],
    [4.2, -22.2, "rifle", "ready"],

    // Mid-Wing Connectors (4 soldiers)
    [-16.8, 2.2, "rifle", "march"],
    [-16.8, -4.6, "shield_grenade", "ready"],
    [16.8, 2.2, "flag", "ready"],
    [16.8, -4.6, "rifle", "march"],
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
    // Pakistan Left Ridge (around x = -18)
    ["pak_r1", "pakistan", -21.0, -35.2, "rifle", "ready"],
    ["pak_r2", "pakistan", -18.0, -35.2, "flag", "laugh"],
    ["pak_r3", "pakistan", -15.0, -35.2, "shield_grenade", "ready"],
    ["pak_r4", "pakistan", -19.5, -37.8, "rifle", "point"],

    // China Center Ridge (around x = 0)
    ["chn_r1", "china", -3.0, -35.2, "rifle", "ready"],
    ["chn_r2", "china", 0.0, -35.2, "flag", "ready"],
    ["chn_r3", "china", 3.0, -35.2, "shield_grenade", "ready"],
    ["chn_r4", "china", -1.5, -37.8, "rifle", "march"],

    // USA Right Ridge (around x = +18)
    ["usa_r1", "usa", 15.0, -35.2, "rifle", "ready"],
    ["usa_r2", "usa", 18.0, -35.2, "flag", "ready"],
    ["usa_r3", "usa", 21.0, -35.2, "shield_grenade", "ready"],
    ["usa_r4", "usa", 19.5, -37.8, "rifle", "march"],
  ];

  enemyDefs.forEach(([id, faction, x, z, loadout, pose], idx) => {
    slots.push({
      id,
      side: "enemy",
      role: "enemy_army",
      faction,
      username: npcs[idx % npcs.length],
      x,
      y: getBattlefieldGroundHeight(x, z),
      z,
      loadout,
      pose,
      scale: 1.03,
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

// Separated Indian Tiranga flagpoles & Enemy Ridge flagpoles (z = -38, >= 5.0m apart horizontally)
export const INDIA_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "india_main_tiranga",
    country: "india",
    side: "india",
    x: -2.2,
    y: getBattlefieldGroundHeight(-2.2, -3.5),
    z: -3.5,
    poleHeight: 7.6,
    flagWidth: 6.4,
    flagHeight: 3.95,
  },
  {
    id: "india_brahmos_tiranga",
    country: "india",
    side: "india",
    x: -31.5,
    y: getBattlefieldGroundHeight(-31.5, -9.5),
    z: -9.5,
    poleHeight: 6.5,
    flagWidth: 4.4,
    flagHeight: 2.75,
  },
  {
    id: "india_s400_tiranga",
    country: "india",
    side: "india",
    x: 31.5,
    y: getBattlefieldGroundHeight(31.5, -9.5),
    z: -9.5,
    poleHeight: 6.5,
    flagWidth: 4.4,
    flagHeight: 2.75,
  },
];

export const ENEMY_RIDGE_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "ridge_pakistan_flag",
    country: "pakistan",
    side: "enemy",
    x: -18.0,
    y: getBattlefieldGroundHeight(-18.0, -38.0),
    z: -38.0,
    poleHeight: 7.6,
    flagWidth: 5.2,
    flagHeight: 3.25,
  },
  {
    id: "ridge_china_flag",
    country: "china",
    side: "enemy",
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, -38.0),
    z: -38.0,
    poleHeight: 7.8,
    flagWidth: 5.4,
    flagHeight: 3.35,
  },
  {
    id: "ridge_usa_flag",
    country: "usa",
    side: "enemy",
    x: 18.0,
    y: getBattlefieldGroundHeight(18.0, -38.0),
    z: -38.0,
    poleHeight: 7.6,
    flagWidth: 5.2,
    flagHeight: 3.25,
  },
];

export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  ...INDIA_FLAGS,
  ...ENEMY_RIDGE_FLAGS,
];

export const MAX_FLAGPOLE_TOP_Y = Math.max(
  ...NATIONAL_FLAGS.map((f) => f.y + f.poleHeight)
);
export const MIN_INDIA_FLAG_Z = Math.min(...INDIA_FLAGS.map((f) => f.z));
export const ENEMY_RIDGE_Z = -38.0;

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
  withGround("tent_left_2", -18.5, -11.5, 0.2),
  withGround("tent_right_1", 17.5, -1.0, -0.34),
  withGround("tent_right_2", 18.5, -11.5, -0.2),
];

export const CAMP_TRUCKS: readonly CampPropSlot[] = [
  withGround("truck_left", -14.8, 5.2, -0.35, 1.0),
  withGround("truck_right", 14.8, 5.2, 0.38, 1.0),
  withGround("truck_brahmos", -33.2, 1.8, -0.42, 1.0),
  withGround("truck_s400", 33.2, 1.8, 0.42, 1.0),
];

export const CAMP_RADARS: readonly CampPropSlot[] = [
  withGround("radar_left", -14.5, -11.5, 0.32),
  withGround("radar_right", 14.5, -11.5, -0.32),
];

export const CAMP_CRATE_STACKS: readonly CampPropSlot[] = [
  withGround("crates_flank_l1", -10.8, 4.8, 0.2),
  withGround("crates_flank_r1", 8.0, 4.8, -0.3),
  withGround("crates_brahmos", -22.5, -8.2, 0.35),
  withGround("crates_s400", 22.5, -8.2, -0.35),
  withGround("crates_agni_l", -7.2, -16.5, 0.12),
  withGround("crates_agni_r", 7.2, -16.5, -0.18),
];

// Dedicated Sandbag & Barbed Wire posts around Hero camp, BrahMos Pad (-26,-4), S-400 Pad (+26,-4), Agni-5 (0,-18)
export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -8.8, 5.0, 0.22),
  withGround("sb_post_r", 6.2, 5.2, -0.25),
  withGround("sb_brahmos_l", -29.2, -0.5, 0.28),
  withGround("sb_brahmos_r", -22.8, -0.5, -0.28),
  withGround("sb_s400_l", 22.8, -0.5, 0.28),
  withGround("sb_s400_r", 29.2, -0.5, -0.28),
  withGround("sb_agni_l", -4.8, -11.2, 0.18),
  withGround("sb_agni_r", 4.8, -11.2, -0.18),
];
