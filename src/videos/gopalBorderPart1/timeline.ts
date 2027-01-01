// GOPAL BHAR BORDER SERIES — PART 1 (16:9 YouTube Long-Form: 1920x1080, 30fps, 8040f = 268.0s)
// Audio Part 1: 0..2460 (82.0s) | Audio Part 2: 2460..8040 (186.0s)
// STRICT 5-SECOND (150-FRAME) CAMERA-MOTION LOCK: Every 150-frame segment executes a directional move.
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";

export const GOPAL_P1_WIDTH = STYLE_LOCK.safeZones.canvas16x9.width;
export const GOPAL_P1_HEIGHT = STYLE_LOCK.safeZones.canvas16x9.height;
export const GOPAL_P1_FPS = 30;
export const GOPAL_P1_AUDIO1_FRAMES = 2460; // 82.0s
export const GOPAL_P1_AUDIO2_FRAMES = 5580; // 186.0s
export const GOPAL_P1_FRAMES = GOPAL_P1_AUDIO1_FRAMES + GOPAL_P1_AUDIO2_FRAMES; // 8040 = 4m 28s
export const CAM_SEGMENT_FRAMES = 150; // exact 5.0s per camera move

export type SpeakerId = "gopal" | "munna" | "haru" | "kasim" | "murga" | "narrator";
export type CamMoveKind = "push_in" | "pull_back" | "crane_up" | "crane_down" | "pan_left" | "pan_right" | "arc_orbit" | "bank_tilt";

export const P1_CHUNKS = [
  { id: 1,  start: 0,    end: 810,  label: "Radar & Murga-Daba", sky: "night_indigo" as const },
  { id: 2,  start: 810,  end: 1620, label: "Midnight Chowki & Engine", sky: "night_indigo" as const },
  { id: 3,  start: 1620, end: 2460, label: "3 Flashback Gags & Murga", sky: "night_indigo" as const },
  { id: 4,  start: 2460, end: 3270, label: "Quad-Drone & Battery Drop", sky: "daytime" as const },
  { id: 5,  start: 3270, end: 4080, label: "Binoculars & Workbench", sky: "daytime" as const },
  { id: 6,  start: 4080, end: 4890, label: "Steel Almari & Sector 7", sky: "daytime" as const },
  { id: 7,  start: 4890, end: 5700, label: "Tactical Map & Clues", sky: "daytime" as const },
  { id: 8,  start: 5700, end: 6510, label: "3-Way Banter & Pebble Gag", sky: "daytime" as const },
  { id: 9,  start: 6510, end: 7320, label: "Night Lantern & Reflector", sky: "night_indigo" as const },
  { id: 10, start: 7320, end: 8040, label: "Gate Footprints & Finale", sky: "night_indigo" as const },
] as const;

export interface DialogueCue {
  start: number;
  end: number;
  speaker: SpeakerId;
  text: string;
  emotion: "calm" | "excited" | "suspicious" | "smirk" | "laugh" | "wink";
  targetX: number; // safe 16:9 world X so active speaker stays cleanly framed
}

