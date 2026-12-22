// 7-Scene Timeline & Anime-Smooth Continuous Camera Choreography for Day4IndiaKiFauj
// (1080x1920, 30fps, 2130 frames = 71.0s) synced to public/audio/day4_india_ki_fauj.mp3.
import { getBattlefieldGroundHeight } from "../../kit/military";
export const DAY4_INDIA_FPS = 30;
export const DAY4_INDIA_FRAMES = 2130;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  // 1. 00:00 - 00:06 (0..180): Hook + Missile Strike behind Hero
  S1_START: 0,
  S1_END: 180,
  // 2. 00:06 - 00:15 (180..450): 1 Lakh Threat / 20,000+ Enemy Rendered
  S2_START: 180,
  S2_END: 450,
  // 3. 00:15 - 00:26 (450..780): Golden Jasoos (@gumnaam_a_333) Entry + Secret Intel
  S3_START: 450,
  S3_END: 780,
  // 4. 00:26 - 00:36 (780..1080): America Reveal behind China + Pakistan
  S4_START: 780,
  S4_END: 1080,
  // 5. 00:36 - 00:46 (1080..1380): Mid-Video CTA (10,406 / 25,000 + Agni-5 Unlock Preview)
  S5_START: 1080,
  S5_END: 1380,
  // 6. 00:46 - 00:58 (1380..1740): Face-Off (10,406 vs 20,000+) & Day 5 File Cliffhanger
  S6_START: 1380,
  S6_END: 1740,
  // 7. 00:58 - 01:11 (1740..2130): Comment Bait ("KIS DESH KO BULAYEIN?") & JAI HIND! Close
  S7_START: 1740,
  S7_END: 2130,
} as const;

export const HERO_POS: readonly [number, number] = [-1.45, 0.25];
export const JASOOS_POS: readonly [number, number] = [2.25, 0.25]; // 3.70m from Hero, 2.55m from row 0
export const LAUNCHPAD_POS: readonly [number, number] = [6.4, -2.6];
export const AGNI5_POS: readonly [number, number] = [10.4, -5.8];
export const TANK_INDIA_POS: readonly [number, number] = [-6.2, -2.6];
export const WATCHTOWER_POS: readonly [number, number] = [-11.4, -10.8];
export const TIRANGA_POS: readonly [number, number] = [-7.8, -9.4];

// Enemy missile strike target directly behind Hero in Scene 1 (~4.4s / frame 132)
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

// USA Flags placed clearly behind China/Pakistan center-rear line with zero mountains in front
export const USA_FLAG_SPECS: ReadonlyArray<{ x: number; z: number; scale: number }> = [
  { x: -42, z: -170, scale: 2.8 },
  { x: 0, z: -164, scale: 3.4 },
  { x: 42, z: -170, scale: 2.8 },
  { x: -22, z: -192, scale: 3.0 },
  { x: 22, z: -192, scale: 3.0 },
];

// All background mountains placed FAR BEHIND the entire 20,935 enemy army (minZ ~ -421m) & USA forces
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
 * then smoothly flattens the central & enemy staging plain (`z <= -28`) so all 20,935 enemy
 * soldiers, 72 heavy artillery units, and USA flags have unobstructed camera sightlines.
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

/** Incoming enemy missile curve during Scene 1 (frames 88..134) with accelerating plunge arc. */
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

/** Golden Jasoos (@gumnaam_a_333) position: runs back from border in S3A (450..535), stands at JASOOS_POS after. */
export function jasoosPosAt(frame: number): [number, number] | null {
  if (frame < CUTS.S3_START) return null;
  if (frame < 535) {
    const u = easeInOutQuart((frame - CUTS.S3_START) / 85);
    return [lerp(-0.2, JASOOS_POS[0], u), lerp(-10.5, JASOOS_POS[1], u)];
  }
  return [JASOOS_POS[0], JASOOS_POS[1]];
}

