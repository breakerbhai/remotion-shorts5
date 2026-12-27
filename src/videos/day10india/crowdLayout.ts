// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") WORLD LAYOUT & FOLLOWERS
// - Loads newest unique Instagram followers from src/data/followers_day10.json (attached followers_1.json).
// - Distributes 16 featured followers across all 4 scenes with large military dog-tag nameplates:
//     Scene 1: 4 Radar Operators
//     Scene 2a: 2 Rafale Pilots
//     Scene 2b: 3 BrahMos Crew
//     Scene 4: 7 Agni-5 Reserve Squad (+ Hero @indiakifauj)
// - Dedicated spatial pockets keep every scene razor clean with zero prop bleeding:
//     Scene 1 Radar Base:    center (0, 0, -2)
//     Scene 2a Rafale Sky:   corridor (x:-3..+3, y:26..30, z:-36..+4)
//     Scene 2b BrahMos Pad:  (-28, 0, -4) -> Enemy Tower & Pad: (-28, 2.4, -56)
//     Scene 3 Agni-5 Silo:   enclosed underground blast silo at (90, 0, 0)
//     Scene 4 Parade Deck:   center (0, 0, 64) with giant waving Tiranga at (0, 0, 56.5)

import followersRaw from "../../data/followers_day10.json";
import type { SoldierLoadout, SoldierPose } from "../../kit/military";
import type { DogTagRole } from "./dogTags";

export const RADAR_DOME_POS = { x: 0, y: 0, z: -3.5 };
export const BRAHMOS_POS = { x: -28.0, y: 0, z: -4.0 };
export const ENEMY_TOWER_POS = { x: -28.0, y: 2.2, z: -56.0 };
export const ENEMY_LAUNCHPAD_POS = { x: -22.2, y: 2.2, z: -54.5 };
export const ENEMY_IMPACT_POINT: [number, number, number] = [-26.2, 5.2, -55.4];

export const SILO_CENTER = { x: 90.0, y: 0.0, z: 0.0 };
export const PARADE_CENTER = { x: 0.0, y: 0.0, z: 65.0 };
export const PARADE_FLAG_POS = { x: 0.0, y: 0.0, z: 57.2 };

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
    // Pick readable newest handles (4..16 chars) so dog-tags look razor sharp on mobile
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

// Extra latest followers for Scene 4 scrolling ribbon (non-overlapping with the 16 featured!)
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

export const RADAR_OPERATORS: readonly FeaturedFollowerSlot[] = [
  {
    id: "radar_op_1",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[0],
    x: -3.2,
    y: 0,
    z: 5.0,
    tagOffsetY: 2.35,
    tagWidth: 3.15,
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
    x: 3.2,
    y: 0,
    z: 5.0,
    tagOffsetY: 2.35,
    tagWidth: 3.15,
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
    x: -3.1,
    y: 0.2,
    z: 1.4,
    tagOffsetY: 3.25,
    tagWidth: 3.35,
    accent: "cyan",
    loadout: "rifle",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 11,
  },
  {
    id: "radar_op_4",
    scene: "radar",
    role: "RADAR OP",
    username: FEATURED_HANDLES[3],
    x: 3.1,
    y: 0.2,
    z: 1.4,
    tagOffsetY: 3.25,
    tagWidth: 3.35,
    accent: "gold",
    loadout: "rifle",
    pose: "ready",
    scale: 1.06,
    blinkSeed: 15,
  },
];

export const RAFALE_PILOTS: readonly FeaturedFollowerSlot[] = [
  {
    id: "rafale_pilot_1",
    scene: "rafale",
    role: "RAFALE PILOT",
    username: FEATURED_HANDLES[4],
    x: -2.4,
    y: 29.2,
    z: 0,
    tagOffsetY: 1.55,
    tagWidth: 3.85,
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
    y: 26.2,
    z: 2.4,
    tagOffsetY: 1.45,
    tagWidth: 3.85,
    accent: "green",
    loadout: "none",
    pose: "salute",
    scale: 1.0,
    blinkSeed: 25,
  },
];

