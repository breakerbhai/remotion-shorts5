// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// Reuses Day 10 Border Face-Off battlefield geometry & 20,521+ Indian Army + Pak/China/USA ridge.
// Adds Day 11 landmarks:
//   - Asif Rider's Indian Forward Command Post (0, -12.0) struck by 2 of 10 US missiles
//   - 10 US Ballistic Missile trajectories from elevated USA ridge (x=13..24, z=-54.8)
//   - Captured Indian Spy Bunker Corner behind enemy ridge (34.0, -61.5)
//   - Russian Allied Flank rolling beside India (+16.5, +3.5) with waving Russian flag

import { getBattlefieldGroundHeight } from "../../kit/military";
import {
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  BRAHMOS_POS,
  CAMP_CRATES,
  CAMP_RADARS,
  CAMP_SANDBAGS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  ENEMY_COALITION_CROWD,
  ENEMY_COALITION_FLAGS,
  ENEMY_LAUNCHERS,
  ENEMY_TANKS,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  INDIA_TANKS,
  INDIA_WATCHTOWER_POS,
  LOC_CENTER_Z,
  RADAR_OPERATORS,
  RESERVE_SQUAD_SLOTS,
  S400_POS,
  TICKER_FOLLOWERS,
  TOTAL_INDIA_ARMY_COUNT,
  getDay10GroundHeight as getDay11GroundHeight,
  type FeaturedFollowerSlot,
} from "../day10india/crowdLayout";

export {
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  BRAHMOS_POS,
  CAMP_CRATES,
  CAMP_RADARS,
  CAMP_SANDBAGS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  ENEMY_COALITION_CROWD,
  ENEMY_COALITION_FLAGS,
  ENEMY_LAUNCHERS,
  ENEMY_TANKS,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  INDIA_TANKS,
  INDIA_WATCHTOWER_POS,
  LOC_CENTER_Z,
  RADAR_OPERATORS,
  RESERVE_SQUAD_SLOTS,
  S400_POS,
  TICKER_FOLLOWERS,
  TOTAL_INDIA_ARMY_COUNT,
  getDay11GroundHeight,
  type FeaturedFollowerSlot,
};

export const ASIF_POST_POS = { x: 0.0, y: getBattlefieldGroundHeight(0.0, -12.0), z: -12.0 };
export const ASIF_IMPACT_POINT: [number, number, number] = [0.0, 2.2, -12.0];

// Dark enemy compound corner behind enemy ridge where Indian Spy is captured (Beat 5)
export const SPY_BUNKER_POS = { x: 40.0, y: 0.0, z: -64.0 };

// Russian Allied Flank positioned clearly on India's right side rolling left/forward across LOC
export const RUSSIA_FLAG_POS = {
  x: 11.8,
  y: getBattlefieldGroundHeight(11.8, -16.5),
  z: -16.5,
};
export const RUSSIA_FLANK_POS = { x: 14.2, y: 0.0, z: -1.5 };

export interface UsMissileSlot {
  id: number;
  startPos: [number, number, number];
  endPos: [number, number, number]; // ASIF_POST for the 2 leakers, mid-air intercept point for the 8 killed!
  launchFrame: number; // Beat 1 staggered 4-6 frames apart!
  impactFrame: number; // Beat 2 for 2 leakers, Beat 4 for 8 S-400 kills!
  interceptedByS400: boolean;
  s400LaunchFrame?: number;
  s400KillFrame?: number;
}

// 10 American Ballistic Missiles launched from USA Ridge (x=13..24, z=-54.8)
//   - 2 leakers (id=3, 6) slam directly into Asif Rider's Forward Command Post at f=156 & f=164!
//   - 8 interceptable missiles are shot down mid-air by S-400 during Beat 4 (f=578..650)!
export const US_MISSILES_10: readonly UsMissileSlot[] = [
  { id: 0, startPos: [13.5, 5.2, -54.8], endPos: [-8.0, 19.5, -28.0], launchFrame: 2, impactFrame: 578, interceptedByS400: true, s400LaunchFrame: 552, s400KillFrame: 578 },
  { id: 1, startPos: [14.8, 5.2, -54.8], endPos: [-4.5, 21.8, -25.0], launchFrame: 7, impactFrame: 588, interceptedByS400: true, s400LaunchFrame: 562, s400KillFrame: 588 },
  { id: 2, startPos: [16.0, 5.2, -54.8], endPos: [-1.0, 23.2, -23.0], launchFrame: 12, impactFrame: 598, interceptedByS400: true, s400LaunchFrame: 572, s400KillFrame: 598 },
  { id: 3, startPos: [17.2, 5.2, -54.8], endPos: [-0.8, 2.0, -12.2], launchFrame: 17, impactFrame: 156, interceptedByS400: false },
  { id: 4, startPos: [18.4, 5.2, -54.8], endPos: [2.5, 20.6, -26.0], launchFrame: 22, impactFrame: 608, interceptedByS400: true, s400LaunchFrame: 582, s400KillFrame: 608 },
  { id: 5, startPos: [19.6, 5.2, -54.8], endPos: [6.0, 22.8, -24.0], launchFrame: 27, impactFrame: 618, interceptedByS400: true, s400LaunchFrame: 592, s400KillFrame: 618 },
  { id: 6, startPos: [20.8, 5.2, -54.8], endPos: [0.8, 2.0, -11.8], launchFrame: 32, impactFrame: 164, interceptedByS400: false },
  { id: 7, startPos: [21.9, 5.2, -54.8], endPos: [9.0, 19.2, -27.5], launchFrame: 37, impactFrame: 628, interceptedByS400: true, s400LaunchFrame: 602, s400KillFrame: 628 },
  { id: 8, startPos: [23.0, 5.2, -54.8], endPos: [4.2, 18.0, -30.5], launchFrame: 42, impactFrame: 638, interceptedByS400: true, s400LaunchFrame: 612, s400KillFrame: 638 },
  { id: 9, startPos: [24.2, 5.2, -54.8], endPos: [-3.2, 18.8, -31.5], launchFrame: 47, impactFrame: 648, interceptedByS400: true, s400LaunchFrame: 622, s400KillFrame: 648 },
];

// Filter out center sandbag wall directly in front of Asif Rider command post so Beat 2 camera never clips
export const DAY11_CAMP_SANDBAGS = CAMP_SANDBAGS.filter((sb) => sb.id !== "sb_2");

export const DAY11_ALL_FEATURED_COMMANDERS: readonly FeaturedFollowerSlot[] = [
  ...RADAR_OPERATORS,
  ...RESERVE_SQUAD_SLOTS,
];
