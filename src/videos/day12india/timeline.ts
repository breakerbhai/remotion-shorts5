// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// Exact 2315 frames @ 30fps (77.167s) auto-synced to public/day12-audio.mp3.
// Continuous smooth camera motion on every frame right through "Jai Hind!" (ZERO static freeze!).

import { Easing } from "remotion";
import { DAY12_EXACT_FRAMES } from "./voRms";
import {
  AGNI5_SILO_POS,
  GUMNAM_END_POS,
  GUMNAM_START_POS,
  HYPERSONIC_MISSILES_5,
  INDIAN_COMMANDER_POS,
  IRAN_RIDGE_POS,
  ISRAEL_FLAG_POS,
  KALI5000_POS,
  RUSSIA_IDLE_POS,
  US_FLANK_POS,
} from "./crowdLayout";

export const DAY12_INDIA_WIDTH = 1080;
export const DAY12_INDIA_HEIGHT = 1920;
export const DAY12_INDIA_FPS = 30;
export const DAY12_INDIA_FRAMES = DAY12_EXACT_FRAMES; // Math.ceil(77.165688 * 30) = 2315

// Exact voiceover beat boundaries derived from ElevenLabs silence detection (30fps)
export const BEAT1_END = 153;             // 0.00 - 5.10s: 5 hypersonic missiles attack US flank
export const BEAT2_RUSSIA_END = 310;      // 5.10 - 10.33s: Russia idle launchers
export const BEAT2_END = 400;             // 10.33 - 13.33s: Indian frontline confused looking at smoky sky
export const BEAT3_HALT_FRAME = 524;      // 17.47s: Gumnam Bhai skids to halt & raises emerald intel tablet
export const BEAT3_END = 616;             // 13.33 - 20.53s: Gumnam Bhai intel scene end
export const BEAT4_IRAN_END = 813;        // 20.53 - 27.10s: Iran surprise entry reveal + 5 smoked pads
export const BEAT4_ISRAEL_REVEAL = 822;   // 27.40s: Israel towering flagpole snaps upright
export const BEAT4_END = 989;             // 27.10 - 32.97s: 4 vs 3 coalition aerial reveal end
export const BEAT5_COUNT_START = 1068;    // 35.60s: 25,000 -> 31,000+ counter tick begins
export const BEAT5_COUNT_END = 1195;      // 39.83s: reaches 31,000+ milestone
export const BEAT5_UNLOCK_FRAME = 1232;   // 41.07s: red circular lock-ring shatters + blast doors crack open
export const BEAT5_RISE_START = 1280;     // 42.67s: massive AGNI-5 rises straight vertically out of silo
export const BEAT5_END = 1458;            // 32.97 - 48.60s: AGNI-5 unlock beat end
export const BEAT6_REVEAL_FRAME = 1623;   // 54.10s: KALI-5000 label lock reveal
export const BEAT6_LASER_START = 1685;    // 56.17s: single razor-sharp cyan laser preview beam fires
export const BEAT6_LASER_END = 1795;      // 59.83s: beam cuts cleanly off
export const BEAT6_END = 1935;            // 48.60 - 64.50s: KALI-5000 teaser beat end
export const CTA_COMMENT_FRAME = 2106;    // 70.20s: Comment Naam + Jai Hind
export const CTA_SHARE_FRAME = 2222;      // 74.07s: Share to every dost
export const JAI_HIND_FRAME = 2284;       // 76.13 - 77.17s: "Jai Hind!" triumphant hold

export type Day12BeatId =
  | "b1_hypersonic_track"
  | "b2_russia_idle"
  | "b2_india_confused"
  | "b3_gumnam_sprint"
  | "b3_gumnam_intel"
  | "b4_iran_reveal"
  | "b4_split_4v3"
  | "b5_silo_countdown"
  | "b5_agni5_rise"
  | "b6_kali5000_orbit"
  | "b7_grand_finale";

