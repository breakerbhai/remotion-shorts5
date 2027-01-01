// DAY 14 INDIA KI FAUJ — EXACT 43.0s TIMELINE (1290 FRAMES @ 30fps, 10 CHUNKS x 129f)
// Shared deterministic persistent impact ledger + multi-axis continuous camera curves + synced captions.

import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";

export const DAY14_INDIA_FPS = 30;
export const DAY14_INDIA_FRAMES = 1290;
export const DAY14_INDIA_WIDTH = STYLE_LOCK.safeZones.canvas9x16.width;
export const DAY14_INDIA_HEIGHT = STYLE_LOCK.safeZones.canvas9x16.height;

export const CHUNK_LEN = 129; // 4.3s exact per chunk

export const CHUNKS = {
  C1_START: 0,    C1_END: 129,  // 0.0–4.3s: Russia salvo launch vs Pakistan & China
  C2_START: 129,  C2_END: 258,  // 4.3–8.6s: Staggered missile/bomb multi-impacts
  C3_START: 258,  C3_END: 387,  // 8.6–12.9s: China sector ruined, persistent craters & ash
  C4_START: 387,  C4_END: 516,  // 12.9–17.2s: USA B-2 bomber cuts through ash-tinted sky
  C5_START: 516,  C5_END: 645,  // 17.2–21.5s: Border radars red + 360 tactical orbit
  C6_START: 645,  C6_END: 774,  // 21.5–25.8s: Kaali-5000 reveal in fortified launch bay
  C7_START: 774,  C7_END: 903,  // 25.8–30.1s: Containment lock seal on laser aperture
  C8_START: 903,  C8_END: 1032, // 30.1–34.4s: 36.8K -> 40K progress (3,200 followers)
  C9_START: 1032, C9_END: 1161, // 34.4–38.7s: Simulated Kaali-5000 beam vaporizes B-2 & missile
  C10_START: 1161, C10_END: 1290, // 38.7–43.0s: Hero salute + JAI HIND duty report
} as const;

export const RUSSIA_LAUNCH_POS: [number, number, number] = [-48, 0, -76];
export const PAK_SECTOR_CENTER: [number, number, number] = [-12, 0, -44];
export const CHINA_SECTOR_CENTER: [number, number, number] = [34, 0, -50];
export const KALI_BAY_POS: [number, number, number] = [0, 0, 26];
export const HERO_POS: [number, number, number] = [0, 0, 38];
export const RADAR_MAST_POS: [number, number, number] = [-16, 0, 14];

export interface ImpactEvent {
  id: string;
  frame: number;
  sector: "pakistan" | "china";
  startPos: [number, number, number];
  hitPos: [number, number, number];
  radius: number;
  targetTankIndices?: number[];
  targetUnitIds?: string[];
  intensity: number;
}

// Shared persistent impact ledger read by every chunk & subsequent camera pass
export const IMPACT_LEDGER: readonly ImpactEvent[] = [
  {
    id: "pak_salvo_1",
    frame: 142,
    sector: "pakistan",
    startPos: [-52, 2.8, -78],
    hitPos: [-18, 0, -46],
    radius: 5.4,
    targetTankIndices: [0],
    targetUnitIds: ["pak_bunker_0"],
    intensity: 1.0,
  },
  {
    id: "chn_salvo_1",
    frame: 158,
    sector: "china",
    startPos: [-45, 2.8, -74],
    hitPos: [28, 0, -48],
    radius: 6.2,
    targetTankIndices: [2],
    targetUnitIds: ["chn_hq_0"],
    intensity: 1.15,
  },
  {
    id: "pak_salvo_2",
    frame: 176,
    sector: "pakistan",
    startPos: [-50, 2.8, -75],
    hitPos: [-6, 0, -40],
    radius: 4.8,
    targetTankIndices: [1],
    intensity: 0.95,
  },
  {
    id: "chn_salvo_2",
    frame: 194,
    sector: "china",
    startPos: [-44, 2.8, -79],
    hitPos: [40, 0, -56],
    radius: 6.6,
    targetTankIndices: [3],
    targetUnitIds: ["chn_radar_0"],
    intensity: 1.25,
  },
  {
    id: "chn_salvo_3",
    frame: 212,
    sector: "china",
    startPos: [-47, 2.8, -72],
    hitPos: [24, 0, -39],
    radius: 5.8,
    targetTankIndices: [4],
    intensity: 1.1,
  },
  {
    id: "pak_salvo_3",
    frame: 228,
    sector: "pakistan",
    startPos: [-53, 2.8, -77],
    hitPos: [-12, 0, -52],
    radius: 5.1,
    intensity: 1.0,
  },
  {
    id: "chn_heavy_bomb",
    frame: 244,
    sector: "china",
    startPos: [-42, 3.2, -74],
    hitPos: [34, 0, -46],
    radius: 7.4,
    targetTankIndices: [2, 3, 4],
    targetUnitIds: ["chn_hq_0", "chn_radar_0"],
    intensity: 1.35,
  },
] as const;

