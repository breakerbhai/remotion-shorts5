// CLEAN REBUILD: DAY 4 ("INDIA KI FAUJ - DAY 4")
// Audio-locked timeline (2160 frames @ 30fps = 72.00s), 23 dynamic tracking shots
// (2.80s - 3.50s per cut), Golden-Hour-to-Red-Storm lighting curve, and Hinglish subtitles.

export const DAY4_INDIA_WIDTH = 1080;
export const DAY4_INDIA_HEIGHT = 1920;
export const DAY4_INDIA_FPS = 30;
export const DAY4_INDIA_FRAMES = 2160;

export type Day4SceneId =
  | "hook_missile"
  | "enemy_border"
  | "golden_jasoos"
  | "three_powers"
  | "agni5_cta"
  | "standoff_secret"
  | "outro_poll";

export interface Day4SceneRange {
  id: Day4SceneId;
  label: string;
  startFrame: number;
  endFrame: number;
}

export const DAY4_SCENES: readonly Day4SceneRange[] = [
  { id: "hook_missile", label: "Scene 1: Hook + Missile Behind Hero", startFrame: 0, endFrame: 180 },
  { id: "enemy_border", label: "Scene 2: Enemy Border Line", startFrame: 180, endFrame: 450 },
  { id: "golden_jasoos", label: "Scene 3: Golden Jasoos", startFrame: 450, endFrame: 858 },
  { id: "three_powers", label: "Scene 4: 3 Enemy Powers + B-2", startFrame: 858, endFrame: 1113 },
  { id: "agni5_cta", label: "Scene 5: Agni-5 & CTA", startFrame: 1113, endFrame: 1390 },
  { id: "standoff_secret", label: "Scene 6: Standoff & Secret File", startFrame: 1390, endFrame: 1764 },
  { id: "outro_poll", label: "Scene 7: Outro & Poll", startFrame: 1764, endFrame: 2160 },
];

export interface Day4CameraShot {
  id: string;
  scene: Day4SceneId;
  startFrame: number;
  endFrame: number;
  posStart: [number, number, number];
  posEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  fovStart: number;
  fovEnd: number;
  roll?: number;
}

