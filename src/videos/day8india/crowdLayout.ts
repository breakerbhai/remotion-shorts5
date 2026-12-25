// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") BATTLEFIELD & ARMY LAYOUT
// - 48 articulated named foreground Indian soldiers (real followers.json handles, zero duplicates, >= 2.35m spacing)
// - Hero @indiakifauj + Tank Commander @asifrider.12
// - 16,000+ Digital Army visual density behind foreground (2,500 single + 2,400 x 6-soldier ranks = 16,900+ soldiers)
// - Russian Ally entry on right flank (Flag, Armored Convoy, Russian S-400/T-90, Russian escorts)
// - Heavy 3-Nation Enemy Ridge (z = -36m..-48m): Pakistan (-19), China (0), USA (+19), each with
//   large waving flag, 3 heavy tanks, 2 raised TEL missile launchers, 6 articulated front soldiers + dense instanced ranks
// - Wide Weapon Isolation (>= 28m): BrahMos (-28,-4), S-400 (+28,-4), Agni-5 Locked Pad (0,-18.5)

import followersRaw from "../../data/followers.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.35;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const HERO_ENDING_POS = { x: -1.05, z: 6.4 };
export const COMMANDER_ENDING_POS = { x: 1.05, z: 6.4 };
export const COMMANDER_HANDLE = "asifrider.12";

// Hero Main Battle Tank (driven forward in Beat 3 frames 510..810)
export const HERO_TANK_REST_POS = {
  x: -4.2,
  z: 0.2,
  rotationY: -0.62,
  turretYaw: 0.42,
};

export const HERO_TANK_ENTRY_START = {
  x: -2.2,
  z: 4.4,
  rotationY: -0.44,
};

export const HERO_TANK_ENTRY_END = {
  x: -0.4,
  z: 0.9,
  rotationY: -0.44,
};

// Wide Weapon Isolation (>= 28m horizontal separation)
export const BRAHMOS_POS = { x: -28.0, z: -4.0 };
export const S400_POS = { x: 28.0, z: -4.0 };
export const AGNI5_POS = { x: 0.0, z: -18.5 };
export const INDIA_WATCHTOWER_POS = { x: -32.0, z: -12.0 };

export type Day8Country = "india" | "russia" | "pakistan" | "china" | "usa";

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "russia" | "enemy";
  role: "hero" | "follower" | "russia_ally" | "enemy_army";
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
  country: Day8Country;
  side: "india" | "russia" | "enemy";
  x: number;
  y: number;
  z: number;
  poleHeight: number;
  flagWidth: number;
  flagHeight: number;
}

export interface InstancedSoldierSlot {
  x: number;
  y: number;
  z: number;
  variant: number;
  scale: number;
  faction: "india" | "pakistan" | "china" | "usa";
}

export interface SquadRankSlot {
  x: number;
  y: number;
  z: number;
  variant: number;
  scale: number;
}