// Exact world aperture of createRealisticKali5000() barrel tip:
// kali.group at [0, 0.45, 26], head at y=2.4 rotated y=-0.18, lensRim local (0, 0.98, 3.45)
export const KALI_HEAD_YAW = -0.18;
export const KALI_BARREL_PITCH = -0.34;
export const KALI_EMITTER_WORLD: [number, number, number] = [
  Number((Math.sin(KALI_HEAD_YAW) * 3.45).toFixed(4)),
  Number((0.45 + 2.4 + 0.98).toFixed(4)),
  Number((26 + Math.cos(KALI_HEAD_YAW) * 3.45).toFixed(4)),
];

export const ENEMY_TANKS: readonly {
  faction: "pakistan" | "china";
  pos: [number, number, number];
  yaw: number;
  unitNumber: string;
}[] = [
  { faction: "pakistan", pos: [-17.5, 0, -44.5], yaw: 0.35, unitNumber: "PK-01" },
  { faction: "pakistan", pos: [-5.5, 0, -39.5], yaw: -0.25, unitNumber: "PK-02" },
  { faction: "china", pos: [26.8, 0, -47.2], yaw: -0.45, unitNumber: "CN-01" },
  { faction: "china", pos: [39.2, 0, -55.0], yaw: -0.62, unitNumber: "CN-02" },
  { faction: "china", pos: [24.0, 0, -38.8], yaw: -0.18, unitNumber: "CN-03" },
] as const;

// Simulated Chunk 09 beam test targets
export const SIM_FIRE_FRAME = 1072; // 35.73s crisp beam strike
export const SIM_VAPOR_FRAME = 1094; // B-2 + heavy missile vaporization flash
export const SIM_B2_TARGET_POS: [number, number, number] = [5.8, 21.5, -14.0];
export const SIM_MISSILE_TARGET_POS: [number, number, number] = [-4.6, 16.8, -8.0];

export interface CaptionCue {
  start: number;
  end: number;
  text: string;
  accent?: string;
}

export const DAY14_CAPTIONS: readonly CaptionCue[] = [
  { start: 0,    end: 129,  text: "ALERT! Russia ne Pakistan aur China par hamla shuru kar diya!", accent: STYLE_LOCK.hudPalette.accentAlert },
  { start: 129,  end: 258,  text: "Tabadtod missiles aur bombs gir rahe hain!", accent: STYLE_LOCK.hudPalette.accentOrange },
  { start: 258,  end: 387,  text: "China ki halat bilkul bigad chuki hai!", accent: STYLE_LOCK.hudPalette.accentAmber },
  { start: 387,  end: 516,  text: "Ab USA bhi apna B-2 Bomber lekar maidan mein utar aaya!", accent: STYLE_LOCK.hudPalette.accentBlue },
  { start: 516,  end: 645,  text: "Border par har radar LAAL ho chuka hai!", accent: STYLE_LOCK.hudPalette.accentAlert },
  { start: 645,  end: 774,  text: "Kaali 5000 launch bay mein set ho gaya hai!", accent: STYLE_LOCK.hudPalette.accentCyan },
  { start: 774,  end: 903,  text: "...bas abhi iske upar LOCK laga hai!", accent: STYLE_LOCK.hudPalette.accentAmber },
  { start: 903,  end: 1032, text: "Sirf 3,200 naye followers aur chahiye!", accent: STYLE_LOCK.hudPalette.accentSaffron },
  { start: 1032, end: 1161, text: "Lock tutega toh B-2 kya, har missile raakh ban jayega!", accent: STYLE_LOCK.hudPalette.accentCyan },
  { start: 1161, end: 1290, text: "Apna naam aur JAI HIND likh kar duty report karo!", accent: STYLE_LOCK.hudPalette.accentSuccess },
] as const;