export const DAY4_SHOTS: readonly Day4CameraShot[] = [
  // Scene 1 (0..180): Hook + Missile Behind Hero (Hero at [0, 5.5])
  {
    id: "s1_hero_alert",
    scene: "hook_missile",
    startFrame: 0,
    endFrame: 90,
    posStart: [1.1, 1.56, 10.6],
    posEnd: [0.4, 1.5, 9.5],
    lookStart: [0.0, 1.38, 5.5],
    lookEnd: [0.0, 1.4, 5.5],
    fovStart: 44,
    fovEnd: 42,
  },
  {
    id: "s1_missile_boom",
    scene: "hook_missile",
    startFrame: 90,
    endFrame: 180,
    posStart: [-1.1, 1.3, 10.2],
    posEnd: [0.7, 1.45, 9.8],
    lookStart: [-0.2, 1.45, 4.2],
    lookEnd: [-0.4, 1.65, 3.2],
    fovStart: 46,
    fovEnd: 50,
    roll: -0.025,
  },

  // Scene 2 (180..450): Enemy Border Line (Camera strictly clear of fence posts/wires)
  {
    id: "s2_enemy_frontline",
    scene: "enemy_border",
    startFrame: 180,
    endFrame: 275,
    posStart: [-8.0, 1.68, -11.9],
    posEnd: [7.5, 1.72, -14.07],
    lookStart: [-6.5, 1.32, -15.2],
    lookEnd: [7.5, 1.35, -17.3],
    fovStart: 50,
    fovEnd: 50,
  },
  {
    id: "s2_tanks_missiles_tilt",
    scene: "enemy_border",
    startFrame: 275,
    endFrame: 365,
    posStart: [6.0, 3.4, -12.6],
    posEnd: [0.0, 7.2, -9.8],
    lookStart: [1.5, 2.0, -24.5],
    lookEnd: [0.0, 4.5, -37.0],
    fovStart: 46,
    fovEnd: 50,
  },
  {
    id: "s2_jets_sky",
    scene: "enemy_border",
    startFrame: 365,
    endFrame: 450,
    posStart: [-3.8, 3.8, -10.8],
    posEnd: [2.8, 6.4, -13.6],
    lookStart: [-1.0, 10.2, -28.0],
    lookEnd: [0.0, 11.4, -34.0],
    fovStart: 50,
    fovEnd: 54,
  },

  // Scene 3 (450..858): Golden Jasoos (@gumnaam_a_333 at [2.35, 2.0])
  {
    id: "s3_jasoos_closeup",
    scene: "golden_jasoos",
    startFrame: 450,
    endFrame: 555,
    posStart: [3.2, 1.48, 7.0],
    posEnd: [2.35, 1.44, 6.35],
    lookStart: [2.35, 1.3, 2.0],
    lookEnd: [2.35, 1.32, 2.0],
    fovStart: 46,
    fovEnd: 44,
  },
  {
    id: "s3_jasoos_sprint",
    scene: "golden_jasoos",
    startFrame: 555,
    endFrame: 660,
    posStart: [4.6, 1.54, 6.4],
    posEnd: [1.6, 1.48, 6.8],
    lookStart: [2.35, 1.3, 2.0],
    lookEnd: [2.35, 1.32, 2.0],
    fovStart: 46,
    fovEnd: 45,
  },
  {
    id: "s3_intel_handoff",
    scene: "golden_jasoos",
    startFrame: 660,
    endFrame: 760,
    posStart: [1.3, 1.58, 12.2],
    posEnd: [1.15, 1.54, 11.4],
    lookStart: [1.15, 1.34, 3.8],
    lookEnd: [1.15, 1.34, 3.8],
    fovStart: 50,
    fovEnd: 48,
  },
  {
    id: "s3_hero_crimson_fury",
    scene: "golden_jasoos",
    startFrame: 760,
    endFrame: 858,
    posStart: [-1.1, 1.34, 10.4],
    posEnd: [0.3, 1.4, 9.8],
    lookStart: [0.0, 1.36, 5.5],
    lookEnd: [0.0, 1.38, 5.5],
    fovStart: 45,
    fovEnd: 42,
    roll: 0.02,
  },

  // Scene 4 (858..1113): 3 Enemy Powers (China + Pakistan + USA + B-2 Bomber)
  {
    id: "s4_three_flags_arc",
    scene: "three_powers",
    startFrame: 858,
    endFrame: 943,
    posStart: [-11.5, 8.6, -14.2],
    posEnd: [3.5, 10.6, -17.5],
    lookStart: [-2.0, 6.4, -43.0],
    lookEnd: [1.5, 6.8, -43.0],
    fovStart: 48,
    fovEnd: 46,
  },
  {
    id: "s4_b2_bomber_overhead",
    scene: "three_powers",
    startFrame: 943,
    endFrame: 1028,
    posStart: [5.5, 12.6, -21.5],
    posEnd: [-4.5, 13.6, -21.0],
    lookStart: [-3.5, 15.8, -38.5],
    lookEnd: [3.0, 16.1, -34.0],
    fovStart: 48,
    fovEnd: 46,
    roll: -0.03,
  },
  {
    id: "s4_enemy_power_sweep",
    scene: "three_powers",
    startFrame: 1028,
    endFrame: 1113,
    posStart: [-8.8, 6.2, -9.8],
    posEnd: [7.6, 3.8, -10.4],
    lookStart: [-1.0, 3.1, -34.0],
    lookEnd: [1.2, 3.6, -37.5],
    fovStart: 46,
    fovEnd: 48,
  },

  // Scene 5 (1113..1390): Agni-5 Full-Body Reveal & CTA (15,000 / 25,000)
  {
    id: "s5_india_army_rally",
    scene: "agni5_cta",
    startFrame: 1113,
    endFrame: 1205,
    posStart: [8.5, 2.2, 14.5],
    posEnd: [-4.5, 2.5, 13.8],
    lookStart: [0.0, 1.5, 2.5],
    lookEnd: [-1.2, 1.55, 2.0],
    fovStart: 46,
    fovEnd: 44,
  },
  {
    id: "s5_agni5_crane",
    scene: "agni5_cta",
    startFrame: 1205,
    endFrame: 1297,
    posStart: [1.5, 2.4, 21.0],
    posEnd: [-1.5, 4.2, 22.0],
    lookStart: [-5.8, 5.6, -2.2],
    lookEnd: [-5.8, 5.9, -2.2],
    fovStart: 50,
    fovEnd: 52,
  },
  {
    id: "s5_cta_hero_agni",
    scene: "agni5_cta",
    startFrame: 1297,
    endFrame: 1390,
    posStart: [2.8, 2.2, 22.2],
    posEnd: [0.5, 2.4, 23.6],
    lookStart: [-3.4, 5.5, -1.5],
    lookEnd: [-3.6, 5.6, -1.8],
    fovStart: 52,
    fovEnd: 50,
  },

  // Scene 6 (1390..1764): Standoff & Cliffhanger (? Secret File)
  {
    id: "s6_wide_standoff",
    scene: "standoff_secret",
    startFrame: 1390,
    endFrame: 1495,
    posStart: [17.2, 7.2, 7.5],
    posEnd: [14.4, 7.6, -2.5],
    lookStart: [0.0, 1.9, -11.0],
    lookEnd: [0.0, 2.1, -13.5],
    fovStart: 52,
    fovEnd: 54,
  },
  {
    id: "s6_hero_alone",
    scene: "standoff_secret",
    startFrame: 1495,
    endFrame: 1595,
    posStart: [1.4, 1.42, 10.6],
    posEnd: [-1.1, 1.44, 10.0],
    lookStart: [0.0, 1.38, 5.5],
    lookEnd: [0.0, 1.4, 5.5],
    fovStart: 44,
    fovEnd: 42,
  },
  {
    id: "s6_secret_file_push",
    scene: "standoff_secret",
    startFrame: 1595,
    endFrame: 1680,
    posStart: [0.8, 1.66, 7.2],
    posEnd: [2.0, 1.54, 6.2],
    lookStart: [2.2, 1.35, 2.1],
    lookEnd: [2.2, 1.35, 2.15],
    fovStart: 44,
    fovEnd: 40,
  },
  {
    id: "s6_question_closeup",
    scene: "standoff_secret",
    startFrame: 1680,
    endFrame: 1764,
    posStart: [2.8, 1.4, 5.2],
    posEnd: [2.15, 1.35, 4.4],
    lookStart: [2.0, 1.28, 2.35],
    lookEnd: [2.0, 1.26, 2.35],
    fovStart: 38,
    fovEnd: 35,
  },

  // Scene 7 (1764..2160): Outro & Poll + JAI HIND! (Hero strictly inside safe zone)
  {
    id: "s7_rafale_flyover",
    scene: "outro_poll",
    startFrame: 1764,
    endFrame: 1865,
    posStart: [1.0, 1.65, 12.2],
    posEnd: [1.8, 1.95, 14.0],
    lookStart: [0.0, 1.95, 5.5],
    lookEnd: [0.0, 2.35, 4.5],
    fovStart: 48,
    fovEnd: 52,
  },
  {
    id: "s7_poll_formation",
    scene: "outro_poll",
    startFrame: 1865,
    endFrame: 1970,
    posStart: [-4.0, 2.3, 13.0],
    posEnd: [4.0, 2.4, 12.8],
    lookStart: [0.0, 1.55, 4.5],
    lookEnd: [0.0, 1.6, 4.5],
    fovStart: 48,
    fovEnd: 47,
  },
  {
    id: "s7_salute_ridge",
    scene: "outro_poll",
    startFrame: 1970,
    endFrame: 2065,
    posStart: [3.2, 1.48, 11.8],
    posEnd: [-2.4, 1.52, 11.6],
    lookStart: [0.35, 1.38, 5.0],
    lookEnd: [0.35, 1.4, 5.0],
    fovStart: 46,
    fovEnd: 45,
  },
  {
    id: "s7_jai_hind_finale",
    scene: "outro_poll",
    startFrame: 2065,
    endFrame: 2160,
    posStart: [0.0, 1.65, 11.2],
    posEnd: [0.0, 2.45, 14.6],
    lookStart: [0.0, 1.55, 5.0],
    lookEnd: [0.0, 1.65, 4.5],
    fovStart: 46,
    fovEnd: 48,
  },
];