export interface EnemyZoneSpec {
  country: "pakistan" | "china" | "usa";
  centerX: number;
  flagX: number;
  flagZ: number;
  tanks: Array<{ x: number; z: number; rotY: number; unit: string }>;
  launchers: Array<{ x: number; z: number; rotY: number }>;
  smokeCenter: { x: number; z: number };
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
  const seen = new Set<string>(["indiakifauj", COMMANDER_HANDLE, "gumnaam_a_333"]);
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

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// 48 Articulated Named Foreground Followers + Hero @indiakifauj (all >= 2.35m apart)
function buildForegroundIndiaSoldiers(): DetailedSoldierSlot[] {
  const slots: DetailedSoldierSlot[] = [];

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

  // 48 articulated Indian follower soldiers across center foreground, wings, and weapon guards
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Foreground flanks immediately visible behind Hero in Beat 1 & Beat 4 (16 soldiers)
    [-2.5, 4.9, "flag", "ready"],
    [2.5, 4.9, "rifle", "ready"],
    [-5.0, 4.6, "rifle", "ready"],
    [5.0, 4.6, "flag", "ready"],
    [-1.35, 2.8, "shield_grenade", "ready"],
    [1.35, 2.8, "rifle", "ready"],
    [-4.1, 2.4, "rifle", "march"],
    [4.1, 2.4, "shield_grenade", "ready"],
    [-6.6, 2.2, "flag", "ready"],
    [6.6, 2.2, "rifle", "ready"],
    [-1.2, 0.2, "rifle", "salute"],
    [1.5, 0.2, "flag", "ready"],
    [-6.8, -0.5, "shield_grenade", "ready"],
    [6.8, -0.5, "rifle", "ready"],
    [-4.4, -4.6, "rifle", "salute"],
    [5.4, -4.2, "flag", "ready"],

    // Mid-center line behind flags (8 soldiers)
    [-2.0, -5.6, "shield_grenade", "ready"],
    [0.6, -5.6, "rifle", "ready"],
    [3.2, -5.6, "rifle", "salute"],
    [-5.8, -7.8, "flag", "ready"],
    [-2.8, -8.2, "rifle", "ready"],
    [0.2, -8.2, "shield_grenade", "ready"],
    [3.2, -8.2, "flag", "ready"],
    [6.0, -7.8, "rifle", "march"],

    // BrahMos Left Wing Guard Squad around (-28, -4) (8 soldiers)
    [-31.2, -1.0, "rifle", "ready"],
    [-28.0, 1.4, "flag", "ready"],
    [-24.8, -1.0, "shield_grenade", "ready"],
    [-31.6, -4.2, "shield_grenade", "ready"],
    [-24.4, -4.2, "flag", "ready"],
    [-31.2, -7.4, "rifle", "salute"],
    [-28.0, -8.4, "rifle", "ready"],
    [-24.8, -7.4, "rifle", "salute"],

    // S-400 Right Wing Guard Squad around (+28, -4) (8 soldiers)
    [24.8, -1.0, "rifle", "salute"],
    [28.0, 1.4, "shield_grenade", "ready"],
    [31.2, -1.0, "flag", "ready"],
    [24.4, -4.2, "flag", "ready"],
    [31.6, -4.2, "shield_grenade", "ready"],
    [24.8, -7.4, "rifle", "ready"],
    [28.0, -8.4, "rifle", "salute"],
    [31.2, -7.4, "rifle", "ready"],

    // Agni-5 Guard Squad around (0, -18.5) (8 soldiers)
    [-5.4, -14.6, "rifle", "ready"],
    [-2.0, -14.0, "flag", "ready"],
    [2.0, -14.0, "shield_grenade", "ready"],
    [5.4, -14.6, "rifle", "salute"],
    [-5.6, -18.4, "shield_grenade", "ready"],
    [5.6, -18.4, "flag", "ready"],
    [-3.8, -22.4, "rifle", "salute"],
    [3.8, -22.4, "rifle", "ready"],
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

// Russian Ally Escort Squad (appears on right flank at Frame 150)
function buildRussiaAllySoldiers(): DetailedSoldierSlot[] {
  const defs: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [8.8, -2.6, "flag", "salute"],
    [11.4, -2.0, "rifle", "ready"],
    [14.0, -2.0, "shield_grenade", "ready"],
    [9.2, -5.4, "rifle", "march"],
    [12.0, -5.4, "flag", "ready"],
    [15.0, -5.2, "rifle", "salute"],
  ];
  return defs.map(([x, z, loadout, pose], idx) => ({
    id: `russia_ally_${idx}`,
    side: "russia",
    role: "russia_ally",
    faction: "russia",
    x,
    y: getBattlefieldGroundHeight(x, z),
    z,
    loadout,
    pose,
    scale: 1.03,
    blinkSeed: 83 + idx * 7,
  }));
}

// Heavy 3-Nation Enemy Ridge (z = -36m..-48m): 6 articulated front soldiers per nation = 18
function buildEnemyFrontSoldiers(): DetailedSoldierSlot[] {
  const defs: Array<[string, SoldierFaction, number, number, SoldierLoadout, SoldierPose]> = [
    // Pakistan Left (-19)
    ["pak_f1", "pakistan", -24.5, -34.0, "rifle", "ready"],
    ["pak_f2", "pakistan", -22.0, -33.6, "shield_grenade", "ready"],
    ["pak_f3", "pakistan", -19.5, -33.4, "flag", "laugh"],
    ["pak_f4", "pakistan", -17.0, -33.6, "rifle", "point"],
    ["pak_f5", "pakistan", -14.5, -34.0, "shield_grenade", "ready"],
    ["pak_f6", "pakistan", -12.0, -34.6, "rifle", "ready"],

    // China Center (0)
    ["chn_f1", "china", -6.2, -34.0, "rifle", "ready"],
    ["chn_f2", "china", -3.7, -33.6, "flag", "ready"],
    ["chn_f3", "china", -1.2, -33.4, "shield_grenade", "ready"],
    ["chn_f4", "china", 1.3, -33.4, "rifle", "ready"],
    ["chn_f5", "china", 3.8, -33.6, "flag", "ready"],
    ["chn_f6", "china", 6.3, -34.0, "rifle", "march"],

    // USA Right (+19)
    ["usa_f1", "usa", 12.0, -34.6, "rifle", "ready"],
    ["usa_f2", "usa", 14.5, -34.0, "shield_grenade", "ready"],
    ["usa_f3", "usa", 17.0, -33.6, "flag", "ready"],
    ["usa_f4", "usa", 19.5, -33.4, "rifle", "point"],
    ["usa_f5", "usa", 22.0, -33.6, "shield_grenade", "ready"],
    ["usa_f6", "usa", 24.5, -34.0, "rifle", "march"],
  ];

  return defs.map(([id, faction, x, z, loadout, pose], idx) => ({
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
    blinkSeed: 141 + idx * 5,
  }));
}

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildForegroundIndiaSoldiers();
export const RUSSIA_ALLY_SOLDIERS: readonly DetailedSoldierSlot[] = buildRussiaAllySoldiers();
export const ENEMY_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildEnemyFrontSoldiers();
export const ALL_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = [
  ...INDIA_DETAILED_SOLDIERS,
  ...RUSSIA_ALLY_SOLDIERS,
  ...ENEMY_DETAILED_SOLDIERS,
];

// 16,000+ Massive Digital Army behind foreground (2,500 single + 2,400 x 6-soldier ranks = 16,900+)
function isClearOfHeroStageAndPads(x: number, z: number): boolean {
  // Keep camera corridor immediately around Hero & Beat 3 Tank clear
  if (z > 4.2 && z < 16.5 && Math.abs(x) < 11.5) return false;
  // Keep central Hero + Tank + Dual Flag plaza clear
  if (z >= -4.8 && z <= 4.5 && Math.abs(x) < 7.4) return false;
  // Keep BrahMos (-28, -4) and S-400 (+28, -4) isolation zones clear
  if (Math.hypot(x - BRAHMOS_POS.x, z - BRAHMOS_POS.z) < 9.5) return false;
  if (Math.hypot(x - S400_POS.x, z - S400_POS.z) < 9.5) return false;
  // Keep Agni-5 pad (0, -18.5) clear
  if (Math.hypot(x - AGNI5_POS.x, z - AGNI5_POS.z) < 7.2) return false;
  // Keep Enemy Ridge corridor (z < -29.5 within x in [-32..+32]) clear of Indian troops
  if (z < -29.5 && Math.abs(x) < 32.0) return false;
  return true;
}

function buildMassiveIndiaArmySingleSlots(): InstancedSoldierSlot[] {
  const out: InstancedSoldierSlot[] = [];
  // Dense staggered battalion immediately behind foreground (z in [-28..+5], x in [-48..+48])
  // plus flank wings out to |x|=76
  let idx = 0;
  for (let z = 3.2; z >= -28.2; z -= 1.25) {
    for (let x = -52.0; x <= 52.0; x += 1.25) {
      if (out.length >= 2500) break;
      const jx = x + (seeded(idx, 1) - 0.5) * 0.36;
      const jz = z + (seeded(idx, 2) - 0.5) * 0.36;
      idx++;
      if (!isClearOfHeroStageAndPads(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.94 + seeded(idx, 3) * 0.12,
        faction: "india",
      });
    }
    if (out.length >= 2500) break;
  }
  // Fill remaining up to 2,500 on outer wings
  while (out.length < 2500) {
    const side = out.length % 2 === 0 ? -1 : 1;
    const jx = side * (36.0 + seeded(idx, 4) * 52.0);
    const jz = -24.0 + seeded(idx, 5) * 56.0;
    idx++;
    if (!isClearOfHeroStageAndPads(jx, jz)) continue;
    out.push({
      x: jx,
      y: getBattlefieldGroundHeight(jx, jz),
      z: jz,
      variant: idx % 4,
      scale: 0.94 + seeded(idx, 6) * 0.12,
      faction: "india",
    });
  }
  return out;
}

function buildMassiveIndiaSquadRankSlots(): SquadRankSlot[] {
  const out: SquadRankSlot[] = [];
  // 2,400 six-soldier crisp ink-outlined squad ranks (= 14,400 soldiers) stretching to the horizon
  // Placed from behind the mid-ground out across |x| <= 125 and z in [-80..+75]
  let idx = 0;
  // 1) Dense horizon ranks visible right behind Hero in Beat 1 (x in [-44..+44], z in [-29..-9])
  for (let z = -8.5; z >= -28.8; z -= 0.72) {
    for (let x = -44.0; x <= 44.0; x += 2.65) {
      if (out.length >= 960) break;
      const jx = x + (seeded(idx, 11) - 0.5) * 0.4;
      const jz = z + (seeded(idx, 12) - 0.5) * 0.25;
      idx++;
      if (!isClearOfHeroStageAndPads(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.96 + seeded(idx, 13) * 0.08,
      });
    }
    if (out.length >= 960) break;
  }
  // 2) Sweeping 360-degree outer battalion flanks & deep rear ranks visible in Beat 4 pullback
  for (let z = -72.0; z <= 68.0 && out.length < 2400; z += 2.4) {
    for (let x = -118.0; x <= 118.0 && out.length < 2400; x += 4.2) {
      const jx = x + (seeded(idx, 14) - 0.5) * 1.1;
      const jz = z + (seeded(idx, 15) - 0.5) * 0.8;
      idx++;
      if (Math.abs(jx) < 34.0 && jz > -32.0 && jz < 18.0) continue;
      if (!isClearOfHeroStageAndPads(jx, jz)) continue;
      out.push({
        x: jx,
        y: getBattlefieldGroundHeight(jx, jz),
        z: jz,
        variant: idx % 4,
        scale: 0.95 + seeded(idx, 16) * 0.1,
      });
    }
  }
  return out;
}

// Dense Instanced Enemy Ridge Formations (180 per nation = 540 instanced enemy soldiers)
function buildEnemyInstancedSoldiers(): InstancedSoldierSlot[] {
  const out: InstancedSoldierSlot[] = [];
  const zones: Array<{ faction: "pakistan" | "china" | "usa"; cx: number }> = [
    { faction: "pakistan", cx: -19.0 },
    { faction: "china", cx: 0.0 },
    { faction: "usa", cx: 19.0 },
  ];
  let idx = 0;
  for (const zDef of zones) {
    let added = 0;
    for (let row = 0; row < 12 && added < 180; row++) {
      for (let col = 0; col < 15 && added < 180; col++) {
        const rx = zDef.cx + (col - 7) * 1.08 + (seeded(idx, 31) - 0.5) * 0.25;
        const rz = -36.5 - row * 0.95 + (seeded(idx, 32) - 0.5) * 0.25;
        idx++;
        added++;
        out.push({
          x: rx,
          y: getBattlefieldGroundHeight(rx, rz),
          z: rz,
          variant: idx % 4,
          scale: 0.98,
          faction: zDef.faction,
        });
      }
    }
  }
  return out;
}

export const INDIA_INSTANCED_SOLDIERS: readonly InstancedSoldierSlot[] = buildMassiveIndiaArmySingleSlots();
export const INDIA_SQUAD_RANKS: readonly SquadRankSlot[] = buildMassiveIndiaSquadRankSlots();
export const ENEMY_INSTANCED_SOLDIERS: readonly InstancedSoldierSlot[] = buildEnemyInstancedSoldiers();
export const TOTAL_VISUAL_ARMY_COUNT =
  INDIA_DETAILED_SOLDIERS.length +
  INDIA_INSTANCED_SOLDIERS.length +
  INDIA_SQUAD_RANKS.length * 6; // >= 16,000+

// Allied Indian & Russian Flags (Indian at -2.4, Russian rises at +1.6 next to it!)
export const INDIA_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "india_main_tiranga",
    country: "india",
    side: "india",
    x: -2.4,
    y: getBattlefieldGroundHeight(-2.4, -6.2),
    z: -6.2,
    poleHeight: 6.5,
    flagWidth: 3.8,
    flagHeight: 2.4,
  },
  {
    id: "india_brahmos_tiranga",
    country: "india",
    side: "india",
    x: -31.5,
    y: getBattlefieldGroundHeight(-31.5, -8.5),
    z: -8.5,
    poleHeight: 6.4,
    flagWidth: 3.7,
    flagHeight: 2.3,
  },
];

