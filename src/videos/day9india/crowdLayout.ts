// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") BATTLEFIELD & ARMY LAYOUT
// - Beat 1 Pakistan-only enemy ridge separated across wide No Man's Land (z = -55m, -48..-62m).
// - Zero China / USA in Day 9; 8 Pakistan TEL missile launchers + Pakistan flags lit by red strobes.
// - India + Russia camp (z >= -21.5m), Arjun Tank + @asifrider.12, 48 named followers + 16,900+ army.
// - Isolated BrahMos (-28,-4), S-400 (+28,-4), and Agni-5 Locked Pad inside India (0, +19.5).

import followersRaw from "../../data/followers.json";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { SoldierFaction, SoldierLoadout, SoldierPose } from "../../kit/military";

export const MIN_SOLDIER_SPACING = 2.35;
export const HERO_POS = { x: 0.0, z: 6.4 };
export const HERO_ENDING_POS = { x: -1.05, z: 6.4 };
export const COMMANDER_ENDING_POS = { x: 1.05, z: 6.4 };
export const COMMANDER_HANDLE = "asifrider.12";

// Arjun Tank position for Beat 3 Commander Reveal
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

// Wide Weapon Isolation: BrahMos (-28,-4), S-400 (+28,-4), Agni-5 INSIDE India's camp (0,+19.5)
export const BRAHMOS_POS = { x: -28.0, z: -4.0 };
export const S400_POS = { x: 28.0, z: -4.0 };
export const AGNI5_POS = { x: 0.0, z: 19.5 };
export const INDIA_WATCHTOWER_POS = { x: -32.0, z: -12.0 };

export const BORDER_FENCE_INDIA_Z = -26.5;
export const BORDER_FENCE_ENEMY_Z = -45.5;
export const PAKISTAN_RIDGE_Z = -55.0;