export const P1_DIALOGUES: readonly DialogueCue[] = [
  // Chunk 01 (0..810)
  { start: 0,    end: 180,  speaker: "narrator", text: "Border ke radar par achanak teen laal battiyan jali!", emotion: "suspicious", targetX: 0 },
  { start: 180,  end: 420,  speaker: "narrator", text: "Zoom hua toh nikla ek purana murga-daba jo hawa se baj raha tha!", emotion: "laugh", targetX: -120 },
  { start: 420,  end: 810,  speaker: "gopal",    text: "Dushman ne socha hum dar jayenge... pehle apna signal toh check kar le!", emotion: "smirk", targetX: 0 },
  // Chunk 02 (810..1620)
  { start: 810,  end: 1050, speaker: "narrator", text: "Aakhiri chowki par raat ke 12 baj rahe hain... door se engine ki garagarahat!", emotion: "suspicious", targetX: -60 },
  { start: 1050, end: 1260, speaker: "munna",    text: "Ustaad! Gaadi aayi! Shayad border paar karke seedha andar ghus rahi hai!", emotion: "excited", targetX: 160 },
  { start: 1260, end: 1470, speaker: "haru",     text: "Ruk re chhokre... gaadi hoti toh headlight dikhti! Purani cheez atki hai!", emotion: "suspicious", targetX: -170 },
  { start: 1470, end: 1620, speaker: "gopal",    text: "Munna, aankh aur aawaaz dono ka gear kam kar!", emotion: "calm", targetX: 0 },
  // Chunk 03 (1620..2460)
  { start: 1620, end: 1840, speaker: "narrator", text: "Pehle din khaali plastic drum... doosre din pakshi ka jhund!", emotion: "laugh", targetX: 0 },
  { start: 1840, end: 2100, speaker: "narrator", text: "Teesre din toota loudspeaker khud-ba-khud SAAVDHAN bol raha tha!", emotion: "laugh", targetX: 0 },
  { start: 2100, end: 2290, speaker: "murga",    text: "Kuk-doo-koo! Full border drama alert!", emotion: "smirk", targetX: 40 },
  { start: 2290, end: 2460, speaker: "munna",    text: "Matlab dushman ka budget kam hai, par drama full hai!", emotion: "laugh", targetX: 130 },
  // Chunk 04 (2460..3270)
  { start: 2460, end: 2730, speaker: "narrator", text: "Dopeher hote-hote aasman mein ek chhota drone aaya... zig-zag tez!", emotion: "excited", targetX: 40 },
  { start: 2730, end: 2940, speaker: "munna",    text: "Ab gaya kaam se! Yeh toh seedha humare upar girne wala hai!", emotion: "excited", targetX: 150 },
  { start: 2940, end: 3270, speaker: "gopal",    text: "Dekh toh sahi... iski battery aadhe raaste mein hi gir gayi! THUD!", emotion: "calm", targetX: -20 },
  // Chunk 05 (3270..4080)
  { start: 3270, end: 3630, speaker: "haru",     text: "Gopal babu, agar sab nakli hai toh iske peeche mehnat kaun kar raha hai?", emotion: "suspicious", targetX: -150 },
  { start: 3630, end: 3870, speaker: "narrator", text: "Flashback: Border ke us paar purane radio parts khareede ja rahe the!", emotion: "calm", targetX: 0 },
  { start: 3870, end: 4080, speaker: "gopal",    text: "Jo nakli signal bhejta hai, woh humara sabr naap raha hota hai!", emotion: "wink", targetX: 0 },
  // Chunk 06 (4080..4890)
  { start: 4080, end: 4380, speaker: "narrator", text: "Purani lohe ki almari se ek phati hui logbook mili!", emotion: "suspicious", targetX: 0 },
  { start: 4380, end: 4650, speaker: "munna",    text: "Sector 7 ke baad raasta band nahi... BADLA hua hai!", emotion: "excited", targetX: 140 },
  { start: 4650, end: 4890, speaker: "haru",     text: "Saalon purani likhai hai, par beech mein ek line bilkul nayi si hai!", emotion: "suspicious", targetX: -160 },
  // Chunk 07 (4890..5700)
  { start: 4890, end: 5250, speaker: "gopal",    text: "Reflector, drone aur logbook... sab ek hi khel ka tukda hai!", emotion: "calm", targetX: 0 },
  { start: 5250, end: 5490, speaker: "munna",    text: "Toh kya hum wahan jayein?", emotion: "excited", targetX: 150 },
  { start: 5490, end: 5700, speaker: "gopal",    text: "Jayenge zaroor... par unke nakshe se nahi, apne dimaag se!", emotion: "smirk", targetX: 0 },
  // Chunk 08 (5700..6510)
  { start: 5700, end: 5940, speaker: "munna",    text: "Ustaad main aage chaloon! Trap mila toh ek second mein ulat jaunga!", emotion: "excited", targetX: 170 },
  { start: 5940, end: 6180, speaker: "haru",     text: "Tu pehle apna boot toh baandh le, warna khud hi taar mein ulajh jayega!", emotion: "laugh", targetX: -180 },
  { start: 6180, end: 6510, speaker: "gopal",    text: "Dono chup! Pehle dekhein jahan signal kat-ta hai wahan aawaaz kyun goonjti hai!", emotion: "calm", targetX: 0 },
  // Chunk 09 (6510..7320)
  { start: 6510, end: 6810, speaker: "narrator", text: "Raat ke andhere mein reflector chamka... naksha badal gaya!", emotion: "suspicious", targetX: 0 },
  { start: 6810, end: 7080, speaker: "gopal",    text: "Bas do minute aur... ab asli khiladi saamne aayega!", emotion: "smirk", targetX: -40 },
  { start: 7080, end: 7320, speaker: "kasim",    text: "Boundary check active... har movement monitor ho rahi hai!", emotion: "smirk", targetX: 180 },
  // Chunk 10 (7320..8040)
  { start: 7320, end: 7650, speaker: "narrator", text: "Khaali gate khula tha... aur zameen par sirf do taaze kadmon ke nishaan!", emotion: "suspicious", targetX: 0 },
  { start: 7650, end: 7860, speaker: "gopal",    text: "Aaj tumne sirf border ka darwaza dekha hai!", emotion: "wink", targetX: 0 },
  { start: 7860, end: 8040, speaker: "gopal",    text: "Part 2 mein dekhenge is gate ke peeche kaun baitha hai aur naksha kyun badla!", emotion: "wink", targetX: 0 },
] as const;