export const RUSSIA_FLAG: NationalFlagSlot = {
  id: "russia_ally_flag",
  country: "russia",
  side: "russia",
  x: 1.6,
  y: getBattlefieldGroundHeight(1.6, -6.2),
  z: -6.2,
  poleHeight: 6.5,
  flagWidth: 3.8,
  flagHeight: 2.4,
};

export const ENEMY_RIDGE_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "ridge_pakistan_flag",
    country: "pakistan",
    side: "enemy",
    x: -19.0,
    y: getBattlefieldGroundHeight(-19.0, -45.5),
    z: -45.5,
    poleHeight: 8.2,
    flagWidth: 5.0,
    flagHeight: 3.1,
  },
  {
    id: "ridge_china_flag",
    country: "china",
    side: "enemy",
    x: 0.0,
    y: getBattlefieldGroundHeight(0.0, -45.5),
    z: -45.5,
    poleHeight: 8.5,
    flagWidth: 5.2,
    flagHeight: 3.2,
  },
  {
    id: "ridge_usa_flag",
    country: "usa",
    side: "enemy",
    x: 19.0,
    y: getBattlefieldGroundHeight(19.0, -45.5),
    z: -45.5,
    poleHeight: 8.2,
    flagWidth: 5.0,
    flagHeight: 3.1,
  },
];

