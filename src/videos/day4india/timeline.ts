// 7-Scene Timeline & High-Contrast Cinematic Camera Choreography for Day4IndiaKiFauj
// (1080x1920, 30fps, 2160 frames = 72.00s) synced to full public/audio/day4_india_ki_fauj.mp3.
// Every shot changes angle/trajectory every 2.3s - 3.4s (<= 102 frames).
// Enemy framing fixed: front-row enemy jawans closest to camera (z=-28..-60),
// 6 tanks + towering missiles + China/Pakistan/USA flags strictly behind them.
import { getBattlefieldGroundHeight } from "../../kit/military";

export const DAY4_INDIA_FPS = 30;
export const DAY4_INDIA_FRAMES = 2160;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  // 1. 00:00.0 - 00:06.0 (0..180): Hook + Missile Strike behind Hero
  S1_START: 0,
  S1_END: 180,
  // 2. 00:06.0 - 00:15.0 (180..450): 1 Lakh Threat (Frontline Jawans First -> Tilt-Up to Tanks/Missiles/Jets)
  S2_START: 180,
  S2_END: 450,
  // 3. 00:15.0 - 00:25.8 (450..774): Golden Jasoos (@gumnaam_a_333) Entry + Dutch-Angle Reveal + Secret Intel
  S3_START: 450,
  S3_END: 774,
  // 4. 00:25.8 - 00:37.1 (774..1113): America Reveal behind China + Pakistan (3 Flags + B-2 Bomber + THAAD)
  S4_START: 774,
  S4_END: 1113,
  // 5. 00:37.1 - 00:46.33 (1113..1390): Mid-Video CTA (15,000 / 25,000 + Agni-5 Hero-Rise Crane)
  S5_START: 1113,
  S5_END: 1390,
  // 6. 00:46.33 - 00:58.8 (1390..1764): Face-Off (15,000 vs 1,00,000+) & Day 5 Secret File Cliffhanger
  S6_START: 1390,
  S6_END: 1764,
  // 7. 00:58.8 - 01:12.0 (1764..2160): Comment Bait Poll & JAI HIND! Grand Pull-Back Close
  S7_START: 1764,
  S7_END: 2160,
} as const;

export const HERO_POS: readonly [number, number] = [-1.45, 0.25];
export const JASOOS_POS: readonly [number, number] = [2.25, 0.25]; // 3.70m from Hero, >= 2.15m from row 0
export const LAUNCHPAD_POS: readonly [number, number] = [6.4, -2.6];
export const AGNI5_POS: readonly [number, number] = [10.4, -5.8];
export const TANK_INDIA_POS: readonly [number, number] = [-6.2, -2.6];
export const WATCHTOWER_POS: readonly [number, number] = [-11.4, -10.8];
export const TIRANGA_POS: readonly [number, number] = [-7.8, -9.4];

// Enemy missile strike target directly behind Hero in Scene 1 (~4.40s / frame 132 @ 30fps)
export const MISSILE_IMPACT_FRAME = 132;
export const MISSILE_STRIKE_START: readonly [number, number, number] = [1.8, 16.0, -28.0];
export const MISSILE_STRIKE_END: readonly [number, number, number] = [-1.1, 0.25, -5.8];

export interface EnemyHeavyUnitSpec {
  id: string;
  kind: "tank" | "missile";
  faction: "pakistan" | "china";
  x: number;
  z: number;
  row: number;
  col: number;
  isHeroDetailed: boolean;
}

// 12 cols (25m spacing) x 6 rows (26m spacing) = 72 heavy artillery units positioned STRICTLY BEHIND
// the front-row enemy jawans (who stand closest to the camera starting at z = -28m).
// Row 0 (z = -64m) features 6 central Hero-Detailed Enemy Tanks (with tread dust) across x = -62.5..+62.5,
// followed by towering standing missiles & artillery rows from z = -90m to -194m.
export const ENEMY_HEAVY_COLS = [-137.5, -112.5, -87.5, -62.5, -37.5, -12.5, 12.5, 37.5, 62.5, 87.5, 112.5, 137.5] as const;
export const ENEMY_HEAVY_ROWS = [-64, -90, -116, -142, -168, -194] as const;