export function getChunkAt(frame: number) {
  for (const c of P1_CHUNKS) {
    if (frame >= c.start && frame < c.end) return c;
  }
  return P1_CHUNKS[P1_CHUNKS.length - 1];
}

export function getDialogueAt(frame: number): DialogueCue {
  for (const d of P1_DIALOGUES) {
    if (frame >= d.start && frame < d.end) return d;
  }
  return P1_DIALOGUES[P1_DIALOGUES.length - 1];
}

export interface Camera2DState {
  panX: number;
  panY: number;
  zoom: number;
  rotDeg: number;
  moveKind: CamMoveKind;
  segmentIndex: number;
}

const MOVE_CYCLE: readonly CamMoveKind[] = [
  "push_in",
  "pan_right",
  "crane_down",
  "arc_orbit",
  "pull_back",
  "pan_left",
  "crane_up",
  "bank_tilt",
];

const easeInOut = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Explicit 5.0s (150-frame) directional camera motion — NEVER frozen on one coordinate!
export function cameraAtFrame(frame: number): Camera2DState {
  const f = clamp(frame, 0, GOPAL_P1_FRAMES - 1);
  const seg = Math.floor(f / CAM_SEGMENT_FRAMES);
  const localT = (f - seg * CAM_SEGMENT_FRAMES) / CAM_SEGMENT_FRAMES;
  const e = easeInOut(localT);
  const kind = MOVE_CYCLE[seg % MOVE_CYCLE.length];
  const dlg = getDialogueAt(f);

  let panX = dlg.targetX * 0.28;
  let panY = 0;
  let zoom = 1.04;
  let rotDeg = 0;

  switch (kind) {
    case "push_in":
      zoom = lerp(1.0, 1.18, e);
      panX += lerp(-36, 22, e);
      panY = lerp(16, -24, e);
      rotDeg = lerp(-0.6, 0.5, e);
      break;
    case "pan_right":
      panX += lerp(-115, 115, e);
      panY = Math.sin(localT * Math.PI) * -18;
      zoom = lerp(1.05, 1.11, Math.sin(localT * Math.PI));
      rotDeg = lerp(-0.5, 0.8, e);
      break;
    case "crane_down":
      panY = lerp(-76, 54, e);
      panX += lerp(30, -20, e);
      zoom = lerp(1.02, 1.14, e);
      rotDeg = lerp(0.7, -0.4, e);
      break;
    case "arc_orbit":
      panX += Math.sin(localT * Math.PI * 1.15 - 0.5) * 96;
      panY = Math.cos(localT * Math.PI) * 38;
      zoom = lerp(1.08, 1.17, Math.sin(localT * Math.PI));
      rotDeg = Math.sin(localT * Math.PI) * 1.4;
      break;
    case "pull_back":
      zoom = lerp(1.2, 1.01, e);
      panX += lerp(44, -38, e);
      panY = lerp(-28, 22, e);
      rotDeg = lerp(0.8, -0.5, e);
      break;
    case "pan_left":
      panX += lerp(115, -115, e);
      panY = Math.sin(localT * Math.PI) * 16;
      zoom = lerp(1.06, 1.12, Math.sin(localT * Math.PI));
      rotDeg = lerp(0.6, -0.7, e);
      break;
    case "crane_up":
      panY = lerp(64, -68, e);
      panX += lerp(-28, 34, e);
      zoom = lerp(1.13, 1.02, e);
      rotDeg = lerp(-0.8, 0.4, e);
      break;
    case "bank_tilt":
      panX += lerp(-58, 58, e);
      panY = lerp(-20, 26, e);
      zoom = lerp(1.04, 1.15, e);
      rotDeg = lerp(-1.8, 1.8, e);
      break;
  }

  return { panX, panY, zoom, rotDeg, moveKind: kind, segmentIndex: seg };
}
