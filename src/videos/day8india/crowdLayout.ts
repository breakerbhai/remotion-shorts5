// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") BATTLEFIELD & ARMY LAYOUT
// - Agni-5 Pad moved WELL INSIDE India's camp (z = +19.5m) with ZERO flag overlap.
// - Indian & Russian flags flanking wide sides (|x| >= 10.2m, z = -22.0m) clear of Beat 3 commander & Beat 5 Agni-5.
// - Widened No Man's Land buffer (z = -24m..-52m = 28m wide border gap, +23m wider) with border barricades/fencing.
// - 3-Nation Enemy Ridge moved back to z = -52m..-68m (Pakistan -19, China 0, USA +19).
// - 48 articulated named foreground Indian soldiers (followers.json, >= 2.35m spacing) + 16,900+ visual army.

import followersRaw from "../../data/followers.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.35;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const HERO_ENDING_POS = { x: -1.05, z: 6.4 };
export const COMMANDER_ENDING_POS = { x: 1.05, z: 6.4 };
export const COMMANDER_HANDLE = "asifrider.12";

// Hero Main Battle Tank (driven forward in Beat 3 frames 498..812)
export const HERO_TANK_REST_POS = {
  x: -4.2,
  z: 0.2,
  rotationY: -0.62,
  turretYaw: 0.42,
};

export const HERO_TANK_ENTRY_START = {
  x: -1.8,
  z: 4.2,
  rotationY: -0.44,
};

export const HERO_TANK_ENTRY_END = {
  x: -0.35,
  z: 0.85,
  rotationY: -0.44,
};

// Wide Weapon Isolation: BrahMos (-28,-4), S-400 (+28,-4), and Agni-5 INSIDE India's camp (0, +19.5)
export const BRAHMOS_POS = { x: -28.0, z: -4.0 };
export const S400_POS = { x: 28.0, z: -4.0 };
export const AGNI5_POS = { x: 0.0, z: 19.5 };
export const INDIA_WATCHTOWER_POS = { x: -32.0, z: -12.0 };

export const BORDER_FENCE_INDIA_Z = -26.5;
export const BORDER_FENCE_ENEMY_Z = -45.5;