export function getDay9GroundHeight(x: number, z: number): number {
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

export type Day9Country = "india" | "russia" | "pakistan";

export interface DetailedSoldierSlot {
  id: string;
  side: "india" | "russia" | "pakistan";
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
  country: Day9Country;
  side: "india" | "russia" | "pakistan";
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
  faction: "india" | "pakistan";
}

export interface SquadRankSlot {
  x: number;
  y: number;
  z: number;
  variant: number;
  scale: number;
}

export interface PakLauncherSlot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  interceptPoint: [number, number, number];
  launchFrame: number;
  s400LaunchFrame: number;
  interceptFrame: number;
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

// 8 Pakistan TEL Missile Launchers along z = -55m ridge (NO China/USA!)
export const PAK_LAUNCHERS: readonly PakLauncherSlot[] = [
  {
    id: "pak_tel_1",
    x: -14.0,
    y: getDay9GroundHeight(-14.0, -55.4),
    z: -55.4,
    rotY: 0.2,
    interceptPoint: [-10.5, 18.5, -24.0],
    launchFrame: 92,
    s400LaunchFrame: 314,
    interceptFrame: 382,
  },
  {
    id: "pak_tel_2",
    x: -10.0,
    y: getDay9GroundHeight(-10.0, -55.0),
    z: -55.0,
    rotY: 0.14,
    interceptPoint: [-6.0, 21.0, -21.5],
    launchFrame: 100,
    s400LaunchFrame: 320,
    interceptFrame: 393,
  },
  {
    id: "pak_tel_3",
    x: -6.0,
    y: getDay9GroundHeight(-6.0, -55.6),
    z: -55.6,
    rotY: 0.08,
    interceptPoint: [-2.0, 17.5, -25.0],
    launchFrame: 108,
    s400LaunchFrame: 326,
    interceptFrame: 404,
  },
  {
    id: "pak_tel_4",
    x: -2.0,
    y: getDay9GroundHeight(-2.0, -54.8),
    z: -54.8,
    rotY: 0.03,
    interceptPoint: [1.5, 22.2, -20.0],
    launchFrame: 116,
    s400LaunchFrame: 332,
    interceptFrame: 415,
  },
  {
    id: "pak_tel_5",
    x: 2.0,
    y: getDay9GroundHeight(2.0, -54.8),
    z: -54.8,
    rotY: -0.03,
    interceptPoint: [5.0, 19.2, -23.5],
    launchFrame: 124,
    s400LaunchFrame: 338,
    interceptFrame: 426,
  },
  {
    id: "pak_tel_6",
    x: 6.0,
    y: getDay9GroundHeight(6.0, -55.6),
    z: -55.6,
    rotY: -0.08,
    interceptPoint: [8.5, 21.6, -21.0],
    launchFrame: 132,
    s400LaunchFrame: 344,
    interceptFrame: 437,
  },
  {
    id: "pak_tel_7",
    x: 10.0,
    y: getDay9GroundHeight(10.0, -55.0),
    z: -55.0,
    rotY: -0.14,
    interceptPoint: [12.0, 18.0, -24.5],
    launchFrame: 140,
    s400LaunchFrame: 350,
    interceptFrame: 448,
  },
  {
    id: "pak_tel_8",
    x: 14.0,
    y: getDay9GroundHeight(14.0, -55.4),
    z: -55.4,
    rotY: -0.2,
    interceptPoint: [15.0, 20.4, -22.0],
    launchFrame: 148,
    s400LaunchFrame: 356,
    interceptFrame: 460,
  },
];

export const PAK_TANKS = [
  { x: -13.5, z: -51.6, rotY: 0.14, unit: "PAK-01" },
  { x: -4.5, z: -51.4, rotY: 0.05, unit: "PAK-02" },
  { x: 4.5, z: -51.4, rotY: -0.05, unit: "PAK-03" },
  { x: 13.5, z: -51.6, rotY: -0.14, unit: "PAK-04" },
] as const;

// 48 Articulated Named Foreground Indian Followers + Hero @indiakifauj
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

  const coords: Array<[number, number, SoldierLoadout, SoldierPose]> = [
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
    [3.2, -5.6, "rifle", "salute"],
    [-5.8, -8.2, "flag", "ready"],
    [-2.8, -8.6, "rifle", "ready"],
    [0.2, -8.6, "shield_grenade", "ready"],
    [3.2, -8.6, "flag", "ready"],
    [6.0, -8.2, "rifle", "march"],
    [-4.5, -14.2, "rifle", "ready"],
    [4.5, -14.2, "flag", "ready"],
    [-31.2, -1.0, "rifle", "ready"],
    [-28.0, 1.4, "flag", "ready"],
    [-24.8, -1.0, "shield_grenade", "ready"],
    [-31.6, -4.2, "shield_grenade", "ready"],
    [-24.4, -4.2, "flag", "ready"],
    [-31.2, -7.4, "rifle", "salute"],
    [-28.0, -8.4, "rifle", "ready"],
    [-24.8, -7.4, "rifle", "salute"],
    [24.8, -1.0, "rifle", "salute"],
    [28.0, 1.4, "shield_grenade", "ready"],
    [31.2, -1.0, "flag", "ready"],
    [24.4, -4.2, "flag", "ready"],
    [31.6, -4.2, "shield_grenade", "ready"],
    [24.8, -7.4, "rifle", "ready"],
    [28.0, -8.4, "rifle", "salute"],
    [31.2, -7.4, "rifle", "ready"],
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

// Pakistan-Only Ridge Frontline Soldiers (z = -48.6..-49.6m, NO China/USA!)
function buildPakistanFrontSoldiers(): DetailedSoldierSlot[] {
  const defs: Array<[string, number, number, SoldierLoadout, SoldierPose]> = [
    ["pak_f1", -24.0, -49.2, "rifle", "ready"],
    ["pak_f2", -21.0, -48.7, "shield_grenade", "ready"],
    ["pak_f3", -18.0, -48.5, "flag", "point"],
    ["pak_f4", -14.5, -48.7, "rifle", "ready"],
    ["pak_f5", -11.0, -49.0, "shield_grenade", "ready"],
    ["pak_f6", -7.5, -48.6, "rifle", "point"],
    ["pak_f7", -4.0, -48.8, "flag", "ready"],
    ["pak_f8", -1.0, -48.5, "rifle", "laugh"],
    ["pak_f9", 2.0, -48.5, "shield_grenade", "ready"],
    ["pak_f10", 5.5, -48.8, "flag", "ready"],
    ["pak_f11", 9.0, -48.6, "rifle", "point"],
    ["pak_f12", 12.5, -49.0, "shield_grenade", "ready"],
    ["pak_f13", 16.0, -48.7, "rifle", "ready"],
    ["pak_f14", 19.5, -48.5, "flag", "point"],
    ["pak_f15", 23.0, -49.2, "rifle", "march"],
  ];

  return defs.map(([id, x, z, loadout, pose], idx) => ({
    id,
    side: "pakistan",
    role: "enemy_army",
    faction: "pakistan",
    x,
    y: getDay9GroundHeight(x, z),
    z,
    loadout,
    pose,
    scale: 1.04,
    blinkSeed: 141 + idx * 5,
  }));
}

export const INDIA_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildForegroundIndiaSoldiers();
export const RUSSIA_ALLY_SOLDIERS: readonly DetailedSoldierSlot[] = buildRussiaAllySoldiers();
export const ENEMY_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = buildPakistanFrontSoldiers();
export const ALL_DETAILED_SOLDIERS: readonly DetailedSoldierSlot[] = [
  ...INDIA_DETAILED_SOLDIERS,
  ...RUSSIA_ALLY_SOLDIERS,
  ...ENEMY_DETAILED_SOLDIERS,
];

function isClearOfHeroStageAndPads(x: number, z: number): boolean {
  if (z > -2.5 && z < 16.5 && Math.abs(x) < 10.0) return false;
  if (z >= 14.0 && z <= 42.0 && Math.abs(x) < 9.5) return false;
  if (Math.hypot(x - AGNI5_POS.x, z - AGNI5_POS.z) < 8.5) return false;
  if (Math.hypot(x - BRAHMOS_POS.x, z - BRAHMOS_POS.z) < 9.5) return false;
  if (Math.hypot(x - S400_POS.x, z - S400_POS.z) < 9.5) return false;
  if (z < -21.5) return false;
  return true;
}

function buildMassiveIndiaArmySingleSlots(): InstancedSoldierSlot[] {
  const out: InstancedSoldierSlot[] = [];
  let idx = 0;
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

// Pakistan-Only Ridge Crowd (z = -51..-59m)
function buildPakistanInstancedSoldiers(): InstancedSoldierSlot[] {
  const out: InstancedSoldierSlot[] = [];
  let idx = 0;
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 48; col++) {
      const rx = -25.0 + col * 1.06 + (seeded(idx, 31) - 0.5) * 0.25;
      const rz = -50.6 - row * 0.85 + (seeded(idx, 32) - 0.5) * 0.2;
      idx++;
      if (Math.abs(rx) < 23.0 && rz < -53.2 && rz > -57.2) continue; // Keep TEL launcher pads clear
      out.push({
        x: rx,
        y: getDay9GroundHeight(rx, rz),
        z: rz,
        variant: idx % 4,
        scale: 0.98,
        faction: "pakistan",
      });
    }
  }
  return out;
}

export const INDIA_INSTANCED_SOLDIERS: readonly InstancedSoldierSlot[] = buildMassiveIndiaArmySingleSlots();
export const INDIA_SQUAD_RANKS: readonly SquadRankSlot[] = buildMassiveIndiaSquadRankSlots();
export const ENEMY_INSTANCED_SOLDIERS: readonly InstancedSoldierSlot[] = buildPakistanInstancedSoldiers();
export const TOTAL_VISUAL_ARMY_COUNT =
  INDIA_DETAILED_SOLDIERS.length +
  INDIA_INSTANCED_SOLDIERS.length +
  INDIA_SQUAD_RANKS.length * 6; // >= 16,900+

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

// Pakistan-Only Ridge Flags (NO China / USA!)
export const ENEMY_RIDGE_FLAGS: readonly NationalFlagSlot[] = [
  {
    id: "ridge_pakistan_center",
    country: "pakistan",
    side: "pakistan",
    x: 0.0,
    y: getDay9GroundHeight(0.0, -59.5),
    z: -59.5,
    poleHeight: 9.6,
    flagWidth: 5.8,
    flagHeight: 3.6,
  },
  {
    id: "ridge_pakistan_left",
    country: "pakistan",
    side: "pakistan",
    x: -12.5,
    y: getDay9GroundHeight(-12.5, -59.0),
    z: -59.0,
    poleHeight: 8.6,
    flagWidth: 4.9,
    flagHeight: 3.05,
  },
  {
    id: "ridge_pakistan_right",
    country: "pakistan",
    side: "pakistan",
    x: 12.5,
    y: getDay9GroundHeight(12.5, -59.0),
    z: -59.0,
    poleHeight: 8.6,
    flagWidth: 4.9,
    flagHeight: 3.05,
  },
];

export const NATIONAL_FLAGS: readonly NationalFlagSlot[] = [
  ...INDIA_FLAGS,
  RUSSIA_FLAG,
  ...ENEMY_RIDGE_FLAGS,
];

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