export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  ...INDIA_FLAGS,
  RUSSIA_FLAG,
  ...ENEMY_RIDGE_FLAGS,
];

// Heavy 3-Nation Enemy Ridge Hardware: 3 Heavy Tanks + 2 Heavy Raised TELs per nation
export const ENEMY_ZONES: readonly EnemyZoneSpec[] = [
  {
    country: "pakistan",
    centerX: -19.0,
    flagX: -19.0,
    flagZ: -45.5,
    tanks: [
      { x: -24.2, z: -37.2, rotY: 0.18, unit: "PAK-01" },
      { x: -19.0, z: -36.5, rotY: 0.14, unit: "PAK-02" },
      { x: -13.8, z: -37.2, rotY: 0.10, unit: "PAK-03" },
    ],
    launchers: [
      { x: -22.5, z: -42.5, rotY: 0.16 },
      { x: -15.5, z: -42.5, rotY: 0.10 },
    ],
    smokeCenter: { x: -19.0, z: -41.5 },
  },
  {
    country: "china",
    centerX: 0.0,
    flagX: 0.0,
    flagZ: -45.5,
    tanks: [
      { x: -5.4, z: -37.2, rotY: 0.05, unit: "CHN-01" },
      { x: 0.0, z: -36.5, rotY: 0.0, unit: "CHN-02" },
      { x: 5.4, z: -37.2, rotY: -0.05, unit: "CHN-03" },
    ],
    launchers: [
      { x: -3.6, z: -42.5, rotY: 0.04 },
      { x: 3.6, z: -42.5, rotY: -0.04 },
    ],
    smokeCenter: { x: 0.0, z: -41.5 },
  },
  {
    country: "usa",
    centerX: 19.0,
    flagX: 19.0,
    flagZ: -45.5,
    tanks: [
      { x: 13.8, z: -37.2, rotY: -0.10, unit: "USA-01" },
      { x: 19.0, z: -36.5, rotY: -0.14, unit: "USA-02" },
      { x: 24.2, z: -37.2, rotY: -0.18, unit: "USA-03" },
    ],
    launchers: [
      { x: 15.5, z: -42.5, rotY: -0.10 },
      { x: 22.5, z: -42.5, rotY: -0.16 },
    ],
    smokeCenter: { x: 19.0, z: -41.5 },
  },
];

