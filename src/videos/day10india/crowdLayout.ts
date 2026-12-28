// DAY 10 ("BORDER FACE-OFF: 20K INDIA VS PAK/CHINA/USA, S-400 INTERCEPT, RAFALE & BRAHMOS")
// Unified single-battlefield layout reusing Day 8/Day 9 sculpted terrain & kit/military assets:
//   - Near / India side (z >= -24m): 20,300+ layered Indian soldiers behind sandbags & Tirangas,
//     Arjun MBTs, S-400 (+20,-5.5), BrahMos (-20,-5.5), and reinforced Agni-5 Silo (0,+21.5).
//   - Center Gap (LOC / No-Man's Land z = -24.5..-45.5m): narrow dusty strip w/ barbed wire & beacons.
//   - Far / Enemy Coalition plateau (z = -46..-62m, y = +2.6m): Pakistan (-18), China (0), USA (+18)
//     w/ 3 large waving flags, parked launchers, tanks, enemy forward radar tower & 600+ troops.

import followersRaw from "../../data/followers_day10.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierLoadout, SoldierPose } from "../../kit/military";
import type { DogTagRole } from "./dogTags";

export const MIN_SOLDIER_SPACING = 2.3;

// India's camp weapons & landmarks
export const BRAHMOS_POS = { x: -20.0, z: -5.5 };
export const S400_POS = { x: 20.0, z: -5.5 };
export const AGNI5_POS = { x: 0.0, z: 21.5 };
export const INDIA_WATCHTOWER_POS = { x: -28.0, z: -13.0 };

// Narrow LOC / No-Man's Land gap
export const BORDER_FENCE_INDIA_Z = -26.5;
export const BORDER_FENCE_ENEMY_Z = -45.5;
export const LOC_CENTER_Z = -36.0;

// Enemy Coalition forward radar tower & launch pad destroyed by BrahMos in Scene 2
export const ENEMY_TOWER_POS = { x: -17.5, z: -53.8 };
export const ENEMY_LAUNCHPAD_POS = { x: -12.6, z: -53.2 };
export const ENEMY_IMPACT_POINT: [number, number, number] = [-15.8, 5.2, -53.5];

export function getDay10GroundHeight(x: number, z: number): number {
  const base = getBattlefieldGroundHeight(x, z);
  if (z >= -30) return base;
  const tFlatIn = Math.max(0, Math.min(1, (-z - 30) / 14));
  const plainH = base * (1 - tFlatIn) + 0.35 * tFlatIn;
  if (z >= -44) return plainH;
  if (z >= -47.5) {
    const ramp = (-z - 44) / 3.5;
    const s = ramp * ramp * (3 - 2 * ramp);
    return 0.35 + s * (2.6 - 0.35);
  }
  if (z >= -63.0) return 2.6;
  const down = Math.max(0, Math.min(1, (-z - 63.0) / 12.0));
  return 2.6 * (1 - down);
}

export type Day10Country = "india" | "pakistan" | "china" | "usa";

export interface FeaturedFollowerSlot {
  id: string;
  scene: "radar" | "rafale" | "brahmos" | "reserve" | "hero";
  role: DogTagRole;
  username: string;
  x: number;
  y: number;
  z: number;
  tagOffsetY: number;
  tagWidth: number;
  accent: "saffron" | "green" | "gold" | "cyan";
  loadout: SoldierLoadout;
  pose: SoldierPose;
  scale: number;
  blinkSeed: number;
}

const rawHandles = followersRaw as string[];

function pickUniqueFollowers(count: number): string[] {
  const seen = new Set<string>(["indiakifauj"]);
  const out: string[] = [];
  for (const h of rawHandles) {
    const clean = h.trim();
    if (
      clean.length >= 4 &&
      clean.length <= 16 &&
      /^[a-zA-Z0-9._]+$/.test(clean) &&
      !seen.has(clean)
    ) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= count) break;
    }
  }
  return out;
}

const FEATURED_HANDLES = pickUniqueFollowers(16);