export function getActiveDay14Caption(frame: number): CaptionCue | null {
  for (const cue of DAY14_CAPTIONS) {
    if (frame >= cue.start && frame < cue.end) return cue;
  }
  return DAY14_CAPTIONS[DAY14_CAPTIONS.length - 1];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

export interface CameraState {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number; // degrees
}

// Compute B-2 Spirit path across Chunk 04 (dramatic sky pass) & Chunk 05/09
export function b2PositionAt(frame: number): {
  pos: [number, number, number];
  rot: [number, number, number];
  visible: boolean;
} {
  if (frame < CHUNKS.C4_START - 20) {
    return { pos: [95, 36, -120], rot: [0, -2.3, 0.12], visible: false };
  }
  if (frame < CHUNKS.C6_START) {
    const u = clamp((frame - (CHUNKS.C4_START - 12)) / (CHUNKS.C6_START - (CHUNKS.C4_START - 12)), 0, 1);
    const x = lerp(52, -32, u);
    const y = lerp(31, 22, smooth(u)) + Math.sin(frame * 0.05) * 0.7;
    const z = lerp(-88, -14, u);
    const bank = Math.sin(u * Math.PI * 1.4) * 0.18;
    return { pos: [x, y, z], rot: [0.04, -2.35 + u * 0.25, bank], visible: true };
  }
  if (frame >= CHUNKS.C9_START && frame < SIM_VAPOR_FRAME + 2) {
    const u = clamp((frame - CHUNKS.C9_START) / (SIM_VAPOR_FRAME - CHUNKS.C9_START), 0, 1);
    const x = lerp(14.5, SIM_B2_TARGET_POS[0], u);
    const y = lerp(25.0, SIM_B2_TARGET_POS[1], u);
    const z = lerp(-30.0, SIM_B2_TARGET_POS[2], u);
    return { pos: [x, y, z], rot: [0.06, -2.55, 0.2], visible: true };
  }
  return { pos: [0, -100, 0], rot: [0, 0, 0], visible: false };
}

// Compute live simulated heavy missile path in Chunk 09 so beam raycast hits exact coords!
export function simMissilePosAt(frame: number): {
  pos: [number, number, number];
  visible: boolean;
} {
  if (frame < CHUNKS.C9_START || frame >= SIM_VAPOR_FRAME + 4) {
    return { pos: SIM_MISSILE_TARGET_POS, visible: false };
  }
  const u = clamp((frame - CHUNKS.C9_START) / (SIM_VAPOR_FRAME - CHUNKS.C9_START), 0, 1);
  return {
    pos: [
      lerp(-14.0, SIM_MISSILE_TARGET_POS[0], u),
      lerp(28.0, SIM_MISSILE_TARGET_POS[1], u),
      lerp(-24.0, SIM_MISSILE_TARGET_POS[2], u),
    ],
    visible: true,
  };
}

// Compute projectile position along parabolic Russian salvo arc
export function salvoPosAt(impact: ImpactEvent, frame: number): {
  pos: [number, number, number];
  tangent: [number, number, number];
  visible: boolean;
  progress: number;
} {
  const launchFrame = Math.max(4, impact.frame - 108);
  if (frame < launchFrame || frame >= impact.frame) {
    return { pos: impact.startPos, tangent: [1, 0.4, 0.4], visible: false, progress: frame >= impact.frame ? 1 : 0 };
  }
  const t = clamp((frame - launchFrame) / (impact.frame - launchFrame), 0, 1);
  const arcH = 22 + impact.intensity * 10;
  const x = lerp(impact.startPos[0], impact.hitPos[0], t);
  const z = lerp(impact.startPos[2], impact.hitPos[2], t);
  const y = lerp(impact.startPos[1], impact.hitPos[1] + 0.6, t) + Math.sin(t * Math.PI) * arcH;

  const dt = 0.015;
  const t2 = Math.min(1, t + dt);
  const x2 = lerp(impact.startPos[0], impact.hitPos[0], t2);
  const z2 = lerp(impact.startPos[2], impact.hitPos[2], t2);
  const y2 = lerp(impact.startPos[1], impact.hitPos[1] + 0.6, t2) + Math.sin(t2 * Math.PI) * arcH;
  return {
    pos: [x, y, z],
    tangent: [x2 - x, y2 - y, z2 - z],
    visible: true,
    progress: t,
  };
}

// Continuous multi-axis camera choreography (ZERO static frames across all 1290 frames)
export function day14Camera(frame: number): CameraState {
  const f = clamp(frame, 0, DAY14_INDIA_FRAMES - 1);

  // Subtle decaying impact tremor from any active hit in IMPACT_LEDGER
  let shakeX = 0;
  let shakeY = 0;
  let fovPunch = 0;
  for (const imp of IMPACT_LEDGER) {
    const age = f - imp.frame;
    if (age >= 0 && age < 26) {
      const k = Math.pow(1 - age / 26, 1.8) * imp.intensity;
      shakeX += Math.sin(f * 3.1 + imp.frame) * 0.55 * k;
      shakeY += Math.cos(f * 4.3 + imp.frame) * 0.42 * k;
      fovPunch += (age < 5 ? (1 - age / 5) * 6.5 : 0) * imp.intensity;
    }
  }

  // Chunk 01 (0–129): Clear elevated tracking dolly behind Russian launch salvos + banking roll (zero rail/bunker occlusion!)
  if (f < CHUNKS.C1_END) {
    const u = f / CHUNK_LEN;
    const x = lerp(-62, -26, smooth(u));
    const y = lerp(8.2, 14.5, u) + Math.sin(u * Math.PI * 2) * 0.45;
    const z = lerp(-94, -66, u);
    const tx = lerp(-34, 14, u);
    const ty = lerp(4.8, 12.0, u);
    const tz = lerp(-64, -46, u);
    return {
      pos: [x + shakeX, y + shakeY, z],
      target: [tx, ty, tz],
      fov: lerp(54, 48, u) + fovPunch,
      roll: Math.sin(u * Math.PI * 1.5) * 4.5,
    };
  }

  // Chunk 02 (129–258): Clear high orbital whip-pan across Pakistan/China impact arcs + directional FOV punch
  if (f < CHUNKS.C2_END) {
    const u = (f - CHUNKS.C2_START) / CHUNK_LEN;
    const ang = lerp(-1.15, 0.85, smooth(u));
    const r = lerp(52, 42, Math.sin(u * Math.PI));
    const cx = lerp(-6, 22, u);
    const cz = lerp(-44, -48, u);
    return {
      pos: [cx + Math.sin(ang) * r + shakeX, lerp(19, 13.5, u) + shakeY, cz + Math.cos(ang) * r],
      target: [cx, 2.0, cz],
      fov: 54 - Math.sin(u * Math.PI) * 4 + fovPunch,
      roll: Math.cos(u * Math.PI * 2.2) * 3.4,
    };
  }

  // Chunk 03 (258–387): Crane pull-back + lateral drift over ruined China sector (unobstructed crater views)
  if (f < CHUNKS.C3_END) {
    const u = (f - CHUNKS.C3_START) / CHUNK_LEN;
    const tremor = Math.pow(1 - u, 1.6) * 0.32;
    return {
      pos: [
        lerp(18, 56, u) + Math.sin(f * 2.7) * tremor,
        lerp(13.5, 24.5, smooth(u)) + Math.cos(f * 3.3) * tremor,
        lerp(-16, -6, u),
      ],
      target: [lerp(28, 33, u), lerp(1.6, 3.6, u), lerp(-46, -50, u)],
      fov: lerp(48, 56, u),
      roll: lerp(-2.0, 1.6, u),
    };
  }

  // Chunk 04 (387–516): Safe-framed dramatic dolly-in + smooth wingtip orbit around stealth B-2 (ZERO clipping in 9:16!)
  if (f < CHUNKS.C4_END) {
    const u = (f - CHUNKS.C4_START) / CHUNK_LEN;
    const b2 = b2PositionAt(f).pos;
    const ang = lerp(0.45, -0.35, smooth(u));
    const dist = lerp(34.0, 27.5, smooth(u));
    return {
      pos: [b2[0] + Math.sin(ang) * dist, b2[1] + lerp(5.2, 3.8, u), b2[2] + Math.cos(ang) * dist],
      target: [b2[0], b2[1] + 0.1, b2[2]],
      fov: lerp(48, 50, u),
      roll: Math.sin(u * Math.PI) * -3.5,
    };
  }

  // Chunk 05 (516–645): 360-degree tactical orbit + rapid zoom-pulse synced to radar sweep
  if (f < CHUNKS.C5_END) {
    const u = (f - CHUNKS.C5_START) / CHUNK_LEN;
    const ang = u * Math.PI * 2.0 + 0.35;
    const r = lerp(40, 34, Math.sin(u * Math.PI * 2));
    const pulse = Math.pow(Math.abs(Math.sin(u * Math.PI * 4)), 6) * 4.5;
    return {
      pos: [Math.sin(ang) * r, lerp(17, 24, Math.sin(u * Math.PI)), -4 + Math.cos(ang) * r],
      target: [0, 3.2, -16],
      fov: 54 - pulse,
      roll: Math.sin(u * Math.PI * 2) * 2.8,
    };
  }

  // Chunk 06 (645–774): Tracking dolly descending into open fortified launch bay + gentle Dutch tilt recovery
  if (f < CHUNKS.C6_END) {
    const u = (f - CHUNKS.C6_START) / CHUNK_LEN;
    return {
      pos: [lerp(-14, -7.8, smooth(u)), lerp(16.5, 6.2, smooth(u)), lerp(56, 44.5, smooth(u))],
      target: [0, lerp(3.8, 3.2, u), lerp(28, 27.5, u)],
      fov: lerp(55, 48, u),
      roll: lerp(-5.8, 0.3, smooth(u)),
    };
  }

  // Chunk 07 (774–903): Tight arc orbit around TRUE emitter barrel aperture + micro-focus rack
  if (f < CHUNKS.C7_END) {
    const u = (f - CHUNKS.C7_START) / CHUNK_LEN;
    const ang = lerp(-0.92, 0.85, smooth(u));
    const r = lerp(11.0, 9.2, Math.sin(u * Math.PI));
    return {
      pos: [
        KALI_EMITTER_WORLD[0] + Math.sin(ang) * r,
        lerp(4.6, 5.8, Math.sin(u * Math.PI)),
        KALI_EMITTER_WORLD[2] + Math.cos(ang) * r,
      ],
      target: [KALI_EMITTER_WORLD[0], KALI_EMITTER_WORLD[1] - 0.1, KALI_EMITTER_WORLD[2] - 0.4],
      fov: lerp(44, 38, Math.sin(u * Math.PI * 2) * 0.5 + 0.5),
      roll: Math.sin(u * Math.PI * 1.6) * 2.2,
    };
  }

  // Chunk 08 (903–1032): Wide unobstructed crane sweep over unified Indian squad & banners
  if (f < CHUNKS.C8_END) {
    const u = (f - CHUNKS.C8_START) / CHUNK_LEN;
    return {
      pos: [lerp(-16, 16, smooth(u)), lerp(8.5, 13.5, Math.sin(u * Math.PI)), lerp(56, 50, u)],
      target: [0, 2.4, 36],
      fov: lerp(52, 56, Math.sin(u * Math.PI)),
      roll: lerp(1.8, -1.6, u),
    };
  }

  // Chunk 09 (1032–1161): Wide dramatic firing angle showing BOTH aperture & live B-2/missile targets
  if (f < CHUNKS.C9_END) {
    const u = (f - CHUNKS.C9_START) / CHUNK_LEN;
    const beamActive = f >= SIM_FIRE_FRAME && f <= SIM_VAPOR_FRAME + 28;
    const bShake = beamActive ? Math.pow(1 - Math.abs(f - SIM_VAPOR_FRAME) / 30, 1.2) : 0;
    const sx = Math.sin(f * 5.7) * 0.55 * Math.max(0, bShake);
    const sy = Math.cos(f * 6.3) * 0.42 * Math.max(0, bShake);
    return {
      pos: [lerp(-13.5, 10.5, smooth(u)) + sx, lerp(7.8, 12.2, u) + sy, lerp(46, 42, u)],
      target: [lerp(-0.5, 1.2, smooth(u)), lerp(9.5, 16.5, Math.min(1, u * 1.2)), lerp(14, -4, u)],
      fov: lerp(56, 48, Math.sin(u * Math.PI)) + (f >= SIM_VAPOR_FRAME && f < SIM_VAPOR_FRAME + 6 ? 6 : 0),
      roll: beamActive ? Math.sin(f * 1.8) * 3.0 : lerp(-1.2, 2.0, u),
    };
  }

  // Chunk 10 (1161–1290): Safe-framed hero salute push-in (generous headroom for helmet, badge & JAI HIND HUD!)
  const u = (f - CHUNKS.C10_START) / CHUNK_LEN;
  return {
    pos: [lerp(-5.2, 2.0, smooth(u)), lerp(3.4, 2.85, u), lerp(52.5, 48.2, smooth(u))],
    target: [0, lerp(2.25, 2.55, smooth(u)), HERO_POS[2]],
    fov: lerp(50, 45, smooth(u)),
    roll: lerp(1.4, -0.5, smooth(u)),
  };
}
