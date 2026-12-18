// Timeline, scene cuts, continuous L-to-R camera rig & locked face targeting for Day2IndiaKiFauj
export const DAY2_INDIA_FPS = 30;
export const DAY2_INDIA_FRAMES = 1800; // Matches 59.95s voiceover public/audio/day2_india_ki_fauj.mp3
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  S1_START: 0,      // 0:00.0 - Pakistan soldier taunt ("11,900 logon ne... sirf 105!")
  S1_END: 318,      // 0:10.6
  S2_START: 318,    // 0:10.6 - China soldier taunt ("Aur ye log humse jeetenge?")
  S2_END: 582,      // 0:19.4
  S3_START: 582,    // 0:19.4 - Hero emotional ("Mujhe laga tha ki main akela hoon...")
  S3_PROUD: 665,    // 0:22.2 - Hero turns proud ("Lekin aaj mere 105 asli bhai...")
  S3_TANK: 735,     // 0:24.5 - First Heavy Battle Tank rolls into position
  S3_END: 924,      // 0:30.8
  S4_START: 924,    // 0:30.8 - Phase A: Hero salute + 11 named squadmates pop-up
  S4_PHASE_B: 1200, // 0:40.0 - Phase B: Camera rises to bird's-eye + 105 handles cascade
  S4_END: 1392,     // 0:46.4
  S5_START: 1392,   // 0:46.4 - Elevated Finale: Full Tank + Fighter Jet + CTA
  S5_END: 1800,     // 1:00.0
} as const;

export const PAK_TAUNT_POS: readonly [number, number] = [-2.35, -16.6];
export const CHINA_TAUNT_POS: readonly [number, number] = [2.45, -16.6];
export const HERO_POS: readonly [number, number] = [-1.35, 1.1];
export const TANK_REST_POS: readonly [number, number] = [2.15, -2.55];

export interface SquadSpawnSlot {
  username: string;
  x: number;
  z: number;
  spawnFrame: number;
  loadout: "rifle" | "flag" | "shield_grenade";
  brow: "proud" | "angry";
}

// 11 main named Day 2 squadmates standing cleanly on clear ground on BOTH sides of Hero
export const SQUAD_SPAWNS: readonly SquadSpawnSlot[] = [
  { username: "@jeet_rider_", x: -2.95, z: 1.55, spawnFrame: 966, loadout: "flag", brow: "proud" },
  { username: "@Rohit Vaishno", x: 0.35, z: 1.55, spawnFrame: 986, loadout: "rifle", brow: "proud" },
  { username: "@Gourav", x: -3.65, z: 0.05, spawnFrame: 1006, loadout: "shield_grenade", brow: "proud" },
  { username: "@Bhavesh 11", x: 1.45, z: 0.45, spawnFrame: 1026, loadout: "flag", brow: "proud" },
  { username: "@Isua Yadav", x: -2.25, z: -0.85, spawnFrame: 1046, loadout: "rifle", brow: "angry" },
  { username: "@archna_yadav_5555", x: -0.25, z: -0.85, spawnFrame: 1066, loadout: "shield_grenade", brow: "proud" },
  { username: "@suman devi", x: -3.75, z: 1.85, spawnFrame: 1086, loadout: "rifle", brow: "proud" },
  { username: "@itc_Arpita_550", x: 2.45, z: 2.05, spawnFrame: 1106, loadout: "flag", brow: "proud" },
  { username: "@single lion", x: -3.25, z: 3.15, spawnFrame: 1126, loadout: "shield_grenade", brow: "angry" },
  { username: "@nx_rudra_04", x: 1.15, z: 3.05, spawnFrame: 1146, loadout: "rifle", brow: "proud" },
  { username: "@Rohit Verma", x: -1.15, z: 3.35, spawnFrame: 1166, loadout: "flag", brow: "proud" },
];