export const TICKER_FOLLOWERS: readonly string[] = (() => {
  const featuredSet = new Set(FEATURED_HANDLES);
  const out: string[] = [];
  for (const h of rawHandles) {
    const clean = h.trim();
    if (clean.length >= 4 && clean.length <= 18 && !featuredSet.has(clean)) {
      out.push(clean);
      if (out.length >= 48) break;
    }
  }
  return out;
})();

// 4 Large Readable RADAR OP Dog-Tags on India's front command line (Scene 1)
// Lifted comfortably above bottom subtitle bar & "Apna naam & Jai Hind comment karo" pill!
export const RADAR_OPERATORS: readonly FeaturedFollowerSlot[] = [
  {
    id: "radar_op_1",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[0],
    x: -3.45,
    y: getBattlefieldGroundHeight(-3.45, 2.8),
    z: 2.8,
    tagOffsetY: 3.15,
    tagWidth: 3.05,
    accent: "saffron",
    loadout: "none",
    pose: "point",
    scale: 1.08,
    blinkSeed: 3,
  },
  {
    id: "radar_op_2",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[1],
    x: 3.45,
    y: getBattlefieldGroundHeight(3.45, 2.8),
    z: 2.8,
    tagOffsetY: 3.15,
    tagWidth: 3.05,
    accent: "green",
    loadout: "none",
    pose: "salute",
    scale: 1.08,
    blinkSeed: 7,
  },
  {
    id: "radar_op_3",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[2],
    x: -3.6,
    y: getBattlefieldGroundHeight(-3.6, -1.6),
    z: -1.6,
    tagOffsetY: 4.55,
    tagWidth: 3.25,
    accent: "cyan",
    loadout: "rifle",
    pose: "ready",
    scale: 1.08,
    blinkSeed: 11,
  },
  {
    id: "radar_op_4",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[3],
    x: 3.6,
    y: getBattlefieldGroundHeight(3.6, -1.6),
    z: -1.6,
    tagOffsetY: 4.55,
    tagWidth: 3.25,
    accent: "gold",
    loadout: "rifle",
    pose: "ready",
    scale: 1.08,
    blinkSeed: 15,
  },
];

// 2 Rafale Pilot Dog-Tags tracking the 2 real IAF Rafale jets overhead (Scene 2)
export const RAFALE_PILOTS: readonly FeaturedFollowerSlot[] = [
  {
    id: "rafale_pilot_1",
    scene: "rafale",
    role: "RAFALE PILOT",
    username: FEATURED_HANDLES[4],
    x: -2.4,
    y: 25.0,
    z: -10.0,
    tagOffsetY: 1.55,
    tagWidth: 3.7,
    accent: "saffron",
    loadout: "none",
    pose: "salute",
    scale: 1.0,
    blinkSeed: 21,
  },
  {
    id: "rafale_pilot_2",
    scene: "rafale",
    role: "RAFALE PILOT",
    username: FEATURED_HANDLES[5],
    x: 2.3,
    y: 21.8,
    z: -7.8,
    tagOffsetY: 1.5,
    tagWidth: 3.7,
    accent: "green",
    loadout: "none",
    pose: "salute",
    scale: 1.0,
    blinkSeed: 25,
  },
];

// 3 BrahMos Crew Dog-Tags flanking the real BrahMos battery (-20, -5.5) (Scene 2)
export const BRAHMOS_CREW: readonly FeaturedFollowerSlot[] = [
  {
    id: "brahmos_crew_1",
    scene: "brahmos",
    role: "BRAHMOS CREW",
    username: FEATURED_HANDLES[6],
    x: -24.2,
    y: getBattlefieldGroundHeight(-24.2, -3.2),
    z: -3.2,
    tagOffsetY: 2.45,
    tagWidth: 3.35,
    accent: "saffron",
    loadout: "shield_grenade",
    pose: "ready",
    scale: 1.08,
    blinkSeed: 31,
  },
  {
    id: "brahmos_crew_2",
    scene: "brahmos",
    role: "BRAHMOS CREW",
    username: FEATURED_HANDLES[7],
    x: -15.8,
    y: getBattlefieldGroundHeight(-15.8, -3.2),
    z: -3.2,
    tagOffsetY: 2.45,
    tagWidth: 3.35,
    accent: "green",
    loadout: "rifle",
    pose: "salute",
    scale: 1.08,
    blinkSeed: 35,
  },
  {
    id: "brahmos_crew_3",
    scene: "brahmos",
    role: "BRAHMOS CREW",
    username: FEATURED_HANDLES[8],
    x: -20.0,
    y: getBattlefieldGroundHeight(-20.0, 1.4),
    z: 1.4,
    tagOffsetY: 2.25,
    tagWidth: 3.3,
    accent: "gold",
    loadout: "none",
    pose: "point",
    scale: 1.1,
    blinkSeed: 39,
  },
];