export function getDay8GroundHeight(x: number, z: number): number {
  const base = getBattlefieldGroundHeight(x, z);
  if (z >= -30) return base;
  // Smooth blend from India/No-Man's-Land plain (z=-30..-44) up to flat elevated enemy plateau (z=-47..-62, y=2.6m)
  // and back down behind z=-64 so distant mountains at z <= -102m sit cleanly behind clear sky.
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

// 48 Articulated Named Foreground Followers + Hero @indiakifauj (clear of tank & Agni-5 camera lanes)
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

  // 48 articulated Indian follower soldiers (>= 2.35m spacing, leaving Beat 3 center tank lane clean)
  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    // Foreground flanks behind Hero (16 soldiers, |x| >= 3.2 in z = -3..+5 so tank lane stays unobstructed)
    [-3.2, 4.9, "flag", "ready"],
    [3.2, 4.9, "rifle", "ready"],
    [-5.8, 4.6, "rifle", "ready"],
    [5.8, 4.6, "flag", "ready"],
    [-4.2, 2.2, "shield_grenade", "ready"],
    [4.2, 2.2, "rifle", "ready"],
    [-6.8, 2.0, "flag", "ready"],
    [6.8, 2.0, "shield_grenade", "ready"],
    [-5.2, -0.6, "rifle", "march"],
    [5.2, -0.6, "flag", "ready"],
    [-7.8, -0.6, "shield_grenade", "ready"],
    [7.8, -0.6, "rifle", "ready"],
    [-4.4, -4.6, "rifle", "salute"],
    [5.4, -4.2, "flag", "ready"],
    [-2.0, -5.6, "shield_grenade", "ready"],
    [0.6, -5.6, "rifle", "ready"],

    // Forward Defense Line overlooking No Man's Land (z = -6..-14, 8 soldiers)
    [3.2, -5.6, "rifle", "salute"],
    [-5.8, -8.2, "flag", "ready"],
    [-2.8, -8.6, "rifle", "ready"],
    [0.2, -8.6, "shield_grenade", "ready"],
    [3.2, -8.6, "flag", "ready"],
    [6.0, -8.2, "rifle", "march"],
    [-4.5, -14.2, "rifle", "ready"],
    [4.5, -14.2, "flag", "ready"],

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

    // Agni-5 Rear Silo Perimeter Guards inside India around (0, +19.5) (8 soldiers, sides/rear only)
    [-6.0, 17.5, "rifle", "ready"],
    [6.0, 17.5, "flag", "ready"],
    [-6.2, 20.8, "shield_grenade", "ready"],
    [6.2, 20.8, "rifle", "salute"],
    [-9.0, 18.8, "flag", "ready"],
    [9.0, 18.8, "shield_grenade", "ready"],
    [-8.6, 22.0, "rifle", "salute"],
    [8.6, 22.0, "rifle", "ready"],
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

// Russian Ally Escort Squad (enters on right flank)
function buildRussiaAllySoldiers(): DetailedSoldierSlot[] {
  const defs: Array<[number, number, SoldierLoadout, SoldierPose]> = [
    [9.4, -3.2, "flag", "salute"],
    [12.0, -2.8, "rifle", "ready"],
    [14.6, -2.8, "shield_grenade", "ready"],
    [9.6, -6.2, "rifle", "march"],
    [12.4, -6.2, "flag", "ready"],
    [15.2, -6.0, "rifle", "salute"],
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

// Heavy 3-Nation Enemy Ridge on flat elevated plateau (z = -48m..-60m, y = 2.6m)
function buildEnemyFrontSoldiers(): DetailedSoldierSlot[] {
  const defs: Array<[string, SoldierFaction, number, number, SoldierLoadout, SoldierPose]> = [
    // Pakistan Left (-19)
    ["pak_f1", "pakistan", -24.5, -49.2, "rifle", "ready"],
    ["pak_f2", "pakistan", -22.0, -48.7, "shield_grenade", "ready"],
    ["pak_f3", "pakistan", -19.5, -48.5, "flag", "laugh"],
    ["pak_f4", "pakistan", -17.0, -48.7, "rifle", "point"],
    ["pak_f5", "pakistan", -14.5, -49.2, "shield_grenade", "ready"],
    ["pak_f6", "pakistan", -12.0, -49.6, "rifle", "ready"],

    // China Center (0)
    ["chn_f1", "china", -6.2, -49.2, "rifle", "ready"],
    ["chn_f2", "china", -3.7, -48.7, "flag", "ready"],
    ["chn_f3", "china", -1.2, -48.5, "shield_grenade", "ready"],
    ["chn_f4", "china", 1.3, -48.5, "rifle", "ready"],
    ["chn_f5", "china", 3.8, -48.7, "flag", "ready"],
    ["chn_f6", "china", 6.3, -49.2, "rifle", "march"],

    // USA Right (+19)
    ["usa_f1", "usa", 12.0, -49.6, "rifle", "ready"],
    ["usa_f2", "usa", 14.5, -49.2, "shield_grenade", "ready"],
    ["usa_f3", "usa", 17.0, -48.7, "flag", "ready"],
    ["usa_f4", "usa", 19.5, -48.5, "rifle", "point"],
    ["usa_f5", "usa", 22.0, -48.7, "shield_grenade", "ready"],
    ["usa_f6", "usa", 24.5, -49.2, "rifle", "march"],
  ];

  return defs.map(([id, faction, x, z, loadout, pose], idx) => ({
    id,
    side: "enemy",
    role: "enemy_army",
    faction,
    x,
    y: getDay8GroundHeight(x, z),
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

// 16,900+ Massive Digital Army strictly on India's side (z >= -21.5) & clear of camera/weapon pads
function isClearOfHeroStageAndPads(x: number, z: number): boolean {
  // Keep camera corridor immediately around Hero & Beat 3 Tank & Beat 5b Ending clear
  if (z > -2.5 && z < 16.5 && Math.abs(x) < 10.0) return false;
  // Keep Agni-5 launch pad (0, +19.5) and Beat 5a camera line (z = 16..42, |x| < 9) clear
  if (z >= 14.0 && z <= 42.0 && Math.abs(x) < 9.5) return false;
  if (Math.hypot(x - AGNI5_POS.x, z - AGNI5_POS.z) < 8.5) return false;
  // Keep BrahMos (-28, -4) and S-400 (+28, -4) isolation zones clear
  if (Math.hypot(x - BRAHMOS_POS.x, z - BRAHMOS_POS.z) < 9.5) return false;
  if (Math.hypot(x - S400_POS.x, z - S400_POS.z) < 9.5) return false;
  // Strictly respect widened No Man's Land (z < -21.5m is No Man's Land / Enemy Ridge!)
  if (z < -21.5) return false;
  return true;
}

function buildMassiveIndiaArmySingleSlots(): InstancedSoldierSlot[] {
  const out: InstancedSoldierSlot[] = [];
  let idx = 0;
  // Dense ranks behind foreground inside India's line (z = -21..+12, x = -56..+56)
  for (let z = 10.0; z >= -21.2; z -= 1.15) {
    for (let x = -56.0; x <= 56.0; x += 1.15) {
      if (out.length >= 2500) break;
      const jx = x + (seeded(idx, 1) - 0.5) * 0.34;
      const jz = z + (seeded(idx, 2) - 0.5) * 0.34;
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
  while (out.length < 2500) {
    const side = out.length % 2 === 0 ? -1 : 1;
    const jx = side * (36.0 + seeded(idx, 4) * 58.0);
    const jz = -21.0 + seeded(idx, 5) * 58.0;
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
  let idx = 0;
  // 1) Dense horizon ranks inside India's line visible behind Hero (z = -21.0..-6.0)
  for (let z = -6.0; z >= -21.0; z -= 0.65) {
    for (let x = -48.0; x <= 48.0; x += 2.65) {
      if (out.length >= 900) break;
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
    if (out.length >= 900) break;
  }
  // 2) Sweeping outer flanks & deep Indian rear staging ground (z = -21..+85, |x| <= 120)
  for (let z = -21.0; z <= 84.0 && out.length < 2400; z += 2.15) {
    for (let x = -120.0; x <= 120.0 && out.length < 2400; x += 4.1) {
      const jx = x + (seeded(idx, 14) - 0.5) * 1.0;
      const jz = z + (seeded(idx, 15) - 0.5) * 0.7;
      idx++;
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

// Dense Instanced Enemy Ridge Formations (z = -51..-58.5 on flat plateau)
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
        const rz = -50.8 - row * 0.72 + (seeded(idx, 32) - 0.5) * 0.2;
        idx++;
        added++;
        out.push({
          x: rx,
          y: getDay8GroundHeight(rx, rz),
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
  INDIA_SQUAD_RANKS.length * 6; // >= 16,900+

// Allied Indian & Russian Flags flanking sides (|x| >= 10.2m, z = -25.0m)
// Never cross between Beat 5 camera (z=+36) & Agni-5 (z=+19.5), and completely clear of @asifrider.12 in Beat 3!
export const INDIA_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "india_main_tiranga",
    country: "india",
    side: "india",
    x: -10.2,
    y: getBattlefieldGroundHeight(-10.2, -25.0),
    z: -25.0,
    poleHeight: 7.4,
    flagWidth: 4.4,
    flagHeight: 2.75,
  },
  {
    id: "india_brahmos_tiranga",
    country: "india",
    side: "india",
    x: -33.5,
    y: getBattlefieldGroundHeight(-33.5, -8.5),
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
  x: 10.2,
  y: getBattlefieldGroundHeight(10.2, -25.0),
  z: -25.0,
  poleHeight: 7.4,
  flagWidth: 4.4,
  flagHeight: 2.75,
};

export const ENEMY_RIDGE_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "ridge_pakistan_flag",
    country: "pakistan",
    side: "enemy",
    x: -19.0,
    y: getDay8GroundHeight(-19.0, -59.5),
    z: -59.5,
    poleHeight: 8.8,
    flagWidth: 5.2,
    flagHeight: 3.25,
  },
  {
    id: "ridge_china_flag",
    country: "china",
    side: "enemy",
    x: 0.0,
    y: getDay8GroundHeight(0.0, -59.5),
    z: -59.5,
    poleHeight: 9.0,
    flagWidth: 5.4,
    flagHeight: 3.35,
  },
  {
    id: "ridge_usa_flag",
    country: "usa",
    side: "enemy",
    x: 19.0,
    y: getDay8GroundHeight(19.0, -59.5),
    z: -59.5,
    poleHeight: 8.8,
    flagWidth: 5.2,
    flagHeight: 3.25,
  },
];

export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  ...INDIA_FLAGS,
  RUSSIA_FLAG,
  ...ENEMY_RIDGE_FLAGS,
];

// Heavy 3-Nation Enemy Ridge Hardware on flat elevated ridge (z = -51.5..-59.5, y = 2.6m)
export const ENEMY_ZONES: readonly EnemyZoneSpec[] = [
  {
    country: "pakistan",
    centerX: -19.0,
    flagX: -19.0,
    flagZ: -59.5,
    tanks: [
      { x: -24.2, z: -52.2, rotY: 0.18, unit: "PAK-01" },
      { x: -19.0, z: -51.5, rotY: 0.14, unit: "PAK-02" },
      { x: -13.8, z: -52.2, rotY: 0.10, unit: "PAK-03" },
    ],
    launchers: [
      { x: -22.5, z: -56.8, rotY: 0.16 },
      { x: -15.5, z: -56.8, rotY: 0.10 },
    ],
    smokeCenter: { x: -19.0, z: -55.8 },
  },
  {
    country: "china",
    centerX: 0.0,
    flagX: 0.0,
    flagZ: -59.5,
    tanks: [
      { x: -5.4, z: -52.2, rotY: 0.05, unit: "CHN-01" },
      { x: 0.0, z: -51.5, rotY: 0.0, unit: "CHN-02" },
      { x: 5.4, z: -52.2, rotY: -0.05, unit: "CHN-03" },
    ],
    launchers: [
      { x: -3.6, z: -56.8, rotY: 0.04 },
      { x: 3.6, z: -56.8, rotY: -0.04 },
    ],
    smokeCenter: { x: 0.0, z: -55.8 },
  },
  {
    country: "usa",
    centerX: 19.0,
    flagX: 19.0,
    flagZ: -59.5,
    tanks: [
      { x: 13.8, z: -52.2, rotY: -0.10, unit: "USA-01" },
      { x: 19.0, z: -51.5, rotY: -0.14, unit: "USA-02" },
      { x: 24.2, z: -52.2, rotY: -0.18, unit: "USA-03" },
    ],
    launchers: [
      { x: 15.5, z: -56.8, rotY: -0.10 },
      { x: 22.5, z: -56.8, rotY: -0.16 },
    ],
    smokeCenter: { x: 19.0, z: -55.8 },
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
  withGround("crates_center_l", -7.2, 3.8, 0.22),
  withGround("crates_center_r", 7.2, 3.8, -0.25),
  withGround("crates_brahmos", -24.2, -8.2, 0.35),
  withGround("crates_s400", 24.2, -8.2, -0.35),
  withGround("crates_agni_l", -7.5, 17.0, 0.12),
  withGround("crates_agni_r", 7.5, 17.0, -0.18),
];

export const CAMP_SANDBAG_POSTS: readonly CampPropSlot[] = [
  withGround("sb_post_l", -7.2, 5.4, 0.18),
  withGround("sb_post_r", 7.2, 5.4, -0.18),
  withGround("sb_brahmos_l", -31.0, -0.5, 0.28),
  withGround("sb_brahmos_r", -25.0, -0.5, -0.28),
  withGround("sb_s400_l", 25.0, -0.5, 0.28),
  withGround("sb_s400_r", 31.0, -0.5, -0.28),
  withGround("sb_agni_l", -5.8, 15.4, 0.18),
  withGround("sb_agni_r", 5.8, 15.4, -0.18),
];