export interface Day4CameraState {
  shotId: string;
  scene: Day4SceneId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  shake: [number, number, number];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function getDay4Scene(frame: number): Day4SceneRange {
  const f = clamp(frame, 0, DAY4_INDIA_FRAMES - 1);
  for (const s of DAY4_SCENES) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY4_SCENES[DAY4_SCENES.length - 1];
}

export function getDay4Shot(frame: number): Day4CameraShot {
  const f = clamp(frame, 0, DAY4_INDIA_FRAMES - 1);
  for (const sh of DAY4_SHOTS) {
    if (f >= sh.startFrame && f < sh.endFrame) return sh;
  }
  return DAY4_SHOTS[DAY4_SHOTS.length - 1];
}

/**
 * Brand-new dynamic tracking camera for Day 4.
 * Changes angle every 2.80s - 3.50s and applies sharp detonation shake in Scene 1.
 */
export function day4Camera(frame: number): Day4CameraState {
  const f = clamp(frame, 0, DAY4_INDIA_FRAMES - 1);
  const sh = getDay4Shot(f);
  const rawT = (f - sh.startFrame) / Math.max(1, sh.endFrame - sh.startFrame);
  const t = easeInOutCubic(clamp(rawT, 0, 1));

  // Crisp explosion shake at f = 132..162 (t = 4.4s missile blast behind hero)
  let shakeX = 0;
  let shakeY = 0;
  let shakeZ = 0;
  if (f >= 131 && f <= 162) {
    const dt = (f - 131) / 31;
    const amp = Math.exp(-dt * 4.5) * 0.24;
    shakeX = Math.sin(f * 2.9) * amp;
    shakeY = Math.cos(f * 3.7) * amp * 0.85;
    shakeZ = Math.sin(f * 4.3) * amp * 0.5;
  }

  return {
    shotId: sh.id,
    scene: sh.scene,
    position: [
      lerp(sh.posStart[0], sh.posEnd[0], t) + shakeX,
      lerp(sh.posStart[1], sh.posEnd[1], t) + shakeY,
      lerp(sh.posStart[2], sh.posEnd[2], t) + shakeZ,
    ],
    lookAt: [
      lerp(sh.lookStart[0], sh.lookEnd[0], t) + shakeX * 0.35,
      lerp(sh.lookStart[1], sh.lookEnd[1], t) + shakeY * 0.35,
      lerp(sh.lookStart[2], sh.lookEnd[2], t),
    ],
    fov: lerp(sh.fovStart, sh.fovEnd, t),
    roll: (sh.roll ?? 0) * Math.sin(rawT * Math.PI),
    shake: [shakeX, shakeY, shakeZ],
  };
}

export interface Day4LightingState {
  skyTop: string;
  skyHorizon: string;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  indiaAmberColor: string;
  indiaAmberIntensity: number;
  enemyCrimsonColor: string;
  enemyCrimsonIntensity: number;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  stormLevel: number; // 0 = golden-hour dusk, 1 = deep red storm
}

/**
 * High-contrast Golden-Hour Daylight-Dusk to Red-Storm lighting progression.
 * Keeps foreground characters razor sharp (fog starts >= 58m away).
 */
export function getDay4Lighting(frame: number): Day4LightingState {
  const f = clamp(frame, 0, DAY4_INDIA_FRAMES - 1);
  let stormLevel = 0.2;
  if (f < 180) {
    stormLevel = lerp(0.18, 0.45, f / 180);
  } else if (f < 450) {
    stormLevel = lerp(0.45, 0.72, (f - 180) / 270);
  } else if (f < 858) {
    stormLevel = lerp(0.48, 0.76, (f - 450) / 408);
  } else if (f < 1113) {
    stormLevel = lerp(0.76, 0.96, (f - 858) / 255);
  } else if (f < 1390) {
    stormLevel = lerp(0.65, 0.28, (f - 1113) / 277);
  } else if (f < 1764) {
    stormLevel = lerp(0.7, 0.88, (f - 1390) / 374);
  } else {
    stormLevel = lerp(0.65, 0.14, (f - 1764) / 396);
  }

  return {
    skyTop: stormLevel > 0.68 ? "#32141C" : "#3A4E6C",
    skyHorizon: stormLevel > 0.68 ? "#B83B28" : "#F3A952",
    sunColor: stormLevel > 0.7 ? "#FFD08A" : "#FFE0A3",
    sunIntensity: lerp(3.4, 2.75, stormLevel),
    sunPosition: [-26, 22, 24],
    indiaAmberColor: "#FF9E33",
    indiaAmberIntensity: lerp(2.6, 1.8, stormLevel),
    enemyCrimsonColor: "#EF233C",
    enemyCrimsonIntensity: lerp(1.5, 3.3, stormLevel),
    ambientIntensity: 0.72,
    fogColor: stormLevel > 0.68 ? "#6E2326" : "#C98D59",
    fogNear: 60,
    fogFar: 185,
    stormLevel,
  };
}

export interface Day4SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "alert" | "gold" | "crimson" | "hero";
}