// Scene 4 Hero Rally directly on India's Battlefield facing camera (+Z -> -Z across 20K army & LOC!)
export const HERO_COMMANDER_SLOT: FeaturedFollowerSlot = {
  id: "hero_indiakifauj",
  scene: "hero",
  role: "COMMANDER",
  username: "indiakifauj",
  x: 0.0,
  y: getBattlefieldGroundHeight(0.0, 4.4),
  z: 4.4,
  tagOffsetY: 3.15,
  tagWidth: 3.4,
  accent: "gold",
  loadout: "none",
  pose: "salute",
  scale: 1.15,
  blinkSeed: 5,
};

// Staggered 3-tier non-overlapping hero pyramid (Scene 4, cleanly above bottom ticker!)
export const RESERVE_SQUAD_SLOTS: readonly FeaturedFollowerSlot[] = [
  {
    id: "reserve_1",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[9],
    x: -4.1,
    y: getBattlefieldGroundHeight(-4.1, 2.0),
    z: 2.0,
    tagOffsetY: 3.7,
    tagWidth: 3.25,
    accent: "saffron",
    loadout: "rifle",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 43,
  },
  {
    id: "reserve_2",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[10],
    x: 4.1,
    y: getBattlefieldGroundHeight(4.1, 2.0),
    z: 2.0,
    tagOffsetY: 3.7,
    tagWidth: 3.25,
    accent: "green",
    loadout: "rifle",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 47,
  },
  {
    id: "reserve_3",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[11],
    x: -5.0,
    y: getBattlefieldGroundHeight(-5.0, -1.6),
    z: -1.6,
    tagOffsetY: 5.2,
    tagWidth: 3.45,
    accent: "cyan",
    loadout: "flag",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 51,
  },
  {
    id: "reserve_4",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[12],
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, -1.8),
    z: -1.8,
    tagOffsetY: 5.2,
    tagWidth: 3.55,
    accent: "gold",
    loadout: "shield_grenade",
    pose: "cheer",
    scale: 1.08,
    blinkSeed: 55,
  },
  {
    id: "reserve_5",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[13],
    x: 5.0,
    y: getBattlefieldGroundHeight(5.0, -1.6),
    z: -1.6,
    tagOffsetY: 5.2,
    tagWidth: 3.45,
    accent: "saffron",
    loadout: "flag",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 59,
  },
  {
    id: "reserve_6",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[14],
    x: -3.3,
    y: getBattlefieldGroundHeight(-3.3, -5.2),
    z: -5.2,
    tagOffsetY: 6.95,
    tagWidth: 3.6,
    accent: "green",
    loadout: "rifle",
    pose: "salute",
    scale: 1.06,
    blinkSeed: 63,
  },
  {
    id: "reserve_7",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[15],
    x: 3.3,
    y: getBattlefieldGroundHeight(3.3, -5.2),
    z: -5.2,
    tagOffsetY: 6.95,
    tagWidth: 3.6,
    accent: "cyan",
    loadout: "rifle",
    pose: "salute",
    scale: 1.06,
    blinkSeed: 67,
  },
];

export const ALL_FEATURED_FOLLOWERS: readonly FeaturedFollowerSlot[] = [
  ...RADAR_OPERATORS,
  ...RAFALE_PILOTS,
  ...BRAHMOS_CREW,
  ...RESERVE_SQUAD_SLOTS,
];