export interface CameraState {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function day2Camera(frame: number): CameraState {
  // Scene 1 (0..318): Unobstructed medium shot PAST the fence, locked on laughing Pakistan soldier + Pakistan flag behind, subtle L-to-R drift, ZERO shake
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / (CUTS.S1_END - CUTS.S1_START));
    return {
      pos: lerp3([-3.25, 2.05, -13.25], [-1.55, 2.02, -13.45], u),
      target: lerp3([PAK_TAUNT_POS[0] - 0.1, 1.58, PAK_TAUNT_POS[1]], [PAK_TAUNT_POS[0] + 0.1, 1.58, PAK_TAUNT_POS[1]], u),
      fov: 48,
      roll: 0,
    };
  }

  // Scene 2 (318..582): Smooth glide right across enemy line to arrogant China soldier + China flagpole behind, clean headroom
  if (frame < CUTS.S3_START) {
    const dt = frame - CUTS.S2_START;
    const glide = smooth(dt / 32);
    const drift = smooth(Math.max(0, dt - 32) / (CUTS.S2_END - CUTS.S2_START - 32));
    if (dt < 32) {
      return {
        pos: lerp3([-1.55, 2.02, -13.45], [1.65, 2.02, -13.55], glide),
        target: lerp3([PAK_TAUNT_POS[0] + 0.1, 1.58, PAK_TAUNT_POS[1]], [CHINA_TAUNT_POS[0] - 0.08, 1.58, CHINA_TAUNT_POS[1]], glide),
        fov: 48,
        roll: 0,
      };
    }
    return {
      pos: lerp3([1.65, 2.02, -13.55], [3.25, 1.98, -13.72], drift),
      target: lerp3([CHINA_TAUNT_POS[0] - 0.08, 1.58, CHINA_TAUNT_POS[1]], [CHINA_TAUNT_POS[0] + 0.1, 1.58, CHINA_TAUNT_POS[1]], drift),
      fov: 48,
      roll: 0,
    };
  }

  // Scene 3 (582..924): Sweep back across barbed wire to lone Hero -> emotional to proud -> pull back as Tank rolls in
  if (frame < CUTS.S4_START) {
    const dt = frame - CUTS.S3_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([3.25, 1.98, -13.72], [-2.85, 1.52, 4.75], w),
        target: lerp3([CHINA_TAUNT_POS[0] + 0.1, 1.58, CHINA_TAUNT_POS[1]], [HERO_POS[0], 1.58, HERO_POS[1]], w),
        fov: lerp(52, 48, w),
        roll: 0,
      };
    }
    if (frame < CUTS.S3_TANK) {
      const u = smooth((frame - (CUTS.S3_START + 26)) / (CUTS.S3_TANK - (CUTS.S3_START + 26)));
      return {
        pos: lerp3([-2.85, 1.52, 4.75], [-1.35, 1.56, 4.65], u),
        target: lerp3([HERO_POS[0], 1.58, HERO_POS[1]], [HERO_POS[0] + 0.15, 1.60, HERO_POS[1]], u),
        fov: 48,
        roll: 0,
      };
    }
    // Tank rolls in behind Hero: pull back smoothly while continuing L-to-R drift to frame both Hero + full Tank
    const tu = smooth((frame - CUTS.S3_TANK) / (CUTS.S3_END - CUTS.S3_TANK));
    return {
      pos: lerp3([-1.35, 1.56, 4.65], [0.55, 2.85, 10.8], tu),
      target: lerp3([HERO_POS[0] + 0.15, 1.60, HERO_POS[1]], [0.35, 1.55, -0.65], tu),
      fov: lerp(48, 55, tu),
      roll: 0,
    };
  }

  // Scene 4 (924..1392): Phase A Hero salute & squad pop-up -> Phase B smooth rise to high-angle bird's-eye view
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_PHASE_B) {
      const u = smooth((frame - CUTS.S4_START) / (CUTS.S4_PHASE_B - CUTS.S4_START));
      return {
        pos: lerp3([-2.15, 3.25, 13.8], [0.15, 3.55, 14.4], u),
        target: lerp3([-1.05, 1.45, 0.85], [-0.85, 1.45, 0.55], u),
        fov: 56,
        roll: 0,
      };
    }
    // Phase B: Smoothly elevate UP into wide high-angle bird's-eye view over Indian ranks
    const u = smooth((frame - CUTS.S4_PHASE_B) / (CUTS.S4_END - CUTS.S4_PHASE_B));
    return {
      pos: lerp3([0.15, 3.55, 14.4], [-1.35, 8.6, 14.8], u),
      target: lerp3([-0.85, 1.45, 0.55], [-0.35, 1.25, -2.4], u),
      fov: 56,
      roll: 0,
    };
  }

  // Scene 5 (1392..1800): Elevated 3/4 bird's-eye wide L-to-R sweep framing FULL Tank + Squad + Sky Fighter Jet
  const u = smooth((frame - CUTS.S5_START) / (CUTS.S5_END - CUTS.S5_START));
  return {
    pos: lerp3([-1.35, 8.6, 14.8], [3.65, 7.6, 16.4], u),
    target: lerp3([-0.35, 1.25, -2.4], [0.55, 2.35, -3.8], u),
    fov: 56,
    roll: 0,
  };
}
