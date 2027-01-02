// 10-Scene Timeline & Continuous Dynamic Camera Choreography for Day3IndiaKiFauj
// (1080x1920, 30fps, 1446 frames = 48.2s exact) synced to supplied 48.2s voiceover:
// public/audio/day3_india_ki_fauj_kali5000.mp3
export const DAY3_INDIA_FPS = 30;
export const DAY3_INDIA_FRAMES = 1446;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  // SCENE 01 — 00:00–00:04 | EMERGENCY OPENING ("Are! America ne ye kya kar diya...")
  S1_START: 0,
  S1_END: 120,
  // SCENE 02 — 00:04–00:09 | ENEMY FORCE ("...missile aur drone launch... Mere jawanon! Dushman ka hamla...")
  S2_START: 120,
  S2_END: 270,
  // SCENE 03 — 00:09–00:14 | S-400 DEFENCE ("Sabhi defence unit... koi bhi drone/missile... S-400 ko active...")
  S3_START: 270,
  S3_END: 420,
  // SCENE 04 — 00:14–00:19 | MISSILE ACTION ("S-400 ko active kar do! Ek bhi missile bachkar nahi...")
  S4_START: 420,
  S4_END: 570,
  // SCENE 05 — 00:19–00:24 | KALI 5000 REVEAL ("Hamare paas aane wala hai KALI 5000!")
  S5_START: 570,
  S5_END: 720,
  // SCENE 06 — 00:24–00:29 | INDIAN JAWANS ("Futuristic laser weapon! Seedha laser attack!" — front row close-ups)
  S6_START: 720,
  S6_END: 870,
  // SCENE 07 — 00:29–00:34 | MASSIVE ARMY FORMATION ("Abhi tak hamare saath 37,000 jawan...")
  S7_START: 870,
  S7_END: 1020,
  // SCENE 08 — 00:34–00:39 | 40,000 TARGET ("Jab hamare 40,000 jawan pure honge, KALI 5000 unlock!")
  S8_START: 1020,
  S8_END: 1170,
  // SCENE 09 — 00:39–00:44 | JAWANS AND ENGAGEMENT ("Follow karo, apna naam comment karo, share karo!")
  S9_START: 1170,
  S9_END: 1320,
  // SCENE 10 — 00:44–00:48.2 | FINAL ARMY SHOT ("Jai Hind! Bharat Mata Ki Jai!")
  S10_START: 1320,
  S10_END: 1446,
} as const;

export const HERO_POS: readonly [number, number] = [-1.45, 0.75];
export const LAUNCHPAD_POS: readonly [number, number] = [5.4, -2.2];
export const AGNI5_POS: readonly [number, number] = [9.2, -5.6];
export const TANK_INDIA_POS: readonly [number, number] = [-5.8, -2.4];
export const WATCHTOWER_POS: readonly [number, number] = [-11.4, -10.8];
export const TIRANGA_POS: readonly [number, number] = [-7.8, -9.4];

// Expanded enemy armored column (6 hostile tanks along zero-line & far ridge)
export const ENEMY_TANK_POSITIONS: ReadonlyArray<{
  kind: "pakistan" | "china";
  x: number;
  zStart: number;
  zEnd: number;
  unitNumber: string;
}> = [
  { kind: "pakistan", x: -24.0, zStart: -33.0, zEnd: -25.0, unitNumber: "PK-03" },
  { kind: "pakistan", x: -12.2, zStart: -31.0, zEnd: -23.5, unitNumber: "PK-02" },
  { kind: "pakistan", x: -3.4, zStart: -28.0, zEnd: -22.2, unitNumber: "PK-01" },
  { kind: "china", x: 3.4, zStart: -28.5, zEnd: -22.8, unitNumber: "CN-01" },
  { kind: "china", x: 12.6, zStart: -31.5, zEnd: -23.8, unitNumber: "CN-02" },
  { kind: "china", x: 24.5, zStart: -33.5, zEnd: -25.5, unitNumber: "CN-03" },
];

export const ENEMY_PAK_TANK_POS: readonly [number, number] = [-3.4, -22.2];
export const ENEMY_CHINA_TANK_POS: readonly [number, number] = [3.4, -22.8];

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