// ============================================================================
// MASSIVE 20,000+ INDIAN ARMY FORMATION + PAK/CHINA/USA COALITION RIDGE CROWD
// ============================================================================
export interface InstancedSoldierSlot {
  x: number;
  y: number;
  z: number;
  variant: number;
  scale: number;
  faction: Day10Country;
}

export interface SquadRankSlot {
  x: number;
  y: number;
  z: number;
  variant: number;
  scale: number;
}

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function isClearOfIndiaZones(x: number, z: number): boolean {
  // Keep front hero/radar command center clear for large crisp dog-tags & camera lane
  if (z > -6.5 && z < 16.0 && Math.abs(x) < 7.8) return false;
  // Keep weapon pads & Agni-5 silo collar clear
  if (Math.hypot(x - BRAHMOS_POS.x, z - BRAHMOS_POS.z) < 7.5) return false;
  if (Math.hypot(x - S400_POS.x, z - S400_POS.z) < 7.5) return false;
  if (Math.hypot(x - AGNI5_POS.x, z - AGNI5_POS.z) < 11.0) return false;
  // Strictly behind India's border fence (-23.0m)
  if (z < -23.0) return false;
  return true;
}

export const INDIA_INSTANCED_SOLDIERS: readonly InstancedSoldierSlot[] = (() => {
  const out: InstancedSoldierSlot[] = [];
  let idx = 0;
  for (let z = 12.0; z >= -22.5; z -= 1.25) {
    for (let x = -58.0; x <= 58.0; x += 1.25) {
      if (out.length >= 2600) break;
      const jx = x + (seeded(idx, 1) - 0.5) * 0.32;
      const jz = z + (seeded(idx, 2) - 0.5) * 0.32;
      idx++;
      if (!isClearOfIndiaZones(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.96 + seeded(idx, 3) * 0.12,
        faction: "india",
      });
    }
    if (out.length >= 2600) break;
  }
  return out;
})();

// 2,950 × 6-soldier ranks = 17,700 + 2,600 single = 20,300+ visual Indian army jawans!
export const INDIA_SQUAD_RANKS: readonly SquadRankSlot[] = (() => {
  const out: SquadRankSlot[] = [];
  let idx = 0;
  // Dense visible rows lining India's side from behind command line to flanks & horizon
  for (let z = -6.5; z >= -22.8; z -= 0.72) {
    for (let x = -54.0; x <= 54.0; x += 2.75) {
      if (out.length >= 1250) break;
      const jx = x + (seeded(idx, 11) - 0.5) * 0.36;
      const jz = z + (seeded(idx, 12) - 0.5) * 0.22;
      idx++;
      if (!isClearOfIndiaZones(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.98 + seeded(idx, 13) * 0.08,
      });
    }
    if (out.length >= 1250) break;
  }
  for (let z = -22.5; z <= 64.0 && out.length < 3050; z += 1.9) {
    for (let x = -114.0; x <= 114.0 && out.length < 3050; x += 3.8) {
      const jx = x + (seeded(idx, 14) - 0.5) * 0.85;
      const jz = z + (seeded(idx, 15) - 0.5) * 0.6;
      idx++;
      if (!isClearOfIndiaZones(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.96 + seeded(idx, 16) * 0.1,
      });
    }
  }
  return out;
})();

export const TOTAL_INDIA_ARMY_COUNT =
  1 +
  RADAR_OPERATORS.length +
  BRAHMOS_CREW.length +
  RESERVE_SQUAD_SLOTS.length +
  INDIA_INSTANCED_SOLDIERS.length +
  INDIA_SQUAD_RANKS.length * 6; // > 20,000+