export const MAX_FLAGPOLE_TOP_Y = Math.max(
  ...NATIONAL_FLAGS.map((f) => f.y + f.poleHeight)
);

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
  withGround("truck_brahmos", -33.0, 1.8, -0.42, 1.0),
  withGround("truck_s400", 33.0, 1.8, 0.42, 1.0),
];

export const CAMP_RADARS: readonly CampPropSlot[] = [
  withGround("radar_left", -15.0, -10.5, 0.32),
  withGround("radar_right", 15.0, -10.5, -0.32),
];

export const CAMP_CRATE_STACKS: readonly CampPropSlot[] = [
  withGround("crates_center_l", -5.8, 3.8, 0.22),
  withGround("crates_center_r", 5.8, 3.8, -0.25),
  withGround("crates_brahmos", -24.2, -8.2, 0.35),
  withGround("crates_s400", 24.2, -8.2, -0.35),
  withGround("crates_agni_l", -6.5, -16.5, 0.12),
  withGround("crates_agni_r", 6.5, -16.5, -0.18),
];

export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -5.2, 5.4, 0.18),
  withGround("sb_post_r", 5.2, 5.4, -0.18),
  withGround("sb_brahmos_l", -31.0, -0.5, 0.28),
  withGround("sb_brahmos_r", -25.0, -0.5, -0.28),
  withGround("sb_s400_l", 25.0, -0.5, 0.28),
  withGround("sb_s400_r", 31.0, -0.5, -0.28),
  withGround("sb_agni_l", -4.8, -11.4, 0.18),
  withGround("sb_agni_r", 4.8, -11.4, -0.18),
];
