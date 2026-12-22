// 7-Scene Timeline & Anime-Smooth Continuous Camera Choreography for Day4IndiaKiFauj
// (720x1280, 24fps, 1704 frames = 71.0s) synced to public/audio/day4_india_ki_fauj.mp3.
// Every shot changes angle/trajectory every 2.5s - 3.5s (<= 84 frames).
import { getBattlefieldGroundHeight } from "../../kit/military";

export const DAY4_INDIA_FPS = 24;
export const DAY4_INDIA_FRAMES = 1704;
export const VIDEO_WIDTH = 720;
export const VIDEO_HEIGHT = 1280;

export const CUTS = {
  // 1. 00:00 - 00:06 (0..144): Hook + Missile Strike behind Hero
  S1_START: 0,
  S1_END: 144,
  // 2. 00:06 - 00:15 (144..360): 1 Lakh Threat / Massive Enemy Army + Tanks + Jets
  S2_START: 144,
  S2_END: 360,
  // 3. 00:15 - 00:26 (360..624): Golden Jasoos (@gumnaam_a_333) Entry + Secret Intel
  S3_START: 360,
  S3_END: 624,
  // 4. 00:26 - 00:36 (624..864): America Reveal behind China + Pakistan (3 Flags + B-2 Bomber)
  S4_START: 624,
  S4_END: 864,
  // 5. 00:36 - 00:46 (864..1104): Mid-Video CTA (15,000 / 25,000 + Agni-5 Unlock Preview)
  S5_START: 864,
  S5_END: 1104,
  // 6. 00:46 - 00:58 (1104..1392): Face-Off (15,000 vs 1,00,000+) & Day 5 File Cliffhanger
  S6_START: 1104,
  S6_END: 1392,
  // 7. 00:58 - 01:11 (1392..1704): Comment Bait ("KIS DESH KO BULAYEIN?") & JAI HIND! Close
  S7_START: 1392,
  S7_END: 1704,
} as const;

export const HERO_POS: readonly [number, number] = [-1.45, 0.25];
export const JASOOS_POS: readonly [number, number] = [2.25, 0.25]; // 3.70m from Hero, 2.55m from row 0
export const LAUNCHPAD_POS: readonly [number, number] = [6.4, -2.6];
export const AGNI5_POS: readonly [number, number] = [10.4, -5.8];
export const TANK_INDIA_POS: readonly [number, number] = [-6.2, -2.6];
export const WATCHTOWER_POS: readonly [number, number] = [-11.4, -10.8];
export const TIRANGA_POS: readonly [number, number] = [-7.8, -9.4];

// Enemy missile strike target directly behind Hero in Scene 1 (~4.42s / frame 106)
export const MISSILE_IMPACT_FRAME = 106;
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

// 12 cols (25m spacing) x 6 rows (26m spacing) = 72 heavy artillery units across enemy front & depth
export const ENEMY_HEAVY_COLS = [-137.5, -112.5, -87.5, -62.5, -37.5, -12.5, 12.5, 37.5, 62.5, 87.5, 112.5, 137.5] as const;
export const ENEMY_HEAVY_ROWS = [-24, -50, -76, -102, -128, -154] as const;