export const ENEMY_HEAVY_GRID: ReadonlyArray<EnemyHeavyUnitSpec> = (() => {
  const list: EnemyHeavyUnitSpec[] = [];
  for (let r = 0; r < ENEMY_HEAVY_ROWS.length; r++) {
    for (let c = 0; c < ENEMY_HEAVY_COLS.length; c++) {
      const x = ENEMY_HEAVY_COLS[c];
      const z = ENEMY_HEAVY_ROWS[r];
      const faction: "pakistan" | "china" = x < 0 ? "pakistan" : "china";
      // Row 0 center 6 columns (c=3..8) are all 6 detailed battle tanks right behind the frontline jawans
      // Row 1 center 6 columns are standing missiles right behind the 6 tanks
      let kind: "tank" | "missile";
      if (r === 0 && c >= 3 && c <= 8) {
        kind = "tank";
      } else if (r === 1 && c >= 3 && c <= 8) {
        kind = "missile";
      } else {
        kind = (r + c) % 2 === 0 ? "tank" : "missile";
      }
      const isHeroDetailed =
        (r === 0 && c >= 3 && c <= 8) || (r === 1 && (c === 4 || c === 5 || c === 6 || c === 7));
      list.push({
        id: `${faction}-${kind}-r${r}c${c}`,
        kind,
        faction,
        x,
        z,
        row: r,
        col: c,
        isHeroDetailed,
      });
    }
  }
  return list;
})();

// USA Heavy Defense Batteries positioned behind China & Pakistan artillery (revealed in Scene 4)
export const USA_DEFENSE_POSITIONS: ReadonlyArray<{
  id: string;
  kind: "radar" | "launcher";
  x: number;
  z: number;
}> = [
  { id: "usa-launcher-w1", kind: "launcher", x: -68, z: -206 },
  { id: "usa-radar-w", kind: "radar", x: -34, z: -214 },
  { id: "usa-launcher-c1", kind: "launcher", x: -12, z: -204 },
  { id: "usa-launcher-c2", kind: "launcher", x: 14, z: -204 },
  { id: "usa-radar-e", kind: "radar", x: 36, z: -214 },
  { id: "usa-launcher-e1", kind: "launcher", x: 68, z: -206 },
  { id: "usa-radar-deep", kind: "radar", x: 0, z: -232 },
  { id: "usa-launcher-deep-w", kind: "launcher", x: -48, z: -228 },
  { id: "usa-launcher-deep-e", kind: "launcher", x: 48, z: -228 },
];

// Prominent China, Pakistan, and USA flags stationed strictly BEHIND front-row enemy jawans
// so all 3 flags tower behind the army in Scene 2 & appear together in Scene 4.
export const ENEMY_FLAG_SPECS: ReadonlyArray<{
  kind: "pakistan" | "china" | "usa";
  x: number;
  z: number;
  scale: number;
}> = [
  // Behind frontline infantry & tanks (z = -78..-84)
  { kind: "pakistan", x: -44, z: -78, scale: 1.9 },
  { kind: "pakistan", x: -18, z: -84, scale: 2.0 },
  { kind: "china", x: 18, z: -84, scale: 2.0 },
  { kind: "china", x: 44, z: -78, scale: 1.9 },
  // Mid-field towering Pakistan & China banners visible in Scene 4 alongside USA flags
  { kind: "pakistan", x: -24, z: -136, scale: 2.6 },
  { kind: "china", x: 24, z: -136, scale: 2.6 },
  // Towering USA flags behind China + Pakistan
  { kind: "usa", x: -44, z: -172, scale: 3.0 },
  { kind: "usa", x: 0, z: -164, scale: 3.8 },
  { kind: "usa", x: 44, z: -172, scale: 3.0 },
  { kind: "usa", x: -22, z: -196, scale: 3.2 },
  { kind: "usa", x: 22, z: -196, scale: 3.2 },
];

export const USA_FLAG_SPECS: ReadonlyArray<{ x: number; z: number; scale: number }> = ENEMY_FLAG_SPECS.filter(
  (f) => f.kind === "usa"
).map(({ x, z, scale }) => ({ x, z, scale }));

// All background mountains placed FAR BEHIND the entire enemy army & USA forces
export const MOUNTAIN_RIDGES = [
  { id: "near", width: 1120, baseHeight: 14, peakVariance: 13, depth: 18, seed: 13, x: -12, y: -0.5, z: -470 },
  { id: "mid", width: 1280, baseHeight: 19, peakVariance: 15, depth: 22, seed: 37, x: 16, y: -0.8, z: -520 },
  { id: "far", width: 1480, baseHeight: 23, peakVariance: 17, depth: 26, seed: 71, x: 0, y: -1.2, z: -580 },
] as const;