// Enemy Coalition Ridge (Pakistan -18, China 0, USA +18) across the narrow LOC gap!
export const ENEMY_COALITION_CROWD: readonly InstancedSoldierSlot[] = (() => {
  const out: InstancedSoldierSlot[] = [];
  const zones: Array<{ faction: "pakistan" | "china" | "usa"; x0: number }> = [
    { faction: "pakistan", x0: -18.0 },
    { faction: "china", x0: 0.0 },
    { faction: "usa", x0: 18.0 },
  ];
  let idx = 0;
  for (const zDef of zones) {
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 26; col++) {
        const rx = zDef.x0 - 8.1 + col * 0.65 + (seeded(idx, 21) - 0.5) * 0.2;
        const rz = -48.2 - row * 1.05 + (seeded(idx, 22) - 0.5) * 0.2;
        idx++;
        if (Math.hypot(rx - ENEMY_TOWER_POS.x, rz - ENEMY_TOWER_POS.z) < 3.4) continue;
        if (Math.hypot(rx - ENEMY_LAUNCHPAD_POS.x, rz - ENEMY_LAUNCHPAD_POS.z) < 3.2) continue;
        out.push({
          x: rx,
          y: getDay10GroundHeight(rx, rz),
          z: rz,
          variant: idx % 4,
          scale: 0.98,
          faction: zDef.faction,
        });
      }
    }
  }
  return out;
})();

export interface FlagSpec {
  id: string;
  country: Day10Country;
  x: number;
  y: number;
  z: number;
  poleHeight: number;
  flagWidth: number;
  flagHeight: number;
}

export const INDIA_FLAGS: readonly FlagSpec[] = [
  {
    id: "india_center_hero_tiranga",
    country: "india",
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, -18.5),
    z: -18.5,
    poleHeight: 11.2,
    flagWidth: 6.6,
    flagHeight: 4.1,
  },
  {
    id: "india_left_tiranga",
    country: "india",
    x: -11.5,
    y: getBattlefieldGroundHeight(-11.5, -22.5),
    z: -22.5,
    poleHeight: 8.6,
    flagWidth: 5.0,
    flagHeight: 3.1,
  },
  {
    id: "india_right_tiranga",
    country: "india",
    x: 11.5,
    y: getBattlefieldGroundHeight(11.5, -22.5),
    z: -22.5,
    poleHeight: 8.6,
    flagWidth: 5.0,
    flagHeight: 3.1,
  },
];

// Three large waving Enemy Coalition flags across the LOC gap: Pakistan, China & USA!
export const ENEMY_COALITION_FLAGS: readonly FlagSpec[] = [
  {
    id: "enemy_flag_pakistan",
    country: "pakistan",
    x: -18.0,
    y: getDay10GroundHeight(-18.0, -58.5),
    z: -58.5,
    poleHeight: 10.6,
    flagWidth: 6.4,
    flagHeight: 4.0,
  },
  {
    id: "enemy_flag_china",
    country: "china",
    x: 0.0,
    y: getDay10GroundHeight(0.0, -58.5),
    z: -58.5,
    poleHeight: 10.6,
    flagWidth: 6.4,
    flagHeight: 4.0,
  },
  {
    id: "enemy_flag_usa",
    country: "usa",
    x: 18.0,
    y: getDay10GroundHeight(18.0, -58.5),
    z: -58.5,
    poleHeight: 10.6,
    flagWidth: 6.4,
    flagHeight: 4.0,
  },
];

export const INDIA_TANKS = [
  { x: -8.8, z: -12.5, rotY: 0.14, unit: "ARJUN-01" },
  { x: 8.8, z: -12.5, rotY: -0.14, unit: "ARJUN-02" },
] as const;

export const ENEMY_TANKS = [
  { x: -22.5, z: -50.2, rotY: 0.1, unit: "PAK-01", camo: ["#2D4A30", "#1C2E1E", "#446848"] as [string, string, string] },
  { x: -4.2, z: -50.2, rotY: 0.04, unit: "PLA-01", camo: ["#525C4F", "#343B32", "#6F786B"] as [string, string, string] },
  { x: 4.2, z: -50.2, rotY: -0.04, unit: "PLA-02", camo: ["#525C4F", "#343B32", "#6F786B"] as [string, string, string] },
  { x: 18.0, z: -50.2, rotY: -0.1, unit: "USA-01", camo: ["#8A7F64", "#5E5542", "#AFA382"] as [string, string, string] },
] as const;