export const ENEMY_HEAVY_GRID: ReadonlyArray<EnemyHeavyUnitSpec> = (() => {
  const list: EnemyHeavyUnitSpec[] = [];
  for (let r = 0; r < ENEMY_HEAVY_ROWS.length; r++) {
    for (let c = 0; c < ENEMY_HEAVY_COLS.length; c++) {
      const x = ENEMY_HEAVY_COLS[c];
      const z = ENEMY_HEAVY_ROWS[r];
      const kind: "tank" | "missile" = (r + c) % 2 === 0 ? "tank" : "missile";
      const faction: "pakistan" | "china" = x < 0 ? "pakistan" : "china";
      const isHeroDetailed = r === 0 && Math.abs(x) <= 20;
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

// USA Heavy Defense Batteries positioned right behind China & Pakistan artillery (revealed in Scene 4)
export const USA_DEFENSE_POSITIONS: ReadonlyArray<{
  id: string;
  kind: "radar" | "launcher";
  x: number;
  z: number;
}> = [
  { id: "usa-launcher-w1", kind: "launcher", x: -68, z: -176 },
  { id: "usa-radar-w", kind: "radar", x: -34, z: -184 },
  { id: "usa-launcher-c1", kind: "launcher", x: -12, z: -172 },
  { id: "usa-launcher-c2", kind: "launcher", x: 14, z: -172 },
  { id: "usa-radar-e", kind: "radar", x: 36, z: -184 },
  { id: "usa-launcher-e1", kind: "launcher", x: 68, z: -176 },
  { id: "usa-radar-deep", kind: "radar", x: 0, z: -206 },
  { id: "usa-launcher-deep-w", kind: "launcher", x: -48, z: -202 },
  { id: "usa-launcher-deep-e", kind: "launcher", x: 48, z: -202 },
];

// Prominent China, Pakistan, and USA flags stationed so all 3 countries appear together in Scene 4
export const ENEMY_FLAG_SPECS: ReadonlyArray<{
  kind: "pakistan" | "china" | "usa";
  x: number;
  z: number;
  scale: number;
}> = [
  // Front-border flags
  { kind: "pakistan", x: -64, z: -22, scale: 1.0 },
  { kind: "pakistan", x: -24, z: -21, scale: 1.0 },
  { kind: "pakistan", x: -4, z: -21, scale: 1.0 },
  { kind: "china", x: 4, z: -21, scale: 1.0 },
  { kind: "china", x: 24, z: -21, scale: 1.0 },
  { kind: "china", x: 64, z: -22, scale: 1.0 },
  // Mid-field towering Pakistan & China banners visible in Scene 4 alongside USA flags
  { kind: "pakistan", x: -22, z: -138, scale: 2.5 },
  { kind: "china", x: 22, z: -138, scale: 2.5 },
  // Towering USA flags behind China + Pakistan
  { kind: "usa", x: -42, z: -170, scale: 2.8 },
  { kind: "usa", x: 0, z: -162, scale: 3.6 },
  { kind: "usa", x: 42, z: -170, scale: 2.8 },
  { kind: "usa", x: -22, z: -192, scale: 3.0 },
  { kind: "usa", x: 22, z: -192, scale: 3.0 },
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
 * then smoothly flattens the central & enemy staging plain (`z <= -28`) so all enemy
 * soldiers, 72 heavy artillery units, and 3 country flags have unobstructed camera sightlines.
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

/** Incoming enemy missile curve during Scene 1 (frames 70..107) with accelerating plunge arc. */
export function incomingMissilePosAt(frame: number): [number, number, number] | null {
  if (frame < 70 || frame > MISSILE_IMPACT_FRAME + 1) return null;
  const rawU = clamp((frame - 70) / (MISSILE_IMPACT_FRAME - 70), 0, 1);
  const u = lerp(rawU, easeInQuad(rawU), 0.25);
  const arcY = Math.sin(rawU * Math.PI) * 2.8;
  return [
    lerp(MISSILE_STRIKE_START[0], MISSILE_STRIKE_END[0], u),
    lerp(MISSILE_STRIKE_START[1], MISSILE_STRIKE_END[1], u) + arcY,
    lerp(MISSILE_STRIKE_START[2], MISSILE_STRIKE_END[2], u),
  ];
}

/** Golden Jasoos (@gumnaam_a_333) position: runs back from border in S3A (360..428), stands at JASOOS_POS after. */
export function jasoosPosAt(frame: number): [number, number] | null {
  if (frame < CUTS.S3_START) return null;
  if (frame < 428) {
    const u = easeInOutQuart((frame - CUTS.S3_START) / 68);
    return [lerp(-0.2, JASOOS_POS[0], u), lerp(-10.5, JASOOS_POS[1], u)];
  }
  return [JASOOS_POS[0], JASOOS_POS[1]];
}

/**
 * 10 Enemy Fighter Jets flying at high altitude (66m..80m, >= +26m above MAX_MOUNTAIN_PEAK_Y=40m)
 * so no aircraft ever clips into terrain or mountains, while >= 2 jets stay visibly overhead in all enemy pans.
 */
export const ENEMY_JET_COUNT = 10;

export function enemyJetPosAt(jetIdx: number, frame: number): [number, number, number] | null {
  const t = frame / DAY4_INDIA_FPS;
  const elem = Math.floor(jetIdx / 2);
  const isWing = jetIdx % 2 === 1;
  const lanes = [
    { zBase: -64, xSpan: 42, yBase: 68.5, speed: 0.19, dir: 1, phase: 0.38 },
    { zBase: -92, xSpan: 46, yBase: 71.5, speed: 0.17, dir: -1, phase: 0.16 },
    { zBase: -122, xSpan: 50, yBase: 74.5, speed: 0.16, dir: 1, phase: 0.62 },
    { zBase: -156, xSpan: 52, yBase: 77.0, speed: 0.15, dir: -1, phase: 0.45 },
    { zBase: -192, xSpan: 54, yBase: 79.5, speed: 0.14, dir: 1, phase: 0.25 },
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
  if (frame >= 624 && frame <= 868) {
    const u = easeInOutCubic((frame - 624) / 244);
    return [lerp(56, -42, u) + off[0], 73.0 + Math.sin(u * Math.PI) * 3.0 + off[1], lerp(-215, -145, u) + off[2]];
  }
  if (frame >= 1104 && frame <= 1248) {
    const u = easeInOutCubic((frame - 1104) / 144);
    return [lerp(-35, 35, u) + off[0], 76.0 + Math.sin(u * Math.PI) * 2.5 + off[1], lerp(-200, -165, u) + off[2]];
  }
  return null;
}

/** Twin IAF Rafale fighter jets flying over India side in S6B & S7C/7D (y = 48m..54m). */
export function rafaleLeadPosAt(frame: number): [number, number, number] | null {
  if (frame >= 1224 && frame <= 1300) {
    const u = easeInOutCubic((frame - 1224) / 76);
    return [lerp(-28, 28, u), 48.0 + Math.sin(u * Math.PI) * 3.2, lerp(-6, 18, u)];
  }
  if (frame >= 1584 && frame <= 1704) {
    const u = easeInOutCubic((frame - 1584) / 120);
    return [lerp(-32, 32, u), 50.0 + Math.sin(u * Math.PI) * 3.6, lerp(-8, 12, u)];
  }
  return null;
}

/** Focus-only detail & shallow-DoF background blur metadata for world fog & Overlays radial blur. */
export function getFocusBlurAt(frame: number): FocusBlurTarget {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const jx = JASOOS_POS[0];
  const jz = JASOOS_POS[1];

  // Scene 1: Focus on Hero @indiakifauj with blurred background (open radius slightly at missile blast)
  if (frame < CUTS.S2_START) {
    const blastOpen = frame >= 74 ? 30 : 21;
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: blastOpen,
      blurPx: 7.5,
      fogNear: 14,
      fogFar: 95,
    };
  }
  // Scene 3 (360..624): Golden Jasoos sharp focus + blurred background
  if (frame >= CUTS.S3_START && frame < CUTS.S4_START) {
    const jp = jasoosPosAt(frame) ?? JASOOS_POS;
    return {
      active: true,
      worldPoint: [jp[0], 1.45, jp[1]],
      clearRadiusPct: frame < 432 ? 26 : 22,
      blurPx: 8.5,
      fogNear: 12,
      fogFar: 75,
    };
  }
  // Scene 5A (864..948): Focus on Hero + CTA; Scene 5C (1024..1104): Agni-5 silhouette focus
  if (frame >= CUTS.S5_START && frame < 948) {
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: 24,
      blurPx: 6.5,
      fogNear: 22,
      fogFar: 130,
    };
  }
  if (frame >= 1024 && frame < CUTS.S6_START) {
    return {
      active: true,
      worldPoint: [AGNI5_POS[0], 3.8, AGNI5_POS[1]],
      clearRadiusPct: 28,
      blurPx: 6.0,
      fogNear: 28,
      fogFar: 155,
    };
  }
  // Scene 6C/6D (1260..1392): Golden Jasoos cliffhanger focus
  if (frame >= 1260 && frame < CUTS.S7_START) {
    return {
      active: true,
      worldPoint: [jx, 1.45, jz],
      clearRadiusPct: 22,
      blurPx: 8.5,
      fogNear: 14,
      fogFar: 72,
    };
  }
  // Scene 7A/7B (1392..1552): Hero speaking close-up focus
  if (frame >= CUTS.S7_START && frame < 1552) {
    return {
      active: true,
      worldPoint: [hx, 1.35, hz],
      clearRadiusPct: 24,
      blurPx: 7.0,
      fogNear: 24,
      fogFar: 145,
    };
  }
  return {
    active: false,
    worldPoint: [0, 2, -60],
    clearRadiusPct: 100,
    blurPx: 0,
    fogNear: 220,
    fogFar: 1180,
  };
}

export function day4Camera(frame: number): CameraState {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const jx = JASOOS_POS[0];
  const jz = JASOOS_POS[1];

  // =========================================================================
  // SCENE 1 (0..144): Hook + Missile Strike behind Hero
  //   1A (0..74, 3.08s): Hero close-up push-in (@indiakifauj)
  //   1B (74..106, 1.33s): Orbit right & tilt up catching incoming missile
  //   1C (106..144, 1.58s): Explosion directly behind Hero + decaying camera shake
  // =========================================================================
  if (frame < CUTS.S2_START) {
    const hookShake = frame < 28 ? Math.pow(1 - frame / 28, 1.4) * 0.75 : 0;
    const blastShake =
      frame >= MISSILE_IMPACT_FRAME ? Math.pow(clamp(1 - (frame - MISSILE_IMPACT_FRAME) / 36, 0, 1), 1.35) * 1.85 : 0;
    const shake = Math.max(hookShake, blastShake);
    const sx = Math.sin(frame * 3.1) * 0.14 * shake;
    const sy = Math.cos(frame * 3.9) * 0.09 * shake;
    const sRoll = Math.sin(frame * 3.5) * 2.6 * shake;

    if (frame < 74) {
      const u = smooth(frame / 74);
      return {
        pos: [lerp(hx - 0.35, hx + 0.35, u) + sx, lerp(1.62, 1.54, u) + sy, lerp(hz + 2.55, hz + 2.25, u)],
        target: [hx, lerp(1.42, 1.48, u), hz],
        fov: lerp(48, 43, u),
        roll: sRoll,
      };
    }
    if (frame < MISSILE_IMPACT_FRAME) {
      const u = smooth((frame - 74) / (MISSILE_IMPACT_FRAME - 74));
      return {
        pos: [lerp(hx + 0.35, hx + 1.05, u) + sx, lerp(1.54, 1.42, u) + sy, lerp(hz + 2.25, hz + 2.55, u)],
        target: [lerp(hx, hx + 0.15, u), lerp(1.48, 1.95, u), lerp(hz, hz - 3.2, u)],
        fov: lerp(43, 52, u),
        roll: sRoll,
      };
    }
    const u = smooth((frame - MISSILE_IMPACT_FRAME) / (CUTS.S2_START - MISSILE_IMPACT_FRAME));
    return {
      pos: [lerp(hx + 1.05, hx - 0.45, u) + sx, lerp(1.42, 1.85, u) + sy, lerp(hz + 2.55, hz + 2.65, u)],
      target: [lerp(hx + 0.15, hx + 0.1, u), lerp(1.95, 2.35, u), lerp(hz - 3.2, hz - 4.2, u)],
      fov: lerp(52, 58, u),
      roll: sRoll,
    };
  }

  // =========================================================================
  // SCENE 2 (144..360): 1 Lakh Threat / Massive Enemy Army
  //   2A (144..216, 3.0s): Quartic whip-pan to enemy border framing tanks, missiles & jets
  //   2B (216..288, 3.0s): High wide pull-back revealing 1,00,000+ enemy illusion + jets
  //   2C (288..360, 3.0s): Sweeping aerial pan across enemy skyline with jets overhead
  // =========================================================================
  if (frame < CUTS.S3_START) {
    if (frame < 216) {
      const u = easeInOutQuart((frame - 144) / 72);
      return {
        pos: lerp3([-14.0, 14.0, 4.0], [16.0, 22.0, 2.0], u),
        target: lerp3([-4.0, 24.0, -76.0], [4.0, 26.0, -96.0], u),
        fov: lerp(64, 68, u),
        roll: lerp(-1.8, 1.0, u),
      };
    }
    if (frame < 288) {
      const u = easeInOutCubic((frame - 216) / 72);
      return {
        pos: lerp3([16.0, 22.0, 2.0], [-28.0, 42.0, 18.0], u),
        target: lerp3([4.0, 26.0, -96.0], [0.0, 22.0, -125.0], u),
        fov: lerp(68, 68, u),
        roll: lerp(1.0, 0, u),
      };
    }
    const u = easeInOutCubic((frame - 288) / 72);
    return {
      pos: lerp3([-28.0, 42.0, 18.0], [32.0, 28.0, -6.0], u),
      target: lerp3([0.0, 22.0, -125.0], [0.0, 26.0, -110.0], u),
      fov: lerp(68, 66, u),
      roll: lerp(0, -1.4, u),
    };
  }

  // =========================================================================
  // SCENE 3 (360..624): Golden Jasoos (@gumnaam_a_333) Entry
  //   3A (360..432, 3.0s): Whip-pan back to India side watching @gumnaam_a_333 sprint in
  //   3B (432..516, 3.5s): Sharp close-up on @gumnaam_a_333 + GOLDEN JASOOS badge
  //   3C (516..570, 2.25s): Orbit to Top Secret dossier in Golden Jasoos's hand
  //   3D (570..624, 2.25s): Two-shot pull-back framing @gumnaam_a_333 & Hero
  // =========================================================================
  if (frame < CUTS.S4_START) {
    const jp = jasoosPosAt(frame) ?? JASOOS_POS;
    const breatheX = Math.sin((frame - CUTS.S3_START) * 0.055) * 0.05;
    const breatheY = Math.cos((frame - CUTS.S3_START) * 0.07) * 0.035;
    if (frame < 432) {
      const u = easeInOutQuart((frame - 360) / 72);
      return {
        pos: lerp3([10.5, 4.8, -16.0], [jp[0] + 1.35, 1.95, jp[1] + 3.25], u),
        target: [jp[0], 1.72, jp[1]],
        fov: lerp(56, 49, u),
        roll: lerp(-1.5, 0, u),
      };
    }
    if (frame < 516) {
      const u = easeInOutCubic((frame - 432) / 84);
      return {
        pos: [
          lerp(jp[0] + 1.35, jp[0] - 0.55, u) + breatheX,
          lerp(1.95, 2.05, u) + breatheY,
          lerp(jp[1] + 3.25, jp[1] + 3.15, u),
        ],
        target: lerp3([jp[0], 1.72, jp[1]], [jp[0], 2.02, jp[1]], u),
        fov: lerp(49, 46, u),
        roll: 0,
      };
    }
    if (frame < 570) {
      const u = easeInOutCubic((frame - 516) / 54);
      return {
        pos: lerp3([jp[0] - 0.55, 2.05, jp[1] + 3.15], [jp[0] + 0.95, 1.75, jp[1] + 2.65], u),
        target: lerp3([jp[0], 2.02, jp[1]], [jp[0] + 0.25, 1.65, jp[1]], u),
        fov: lerp(46, 47, u),
        roll: lerp(0, -1.2, u),
      };
    }
    const u = easeInOutCubic((frame - 570) / 54);
    return {
      pos: lerp3([jp[0] + 0.95, 1.75, jp[1] + 2.65], [0.4, 2.25, -4.6], u),
      target: lerp3([jp[0] + 0.25, 1.65, jp[1]], [0.35, 1.55, 0.25], u),
      fov: lerp(47, 54, u),
      roll: lerp(-1.2, 0, u),
    };
  }

  // =========================================================================
  // SCENE 4 (624..864): America Reveal (China + Pakistan + USA Flags + B-2 Bomber)
  //   4A (624..704, 3.33s): Pan to China + Pakistan + USA flags together on enemy plain
  //   4B (704..784, 3.33s): Sweeping crane push across all 3 flags & USA THAAD defense grid
  //   4C (784..864, 3.33s): Upward reveal framing 3 flags + B-2 Stealth Bombers overhead
  // =========================================================================
  if (frame < CUTS.S5_START) {
    if (frame < 704) {
      const u = easeInOutQuart((frame - 624) / 80);
      return {
        pos: lerp3([-26.0, 22.0, 2.0], [18.0, 26.0, -34.0], u),
        target: lerp3([-2.0, 18.0, -120.0], [0.0, 22.0, -155.0], u),
        fov: lerp(64, 67, u),
        roll: lerp(-1.2, 0.6, u),
      };
    }
    if (frame < 784) {
      const u = easeInOutCubic((frame - 704) / 80);
      return {
        pos: lerp3([18.0, 26.0, -34.0], [-20.0, 28.0, -56.0], u),
        target: lerp3([0.0, 22.0, -155.0], [0.0, 24.0, -166.0], u),
        fov: lerp(67, 68, u),
        roll: lerp(0.6, 0, u),
      };
    }
    const u = easeInOutCubic((frame - 784) / 80);
    const b2 = b2BomberPosAt(0, frame) ?? [0, 74, -165];
    return {
      pos: lerp3([-20.0, 28.0, -56.0], [22.0, 32.0, -52.0], u),
      target: lerp3([0.0, 24.0, -166.0], [b2[0] * 0.2, 42.0, -164.0], u),
      fov: lerp(68, 69, u),
      roll: lerp(0, -1.0, u),
    };
  }

  // =========================================================================
  // SCENE 5 (864..1104): Mid-Video CTA (15,000 / 25,000 + Agni-5 Unlock Preview)
  //   5A (864..948, 3.50s): Push-in on Hero + 15,000 Indian army behind him
  //   5B (948..1024, 3.17s): Whip-pan across Arjun tank & S-400 pad toward Agni-5
  //   5C (1024..1104, 3.33s): Low-to-high tilt along towering Agni-5 ICBM silhouette
  // =========================================================================
  if (frame < CUTS.S6_START) {
    const ax = AGNI5_POS[0];
    const az = AGNI5_POS[1];
    if (frame < 948) {
      const u = easeInOutCubic((frame - 864) / 84);
      return {
        pos: lerp3([hx + 0.6, 1.9, hz - 5.2], [hx - 0.35, 1.65, hz - 2.9], u),
        target: lerp3([hx, 1.5, hz + 6.0], [hx, 1.48, hz + 2.0], u),
        fov: lerp(54, 46, u),
        roll: 0,
      };
    }
    if (frame < 1024) {
      const u = easeInOutQuart((frame - 948) / 76);
      return {
        pos: lerp3([hx - 0.35, 1.65, hz - 2.9], [ax - 4.2, 1.8, az + 6.2], u),
        target: lerp3([hx, 1.48, hz + 2.0], [ax, 2.2, az], u),
        fov: lerp(46, 50, u),
        roll: lerp(0, -1.2, u),
      };
    }
    const u = easeInOutCubic((frame - 1024) / 80);
    return {
      pos: lerp3([ax - 4.2, 1.8, az + 6.2], [ax + 3.2, 3.4, az + 5.8], u),
      target: lerp3([ax, 2.2, az], [ax, 5.6, az], u),
      fov: lerp(50, 45, u),
      roll: lerp(-1.2, 0, u),
    };
  }

  // =========================================================================
  // SCENE 6 (1104..1392): Face-Off & Cliffhanger (4 sub-shots <= 3.5s each)
  //   6A (1104..1188, 3.50s): High wide drone shot comparing India 15k vs 1 Lakh enemy
  //   6B (1188..1260, 3.00s): Sweeping track over lone India line + Rafale flyover
  //   6C (1260..1326, 2.75s): Push-in onto @gumnaam_a_333 holding secret file
  //   6D (1326..1392, 2.75s): Tight dutch-tilt close-up on glowing ? cliffhanger file
  // =========================================================================
  if (frame < CUTS.S7_START) {
    if (frame < 1188) {
      const u = easeInOutCubic((frame - 1104) / 84);
      return {
        pos: lerp3([-26.0, 62.0, 118.0], [-10.0, 72.0, 148.0], u),
        target: lerp3([0.0, 18.0, -35.0], [0.0, 22.0, -58.0], u),
        fov: lerp(66, 68, u),
        roll: 0,
      };
    }
    if (frame < 1260) {
      const u = easeInOutCubic((frame - 1188) / 72);
      return {
        pos: lerp3([-12.0, 14.0, -12.0], [18.0, 28.0, -18.0], u),
        target: lerp3([0.0, 6.0, 18.0], [0.0, 8.0, 55.0], u),
        fov: lerp(56, 64, u),
        roll: lerp(-1.5, 1.0, u),
      };
    }
    if (frame < 1326) {
      const u = easeInOutQuart((frame - 1260) / 66);
      return {
        pos: lerp3([jx + 1.4, 2.15, jz + 4.4], [jx + 0.35, 1.78, jz + 2.65], u),
        target: lerp3([jx, 1.5, jz], [jx + 0.12, 1.52, jz], u),
        fov: lerp(50, 42, u),
        roll: lerp(0, -0.8, u),
      };
    }
    const u = easeInOutCubic((frame - 1326) / 66);
    return {
      pos: lerp3([jx + 0.35, 1.78, jz + 2.65], [jx - 0.25, 1.62, jz + 2.15], u),
      target: lerp3([jx + 0.12, 1.52, jz], [jx, 1.58, jz], u),
      fov: lerp(42, 37, u),
      roll: lerp(-0.8, -1.8, u),
    };
  }

  // =========================================================================
  // SCENE 7 (1392..1704): Comment Bait & JAI HIND! Close (4 sub-shots <= 3.33s each)
  //   7A (1392..1472, 3.33s): Hero close-up right-to-left arc ("KIS DESH KO BULAYEIN?")
  //   7B (1472..1552, 3.33s): Reverse tilt-up framing Hero & Indian jawans rallying
  //   7C (1552..1628, 3.17s): Pull-back over Tiranga & Rafale flyover
  //   7D (1628..1704, 3.17s): Grand crane-up over entire 15,000 army & Tiranga -> JAI HIND!
  // =========================================================================
  if (frame < 1472) {
    const u = easeInOutCubic((frame - 1392) / 80);
    const swayY = Math.sin((frame - 1392) * 0.06) * 0.035;
    return {
      pos: [lerp(hx + 1.3, hx - 0.3, u), lerp(1.75, 1.82, u) + swayY, lerp(hz - 3.9, hz - 3.2, u)],
      target: lerp3([hx, 1.48, hz + 3.0], [hx + 0.05, 1.52, hz + 5.0], u),
      fov: lerp(50, 45, u),
      roll: lerp(0.8, -0.4, u),
    };
  }
  if (frame < 1552) {
    const u = easeInOutCubic((frame - 1472) / 80);
    return {
      pos: lerp3([hx - 0.3, 1.82, hz - 3.2], [hx - 1.4, 2.15, hz - 4.2], u),
      target: lerp3([hx + 0.05, 1.52, hz + 5.0], [0.0, 1.8, hz + 12.0], u),
      fov: lerp(45, 52, u),
      roll: lerp(-0.4, 0.7, u),
    };
  }
  if (frame < 1628) {
    const u = easeInOutCubic((frame - 1552) / 76);
    return {
      pos: lerp3([-8.5, 4.2, -13.5], [-14.0, 16.0, -24.0], u),
      target: lerp3([-2.0, 3.0, -2.0], [0.0, 4.2, 18.0], u),
      fov: lerp(54, 62, u),
      roll: lerp(0.7, 0, u),
    };
  }
  const u = easeInOutCubic((frame - 1628) / (CUTS.S7_END - 1628));
  return {
    pos: lerp3([-14.0, 16.0, -24.0], [-20.0, 30.0, -38.0], u),
    target: lerp3([0.0, 4.2, 18.0], [0.0, 4.5, 34.0], u),
    fov: lerp(62, 66, u),
    roll: 0,
  };
}