export const MAX_MOUNTAIN_PEAK_Y = 40;

export interface CameraState {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
}

export interface FocusBlurTarget {
  active: boolean;
  worldPoint: [number, number, number];
  clearRadiusPct: number;
  blurPx: number;
  fogNear: number;
  fogFar: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) => {
  const c = clamp(t, 0, 1);
  const cubic = c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  return lerp(c, cubic, 0.78);
};
const easeInOutQuart = (t: number) => {
  const c = clamp(t, 0, 1);
  const quart = c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
  return lerp(c, quart, 0.84);
};
const easeInQuad = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c;
};
const smooth = easeInOutCubic;

/**
 * Day 4 ground elevation: preserves Indian foreground plain & border berm (`z >= -16`),
 * then smoothly flattens the central & enemy staging plain (`z <= -28`) so all frontline
 * enemy soldiers, 72 heavy artillery units, and 3 country flags have crisp sightlines.
 */
export function getDay4GroundHeight(x: number, z: number): number {
  const base = getBattlefieldGroundHeight(x, z);
  if (z >= -16) return base;
  const flatT = easeInOutCubic((-z - 16) / 12);
  const gentleMicro = Math.sin(x * 0.09 + z * 0.07) * 0.14 + Math.cos(x * 0.04 - z * 0.05) * 0.12;
  return lerp(base, gentleMicro, flatT);
}

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Incoming enemy missile curve during Scene 1 (frames 88..133 @ 30fps) with accelerating plunge arc. */
export function incomingMissilePosAt(frame: number): [number, number, number] | null {
  if (frame < 88 || frame > MISSILE_IMPACT_FRAME + 1) return null;
  const rawU = clamp((frame - 88) / (MISSILE_IMPACT_FRAME - 88), 0, 1);
  const u = lerp(rawU, easeInQuad(rawU), 0.25);
  const arcY = Math.sin(rawU * Math.PI) * 2.8;
  return [
    lerp(MISSILE_STRIKE_START[0], MISSILE_STRIKE_END[0], u),
    lerp(MISSILE_STRIKE_START[1], MISSILE_STRIKE_END[1], u) + arcY,
    lerp(MISSILE_STRIKE_START[2], MISSILE_STRIKE_END[2], u),
  ];
}

/** Golden Jasoos (@gumnaam_a_333) position: runs back from border in S3A (450..532), stands at JASOOS_POS after. */
export function jasoosPosAt(frame: number): [number, number] | null {
  if (frame < CUTS.S3_START) return null;
  if (frame < 532) {
    const u = easeInOutQuart((frame - CUTS.S3_START) / 82);
    return [lerp(-0.2, JASOOS_POS[0], u), lerp(-10.5, JASOOS_POS[1], u)];
  }
  return [JASOOS_POS[0], JASOOS_POS[1]];
}

/**
 * 10 Enemy Fighter Jets flying at high altitude (66m..80m, >= +26m above MAX_MOUNTAIN_PEAK_Y=40m)
 * so no aircraft ever clips into terrain or mountains, while >= 2 jets stay visibly overhead in all aerial enemy pans.
 */
export const ENEMY_JET_COUNT = 10;

export function enemyJetPosAt(jetIdx: number, frame: number): [number, number, number] | null {
  const t = frame / DAY4_INDIA_FPS;
  const elem = Math.floor(jetIdx / 2);
  const isWing = jetIdx % 2 === 1;
  const lanes = [
    { zBase: -70, xSpan: 42, yBase: 67.5, speed: 0.19, dir: 1, phase: 0.34 },
    { zBase: -98, xSpan: 46, yBase: 70.5, speed: 0.17, dir: -1, phase: 0.18 },
    { zBase: -128, xSpan: 50, yBase: 73.5, speed: 0.16, dir: 1, phase: 0.62 },
    { zBase: -162, xSpan: 52, yBase: 76.5, speed: 0.15, dir: -1, phase: 0.44 },
    { zBase: -196, xSpan: 54, yBase: 79.0, speed: 0.14, dir: 1, phase: 0.25 },
  ] as const;

  const lane = lanes[elem % lanes.length];
  const cyc = (t * lane.speed + lane.phase) % 1;
  const u = cyc < 0 ? cyc + 1 : cyc;
  const xBase = lane.dir > 0 ? lerp(-lane.xSpan, lane.xSpan, u) : lerp(lane.xSpan, -lane.xSpan, u);
  const yBase = lane.yBase + Math.sin(u * Math.PI * 2 + elem * 1.1) * 1.6;
  const zBase = lane.zBase + Math.cos(u * Math.PI * 2) * 5.5;
  return [
    xBase + (isWing ? -6.8 * lane.dir : 0),
    yBase + (isWing ? 1.8 : 0),
    zBase + (isWing ? -5.2 : 0),
  ];
}