/**
 * 10 Enemy Fighter Jets flying at high altitude (66m..78m, >= +26m above MAX_MOUNTAIN_PEAK_Y=40m)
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
  if (frame >= 780 && frame <= 1085) {
    const u = easeInOutCubic((frame - 780) / 305);
    return [lerp(56, -42, u) + off[0], 73.0 + Math.sin(u * Math.PI) * 3.0 + off[1], lerp(-215, -145, u) + off[2]];
  }
  if (frame >= 1380 && frame <= 1560) {
    const u = easeInOutCubic((frame - 1380) / 180);
    return [lerp(-35, 35, u) + off[0], 76.0 + Math.sin(u * Math.PI) * 2.5 + off[1], lerp(-200, -165, u) + off[2]];
  }
  return null;
}

/** Twin IAF Rafale fighter jets flying over India side in S6B & S7B (y = 48m..54m). */
export function rafaleLeadPosAt(frame: number): [number, number, number] | null {
  if (frame >= 1530 && frame <= 1625) {
    const u = easeInOutCubic((frame - 1530) / 95);
    return [lerp(-28, 28, u), 48.0 + Math.sin(u * Math.PI) * 3.2, lerp(-6, 18, u)];
  }
  if (frame >= 1980 && frame <= 2130) {
    const u = easeInOutCubic((frame - 1980) / 150);
    return [lerp(-32, 32, u), 50.0 + Math.sin(u * Math.PI) * 3.6, lerp(-8, 12, u)];
  }
  return null;
}