export const BRAHMOS_CREW: readonly FeaturedFollowerSlot[] = [
  {
    id: "brahmos_crew_1",
    scene: "brahmos",
    role: "BRAHMOS CREW",
    username: FEATURED_HANDLES[6],
    x: -32.2,
    y: 0,
    z: -1.8,
    tagOffsetY: 2.45,
    tagWidth: 3.45,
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
    x: -23.8,
    y: 0,
    z: -1.8,
    tagOffsetY: 2.45,
    tagWidth: 3.45,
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
    x: -28.0,
    y: 0,
    z: 2.8,
    tagOffsetY: 2.2,
    tagWidth: 3.35,
    accent: "gold",
    loadout: "none",
    pose: "point",
    scale: 1.1,
    blinkSeed: 39,
  },
];

export const HERO_COMMANDER_SLOT: FeaturedFollowerSlot = {
  id: "hero_indiakifauj",
  scene: "hero",
  role: "COMMANDER",
  username: "indiakifauj",
  x: 0.0,
  y: 0,
  z: 70.0,
  tagOffsetY: 2.38,
  tagWidth: 3.5,
  accent: "gold",
  loadout: "none",
  pose: "salute",
  scale: 1.15,
  blinkSeed: 5,
};

// Staggered 3-tier pyramid so EVERY Agni-5 Reserve Squad dog-tag is HUGE & 100% non-overlapping!
export const RESERVE_SQUAD_SLOTS: readonly FeaturedFollowerSlot[] = [
  {
    id: "reserve_1",
    scene: "reserve",
    role: "AGNI-5 RESERVE",
    username: FEATURED_HANDLES[9],
    x: -4.05,
    y: 0,
    z: 67.6,
    tagOffsetY: 2.9,
    tagWidth: 3.3,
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
    x: 4.05,
    y: 0,
    z: 67.6,
    tagOffsetY: 2.9,
    tagWidth: 3.3,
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
    x: -4.9,
    y: 0,
    z: 64.0,
    tagOffsetY: 4.45,
    tagWidth: 3.55,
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
    y: 0,
    z: 63.6,
    tagOffsetY: 4.45,
    tagWidth: 3.65,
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
    x: 4.9,
    y: 0,
    z: 64.0,
    tagOffsetY: 4.45,
    tagWidth: 3.55,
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
    x: -3.2,
    y: 0,
    z: 60.2,
    tagOffsetY: 6.15,
    tagWidth: 3.7,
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
    x: 3.2,
    y: 0,
    z: 60.2,
    tagOffsetY: 6.15,
    tagWidth: 3.7,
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

export interface RadarBlipSlot {
  id: number;
  country: "pakistan" | "china";
  startAngle: number;
  startRadius: number;
  speed: number;
  altitude: number;
}

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// 24 Incoming Enemy Fighter Jet Blips (12 Pakistan + 12 China) on the Holographic Radar Dome!
export const RADAR_ENEMY_BLIPS: readonly RadarBlipSlot[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  country: i % 2 === 0 ? "pakistan" : "china",
  startAngle: -Math.PI * 0.88 + (i / 23) * Math.PI * 0.76 + (seeded(i, 1) - 0.5) * 0.08,
  startRadius: 3.2 + seeded(i, 2) * 1.45,
  speed: 0.62 + seeded(i, 3) * 0.3,
  altitude: 0.6 + seeded(i, 4) * 1.5,
}));

// Background battalions flanking the Scene 4 Parade Deck (evoking 20,000+ jawans without hurting CI render speed!)
export interface BackgroundRankSlot {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export const PARADE_BG_RANKS: readonly BackgroundRankSlot[] = (() => {
  const out: BackgroundRankSlot[] = [];
  for (let row = 0; row < 8; row++) {
    const z = 54.0 - row * 2.2;
    for (let col = -9; col <= 9; col++) {
      const x = col * 4.4 + (row % 2 === 0 ? 0 : 1.8);
      if (Math.abs(x) < 3.6 && z > 52.0) continue; // Keep flagpole clear
      out.push({ x, y: 0, z, scale: 1.0 + (row * 0.02) });
    }
  }
  return out;
})();