/** High-altitude B-2 Stealth Bombers (3 bombers at y = 72m..82m, well above 40m mountain peaks). */
export function b2BomberPosAt(idx: number, frame: number): [number, number, number] | null {
  const offsets: ReadonlyArray<[number, number, number]> = [
    [0, 0, 0],
    [-26, 2.5, -18],
    [26, 2.8, -18],
  ];
  const off = offsets[idx % offsets.length];
  if (frame >= CUTS.S4_START && frame <= CUTS.S5_START + 5) {
    const u = easeInOutCubic((frame - CUTS.S4_START) / (CUTS.S5_START - CUTS.S4_START));
    return [lerp(54, -40, u) + off[0], 72.0 + Math.sin(u * Math.PI) * 3.0 + off[1], lerp(-215, -148, u) + off[2]];
  }
  if (frame >= CUTS.S6_START && frame <= 1578) {
    const u = easeInOutCubic((frame - CUTS.S6_START) / (1578 - CUTS.S6_START));
    return [lerp(-35, 35, u) + off[0], 75.5 + Math.sin(u * Math.PI) * 2.5 + off[1], lerp(-200, -165, u) + off[2]];
  }
  return null;
}

/** Twin IAF Rafale fighter jets flying over India side in S6B & S7C/7D (y = 46m..54m). */
export function rafaleLeadPosAt(frame: number): [number, number, number] | null {
  if (frame >= 1495 && frame <= 1585) {
    const u = easeInOutCubic((frame - 1495) / 90);
    return [lerp(-28, 28, u), 48.0 + Math.sin(u * Math.PI) * 3.2, lerp(-6, 18, u)];
  }
  if (frame >= 1980 && frame <= CUTS.S7_END) {
    const u = easeInOutCubic((frame - 1980) / (CUTS.S7_END - 1980));
    return [lerp(-32, 32, u), 50.0 + Math.sin(u * Math.PI) * 3.6, lerp(-8, 12, u)];
  }
  return null;
}

/** Focus-only detail & shallow-DoF background blur metadata for tight storm fog & Overlays radial blur. */
export function getFocusBlurAt(frame: number): FocusBlurTarget {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const jx = JASOOS_POS[0];
  const jz = JASOOS_POS[1];

  // Scene 1 (0..180): Focus on Hero @indiakifauj with blurred background (open slightly at missile blast)
  if (frame < CUTS.S2_START) {
    const blastOpen = frame >= 92 ? 32 : 21;
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: blastOpen,
      blurPx: 8.5,
      fogNear: 12,
      fogFar: 82,
    };
  }
  // Scene 3 (450..774): Golden Jasoos sharp focus + blurred storm background
  if (frame >= CUTS.S3_START && frame < CUTS.S4_START) {
    const jp = jasoosPosAt(frame) ?? JASOOS_POS;
    return {
      active: true,
      worldPoint: [jp[0], 1.45, jp[1]],
      clearRadiusPct: frame < 536 ? 26 : 21,
      blurPx: 9.5,
      fogNear: 11,
      fogFar: 68,
    };
  }
  // Scene 5A (1113..1205): Focus on Hero + CTA; Scene 5C (1298..1390): Agni-5 silhouette focus
  if (frame >= CUTS.S5_START && frame < 1205) {
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: 24,
      blurPx: 7.5,
      fogNear: 18,
      fogFar: 110,
    };
  }
  if (frame >= 1298 && frame < CUTS.S6_START) {
    return {
      active: true,
      worldPoint: [AGNI5_POS[0], 4.2, AGNI5_POS[1]],
      clearRadiusPct: 28,
      blurPx: 7.0,
      fogNear: 24,
      fogFar: 135,
    };
  }
  // Scene 6C/6D (1578..1764): Golden Jasoos cliffhanger focus
  if (frame >= 1578 && frame < CUTS.S7_START) {
    return {
      active: true,
      worldPoint: [jx, 1.45, jz],
      clearRadiusPct: 21,
      blurPx: 9.5,
      fogNear: 12,
      fogFar: 64,
    };
  }
  // Scene 7A/7B (1764..1962): Hero speaking close-up focus
  if (frame >= CUTS.S7_START && frame < 1962) {
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: 24,
      blurPx: 7.5,
      fogNear: 20,
      fogFar: 125,
    };
  }
  return {
    active: false,
    worldPoint: [0, 2, -60],
    clearRadiusPct: 100,
    blurPx: 0,
    fogNear: 150,
    fogFar: 920,
  };
}

