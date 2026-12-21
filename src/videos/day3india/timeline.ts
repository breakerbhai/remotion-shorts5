// 10-Scene Timeline & Continuous Dynamic Camera Choreography for Day3IndiaKiFauj
// (1080x1920, 30fps, 1590 frames = 53.0s) synced to exact public/audio/day3_india_ki_fauj.mp3 beats.
// Every shot lasts 1.3s - 2.8s max with continuous push-in, orbit, whip-pan, crane-up, or tracking motion.
export const DAY3_INDIA_FPS = 30;
export const DAY3_INDIA_FRAMES = 1590;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  // 1. 0:00–0:03 ("Emergency! Emergency!")
  S1_START: 0,
  S1_END: 90,
  // 2. 0:03–0:06.2 ("Sabhi jawan turant savdhan... Border par khatre ka alert")
  S2_START: 90,
  S2_END: 186,
  // 3. 0:06.2–0:11.0 ("Das hazaar... 10,000 se zyada jawan! ... target poora")
  S3_START: 186,
  S3_END: 330,
  // 4. 0:11.0–0:15.5 ("Aur isi ke saath S-400 Sudarshan Chakra ... unlock")
  S4_START: 330,
  S4_END: 465,
  // 5. 0:15.5–0:21.5 ("BrahMos, Rafale aur ab S-400 ... digital defence strength")
  S5_START: 465,
  S5_END: 645,
  // 6. 0:21.5–0:28.9 ("Lekin ruko! ... B-2 stealth bomber")
  S6_START: 645,
  S6_END: 867,
  // 7. 0:28.9–0:35.7 ("naya target hai 25,000 followers! ... Agni-5!")
  S7_START: 867,
  S7_END: 1072,
  // 8. 0:35.7–0:39.1 ("Kya hamari fauj ye mission poora kar payegi?")
  S8_START: 1072,
  S8_END: 1174,
  // 9. 0:39.1–0:48.2 ("ek JASOOS! ... share & red hearts ... Golden Jasoos title!")
  S9_START: 1174,
  S9_END: 1446,
  // 10. 0:48.2–0:53.0 ("Jawanon, mission abhi baaki hai! ... Bharat Mata Ki Jai!")
  S10_START: 1446,
  S10_END: 1590,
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

/** Deterministic flight curve for the two IAF Rafale fighter jets in Scene 5B & Scene 10. */
export function rafaleLeadPosAt(frame: number): [number, number, number] | null {
  if (frame >= 498 && frame <= 572) {
    const u = clamp((frame - 498) / 74, 0, 1);
    return [lerp(-18, 18, u), 10.2 + Math.sin(u * Math.PI) * 1.6, lerp(-16, 4, u)];
  }
  if (frame >= 1495 && frame <= 1590) {
    const u = clamp((frame - 1495) / 95, 0, 1);
    return [lerp(-22, 22, u), 12.6 + Math.sin(u * Math.PI) * 1.8, lerp(-8, -18, u)];
  }
  return null;
}

/** Deterministic high-altitude stealth glide for the B-2 Spirit Bomber in Scene 6 (frames 675..867). */
export function b2BomberPosAt(frame: number): [number, number, number] | null {
  if (frame < 675 || frame > 867) return null;
  const u = clamp((frame - 675) / (867 - 675), 0, 1);
  return [lerp(16.0, -14.0, u), 14.0 + Math.sin(u * Math.PI) * 0.9, lerp(-38.0, -26.0, u)];
}