export const DAY4_SUBTITLES: readonly Day4SubtitleCue[] = [
  { startFrame: 0, endFrame: 48, text: "EMERGENCY! EMERGENCY!", emphasis: "alert" },
  { startFrame: 60, endFrame: 168, text: "Border par is waqt sabse bada khatra mandra raha hai!", emphasis: "alert" },
  { startFrame: 182, endFrame: 290, text: "Dushman ki taraf 1,00,000 JAWAAN aa chuke hain!", emphasis: "crimson" },
  { startFrame: 296, endFrame: 362, text: "Unke peeche bade-bade MISSILES khade hain,", emphasis: "crimson" },
  { startFrame: 366, endFrame: 444, text: "aur aasmaan mein FIGHTER JETS ghoom rahe hain!", emphasis: "crimson" },
  { startFrame: 452, endFrame: 480, text: "LEKIN RUKO!", emphasis: "gold" },
  { startFrame: 482, endFrame: 708, text: "Hamara GOLDEN JASOOS @gumnaam_a_333 jaan bacha kar lauta hai!", emphasis: "gold" },
  { startFrame: 716, endFrame: 774, text: "Woh jo SECRET KHABAR laaya hai...", emphasis: "gold" },
  { startFrame: 776, endFrame: 858, text: "...har Indian ka KHOON KHAUL UTHEGA!", emphasis: "alert" },
  { startFrame: 864, endFrame: 932, text: "China aur Pakistan ke peeche...", emphasis: "crimson" },
  { startFrame: 934, endFrame: 988, text: "...ab seedha AMERICA aa raha hai!", emphasis: "crimson" },
  { startFrame: 992, endFrame: 1110, text: "Duniya ki No.1 Army aur khatarnaak Defense System!", emphasis: "crimson" },
  { startFrame: 1114, endFrame: 1212, text: "Jaldi se FOLLOW karo aur FAUJ mein judo!", emphasis: "hero" },
  { startFrame: 1218, endFrame: 1388, text: "25,000 poore hote hi UNLOCK hoga AGNI-5!", emphasis: "hero" },
  { startFrame: 1392, endFrame: 1506, text: "Saamne hain 1 LAKH dushman aur 3 badi taakatein...", emphasis: "crimson" },
  { startFrame: 1536, endFrame: 1584, text: "Aur hum khade hain AKELE.", emphasis: "hero" },
  { startFrame: 1592, endFrame: 1758, text: "Par @gumnaam_a_333 ki file mein ek AAKHIRI RAAZ baaki hai!", emphasis: "gold" },
  { startFrame: 1764, endFrame: 1820, text: "Jawaano, ab AAP hi faisla karo!", emphasis: "hero" },
  { startFrame: 1826, endFrame: 1888, text: "Kya Bharat kisi dost desh ko bulaye?", emphasis: "hero" },
  { startFrame: 1894, endFrame: 1978, text: "Ya hum Indians AKELE hi in par bhari hain?", emphasis: "hero" },
  { startFrame: 1984, endFrame: 2064, text: "Apna jawab abhi COMMENT mein likho!", emphasis: "gold" },
  { startFrame: 2068, endFrame: 2152, text: "JAI HIND!", emphasis: "hero" },
];

export function getActiveSubtitle(frame: number): Day4SubtitleCue | null {
  for (const cue of DAY4_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}