export function day4Camera(frame: number): CameraState {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const jx = JASOOS_POS[0];
  const jz = JASOOS_POS[1];

  // =========================================================================
  // SCENE 1 (0..180, 0..6.0s): Hook + Missile Strike behind Hero
  //   1A (0..90, 3.00s): Low-angle shaky impact push-in on Hero @indiakifauj
  //   1B (90..132, 1.40s): Orbit right & tilt up catching incoming missile
  //   1C (132..180, 1.60s): Explosion directly behind Hero + decaying camera shake
  // =========================================================================
  if (frame < CUTS.S2_START) {
    const hookShake = frame < 36 ? Math.pow(1 - frame / 36, 1.35) * 0.95 : 0;
    const blastShake =
      frame >= MISSILE_IMPACT_FRAME ? Math.pow(clamp(1 - (frame - MISSILE_IMPACT_FRAME) / 45, 0, 1), 1.3) * 2.1 : 0;
    const microQuake = Math.sin(frame * 1.45) * 0.08 + Math.cos(frame * 2.1) * 0.05;
    const shake = Math.max(hookShake, blastShake);
    const sx = Math.sin(frame * 2.6) * 0.14 * shake + microQuake * 0.18;
    const sy = Math.cos(frame * 3.3) * 0.1 * shake + microQuake * 0.12;
    const sRoll = Math.sin(frame * 2.9) * 2.8 * shake;

    if (frame < 90) {
      const u = smooth(frame / 90);
      return {
        pos: [lerp(hx - 0.42, hx + 0.36, u) + sx, lerp(1.12, 1.36, u) + sy, lerp(hz + 2.68, hz + 2.22, u)],
        target: [hx, lerp(1.42, 1.48, u), hz],
        fov: lerp(49, 42, u),
        roll: lerp(-1.2, 0.6, u) + sRoll,
      };
    }
    if (frame < MISSILE_IMPACT_FRAME) {
      const u = smooth((frame - 90) / (MISSILE_IMPACT_FRAME - 90));
      return {
        pos: [lerp(hx + 0.36, hx + 1.12, u) + sx, lerp(1.36, 1.24, u) + sy, lerp(hz + 2.22, hz + 2.62, u)],
        target: [lerp(hx, hx + 0.12, u), lerp(1.48, 2.08, u), lerp(hz, hz - 3.5, u)],
        fov: lerp(42, 54, u),
        roll: lerp(0.6, -1.0, u) + sRoll,
      };
    }
    const u = smooth((frame - MISSILE_IMPACT_FRAME) / (CUTS.S2_START - MISSILE_IMPACT_FRAME));
    return {
      pos: [lerp(hx + 1.12, hx - 0.45, u) + sx, lerp(1.24, 1.82, u) + sy, lerp(hz + 2.62, hz + 2.75, u)],
      target: [lerp(hx + 0.12, hx + 0.08, u), lerp(2.08, 2.42, u), lerp(hz - 3.5, hz - 4.4, u)],
      fov: lerp(54, 60, u),
      roll: lerp(-1.0, 0.4, u) + sRoll,
    };
  }

  // =========================================================================
  // SCENE 2 (180..450, 6.0..15.0s): 1 Lakh Threat / Enemy Frontline First -> Tilt-Up Reveal
  //   2A (180..270, 3.00s): Ground-skimming frontline tracking shot right past realistic front-row enemy jawans
  //   2B (270..360, 3.00s): Low-to-high tilt-up over jawans revealing 6 tanks, towering missiles & jets behind them
  //   2C (360..450, 3.00s): Sweeping high drone arc revealing 1,00,000+ enemy sea fading into crimson storm fog
  // =========================================================================
  if (frame < CUTS.S3_START) {
    if (frame < 270) {
      const u = easeInOutCubic((frame - 180) / 90);
      return {
        pos: lerp3([-14.5, 2.55, -18.5], [13.5, 3.35, -20.5], u),
        target: lerp3([-8.0, 1.75, -44.0], [8.0, 2.35, -50.0], u),
        fov: lerp(56, 58, u),
        roll: lerp(-1.6, 1.1, u),
      };
    }
    if (frame < 360) {
      const u = easeInOutQuart((frame - 270) / 90);
      return {
        pos: lerp3([13.5, 3.35, -20.5], [-10.0, 18.5, -12.0], u),
        target: lerp3([8.0, 2.35, -50.0], [0.0, 23.0, -108.0], u),
        fov: lerp(58, 67, u),
        roll: lerp(1.1, -0.8, u),
      };
    }
    const u = easeInOutCubic((frame - 360) / 90);
    return {
      pos: lerp3([-10.0, 18.5, -12.0], [28.0, 36.0, 14.0], u),
      target: lerp3([0.0, 23.0, -108.0], [0.0, 21.5, -126.0], u),
      fov: lerp(67, 68, u),
      roll: lerp(-0.8, 1.2, u),
    };
  }

  // =========================================================================
  // SCENE 3 (450..774, 15.0..25.8s): Golden Jasoos (@gumnaam_a_333) Entry
  //   3A (450..530, 2.67s): Whip-pan back to India side watching @gumnaam_a_333 sprint in
  //   3B (530..632, 3.40s): Dutch-angle tight reveal on @gumnaam_a_333 + GOLDEN JASOOS badge
  //   3C (632..704, 2.40s): Low-angle orbit to Top Secret dossier in Golden Jasoos's hand
  //   3D (704..774, 2.33s): Two-shot pull-back framing @gumnaam_a_333 & Hero
  // =========================================================================
  if (frame < CUTS.S4_START) {
    const jp = jasoosPosAt(frame) ?? JASOOS_POS;
    const breatheX = Math.sin((frame - CUTS.S3_START) * 0.048) * 0.045;
    const breatheY = Math.cos((frame - CUTS.S3_START) * 0.062) * 0.032;
    if (frame < 530) {
      const u = easeInOutQuart((frame - 450) / 80);
      return {
        pos: lerp3([10.5, 4.6, -15.5], [jp[0] + 1.35, 1.9, jp[1] + 3.25], u),
        target: [jp[0], 1.88, jp[1]],
        fov: lerp(56, 48, u),
        roll: lerp(-1.5, -3.6, u),
      };
    }
    if (frame < 632) {
      const u = easeInOutCubic((frame - 530) / 102);
      return {
        pos: [
          lerp(jp[0] + 1.35, jp[0] - 0.55, u) + breatheX,
          lerp(1.9, 2.02, u) + breatheY,
          lerp(jp[1] + 3.25, jp[1] + 3.05, u),
        ],
        target: lerp3([jp[0], 1.88, jp[1]], [jp[0], 2.12, jp[1]], u),
        fov: lerp(48, 44, u),
        roll: lerp(-3.6, -2.4, u),
      };
    }
    if (frame < 704) {
      const u = easeInOutCubic((frame - 632) / 72);
      return {
        pos: lerp3([jp[0] - 0.55, 2.02, jp[1] + 3.05], [jp[0] + 0.95, 1.72, jp[1] + 2.55], u),
        target: lerp3([jp[0], 2.12, jp[1]], [jp[0] + 0.25, 1.62, jp[1]], u),
        fov: lerp(44, 46, u),
        roll: lerp(-2.4, 1.6, u),
      };
    }
    const u = easeInOutCubic((frame - 704) / 70);
    return {
      pos: lerp3([jp[0] + 0.95, 1.72, jp[1] + 2.55], [0.4, 2.25, -4.6], u),
      target: lerp3([jp[0] + 0.25, 1.62, jp[1]], [0.35, 1.55, 0.25], u),
      fov: lerp(46, 54, u),
      roll: lerp(1.6, 0, u),
    };
  }

  // =========================================================================
  // SCENE 4 (774..1113, 25.8..37.1s): America Reveal (China + Pakistan + USA Flags + B-2 Bomber)
  //   4A (774..858, 2.80s): Whip-pan across enemy frontline & tanks toward all 3 country flags
  //   4B (858..942, 2.80s): Sweeping drone arc across China + Pakistan + USA flags on enemy plain
  //   4C (942..1028, 2.87s): Upward reveal framing 3 flags + massive B-2 Stealth Bombers overhead
  //   4D (1028..1113, 2.83s): Tracking sweep across USA THAAD/Patriot defense grid behind flags
  // =========================================================================
  if (frame < CUTS.S5_START) {
    if (frame < 858) {
      const u = easeInOutQuart((frame - 774) / 84);
      return {
        pos: lerp3([-24.0, 17.5, -6.0], [18.0, 23.5, -26.0], u),
        target: lerp3([-2.0, 16.0, -112.0], [0.0, 21.0, -148.0], u),
        fov: lerp(64, 67, u),
        roll: lerp(-1.5, 0.9, u),
      };
    }
    if (frame < 942) {
      const u = easeInOutCubic((frame - 858) / 84);
      return {
        pos: lerp3([18.0, 23.5, -26.0], [-22.0, 27.5, -42.0], u),
        target: lerp3([0.0, 21.0, -148.0], [0.0, 23.0, -158.0], u),
        fov: lerp(67, 68, u),
        roll: lerp(0.9, -0.6, u),
      };
    }
    if (frame < 1028) {
      const u = easeInOutCubic((frame - 942) / 86);
      const b2 = b2BomberPosAt(0, frame) ?? [0, 73, -165];
      return {
        pos: lerp3([-22.0, 27.5, -42.0], [16.0, 30.0, -46.0], u),
        target: lerp3([0.0, 23.0, -158.0], [b2[0] * 0.25, 43.0, -162.0], u),
        fov: lerp(68, 69, u),
        roll: lerp(-0.6, 1.1, u),
      };
    }
    const u = easeInOutCubic((frame - 1028) / 85);
    const b2 = b2BomberPosAt(0, frame) ?? [0, 73, -165];
    return {
      pos: lerp3([16.0, 30.0, -46.0], [30.0, 22.0, -64.0], u),
      target: lerp3([b2[0] * 0.25, 43.0, -162.0], [0.0, 15.0, -180.0], u),
      fov: lerp(69, 64, u),
      roll: lerp(1.1, -1.0, u),
    };
  }

  // =========================================================================
  // SCENE 5 (1113..1390, 37.1..46.33s): Mid-Video CTA (15,000 / 25,000 + Agni-5 Unlock)
  //   5A (1113..1205, 3.07s): Push-in on Hero + 15,000 Indian army behind him
  //   5B (1205..1298, 3.10s): Side-track across Arjun tank & S-400 pad toward Agni-5
  //   5C (1298..1390, 3.07s): Dramatic Hero-Rise Crane Shot along towering Agni-5 ICBM
  // =========================================================================
  if (frame < CUTS.S6_START) {
    const ax = AGNI5_POS[0];
    const az = AGNI5_POS[1];
    if (frame < 1205) {
      const u = easeInOutCubic((frame - 1113) / 92);
      return {
        pos: lerp3([hx + 0.7, 1.88, hz - 5.1], [hx - 0.35, 1.62, hz - 2.8], u),
        target: lerp3([hx, 1.5, hz + 5.8], [hx, 1.48, hz + 2.0], u),
        fov: lerp(54, 45, u),
        roll: lerp(0.6, 0, u),
      };
    }
    if (frame < 1298) {
      const u = easeInOutQuart((frame - 1205) / 93);
      return {
        pos: lerp3([hx - 0.35, 1.62, hz - 2.8], [ax - 4.4, 1.55, az + 6.4], u),
        target: lerp3([hx, 1.48, hz + 2.0], [ax, 2.2, az], u),
        fov: lerp(45, 50, u),
        roll: lerp(0, -1.5, u),
      };
    }
    const u = easeInOutCubic((frame - 1298) / 92);
    return {
      pos: lerp3([ax - 4.4, 1.55, az + 6.4], [ax + 3.3, 4.8, az + 5.8], u),
      target: lerp3([ax, 2.2, az], [ax, 5.7, az], u),
      fov: lerp(50, 44, u),
      roll: lerp(-1.5, 0.8, u),
    };
  }

  // =========================================================================
  // SCENE 6 (1390..1764, 46.33..58.8s): Face-Off & Cliffhanger (4 sub-shots <= 3.13s each)
  //   6A (1390..1484, 3.13s): High split-tension standoff comparing India 15k vs 1 Lakh enemy
  //   6B (1484..1578, 3.13s): Sweeping track over lone India line + Rafale flyover
  //   6C (1578..1671, 3.10s): Push-in onto @gumnaam_a_333 holding secret file
  //   6D (1671..1764, 3.10s): Dutch-angle tight close-up on glowing ? cliffhanger file
  // =========================================================================
  if (frame < CUTS.S7_START) {
    if (frame < 1484) {
      const u = easeInOutCubic((frame - 1390) / 94);
      return {
        pos: lerp3([-26.0, 62.0, 118.0], [-10.0, 72.0, 148.0], u),
        target: lerp3([0.0, 18.0, -35.0], [0.0, 22.0, -58.0], u),
        fov: lerp(66, 68, u),
        roll: lerp(-0.8, 0.5, u),
      };
    }
    if (frame < 1578) {
      const u = easeInOutCubic((frame - 1484) / 94);
      return {
        pos: lerp3([-12.0, 14.0, -12.0], [18.0, 28.0, -18.0], u),
        target: lerp3([0.0, 6.0, 18.0], [0.0, 8.0, 55.0], u),
        fov: lerp(56, 64, u),
        roll: lerp(-1.5, 1.0, u),
      };
    }
    if (frame < 1671) {
      const u = easeInOutQuart((frame - 1578) / 93);
      return {
        pos: lerp3([jx + 1.4, 2.15, jz + 4.4], [jx + 0.35, 1.76, jz + 2.6], u),
        target: lerp3([jx, 1.5, jz], [jx + 0.12, 1.52, jz], u),
        fov: lerp(50, 42, u),
        roll: lerp(0, -1.4, u),
      };
    }
    const u = easeInOutCubic((frame - 1671) / 93);
    return {
      pos: lerp3([jx + 0.35, 1.76, jz + 2.6], [jx - 0.25, 1.58, jz + 2.1], u),
      target: lerp3([jx + 0.12, 1.52, jz], [jx, 1.58, jz], u),
      fov: lerp(42, 36, u),
      roll: lerp(-1.4, -3.6, u),
    };
  }

  // =========================================================================
  // SCENE 7 (1764..2160, 58.8..72.0s): Comment Bait Poll & JAI HIND! Close (4 sub-shots = 3.30s each)
  //   7A (1764..1863, 3.30s): Hero close-up right-to-left arc ("AB AAP FAISLA KARO")
  //   7B (1863..1962, 3.30s): Reverse tilt-up framing Hero & Indian jawans rallying
  //   7C (1962..2061, 3.30s): Rapid pull-back over Hero, Tiranga & Rafale flyover
  //   7D (2061..2160, 3.30s): Grand crane-up over entire 15,000 army & Tiranga -> JAI HIND!
  // =========================================================================
  if (frame < 1863) {
    const u = easeInOutCubic((frame - 1764) / 99);
    const swayY = Math.sin((frame - 1764) * 0.05) * 0.032;
    return {
      pos: [lerp(hx + 1.3, hx - 0.35, u), lerp(1.74, 1.82, u) + swayY, lerp(hz - 3.9, hz - 3.1, u)],
      target: lerp3([hx, 1.48, hz + 3.0], [hx + 0.05, 1.52, hz + 5.0], u),
      fov: lerp(50, 44, u),
      roll: lerp(0.8, -0.5, u),
    };
  }
  if (frame < 1962) {
    const u = easeInOutCubic((frame - 1863) / 99);
    return {
      pos: lerp3([hx - 0.35, 1.82, hz - 3.1], [hx - 1.45, 2.18, hz - 4.2], u),
      target: lerp3([hx + 0.05, 1.52, hz + 5.0], [0.0, 1.8, hz + 12.0], u),
      fov: lerp(44, 52, u),
      roll: lerp(-0.5, 0.8, u),
    };
  }
  if (frame < 2061) {
    const u = easeInOutCubic((frame - 1962) / 99);
    return {
      pos: lerp3([-8.5, 4.2, -13.5], [-15.0, 17.0, -24.5], u),
      target: lerp3([-2.0, 3.0, -2.0], [0.0, 4.2, 18.0], u),
      fov: lerp(54, 62, u),
      roll: lerp(0.8, 0, u),
    };
  }
  const u = easeInOutCubic((frame - 2061) / (CUTS.S7_END - 2061));
  return {
    pos: lerp3([-15.0, 17.0, -24.5], [-21.0, 31.0, -39.0], u),
    target: lerp3([0.0, 4.2, 18.0], [0.0, 4.5, 34.0], u),
    fov: lerp(62, 66, u),
    roll: 0,
  };
}