export function day3Camera(frame: number): CameraState {
  const hx = HERO_POS[0];
  const hz = HERO_POS[1];

  // =========================================================================
  // SCENE 1 (0..90): "Emergency! Emergency!"
  // Shot 1A (0..45): Fast push-in on Hero Jawan + shock shake
  // Shot 1B (45..90): Fast 90° orbit around Hero Jawan
  // =========================================================================
  if (frame < CUTS.S2_START) {
    const burst1 = frame < 20 ? Math.pow(1 - frame / 20, 1.3) : 0;
    const burst2 = frame >= 24 && frame < 48 ? Math.pow(1 - (frame - 24) / 24, 1.3) : 0;
    const shake = Math.max(burst1, burst2);
    const sx = Math.sin(frame * 2.6) * 0.11 * shake;
    const sRoll = Math.sin(frame * 3.1) * 2.2 * shake;

    if (frame < 45) {
      const u = smooth(frame / 45);
      return {
        pos: [lerp(hx - 0.6, hx + 0.15, u) + sx, lerp(2.15, 1.55, u), lerp(hz + 7.2, hz + 3.4, u)],
        target: [hx, lerp(1.35, 1.48, u), hz],
        fov: lerp(56, 46, u),
        roll: sRoll,
      };
    }
    const u = smooth((frame - 45) / 45);
    const angle = lerp(0, Math.PI * 0.5, u);
    const radius = lerp(3.4, 3.85, u);
    return {
      pos: [hx + Math.sin(angle) * radius + sx, lerp(1.55, 1.72, u), hz + Math.cos(angle) * radius],
      target: [hx, 1.46, hz],
      fov: lerp(46, 50, u),
      roll: sRoll,
    };
  }

  // =========================================================================
  // SCENE 2 (90..186): "Sabhi jawan turant savdhan... Border par khatre ka alert"
  // Shot 2A (90..136): Backward tracking shot on Hero Jawan signaling alert
  // Shot 2B (136..186): Quick drone dive toward border watchtower, Tiranga & expanded enemy side
  // =========================================================================
  if (frame < CUTS.S3_START) {
    if (frame < 136) {
      const u = smooth((frame - 90) / 46);
      return {
        pos: lerp3([hx + 1.4, 1.65, hz + 3.6], [hx - 1.2, 2.8, hz + 8.6], u),
        target: lerp3([hx, 1.45, hz], [hx + 0.4, 1.55, hz + 1.2], u),
        fov: lerp(48, 54, u),
        roll: lerp(0, -1.5, u),
      };
    }
    const u = smooth((frame - 136) / 50);
    return {
      pos: lerp3([-1.2, 9.6, 6.8], [-4.2, 6.2, -0.5], u),
      target: lerp3([-9.4, 4.0, -10.8], [-10.4, 3.2, -16.5], u),
      fov: lerp(54, 62, u),
      roll: lerp(-1.8, 0.8, u),
    };
  }

  // =========================================================================
  // SCENE 3 (186..330): "Das hazaar... 10,000 se zyada jawan! ... target poora"
  // Shot 3A (186..240): Low-angle hero shot sweeping across front ranks & head banners
  // Shot 3B (240..330): Fast crane-up revealing massive expanded battlefield & 10,406 army
  // =========================================================================
  if (frame < CUTS.S4_START) {
    if (frame < 240) {
      const u = smooth((frame - 186) / 54);
      return {
        pos: lerp3([hx - 2.6, 1.05, hz + 4.4], [hx + 2.8, 1.45, hz + 5.2], u),
        target: lerp3([hx, 1.45, hz + 1.5], [0.2, 1.6, 6.5], u),
        fov: lerp(50, 56, u),
        roll: lerp(-1.5, 0, u),
      };
    }
    const u = smooth((frame - 240) / 90);
    return {
      pos: lerp3([4.5, 4.2, -4.0], [-16.0, 38.0, -28.0], u),
      target: lerp3([0.0, 1.6, 18.0], [0.0, 0.5, 92.0], u),
      fov: lerp(56, 64, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 4 (330..465): "S-400 Sudarshan Chakra ... unlock"
  // Shot 4A (330..390): Fast push-in onto Command Launchpad
  // Shot 4B (390..465): 180° orbit around S-400 & BrahMos Launchpad
  // =========================================================================
  if (frame < CUTS.S5_START) {
    const lpx = LAUNCHPAD_POS[0];
    const lpz = LAUNCHPAD_POS[1];
    if (frame < 390) {
      const u = smooth((frame - 330) / 60);
      return {
        pos: lerp3([lpx - 5.2, 5.2, lpz + 8.6], [lpx - 4.4, 2.9, lpz + 3.6], u),
        target: lerp3([lpx, 2.0, lpz], [lpx, 2.2, lpz], u),
        fov: lerp(54, 48, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 390) / 75);
    const angle = lerp(-0.88, -0.88 + Math.PI, u);
    const r = 5.8;
    return {
      pos: [lpx + Math.sin(angle) * r, lerp(2.9, 3.8, u), lpz + Math.cos(angle) * r],
      target: [lpx, 2.2, lpz],
      fov: lerp(48, 50, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 5 (465..645): "BrahMos, Rafale aur ab S-400 ... digital defence strength"
  //   5A (465..510): BrahMos launchpad low track
  //   5B (510..560): Rafale aerial flyover tracking shot
  //   5C (560..605): S-400 radar array & Arjun tank sweep
  //   5D (605..645): Base digital defence network pullback
  // =========================================================================
  if (frame < CUTS.S6_START) {
    const lpx = LAUNCHPAD_POS[0];
    const lpz = LAUNCHPAD_POS[1];
    if (frame < 510) {
      const u = smooth((frame - 465) / 45);
      return {
        pos: lerp3([lpx + 3.2, 1.5, lpz + 4.0], [lpx + 1.6, 2.6, lpz + 2.8], u),
        target: lerp3([lpx - 0.5, 1.7, lpz], [lpx - 0.2, 2.3, lpz - 0.2], u),
        fov: lerp(48, 42, u),
        roll: lerp(1.5, -1.5, u),
      };
    }
    if (frame < 560) {
      const u = smooth((frame - 510) / 50);
      const rPos = rafaleLeadPosAt(frame) ?? [0, 11.2, -6];
      return {
        pos: lerp3([2.5, 3.8, 9.5], [-4.5, 5.2, 11.5], u),
        target: [rPos[0], rPos[1], rPos[2]],
        fov: lerp(54, 48, u),
        roll: lerp(-3.0, 2.5, u),
      };
    }
    if (frame < 605) {
      const u = smooth((frame - 560) / 45);
      return {
        pos: lerp3([lpx + 4.8, 3.4, lpz + 4.8], [lpx - 2.6, 4.1, lpz + 5.2], u),
        target: lerp3([lpx + 1.2, 2.7, lpz - 1.2], [lpx + 0.8, 2.9, lpz - 1.0], u),
        fov: lerp(48, 45, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 605) / 40);
    return {
      pos: lerp3([3.8, 5.8, 6.2], [-3.2, 11.5, 13.5], u),
      target: lerp3([1.0, 2.2, -3.0], [0.0, 2.0, -5.0], u),
      fov: lerp(52, 58, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 6 (645..867): "Lekin ruko! ... B-2 stealth bomber"
  // Shot 6A (645..705): Sudden snap-zoom to Hero Jawan
  // Shot 6B (705..785): Tense pan across expanded enemy side (6 tanks + 5 jets) tilting to storm sky
  // Shot 6C (785..867): Menacing tracking orbit under B-2 stealth bomber silhouette
  // =========================================================================
  if (frame < CUTS.S7_START) {
    if (frame < 705) {
      const snap = clamp((frame - 645) / 14, 0, 1);
      const drift = smooth((frame - 645) / 60);
      const sx = frame < 662 ? Math.sin(frame * 3.1) * 0.08 * (1 - snap) : 0;
      return {
        pos: [
          lerp(hx - 2.4, hx + 0.25, snap) + lerp(0, 0.45, drift) + sx,
          lerp(2.2, 1.52, snap),
          lerp(hz + 6.4, hz + 3.05, snap) - lerp(0, 0.35, drift),
        ],
        target: [hx, 1.48, hz],
        fov: lerp(54, 42, snap),
        roll: (1 - snap) * 2.4,
      };
    }
    const b2 = b2BomberPosAt(frame) ?? [0, 14.0, -30];
    if (frame < 785) {
      const u = smooth((frame - 705) / 80);
      return {
        pos: lerp3([-11.5, 5.4, -10.5], [8.5, 6.2, -11.5], u),
        target: lerp3([-4.0, 3.2, -25.0], [b2[0], b2[1] - 2.2, b2[2]], u),
        fov: lerp(56, 48, u),
        roll: lerp(-1.2, 1.0, u),
      };
    }
    const u = smooth((frame - 785) / 82);
    return {
      pos: lerp3([8.5, 6.2, -11.5], [-6.5, 8.2, -13.5], u),
      target: [b2[0], b2[1] - 0.3, b2[2]],
      fov: lerp(48, 46, u),
      roll: lerp(1.0, -1.2, u),
    };
  }

  // =========================================================================
  // SCENE 7 (867..1072): "naya target hai 25,000 followers! ... Agni-5!"
  // Shot 7A (867..935): Hero Jawan + animated progress bar (10,406 -> 25,000)
  // Shot 7B (935..995): Whip-pan across Arjun tank & launchpad to Agni-5 base
  // Shot 7C (995..1072): Low-to-high tilt along Agni-5 missile display
  // =========================================================================
  if (frame < CUTS.S8_START) {
    const ax = AGNI5_POS[0];
    const az = AGNI5_POS[1];
    if (frame < 935) {
      const u = smooth((frame - 867) / 68);
      return {
        pos: lerp3([hx - 1.3, 1.85, hz + 4.4], [hx + 1.2, 1.95, hz + 4.3], u),
        target: lerp3([hx, 1.45, hz], [hx + 0.1, 1.5, hz], u),
        fov: lerp(50, 48, u),
        roll: 0,
      };
    }
    if (frame < 995) {
      const u = smooth((frame - 935) / 60);
      return {
        pos: lerp3([hx + 1.2, 1.95, hz + 4.3], [ax - 3.6, 1.55, az + 5.6], u),
        target: lerp3([TANK_INDIA_POS[0] + 6, 1.8, -2.5], [ax, 2.2, az], u),
        fov: lerp(48, 50, u),
        roll: lerp(0, -1.0, u),
      };
    }
    const u = smooth((frame - 995) / 77);
    return {
      pos: lerp3([ax - 3.6, 1.55, az + 5.6], [ax + 2.8, 3.2, az + 5.4], u),
      target: lerp3([ax, 1.6, az], [ax, 5.4, az], u),
      fov: lerp(50, 46, u),
      roll: lerp(-1.0, 0, u),
    };
  }

  // =========================================================================
  // SCENE 8 (1072..1174): "Kya hamari fauj ye mission poora kar payegi?"
  // Shot 8A (1072..1125): Forward tracking push-in on Hero Jawan pointing at camera
  // Shot 8B (1125..1174): Tight low-angle orbit showing huge 10,406 army behind him
  // =========================================================================
  if (frame < CUTS.S9_START) {
    if (frame < 1125) {
      const u = smooth((frame - 1072) / 53);
      return {
        pos: lerp3([hx + 0.2, 2.05, hz - 5.2], [hx - 0.15, 1.68, hz - 3.1], u),
        target: lerp3([hx, 1.5, hz + 4.0], [hx, 1.48, hz + 2.0], u),
        fov: lerp(54, 48, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 1125) / 49);
    return {
      pos: lerp3([hx - 0.15, 1.68, hz - 3.1], [hx + 1.15, 1.85, hz - 3.2], u),
      target: lerp3([hx, 1.48, hz + 2.0], [hx - 0.1, 1.55, hz + 6.0], u),
      fov: lerp(48, 52, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 9 (1174..1446): "ek JASOOS! ... share & red hearts ... Golden Jasoos title!"
  // Shot 9A (1174..1240): Dark red-lit push-in for secret JASOOS whisper
  // Shot 9B (1240..1310): Orbit right around Hero + featured jawans (share & hearts)
  // Shot 9C (1310..1370): Orbit left + slight low-angle pull
  // Shot 9D (1370..1446): Push-in tilting slightly up to rotating GOLDEN JASOOS badge
  // =========================================================================
  if (frame < CUTS.S10_START) {
    if (frame < 1240) {
      const u = smooth((frame - 1174) / 66);
      return {
        pos: lerp3([hx - 0.9, 1.9, hz + 4.6], [hx - 0.1, 1.62, hz + 2.85], u),
        target: lerp3([hx, 1.45, hz], [hx, 1.52, hz], u),
        fov: lerp(50, 40, u),
        roll: lerp(0, -1.2, u),
      };
    }
    if (frame < 1310) {
      const u = smooth((frame - 1240) / 70);
      return {
        pos: lerp3([hx - 0.1, 1.62, hz + 2.85], [hx + 1.9, 2.05, hz + 5.6], u),
        target: lerp3([hx, 1.52, hz], [hx + 0.15, 1.65, hz + 0.2], u),
        fov: lerp(44, 52, u),
        roll: lerp(-1.2, 0, u),
      };
    }
    if (frame < 1370) {
      const u = smooth((frame - 1310) / 60);
      return {
        pos: lerp3([hx + 1.9, 2.05, hz + 5.6], [hx - 1.5, 1.95, hz + 5.2], u),
        target: lerp3([hx + 0.15, 1.65, hz + 0.2], [hx, 1.85, hz], u),
        fov: lerp(52, 48, u),
        roll: 0,
      };
    }
    const u = smooth((frame - 1370) / 76);
    return {
      pos: lerp3([hx - 1.5, 1.95, hz + 5.4], [hx + 0.35, 1.95, hz + 4.6], u),
      target: lerp3([hx, 1.95, hz], [hx, 2.45, hz], u),
      fov: lerp(48, 48, u),
      roll: 0,
    };
  }

  // =========================================================================
  // SCENE 10 (1446..1590): "Jawanon, mission abhi baaki hai! ... Bharat Mata Ki Jai!"
  // Shot 10A (1446..1512): Low-angle backward tracking shot on marching Hero Jawan
  // Shot 10B (1512..1590): Final dramatic crane-up wide reveal of Hero + 10,406 army + Tiranga
  // =========================================================================
  if (frame < 1512) {
    const u = smooth((frame - 1446) / 66);
    return {
      pos: lerp3([hx + 0.4, 1.12, hz - 3.6], [hx - 0.6, 1.28, hz - 6.8], u),
      target: lerp3([hx, 1.35, hz], [hx, 1.5, hz + 1.0], u),
      fov: lerp(48, 54, u),
      roll: lerp(-1.0, 0.8, u),
    };
  }
  const u = smooth((frame - 1512) / (CUTS.S10_END - 1512));
  return {
    pos: lerp3([-10.5, 3.8, -14.2], [-17.5, 25.0, -34.0], u),
    target: lerp3([-3.2, 3.0, -2.5], [-1.5, 2.8, 22.0], u),
    fov: lerp(54, 64, u),
    roll: 0,
  };
}