export interface Day12CameraState {
  beat: Day12BeatId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  shakeActive: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const gentleEase = Easing.inOut(Easing.sin);
const fastOutEase = Easing.out(Easing.exp);

export function evalHypersonicPos(
  start: [number, number, number],
  end: [number, number, number],
  u: number
): [number, number, number] {
  const c = clamp(u, 0, 1);
  // Slight high-altitude ballistic arc diving steeply downward straight into US flank
  const midX = lerp(start[0], end[0], 0.55) + 1.8;
  const midY = lerp(start[1], end[1], 0.34) + 2.5;
  const midZ = lerp(start[2], end[2], 0.52);
  const inv = 1 - c;
  return [
    inv * inv * start[0] + 2 * inv * c * midX + c * c * end[0],
    inv * inv * start[1] + 2 * inv * c * midY + c * c * end[1],
    inv * inv * start[2] + 2 * inv * c * midZ + c * c * end[2],
  ];
}

export function getGumnamPos(frame: number): [number, number, number] {
  if (frame < BEAT3_HALT_FRAME) {
    const rawU = clamp((frame - BEAT2_END) / (BEAT3_HALT_FRAME - BEAT2_END), 0, 1);
    const u = Easing.out(Easing.quad)(rawU);
    return [
      lerp(GUMNAM_START_POS.x, GUMNAM_END_POS.x, u),
      lerp(GUMNAM_START_POS.y, GUMNAM_END_POS.y, u),
      lerp(GUMNAM_START_POS.z, GUMNAM_END_POS.z, u),
    ];
  }
  return [GUMNAM_END_POS.x, GUMNAM_END_POS.y, GUMNAM_END_POS.z];
}

export function getFollowerCounterValue(frame: number): number {
  if (frame < BEAT5_COUNT_START) return 25000;
  if (frame >= BEAT5_COUNT_END) return 31000;
  const u = Easing.out(Easing.cubic)((frame - BEAT5_COUNT_START) / (BEAT5_COUNT_END - BEAT5_COUNT_START));
  return Math.round(lerp(25000, 31000, u));
}

function getCameraShake(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  // Damped micro camera-shake (decay over 12 frames) on each of the 5 hypersonic impacts
  for (let i = 0; i < HYPERSONIC_MISSILES_5.length; i++) {
    const impF = HYPERSONIC_MISSILES_5[i].impactFrame;
    const age = frame - impF;
    if (age >= 0 && age <= 12) {
      const dec = Math.pow(1 - age / 12, 1.5);
      sx += Math.sin(frame * 4.3 + i * 1.7) * 0.28 * dec;
      sy += Math.cos(frame * 4.9 + i * 2.1) * 0.22 * dec;
      active = true;
    }
  }

  // Sharp shake burst when red lock ring shatters over AGNI-5 silo
  const unlockAge = frame - BEAT5_UNLOCK_FRAME;
  if (unlockAge >= 0 && unlockAge <= 16) {
    const dec = Math.pow(1 - unlockAge / 16, 1.4);
    sx += Math.sin(frame * 4.6) * 0.22 * dec;
    sy += Math.cos(frame * 5.1) * 0.18 * dec;
    active = true;
  }

  // Subtle rumble shake as KALI-5000 fires laser preview
  if (frame >= BEAT6_LASER_START && frame < BEAT6_LASER_START + 12) {
    const dec = 1 - (frame - BEAT6_LASER_START) / 12;
    sx += Math.sin(frame * 5.5) * 0.12 * dec;
    sy += Math.cos(frame * 6.1) * 0.1 * dec;
    active = true;
  }

  return { x: clamp(sx, -0.45, 0.45), y: clamp(sy, -0.35, 0.35), active };
}

export function day12Camera(frame: number): Day12CameraState {
  const f = clamp(frame, 0, DAY12_INDIA_FRAMES - 1);
  const shake = getCameraShake(f);

  // BEAT 1 (0..153): Low-angle dynamic tracking shot riding parallel to 5th hypersonic missile into US flank impact
  if (f < BEAT1_END) {
    const m5 = HYPERSONIC_MISSILES_5[4];
    const flightU = clamp((f - m5.launchFrame) / (m5.impactFrame - m5.launchFrame), 0, 1);
    const mp = evalHypersonicPos(m5.startPos, m5.endPos, flightU);
    if (f <= m5.impactFrame) {
      const camX = lerp(10.5, 29.5, flightU) + Math.sin(f * 0.08) * 0.35;
      const camY = Math.max(6.2, mp[1] - 4.2 + lerp(0.0, 2.6, flightU));
      const camZ = lerp(-56.0, -40.5, flightU);
      return {
        beat: "b1_hypersonic_track",
        position: [camX + shake.x, camY + shake.y, camZ],
        lookAt: [lerp(mp[0] - 2.0, US_FLANK_POS.x, flightU), lerp(mp[1], 4.2, flightU), lerp(mp[2], US_FLANK_POS.z, flightU)],
        fov: lerp(64, 58, flightU),
        roll: lerp(-0.04, 0.015, flightU),
        shakeActive: shake.active,
      };
    }
    const postU = gentleEase((f - m5.impactFrame) / (BEAT1_END - m5.impactFrame));
    return {
      beat: "b1_hypersonic_track",
      position: [lerp(29.5, 24.5, postU) + shake.x, lerp(6.8, 9.2, postU) + shake.y, lerp(-40.5, -34.5, postU)],
      lookAt: [US_FLANK_POS.x, lerp(4.2, 6.2, postU), US_FLANK_POS.z],
      fov: lerp(58, 62, postU),
      roll: lerp(0.015, 0.0, postU),
      shakeActive: shake.active,
    };
  }

  // BEAT 2a (153..310): Fluid lateral dolly pan over cold idle Russian launcher tubes (zero smoke)
  if (f < BEAT2_RUSSIA_END) {
    const t = gentleEase((f - BEAT1_END) / (BEAT2_RUSSIA_END - BEAT1_END));
    const drift = Math.sin(f * 0.04) * 0.25;
    return {
      beat: "b2_russia_idle",
      position: [lerp(24.5, 8.2, t), lerp(8.2, 5.2, t) + drift * 0.2, lerp(-16.0, 5.2, t)],
      lookAt: [lerp(RUSSIA_IDLE_POS.x, 12.2, t), lerp(3.4, 3.0, t), lerp(RUSSIA_IDLE_POS.z, -10.5, t)],
      fov: lerp(62, 58, t),
      roll: lerp(0.01, -0.008, t),
      shakeActive: false,
    };
  }

  // BEAT 2b (310..400): Lateral pan across Indian frontline jawans looking upward toward smoky US ridge
  if (f < BEAT2_END) {
    const t = gentleEase((f - BEAT2_RUSSIA_END) / (BEAT2_END - BEAT2_RUSSIA_END));
    return {
      beat: "b2_india_confused",
      position: [lerp(8.2, -10.5, t), lerp(5.2, 5.8, t), lerp(5.2, 10.5, t)],
      lookAt: [lerp(0.0, 8.5, t), lerp(3.0, 6.8, t), lerp(-18.0, -48.0, t)],
      fov: lerp(58, 66, t),
      roll: lerp(-0.008, 0.0, t),
      shakeActive: false,
    };
  }

  // BEAT 3a (400..524): Tight heroic 3/4 tracking shot running alongside Gumnam Bhai
  if (f < BEAT3_HALT_FRAME) {
    const gp = getGumnamPos(f);
    const t = (f - BEAT2_END) / (BEAT3_HALT_FRAME - BEAT2_END);
    return {
      beat: "b3_gumnam_sprint",
      position: [gp[0] + 4.2, gp[1] + 2.55 + Math.sin(f * 0.45) * 0.06, gp[2] + 5.8],
      lookAt: [gp[0] + 0.6, gp[1] + 1.55, gp[2]],
      fov: lerp(52, 48, t),
      roll: -0.018 + Math.sin(f * 0.35) * 0.008,
      shakeActive: false,
    };
  }

  // BEAT 3b (524..616): Heroic hold & subtle orbit on Gumnam Bhai presenting emerald Intel Tablet to Indian commander
  if (f < BEAT3_END) {
    const t = gentleEase((f - BEAT3_HALT_FRAME) / (BEAT3_END - BEAT3_HALT_FRAME));
    const ang = lerp(0.58, -0.18, t);
    const rad = lerp(6.8, 6.2, t);
    const cx = (GUMNAM_END_POS.x + INDIAN_COMMANDER_POS.x) * 0.5;
    const cz = (GUMNAM_END_POS.z + INDIAN_COMMANDER_POS.z) * 0.5;
    return {
      beat: "b3_gumnam_intel",
      position: [cx + Math.sin(ang) * rad, lerp(2.75, 2.5, t), cz + Math.cos(ang) * rad],
      lookAt: [cx, 1.95, cz],
      fov: lerp(48, 45, t),
      roll: lerp(-0.008, 0.006, t),
      shakeActive: false,
    };
  }

  // BEAT 4a (616..813): Reveal newly lit IRAN flag + 5 freshly smoked launch pads on allied left ridge
  if (f < BEAT4_IRAN_END) {
    const t = gentleEase((f - BEAT3_END) / (BEAT4_IRAN_END - BEAT3_END));
    return {
      beat: "b4_iran_reveal",
      position: [lerp(-14.0, -24.5, t), lerp(11.5, 16.5, t), lerp(-4.5, 12.0, t)],
      lookAt: [IRAN_RIDGE_POS.x, lerp(3.8, 5.2, t), IRAN_RIDGE_POS.z - 2.0],
      fov: lerp(60, 68, t),
      roll: lerp(0.01, -0.012, t),
      shakeActive: false,
    };
  }

  // BEAT 4b (813..989): High-altitude crane/drone pullback framing BOTH ridges (4 vs 3: IND·RUS·IRN vs USA·CHN·PAK·ISR)
  if (f < BEAT4_END) {
    const t = gentleEase((f - BEAT4_IRAN_END) / (BEAT4_END - BEAT4_IRAN_END));
    return {
      beat: "b4_split_4v3",
      position: [lerp(-14.0, 2.5, t), lerp(24.0, 31.0, t), lerp(26.0, 38.0, t)],
      lookAt: [lerp(-2.0, 1.5, t), lerp(4.8, 5.8, t), lerp(-38.0, -40.0, t)],
      fov: lerp(72, 74, t),
      roll: Math.sin(t * Math.PI) * 0.01,
      shakeActive: false,
    };
  }

  // BEAT 5a (989..1280): Central base blast doors + hovering red lock ring shattering at f=1232
  if (f < BEAT5_RISE_START) {
    const t = gentleEase((f - BEAT4_END) / (BEAT5_RISE_START - BEAT4_END));
    const orbit = lerp(-0.32, 0.22, t);
    const rad = lerp(16.5, 12.8, t);
    return {
      beat: "b5_silo_countdown",
      position: [
        AGNI5_SILO_POS.x + Math.sin(orbit) * rad + shake.x,
        lerp(6.8, 4.4, t) + shake.y,
        AGNI5_SILO_POS.z + Math.cos(orbit) * rad,
      ],
      lookAt: [AGNI5_SILO_POS.x, lerp(3.4, 4.6, t), AGNI5_SILO_POS.z],
      fov: lerp(60, 56, t),
      roll: lerp(-0.012, 0.008, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 5b (1280..1458): Dramatic low-angle upward tilt/crane rising smoothly alongside massive AGNI-5 nosecone
  if (f < BEAT5_END) {
    const t = gentleEase((f - BEAT5_RISE_START) / (BEAT5_END - BEAT5_RISE_START));
    return {
      beat: "b5_agni5_rise",
      position: [lerp(2.6, -5.2, t) + shake.x, lerp(2.8, 12.2, t) + shake.y, AGNI5_SILO_POS.z + lerp(12.6, 17.5, t)],
      lookAt: [AGNI5_SILO_POS.x, lerp(4.2, 13.8, t), AGNI5_SILO_POS.z - 0.6],
      fov: lerp(56, 62, t),
      roll: Math.sin(t * Math.PI) * 0.014,
      shakeActive: shake.active,
    };
  }

  // BEAT 6 (1458..1935): Slow menacing 180-degree orbital push-in circling the KALI-5000 Laser Turret
  if (f < BEAT6_END) {
    const u = (f - BEAT5_END) / (BEAT6_END - BEAT5_END);
    const orbitAng = lerp(-Math.PI * 0.55, Math.PI * 0.45, gentleEase(u));
    const rad = lerp(15.2, 11.4, u);
    const laserLift = f >= BEAT6_LASER_START && f <= BEAT6_LASER_END ? 1.2 : 0.0;
    return {
      beat: "b6_kali5000_orbit",
      position: [
        KALI5000_POS.x + Math.sin(orbitAng) * rad + shake.x,
        lerp(4.6, 6.2, u) + Math.sin(u * Math.PI * 2) * 0.35 + shake.y,
        KALI5000_POS.z + Math.cos(orbitAng) * rad,
      ],
      lookAt: [
        KALI5000_POS.x + (f >= BEAT6_LASER_START ? -1.4 : 0),
        3.4 + laserLift * 0.8,
        KALI5000_POS.z,
      ],
      fov: lerp(56, 62, fastOutEase(Math.min(1, u * 1.4))),
      roll: Math.sin(u * Math.PI) * 0.015,
      shakeActive: shake.active,
    };
  }

  // BEAT 7 (1935..2315): Continuous smooth sinusoidal drone orbit + slow upward pullback right through "Jai Hind!" (ZERO static freeze!)
  const u = (f - BEAT6_END) / (DAY12_INDIA_FRAMES - BEAT6_END - 1);
  const orb = u * Math.PI * 0.72;
  const sinDrift = Math.sin(f * 0.025) * 1.4;
  const cosDrift = Math.cos(f * 0.019) * 0.9;
  const rad = lerp(24.0, 39.0, u) + cosDrift;
  return {
    beat: "b7_grand_finale",
    position: [
      Math.sin(orb - 0.55) * rad * 0.62 + sinDrift,
      lerp(6.8, 17.8, u) + Math.sin(f * 0.031) * 0.45,
      Math.cos(orb - 0.55) * rad * 0.72 + 12.5,
    ],
    lookAt: [
      Math.sin(f * 0.015) * 1.2,
      lerp(4.8, 7.2, u),
      lerp(-10.0, -24.0, u),
    ],
    fov: lerp(66, 72, u),
    roll: Math.sin(f * 0.022) * 0.012,
    shakeActive: false,
  };
}

export interface Day12SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY12_SUBTITLES: readonly Day12SubtitleItem[] = [
  { startFrame: 0, endFrame: BEAT1_END, text: "ACHANAK AMERICA PAR 5 HYPERSONIC MISSILES SE ATTACK! 🚨", emphasis: "alert" },
  { startFrame: BEAT1_END, endFrame: 237, text: "HUM LOG BHI BILKUL CONFUSE HO GAYE...", emphasis: "normal" },
  { startFrame: 237, endFrame: BEAT2_RUSSIA_END, text: "KYUNKI RUSSIA NE BHI KOI MISSILE NAHI CHHODI THI!", emphasis: "normal" },
  { startFrame: BEAT2_RUSSIA_END, endFrame: BEAT2_END, text: "AUR HUM TO KHAALI HAATH BORDER PAR KHADE THE!", emphasis: "gold" },
  { startFrame: BEAT2_END, endFrame: BEAT3_HALT_FRAME, text: "AMERICA KI QAID SE BHAAG KAR AAYE GUMNAM BHAI! 🕵️", emphasis: "hero" },
  { startFrame: BEAT3_HALT_FRAME, endFrame: BEAT3_END, text: "EK AISI KHABAR DI JISNE SABKE HOSH UDA DIYE!", emphasis: "gold" },
  { startFrame: BEAT3_END, endFrame: 685, text: "YEH ATTACK IRAN NE KIYA THA! 🇮🇷", emphasis: "hero" },
  { startFrame: 685, endFrame: BEAT4_IRAN_END, text: "IRAN CHUPCHAAP HUMARE SAATH MAIDAAN MEIN UTAR AAYA!", emphasis: "hero" },
  { startFrame: BEAT4_IRAN_END, endFrame: BEAT4_END, text: "ISRAEL BHI PAK, CHINA AUR AMERICA KI TARAF KHADA! ⚠️", emphasis: "alert" },
  { startFrame: BEAT4_END, endFrame: BEAT5_COUNT_START, text: "AUR DUSHMANON KE LIYE EK AUR BADA JHATKA!", emphasis: "gold" },
  { startFrame: BEAT5_COUNT_START, endFrame: BEAT5_UNLOCK_FRAME, text: "25,000 NAHI — 31,000+ KA AANKDA PAAR! 🔥", emphasis: "gold" },
  { startFrame: BEAT5_UNLOCK_FRAME, endFrame: BEAT5_RISE_START, text: "SILO KA TAALA TOOT CHUKA HAI!", emphasis: "alert" },
  { startFrame: BEAT5_RISE_START, endFrame: BEAT5_END, text: "BHARAT KI SHAAN — AGNI-5 UNLOCKED! 🚀🇮🇳", emphasis: "hero" },
  { startFrame: BEAT5_END, endFrame: BEAT6_REVEAL_FRAME, text: "AAANE WALA HAI BHARAT KA SECRET LASER WEAPON...", emphasis: "normal" },
  { startFrame: BEAT6_REVEAL_FRAME, endFrame: BEAT6_LASER_END, text: "KALI-5000! LASER SE DUSHMAN KO RAAKH! ⚡", emphasis: "alert" },
  { startFrame: BEAT6_LASER_END, endFrame: BEAT6_END, text: "UNLOCK TARGET: 40,000 DIGITAL JAWAN!", emphasis: "gold" },
  { startFrame: BEAT6_END, endFrame: CTA_COMMENT_FRAME, text: "JAWANON! ABHI FOLLOW KARO! 🇮🇳", emphasis: "hero" },
  { startFrame: CTA_COMMENT_FRAME, endFrame: CTA_SHARE_FRAME, text: "COMMENT: NAAM + JAI HIND LIKH KAR DUTY REPORT KARO!", emphasis: "gold" },
  { startFrame: CTA_SHARE_FRAME, endFrame: JAI_HIND_FRAME, text: "ISSE HAR DOST TAK SHARE KARO! 🔥", emphasis: "hero" },
  { startFrame: JAI_HIND_FRAME, endFrame: DAY12_INDIA_FRAMES, text: "JAI HIND! 🇮🇳", emphasis: "gold" },
];

export function getActiveDay12Subtitle(frame: number): Day12SubtitleItem | null {
  for (const s of DAY12_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}
