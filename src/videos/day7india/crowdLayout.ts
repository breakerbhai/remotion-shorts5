// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") BATTLEFIELD & CHARACTER LAYOUT
// - ZERO dark silhouette cutouts, ZERO blurry crowd clones.
// - Every Indian soldier gets a UNIQUE real @username from src/data/followers.json.
// - Hero strictly @indiakifauj (z = +6.4), Golden Jasoos @gumnaam_a_333.
// - Minimum spacing >= 2.20m across ALL detailed soldiers.
// - All Indian Tiranga flagpoles separated >= 5.0m horizontally; ZERO enemy flags.
// - Watchtower strictly away from center framing (x = -17.8, z = -9.8).

import followersRaw from "../../data/followers.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.2;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const JASOOS_POS = { x: 2.35, z: 4.1 };

export const ARJUN_TANK_POS = {
  x: -7.2,
  z: 0.8,
  rotationY: -0.95,
  turretYaw: 0.14,
};

export const BRAHMOS_POS = { x: -4.2, z: -5.8 };
export const S400_POS = { x: 4.2, z: -5.8 };
export const AGNI5_POS = { x: 0.0, z: -8.2 };
export const MILESTONE_BOARD_POS = { x: 6.4, z: 1.2, rotY: -0.36 };
export const INDIA_WATCHTOWER_POS = { x: -17.8, z: -9.8 };

export interface DetailedSoldierSlot {
  id: string;
  role: "hero" | "jasoos" | "follower";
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
  country: "india";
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

  // Hero @indiakifauj strictly in front (z = +6.4)
  slots.push({
    id: "hero_indiakifauj",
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

  // Golden Jasoos @gumnaam_a_333 on Hero's right flank
  slots.push({
    id: "golden_jasoos",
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

  // 26 articulated Indian follower jawans cleanly arranged with >= 2.6m spacing,
  // clear of Arjun Tank (-7.2, 0.8), Milestone Board (6.4, 1.2), and Launchpad Weapons
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Forward Staging Row (z = +1.8)
    [-12.6, 1.8, "rifle", "ready"],
    [-10.0, 1.8, "flag", "ready"],
    [-3.4, 1.8, "rifle", "ready"],
    [-0.6, 1.8, "shield_grenade", "ready"],
    [2.4, 1.8, "flag", "ready"],
    [10.2, 1.8, "rifle", "march"],
    [12.8, 1.8, "shield_grenade", "ready"],

    // Midline Formation (z = -1.0)
    [-13.2, -1.0, "flag", "ready"],
    [-10.4, -1.0, "rifle", "salute"],
    [-3.2, -1.0, "shield_grenade", "ready"],
    [-0.4, -1.0, "rifle", "salute"],
    [2.4, -1.0, "rifle", "ready"],
    [9.8, -1.0, "flag", "ready"],
    [12.6, -1.0, "rifle", "march"],

    // Second Tactical Row (z = -3.8)
    [-12.2, -3.8, "rifle", "march"],
    [-9.4, -3.8, "shield_grenade", "ready"],
    [-1.6, -3.8, "rifle", "salute"],
    [1.4, -3.8, "flag", "ready"],
    [9.4, -3.8, "rifle", "ready"],
    [12.2, -3.8, "shield_grenade", "ready"],

    // Rear Perimeter Flanks (z = -6.8)
    [-12.6, -6.8, "shield_grenade", "ready"],
    [-9.8, -6.8, "rifle", "salute"],
    [-7.2, -6.8, "flag", "ready"],
    [7.2, -6.8, "flag", "ready"],
    [9.8, -6.8, "rifle", "salute"],
    [12.6, -6.8, "shield_grenade", "ready"],
  ];

  const uniqueHandles = getUniqueFollowerHandles(coords.length);

  coords.forEach(([x, z, loadout, pose], idx) => {
    slots.push({
      id: `india_follower_${idx}`,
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

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildIndiaDetailedSoldiers();

// Strictly separated Indian Tiranga flagpoles (>= 5.0m horizontally, ZERO enemy flags)
export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "india_main_tiranga",
    country: "india",
    x: -2.6,
    y: getBattlefieldGroundHeight(-2.6, -12.8),
    z: -12.8,
    poleHeight: 7.6,
    flagWidth: 6.4,
    flagHeight: 3.95,
  },
  {
    id: "india_flank_tiranga",
    country: "india",
    x: 15.0,
    y: getBattlefieldGroundHeight(15.0, -11.5),
    z: -11.5,
    poleHeight: 6.4,
    flagWidth: 4.3,
    flagHeight: 2.65,
  },
];

export const MAX_FLAGPOLE_TOP_Y = Math.max(
  ...NATIONAL_FLAGS.map((f) => f.y + f.poleHeight)
);
export const MIN_FLAG_Z = Math.min(...NATIONAL_FLAGS.map((f) => f.z));

const withGround = (id: string, x: number, z: number, rotY: number, scale = 1): CampPropSlot => ({
  id,
  x,
  y: getBattlefieldGroundHeight(x, z),
  z,
  rotY,
  scale,
});

export const CAMP_TENTS: readonly CampPropSlot[] = [
  withGround("tent_left_1", -17.5, 3.0, 0.34),
  withGround("tent_left_2", -18.5, -5.0, 0.2),
  withGround("tent_right_1", 16.5, 3.6, -0.36),
  withGround("tent_right_2", 18.0, -6.2, -0.22),
];

export const CAMP_TRUCKS: readonly CampPropSlot[] = [
  withGround("truck_left", -14.8, 5.2, -0.35, 1.0),
  withGround("truck_right", 16.2, 1.2, 0.42, 1.0),
];

export const CAMP_RADARS: readonly CampPropSlot[] = [
  withGround("radar_left", -14.5, -9.2, 0.32),
  withGround("radar_right", 10.6, -9.6, -0.28),
];

export const CAMP_CRATE_STACKS: readonly CampPropSlot[] = [
  withGround("crates_flank_l1", -10.8, 4.8, 0.2),
  withGround("crates_flank_r1", 8.0, 4.8, -0.3),
  withGround("crates_mid_l", -11.6, -4.8, 0.5),
  withGround("crates_mid_r", 11.6, -5.0, -0.4),
  withGround("crates_rear_l", -7.0, -9.8, 0.12),
  withGround("crates_rear_r", 7.2, -9.8, -0.18),
];

export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -8.8, 5.0, 0.22),
  withGround("sb_post_r", 6.2, 5.2, -0.25),
  withGround("sb_post_far_l", -15.2, 0.6, 0.4),
  withGround("sb_post_far_r", 15.2, -1.8, -0.35),
];