export function day4Camera(frame: number): CameraState {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const jx = JASOOS_POS[0];
  const jz = JASOOS_POS[1];

  // =========================================================================
  // SCENE 1 (0..180): Hook + Missile Strike
  //   1A (0..92): Clean Hero close-up (@indiakifauj), opening frames uncluttered
  //   1B (92..132): Pull back slightly & tilt up to catch incoming enemy missile behind Hero
  //   1C (132..180): Explosion directly behind Hero + heavy decaying camera shake
  // =========================================================================
  if (frame < CUTS.S2_START) {
    const hookShake = frame < 36 ? Math.pow(1 - frame / 36, 1.4) * 0.75 : 0;
    const blastShake =
      frame >= MISSILE_IMPACT_FRAME ? Math.pow(clamp(1 - (frame - MISSILE_IMPACT_FRAME) / 46, 0, 1), 1.35) * 1.8 : 0;
    const shake = Math.max(hookShake, blastShake);
    const sx = Math.sin(frame * 2.9) * 0.14 * shake;
    const sy = Math.cos(frame * 3.7) * 0.09 * shake;
    const sRoll = Math.sin(frame * 3.3) * 2.6 * shake;

    if (frame < 92) {
      const u = smooth(frame / 92);
      return {
        pos: [lerp(hx - 0.35, hx + 0.35, u) + sx, lerp(1.62, 1.54, u) + sy, lerp(hz + 2.55, hz + 2.25, u)],
        target: [hx, lerp(1.42, 1.48, u), hz],
        fov: lerp(48, 43, u),
        roll: sRoll,
      };
    }
    if (frame < MISSILE_IMPACT_FRAME) {
      const u = smooth((frame - 92) / (MISSILE_IMPACT_FRAME - 92));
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
  // SCENE 2 (180..450): 1 Lakh Threat / 20,000+ Rendered
  //   2A (180..270): Silky quartic whip-pan to enemy border framing front tanks, missiles & high-altitude jets
  //   2B (270..365): High wide pull-back revealing 20,000+ enemy sea + 20-30m grid + jets overhead
  //   2C (365..450): Sweeping aerial pan across enemy skyline with multiple jets & contrails
  // =========================================================================
  if (frame < CUTS.S3_START) {
    if (frame < 270) {
      const u = easeInOutQuart((frame - 180) / 90);
      return {
        pos: lerp3([-14.0, 14.0, 4.0], [16.0, 22.0, 2.0], u),
        target: lerp3([-4.0, 24.0, -76.0], [4.0, 26.0, -96.0], u),
        fov: lerp(64, 68, u),
        roll: lerp(-1.8, 1.0, u),
      };
    }
    if (frame < 365) {
      const u = easeInOutCubic((frame - 270) / 95);
      return {
        pos: lerp3([16.0, 22.0, 2.0], [-28.0, 42.0, 18.0], u),
        target: lerp3([4.0, 26.0, -96.0], [0.0, 22.0, -125.0], u),
        fov: lerp(68, 68, u),
        roll: lerp(1.0, 0, u),
      };
    }
    const u = easeInOutCubic((frame - 365) / 85);
    return {
      pos: lerp3([-28.0, 42.0, 18.0], [32.0, 28.0, -6.0], u),
      target: lerp3([0.0, 22.0, -125.0], [0.0, 26.0, -110.0], u),
      fov: lerp(68, 66, u),
      roll: lerp(0, -1.4, u),
    };
  }

  // =========================================================================
  // SCENE 3 (450..780): Golden Jasoos (@gumnaam_a_333) Entry
  //   3A (450..540): Quartic whip-pan back to India side watching @gumnaam_a_333 sprint across border
  //   3B (540..660): Clear close-up on @gumnaam_a_333 + secret dossier + Golden Jasoos badge
  //   3C (660..780): Smooth two-shot orbit framing @gumnaam_a_333 & Hero reacting to secret intel
  // =========================================================================
  if (frame < CUTS.S4_START) {
    const jp = jasoosPosAt(frame) ?? JASOOS_POS;
    const breatheX = Math.sin((frame - CUTS.S3_START) * 0.045) * 0.06;
    const breatheY = Math.cos((frame - CUTS.S3_START) * 0.06) * 0.04;
    if (frame < 540) {
      const u = easeInOutQuart((frame - 450) / 90);
      return {
        pos: lerp3([10.5, 4.8, -16.0], [jp[0] + 1.4, 1.85, jp[1] + 2.4], u),
        target: [jp[0], 1.38, jp[1]],
        fov: lerp(56, 46, u),
        roll: lerp(-1.5, 0, u),
      };
    }
    if (frame < 660) {
      const u = easeInOutCubic((frame - 540) / 120);
      return {
        pos: lerp3([jp[0] + 1.4, 1.85, jp[1] + 2.4], [jp[0] - 0.65, 1.92, jp[1] + 2.45], u).map((v, i) =>
          i === 0 ? v + breatheX : i === 1 ? v + breatheY : v
        ) as [number, number, number],
        target: lerp3([jp[0], 1.45, jp[1]], [jp[0], 2.08, jp[1]], u),
        fov: lerp(46, 42, u),
        roll: 0,
      };
    }
    const u = easeInOutCubic((frame - 660) / 120);
    return {
      pos: lerp3([jp[0] - 0.65, 1.92, jp[1] + 2.45], [0.4, 2.25, -4.6], u),
      target: lerp3([jp[0], 2.08, jp[1]], [0.35, 1.55, 0.25], u),
      fov: lerp(42, 54, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 4 (780..1080): America Reveal
  //   4A (780..870): Quartic pan to China + Pakistan line + USA flags & jets overhead
  //   4B (870..980): Continuous crane push to USA flags & THAAD defense batteries (zero snap)
  //   4C (980..1080): Sweeping upward anime reveal framing USA flags + defense grid + B-2 stealth bombers & jets
  // =========================================================================
  if (frame < CUTS.S5_START) {
    if (frame < 870) {
      const u = easeInOutQuart((frame - 780) / 90);
      return {
        pos: lerp3([-24.0, 18.0, 2.0], [18.0, 26.0, -38.0], u),
        target: lerp3([-4.0, 18.0, -82.0], [2.0, 22.0, -145.0], u),
        fov: lerp(62, 66, u),
        roll: lerp(-1.2, 0.6, u),
      };
    }
    if (frame < 980) {
      const u = easeInOutCubic((frame - 870) / 110);
      return {
        pos: lerp3([18.0, 26.0, -38.0], [-18.0, 28.0, -64.0], u),
        target: lerp3([2.0, 22.0, -145.0], [0.0, 24.0, -176.0], u),
        fov: lerp(66, 67, u),
        roll: lerp(0.6, 0, u),
      };
    }
    const u = easeInOutCubic((frame - 980) / 100);
    const b2 = b2BomberPosAt(0, frame) ?? [0, 74, -165];
    return {
      pos: lerp3([-18.0, 28.0, -64.0], [22.0, 32.0, -56.0], u),
      target: lerp3([0.0, 24.0, -176.0], [b2[0] * 0.2, 42.0, -168.0], u),
      fov: lerp(67, 68, u),
      roll: lerp(0, -1.0, u),
    };
  }

  // =========================================================================
  // SCENE 5 (1080..1380): Mid-Video CTA (10,406 / 25,000 + Agni-5 Unlock Preview)
  //   5A (1080..1205): Dynamic smooth push-in on Hero + 10,406 army behind him
  //   5B (1205..1285): Quartic whip-pan across Arjun tank & S-400 pad toward Agni-5
  //   5C (1285..1380): Dramatic low-to-high tilt along towering Agni-5 ICBM silhouette
  // =========================================================================
  if (frame < CUTS.S6_START) {
    const ax = AGNI5_POS[0];
    const az = AGNI5_POS[1];
    if (frame < 1205) {
      const u = easeInOutCubic((frame - 1080) / 125);
      return {
        pos: lerp3([hx + 0.6, 1.9, hz - 5.2], [hx - 0.35, 1.65, hz - 2.9], u),
        target: lerp3([hx, 1.5, hz + 6.0], [hx, 1.48, hz + 2.0], u),
        fov: lerp(54, 46, u),
        roll: 0,
      };
    }
    if (frame < 1285) {
      const u = easeInOutQuart((frame - 1205) / 80);
      return {
        pos: lerp3([hx - 0.35, 1.65, hz - 2.9], [ax - 4.2, 1.8, az + 6.2], u),
        target: lerp3([hx, 1.48, hz + 2.0], [ax, 2.2, az], u),
        fov: lerp(46, 50, u),
        roll: lerp(0, -1.2, u),
      };
    }
    const u = easeInOutCubic((frame - 1285) / 95);
    return {
      pos: lerp3([ax - 4.2, 1.8, az + 6.2], [ax + 3.2, 3.4, az + 5.8], u),
      target: lerp3([ax, 2.2, az], [ax, 5.6, az], u),
      fov: lerp(50, 45, u),
      roll: lerp(-1.2, 0, u),
    };
  }

  // =========================================================================
  // SCENE 6 (1380..1740): Face-Off & Cliffhanger
  //   6A (1380..1530): Epic high wide shot comparing India 10,406 vs 20,000+ enemy, USA flags & jets overhead
  //   6B (1530..1620): Sweeping track over lone India line + high Rafale flyover
  //   6C (1620..1740): Dark tense push-in on @gumnaam_a_333's Day 5 final secret file
  // =========================================================================
  if (frame < CUTS.S7_START) {
    if (frame < 1530) {
      const u = easeInOutCubic((frame - 1380) / 150);
      return {
        pos: lerp3([-26.0, 62.0, 118.0], [-12.0, 72.0, 148.0], u),
        target: lerp3([0.0, 18.0, -35.0], [0.0, 22.0, -55.0], u),
        fov: lerp(66, 68, u),
        roll: 0,
      };
    }
    if (frame < 1620) {
      const u = easeInOutCubic((frame - 1530) / 90);
      return {
        pos: lerp3([-12.0, 14.0, -12.0], [18.0, 28.0, -18.0], u),
        target: lerp3([0.0, 6.0, 18.0], [0.0, 8.0, 55.0], u),
        fov: lerp(56, 64, u),
        roll: lerp(-1.5, 1.0, u),
      };
    }
    const u = easeInOutQuart((frame - 1620) / 120);
    return {
      pos: lerp3([jx + 1.2, 2.1, jz + 4.4], [jx - 0.15, 1.65, jz + 2.2], u),
      target: lerp3([jx, 1.5, jz], [jx, 1.55, jz], u),
      fov: lerp(50, 38, u),
      roll: lerp(0, -1.4, u),
    };
  }

  // =========================================================================
  // SCENE 7 (1740..2130): Comment Bait & Close
  //   7A (1740..1950): Hero speaking/pointing close-up ("KIS DESH KO BULAYEIN?")
  //   7B (1950..2130): Final grand crane-up over Hero, @gumnaam_a_333, 10,406 army & Tiranga -> JAI HIND!
  // =========================================================================
  if (frame < 1950) {
    const u = easeInOutCubic((frame - 1740) / 210);
    const swayY = Math.sin((frame - 1740) * 0.05) * 0.04;
    return {
      pos: [lerp(hx + 1.3, hx - 1.1, u), lerp(1.75, 1.85, u) + swayY, lerp(hz - 3.9, hz - 3.5, u)],
      target: lerp3([hx, 1.48, hz + 3.0], [hx + 0.1, 1.52, hz + 6.0], u),
      fov: lerp(50, 46, u),
      roll: lerp(0.8, -0.8, u),
    };
  }
  const u = easeInOutCubic((frame - 1950) / (CUTS.S7_END - 1950));
  return {
    pos: lerp3([-8.5, 4.2, -13.5], [-20.0, 30.0, -38.0], u),
    target: lerp3([-2.0, 3.0, -2.0], [0.0, 4.0, 32.0], u),
    fov: lerp(54, 66, u),
    roll: 0,
  };
}