export const ENEMY_LAUNCHERS = [
  { country: "pakistan" as const, x: -23.5, z: -54.8, rotY: 0.18 },
  { country: "china" as const, x: -6.5, z: -54.8, rotY: 0.06 },
  { country: "china" as const, x: 6.5, z: -54.8, rotY: -0.06 },
  { country: "usa" as const, x: 14.5, z: -54.8, rotY: -0.12 },
  { country: "usa" as const, x: 22.5, z: -54.8, rotY: -0.18 },
] as const;

// 6 Incoming Pakistani & Chinese Enemy Fighter Jets diving from top sky -> intercepted by S-400 mid-air!
export interface EnemyJetRaidSlot {
  id: number;
  country: "pakistan" | "china";
  startPos: [number, number, number];
  interceptPos: [number, number, number];
  s400LaunchFrame: number;
  interceptFrame: number;
}

export const ENEMY_JET_RAID: readonly EnemyJetRaidSlot[] = [
  {
    id: 0,
    country: "pakistan",
    startPos: [-13.0, 32.0, -88.0],
    interceptPos: [-7.5, 19.5, -36.0],
    s400LaunchFrame: 306,
    interceptFrame: 332,
  },
  {
    id: 1,
    country: "china",
    startPos: [11.0, 34.0, -92.0],
    interceptPos: [5.5, 21.0, -34.0],
    s400LaunchFrame: 311,
    interceptFrame: 339,
  },
  {
    id: 2,
    country: "pakistan",
    startPos: [-3.5, 36.0, -95.0],
    interceptPos: [-1.5, 22.8, -32.0],
    s400LaunchFrame: 316,
    interceptFrame: 346,
  },
  {
    id: 3,
    country: "china",
    startPos: [17.0, 31.5, -90.0],
    interceptPos: [9.5, 18.8, -38.0],
    s400LaunchFrame: 321,
    interceptFrame: 353,
  },
  {
    id: 4,
    country: "pakistan",
    startPos: [-19.5, 30.5, -86.0],
    interceptPos: [-10.5, 17.6, -40.0],
    s400LaunchFrame: 326,
    interceptFrame: 359,
  },
  {
    id: 5,
    country: "china",
    startPos: [4.0, 37.5, -96.0],
    interceptPos: [2.2, 24.0, -35.0],
    s400LaunchFrame: 330,
    interceptFrame: 365,
  },
];

// Camp props strictly on India's side framing the face-off
const wg = (id: string, x: number, z: number, rotY: number) => ({
  id,
  x,
  y: getBattlefieldGroundHeight(x, z),
  z,
  rotY,
});

export const CAMP_TENTS = [
  wg("tent_l", -13.5, -3.5, 0.28),
  wg("tent_r", 13.5, -3.5, -0.28),
] as const;

export const CAMP_TRUCKS = [
  wg("truck_l", -25.0, 1.5, -0.32),
  wg("truck_r", 25.0, 1.5, 0.32),
] as const;

export const CAMP_RADARS = [
  wg("radar_l", -14.2, -14.5, 0.2),
  wg("radar_r", 14.2, -14.5, -0.2),
] as const;

export const CAMP_SANDBAGS = [
  wg("sb_1", -5.8, -7.8, 0.08),
  wg("sb_2", 0.0, -8.5, 0.0),
  wg("sb_3", 5.8, -7.8, -0.08),
  wg("sb_4", -12.5, -18.5, 0.04),
  wg("sb_5", 12.5, -18.5, -0.04),
  wg("sb_6", -22.8, -2.0, 0.16),
  wg("sb_7", -17.2, -2.0, -0.16),
  wg("sb_8", 17.2, -2.0, 0.16),
  wg("sb_9", 22.8, -2.0, -0.16),
] as const;

export const CAMP_CRATES = [
  wg("crt_1", -7.4, 2.2, 0.2),
  wg("crt_2", 7.4, 2.2, -0.2),
  wg("crt_3", -16.8, -9.2, 0.32),
  wg("crt_4", 16.8, -9.2, -0.32),
] as const;
