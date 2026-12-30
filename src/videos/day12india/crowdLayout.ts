// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// Clones stable Day 11/Day 10 desert border battlefield geometry & 20K+ Indian Army + coalition ridge.
// Adds Day 12 landmarks:
//   - 5 Hypersonic Missiles diving steeply straight into the US command flank (x=15..22, z=-54..-58)
//   - Idle Russian missile launcher tubes beside India (zero smoke/exhaust)
//   - Gumnam Bhai sprint path from far left barbed-wire border edge to Indian commander
//   - Newly revealed IRAN allied flank ridge + 5 freshly smoked launch pads (-29, -26)
//   - Newly revealed ISRAEL flag snapping upright beside USA, China & Pakistan (+29, -58.5)
//   - Central AGNI-5 Silo with sliding concrete blast doors & shattering red lock ring (0, -10.5)
//   - Futuristic matte-dark KALI-5000 Directed-Energy Laser Turret beside silo (+7.8, -10.5)

import { getBattlefieldGroundHeight } from "../../kit/military";
import {
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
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
  getDay10GroundHeight as getDay12GroundHeight,
  type FeaturedFollowerSlot,
} from "../day10india/crowdLayout";

export {
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  CAMP_CRATES,
  CAMP_RADARS,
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
  getDay12GroundHeight,
  type FeaturedFollowerSlot,
};

// Beat 1: US Command Flank & Radar Trucks target zone
export const US_FLANK_POS = { x: 18.0, y: getDay12GroundHeight(18.0, -55.0), z: -55.0 };
export const US_RADAR_TRUCKS = [
  { x: 13.8, y: getDay12GroundHeight(13.8, -53.2), z: -53.2, rotY: 0.28 },
  { x: 22.8, y: getDay12GroundHeight(22.8, -53.8), z: -53.8, rotY: -0.22 },
] as const;

export interface HypersonicMissileSlot {
  id: number;
  startPos: [number, number, number];
  endPos: [number, number, number];
  launchFrame: number;
  impactFrame: number;
}

// 5 Sleek dark-metallic hypersonic missiles diving steeply in tight staggered formation straight into US flank
export const HYPERSONIC_MISSILES_5: readonly HypersonicMissileSlot[] = [
  { id: 0, startPos: [-12.0, 56.0, -70.0], endPos: [14.6, 3.0, -53.8], launchFrame: 4, impactFrame: 84 },
  { id: 1, startPos: [-9.5, 58.0, -72.0], endPos: [16.5, 3.2, -55.4], launchFrame: 9, impactFrame: 89 },
  { id: 2, startPos: [-7.0, 55.0, -68.5], endPos: [18.4, 3.0, -54.0], launchFrame: 14, impactFrame: 94 },
  { id: 3, startPos: [-4.5, 57.5, -71.0], endPos: [20.2, 3.1, -55.6], launchFrame: 19, impactFrame: 99 },
  { id: 4, startPos: [-2.0, 59.0, -73.0], endPos: [22.0, 3.2, -54.4], launchFrame: 24, impactFrame: 104 },
];

// Beat 2: Cold idle Russian Allied Flank beside India (zero smoke/exhaust)
export const RUSSIA_FLAG_POS = {
  x: 13.5,
  y: getBattlefieldGroundHeight(13.5, -18.5),
  z: -18.5,
};
export const RUSSIA_IDLE_POS = {
  x: 15.6,
  y: getBattlefieldGroundHeight(15.6, -7.2),
  z: -7.2,
};

// Beat 3: Gumnam Bhai sprint path from far left barbed-wire border edge to Indian Commander
export const GUMNAM_START_POS = {
  x: -22.5,
  y: getBattlefieldGroundHeight(-22.5, -11.5),
  z: -11.5,
};
export const GUMNAM_END_POS = {
  x: -1.8,
  y: getBattlefieldGroundHeight(-1.8, 1.8),
  z: 1.8,
};
export const INDIAN_COMMANDER_POS = {
  x: 0.4,
  y: getBattlefieldGroundHeight(0.4, 2.6),
  z: 2.6,
};

// Beat 4: Newly revealed IRAN allied flank (left ridge beside India/Russia) + 5 smoked launch pads
export const IRAN_RIDGE_POS = {
  x: -27.5,
  y: getDay12GroundHeight(-27.5, -24.5),
  z: -24.5,
};
export const IRAN_FLAG_POS = {
  x: -27.5,
  y: getDay12GroundHeight(-27.5, -26.5),
  z: -26.5,
};

// Beat 4: Newly revealed ISRAEL flagpole snapping upright on Enemy Coalition Ridge (right side)
export const ISRAEL_FLAG_POS = {
  x: 29.5,
  y: getDay12GroundHeight(29.5, -58.5),
  z: -58.5,
};

// Beat 5: Central Indian Base AGNI-5 Silo Unlock
export const AGNI5_SILO_POS = {
  x: 0.0,
  y: getBattlefieldGroundHeight(0.0, -11.5),
  z: -11.5,
};

// Beat 6: Futuristic matte-dark KALI-5000 Laser Turret right beside Agni-5 silo
export const KALI5000_POS = {
  x: 8.6,
  y: getBattlefieldGroundHeight(8.6, -11.5),
  z: -11.5,
};

// Clear front center sandbags so Gumnam Bhai, Agni-5 silo, and KALI-5000 stay 100% unobstructed
export const DAY12_CAMP_SANDBAGS = CAMP_SANDBAGS.filter(
  (sb) => sb.id !== "sb_2" && sb.id !== "sb_3"
);

// Position hero & reserve dog-tags spaced cleanly for Beat 7 finale vista
export const DAY12_HERO_SLOT: FeaturedFollowerSlot = {
  ...HERO_COMMANDER_SLOT,
  x: 0.0,
  y: getBattlefieldGroundHeight(0.0, 5.2),
  z: 5.2,
  tagOffsetY: 3.15,
};

export const DAY12_RALLY_SLOTS: readonly FeaturedFollowerSlot[] = RESERVE_SQUAD_SLOTS.map((s, idx) => {
  const spreadX = s.x * 1.18;
  const shiftZ = s.z + 1.8;
  return {
    ...s,
    role: "COMMANDER",
    x: spreadX,
    y: getBattlefieldGroundHeight(spreadX, shiftZ),
    z: shiftZ,
    tagOffsetY: s.tagOffsetY + (idx % 2 === 0 ? 0.3 : 0.0),
  };
});

export const DAY12_ALL_FEATURED_COMMANDERS: readonly FeaturedFollowerSlot[] = [
  ...RADAR_OPERATORS,
  ...DAY12_RALLY_SLOTS,
];