/** Deterministic flight curve for the twin IAF Rafale fighter jets (Scene 4 & Scene 10). */
export function rafaleLeadPosAt(frame: number): [number, number, number] | null {
  if (frame >= 490 && frame <= 570) {
    const u = clamp((frame - 490) / 80, 0, 1);
    return [lerp(-20, 20, u), 10.4 + Math.sin(u * Math.PI) * 1.6, lerp(-18, 4, u)];
  }
  if (frame >= 1335 && frame <= 1446) {
    const u = clamp((frame - 1335) / 111, 0, 1);
    return [lerp(-22, 22, u), 12.6 + Math.sin(u * Math.PI) * 1.8, lerp(-8, -18, u)];
  }
  return null;
}

/** Deterministic stealth glide for existing B-2 Spirit Bomber (Scene 2 / Scene 5 atmosphere). */
export function b2BomberPosAt(frame: number): [number, number, number] | null {
  if (frame < 575 || frame > 720) return null;
  const u = clamp((frame - 575) / (720 - 575), 0, 1);
  return [lerp(18.0, -16.0, u), 14.5 + Math.sin(u * Math.PI) * 0.9, lerp(-38.0, -26.0, u)];
}

export function day3Camera(frame: number): CameraState {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];
  const lpx = LAUNCHPAD_POS[0];
  const lpz = LAUNCHPAD_POS[1];
  const ax = AGNI5_POS[0];
  const az = AGNI5_POS[1];

  // =========================================================================
  // SCENE 01 (0..120 | 00:00–00:04): EMERGENCY OPENING
  // Aerial establishing dive rushing into the battlefield with enemy jets & missiles
  // =========================================================================
  if (frame < CUTS.S2_START) {
    const burst = frame < 28 ? Math.pow(1 - frame / 28, 1.35) : frame >= 56 && frame < 78 ? Math.pow(1 - (frame - 56) / 22, 1.4) : 0;
    const sx = Math.sin(frame * 2.7) * 0.14 * burst;
    const sRoll = Math.sin(frame * 3.1) * 2.1 * burst;

    if (frame < 62) {
      const u = smooth(frame / 62);
      return {
        pos: [
          lerp(-18.0, -2.8, u) + sx,
          lerp(22.5, 4.6, u),
          lerp(20.0, 9.2, u),
        ],
        target: lerp3([0.0, 3.0, -22.0], [0.0, 2.2, -10.0], u),
        fov: lerp(64, 54, u),
        roll: sRoll,
      };
    }
    const u = smooth((frame - 62) / 58);
    return {
      pos: [
        lerp(-2.8, hx + 0.6, u) + sx,
        lerp(4.6, 1.85, u),
        lerp(9.2, hz + 4.4, u),
      ],
      target: lerp3([0.0, 2.2, -10.0], [hx, 1.48, hz], u),
      fov: lerp(54, 48, u),
      roll: sRoll,
    };
  }

  // =========================================================================
  // SCENE 02 (120..270 | 00:04–00:09): ENEMY FORCE
  // Smooth cinematic descent framing 6 enemy tanks, 280 infantry, 5 jets & Indian line
  // =========================================================================
  if (frame < CUTS.S3_START) {
    if (frame < 195) {
      const u = smooth((frame - 120) / 75);
      return {
        pos: lerp3([-14.5, 9.8, 2.5], [10.5, 6.2, -7.5], u),
        target: lerp3([-4.0, 2.6, -26.0], [0.0, 2.8, -28.0], u),
        fov: lerp(58, 56, u),
        roll: lerp(-1.2, 0.8, u),
      };
    }
    const u = smooth((frame - 195) / 75);
    return {
      pos: lerp3([10.5, 6.2, -7.5], [-7.2, 4.4, -5.8], u),
      target: lerp3([0.0, 2.8, -28.0], [WATCHTOWER_POS[0] + 2.5, 3.0, WATCHTOWER_POS[1] - 6.0], u),
      fov: lerp(56, 54, u),
      roll: lerp(0.8, -0.6, u),
    };
  }

  // =========================================================================
  // SCENE 03 (270..420 | 00:09–00:14): S-400 DEFENCE
  // Low-angle hero framing rising upward around S-400 & Sudarshan Chakra radar
  // =========================================================================
  if (frame < CUTS.S4_START) {
    if (frame < 345) {
      const u = smooth((frame - 270) / 75);
      return {
        pos: lerp3([lpx - 5.6, 1.15, lpz + 7.2], [lpx - 4.0, 3.8, lpz + 4.8], u),
        target: lerp3([lpx, 1.9, lpz], [lpx + 0.4, 2.6, lpz - 0.3], u),
        fov: lerp(52, 48, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 345) / 75);
    const angle = lerp(-0.68, -0.68 + Math.PI * 0.85, u);
    const r = 5.9;
    return {
      pos: [lpx + Math.sin(angle) * r, lerp(3.8, 4.8, u), lpz + Math.cos(angle) * r],
      target: [lpx, 2.35, lpz],
      fov: lerp(48, 50, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 04 (420..570 | 00:14–00:19): MISSILE ACTION
  // Cinematic launchpad framing + upward tracking of existing BrahMos / Agni-5 launch
  // =========================================================================
  if (frame < CUTS.S5_START) {
    const launchU = smooth((frame - 420) / 110);
    if (frame < 495) {
      const u = smooth((frame - 420) / 75);
      return {
        pos: lerp3([lpx + 4.2, 1.45, lpz + 6.4], [lpx + 2.4, 3.2, lpz + 8.6], u),
        target: lerp3([lpx - 0.2, 2.2, lpz], [lpx - 0.2, lerp(2.2, 12.0, launchU), lpz - 2.0], u),
        fov: lerp(50, 56, u),
        roll: lerp(1.0, -1.2, u),
      };
    }
    const u = smooth((frame - 495) / 75);
    const rPos = rafaleLeadPosAt(frame) ?? [0, 10.6, -6];
    return {
      pos: lerp3([ax - 5.2, 2.4, az + 8.4], [ax - 3.0, 5.2, az + 11.2], u),
      target: lerp3([ax, lerp(3.0, 10.5, u), az], [lerp(ax, rPos[0], 0.55), lerp(9.0, rPos[1], 0.55), lerp(az, rPos[2], 0.55)], u),
      fov: lerp(54, 58, u),
      roll: lerp(-1.2, 1.0, u),
    };
  }

  // =========================================================================
  // SCENE 05 (570..720 | 00:19–00:24): KALI 5000 REVEAL
  // Stable dramatic hero framing over existing battlefield + storm/B-2 silhouette (NO new 3D model)
  // =========================================================================
  if (frame < CUTS.S6_START) {
    if (frame < 645) {
      const u = smooth((frame - 570) / 75);
      return {
        pos: lerp3([hx - 2.4, 2.35, hz + 5.6], [hx + 0.35, 1.9, hz + 4.4], u),
        target: lerp3([hx, 1.65, hz], [hx, 1.95, hz - 2.0], u),
        fov: lerp(52, 48, u),
        roll: lerp(0.8, 0, u),
      };
    }
    const b2 = b2BomberPosAt(frame) ?? [0, 14.5, -30];
    const u = smooth((frame - 645) / 75);
    return {
      pos: lerp3([hx + 0.35, 2.2, hz + 5.8], [-3.2, 5.4, -4.2], u),
      target: lerp3([0.0, 3.0, -14.0], [b2[0] * 0.65, b2[1] - 3.5, b2[2]], u),
      fov: lerp(50, 56, u),
      roll: lerp(0, -0.8, u),
    };
  }

  // =========================================================================
  // SCENE 06 (720..870 | 00:24–00:29): INDIAN JAWANS CLOSE-UP TRACKING
  // Collision-free close-ups directly in front of Hero & front-row jawans (row 0 @ z=2.8)
  // Faces & PURE WHITE rectangular chest nameplates stay razor-sharp & readable!
  // =========================================================================
  if (frame < CUTS.S7_START) {
    if (frame < 780) {
      // Hero Jawan (@indiakifauj) close-up from front (z=-2.15 looking +Z) w/ army behind him
      const u = smooth((frame - 720) / 60);
      return {
        pos: lerp3([hx - 0.9, 1.38, hz - 3.05], [hx + 1.05, 1.38, hz - 2.95], u),
        target: lerp3([hx, 1.18, hz], [hx, 1.18, hz], u),
        fov: 44,
        roll: 0,
      };
    }
    // Track right across open front row 0 (z = 2.8) along x = +9.2..+17.5 (clear of Hero/Pad/Agni-5!)
    const u = smooth((frame - 780) / 90);
    return {
      pos: lerp3([9.2, 1.28, -0.75], [17.5, 1.28, -0.75], u),
      target: lerp3([9.2, 1.12, 2.8], [17.5, 1.12, 2.8], u),
      fov: 50,
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 07 (870..1020 | 00:29–00:34): MASSIVE ARMY FORMATION
  // Ground-level sweeping smoothly up into aerial wide shot revealing all 10,406 jawans
  // =========================================================================
  if (frame < CUTS.S8_START) {
    if (frame < 930) {
      const u = smooth((frame - 870) / 60);
      return {
        pos: lerp3([0.0, 1.5, -2.5], [4.5, 6.2, -7.5], u),
        target: lerp3([0.0, 1.35, 12.0], [0.0, 1.2, 26.0], u),
        fov: lerp(52, 58, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 930) / 90);
    return {
      pos: lerp3([4.5, 6.2, -7.5], [-16.5, 38.5, -29.0], u),
      target: lerp3([0.0, 1.2, 26.0], [0.0, 0.5, 92.0], u),
      fov: lerp(58, 64, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 08 (1020..1170 | 00:34–00:39): 40,000 TARGET
  // Bold stable hero framing of Hero Jawan + vast army + S-400 behind for 37K -> 40K HUD
  // =========================================================================
  if (frame < CUTS.S9_START) {
    if (frame < 1095) {
      const u = smooth((frame - 1020) / 75);
      return {
        pos: lerp3([hx + 0.1, 2.05, hz - 5.2], [hx - 0.15, 1.72, hz - 3.3], u),
        target: lerp3([hx, 1.48, hz + 5.0], [hx, 1.45, hz + 3.0], u),
        fov: lerp(54, 48, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 1095) / 75);
    return {
      pos: lerp3([hx - 0.15, 1.72, hz - 3.3], [hx + 1.85, 2.45, hz - 4.4], u),
      target: lerp3([hx, 1.45, hz + 3.0], [0.0, 1.65, 18.0], u),
      fov: lerp(48, 56, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 09 (1170..1320 | 00:39–00:44): JAWANS AND ENGAGEMENT
  // Readable close-ups of individual soldiers' chest nameplates + Golden Jasoos badge reveal
  // =========================================================================
  if (frame < CUTS.S10_START) {
    if (frame < 1245) {
      // Collision-free close-up pan across left-flank front row 0 (x = -16.5..-9.0, clear of Tank/Hero!)
      const u = smooth((frame - 1170) / 75);
      return {
        pos: lerp3([-9.0, 1.28, -0.75], [-16.5, 1.28, -0.75], u),
        target: lerp3([-9.0, 1.12, 2.8], [-16.5, 1.12, 2.8], u),
        fov: 50,
        roll: 0,
      };
    }
    // Orbit around Hero + Featured Jawans + Golden Jasoos badge (from open front side looking +Z)
    const u = smooth((frame - 1245) / 75);
    return {
      pos: lerp3([hx - 1.5, 1.88, hz - 4.4], [hx + 0.65, 2.02, hz - 4.6], u),
      target: lerp3([hx, 1.65, hz], [hx, 2.35, hz], u),
      fov: 48,
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 10 (1320..1446 | 00:44–00:48.2): FINAL ARMY SHOT
  // Gradual cinematic pullback revealing Hero, Tiranga, Golden Jasoos badge & full 10,406 army
  // =========================================================================
  if (frame < 1372) {
    const u = smooth((frame - 1320) / 52);
    return {
      pos: lerp3([hx + 0.45, 1.65, hz - 3.6], [hx - 1.2, 2.2, hz - 7.0], u),
      target: lerp3([hx, 1.7, hz], [hx, 1.85, hz + 2.0], u),
      fov: lerp(48, 54, u),
      roll: 0,
    };
  }
  const u = smooth((frame - 1372) / (CUTS.S10_END - 1372));
  return {
    pos: lerp3([-10.2, 4.2, -13.8], [-17.5, 25.0, -34.0], u),
    target: lerp3([-3.2, 2.9, -2.5], [-1.5, 2.8, 22.0], u),
    fov: lerp(54, 64, u),
    roll: 0,
  };
}
