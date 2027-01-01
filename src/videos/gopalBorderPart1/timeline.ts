// GOPAL BHAR BORDER SERIES — PART 1 (16:9 YouTube Long-Form: 1920x1080, 30fps, 8040f = 268.0s)
// Exact zero-gap narration sync (measured from supplied ElevenLabs MP3 frames):
//   Audio 1: 81.6327s = 2449 frames (0..2449)
//   Audio 2: 186.1224s = 5584 frames (2449..8033)
//   Natural ending hold: 7 frames (8033..8040)
// STRICT 5-SECOND (150-FRAME) CAMERA-MOTION LOCK: Every 150-frame segment executes a directional move.
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";

export const GOPAL_P1_WIDTH = STYLE_LOCK.safeZones.canvas16x9.width;
export const GOPAL_P1_HEIGHT = STYLE_LOCK.safeZones.canvas16x9.height;
export const GOPAL_P1_FPS = 30;
export const GOPAL_P1_AUDIO1_FRAMES = 2449; // 81.633s (zero gap!)
export const GOPAL_P1_AUDIO2_FRAMES = 5584; // 186.122s
export const GOPAL_P1_AUDIO_TOTAL_FRAMES = GOPAL_P1_AUDIO1_FRAMES + GOPAL_P1_AUDIO2_FRAMES; // 8033
export const GOPAL_P1_FRAMES = 8040; // 268.0s (7-frame natural ending hold)
export const CAM_SEGMENT_FRAMES = 150; // exact 5.0s per camera move

export type SpeakerId = "gopal" | "munna" | "haru" | "murga" | "narrator";
export type EmotionId =
  | "calm"
  | "excited"
  | "suspicious"
  | "smirk"
  | "laugh"
  | "wink"
  | "nervous"
  | "serious"
  | "embarrassed";

export type CamMoveKind =
  | "push_in"
  | "pull_back"
  | "crane_up"
  | "crane_down"
  | "pan_left"
  | "pan_right"
  | "arc_orbit"
  | "bank_tilt";

// 10 contiguous chunks aligned precisely to actual spoken narration boundaries
export const P1_CHUNKS = [
  { id: 1,  start: 0,    end: 515,  label: "Scene 01 · Radar & Murga-Daba",     sky: "night_indigo" as const, mood: "mystery_comedy" as const },
  { id: 2,  start: 515,  end: 1775, label: "Scene 02 · Midnight Outpost",       sky: "night_indigo" as const, mood: "tension_calm" as const },
  { id: 3,  start: 1775, end: 2449, label: "Scene 03 · 3 Previous Incidents",   sky: "night_indigo" as const, mood: "flashback_comedy" as const },
  { id: 4,  start: 2449, end: 3068, label: "Scene 04 · The Drone Incident",     sky: "daytime" as const,      mood: "action_comedy" as const },
  { id: 5,  start: 3068, end: 3880, label: "Scene 05 · Old Radio Parts",        sky: "daytime" as const,      mood: "investigative" as const },
  { id: 6,  start: 3880, end: 4765, label: "Scene 06 · Steel Almari & Logbook", sky: "daytime" as const,      mood: "discovery" as const },
  { id: 7,  start: 4765, end: 5610, label: "Scene 07 · Connecting The Clues",   sky: "daytime" as const,      mood: "analysis" as const },
  { id: 8,  start: 5610, end: 6842, label: "Scene 08 · Banter & Lock Pebble",   sky: "daytime" as const,      mood: "banter_comedy" as const },
  { id: 9,  start: 6842, end: 7130, label: "Scene 09 · The Distant Horn",       sky: "night_indigo" as const, mood: "rising_suspense" as const },
  { id: 10, start: 7130, end: 8040, label: "Scene 10 · The Open Gate",          sky: "night_indigo" as const, mood: "cliffhanger" as const },
] as const;

export interface DialogueCue {
  start: number;
  end: number;
  speaker: SpeakerId;
  text: string;
  emotion: EmotionId;
  targetX: number; // safe 16:9 world X offset so active speaker stays cleanly framed
  shot?: string;
}

// Key verified audio-event frame anchors (30fps)
export const AUDIO_EVENTS = {
  radarBlip1: 24,
  radarBlip2: 46,
  radarBlip3: 68,
  murgaRevealStart: 145,
  gopalLaughStart: 295,
  engineRumbleStart: 712,
  chaiGlassDown: 1390,
  drumStart: 1920,
  birdsStart: 2011,
  loudspeakerStart: 2095,
  munnaBudgetLaugh: 2231,
  droneEnter: 2449,
  droneBatteryDetach: 2815,
  droneThud: 2934, // Audio 2 ~16.17s
  workshopFlashbackStart: 3414,
  workshopFlashbackEnd: 3690,
  almariCreak: 4070, // Audio 2 ~54.03s
  logbookReveal: 4160,
  logbookQuoteRead: 4354,
  evidenceConnectStart: 4874,
  bootlaceInsertStart: 5896,
  bootlaceInsertEnd: 6090,
  pebbleFlashbackStart: 6337,
  pebbleFlashbackEnd: 6632,
  distantHorn: 6842, // Audio 2 ~146.43s
  reflectorFlash: 7130,
  munnaAdvance: 7298,
  haruLanternLift: 7400,
  openGateReveal: 7498,
  footprintsReveal: 7610,
  gopalFinalSmile: 7710,
  part2Tease: 7830,
} as const;

// Dialogue sheet strictly following the actual spoken words in Audio 1 + Audio 2
// (Zero invented dialogue, zero unsupported speakers.)
export const P1_DIALOGUES: readonly DialogueCue[] = [
  // Chunk 01 — Scene 01 (0..515)
  { start: 0,    end: 145,  speaker: "narrator", text: "Border ke radar par achanak teen laal battiyan jali, aur sabki saans ruk gayi.", emotion: "suspicious", targetX: 60, shot: "radar_alert" },
  { start: 145,  end: 295,  speaker: "narrator", text: "Par jaise hi zoom hua, nikla ek purana murga-daba jo hawa se baj raha tha!", emotion: "laugh", targetX: -40, shot: "murga_daba" },
  { start: 295,  end: 372,  speaker: "gopal",    text: "Gopal tez lehje mein hasa...", emotion: "laugh", targetX: 0, shot: "gopal_laugh" },
  { start: 372,  end: 515,  speaker: "gopal",    text: "“Dushman ne socha hum dar jayenge, par pehle apna signal toh check kar le!”", emotion: "smirk", targetX: 0, shot: "gopal_smirk" },

  // Chunk 02 — Scene 02 (515..1775)
  { start: 515,  end: 712,  speaker: "narrator", text: "Aakhiri chowki par raat ke 12 baj rahe hain. Baahar sirf patthar, taar aur hawa ki seeti.", emotion: "suspicious", targetX: -30, shot: "wide_midnight" },
  { start: 712,  end: 856,  speaker: "narrator", text: "Achanak door se ek engine ki garagarahat aayi — gharr, gharr, gharr!", emotion: "suspicious", targetX: 110, shot: "engine_rumble" },
  { start: 856,  end: 1098, speaker: "munna",    text: "“Ustaad! Gaadi aayi! Gaadi aayi! Shayad border paar karke seedha andar ghus rahi hai!”", emotion: "nervous", targetX: 140, shot: "munna_panic" },
  { start: 1098, end: 1377, speaker: "haru",     text: "“Ruk re chhokre... gaadi hoti toh headlight dikhti! Yeh koi purani cheez atki hui hai.”", emotion: "suspicious", targetX: -140, shot: "haru_doubt" },
  { start: 1377, end: 1512, speaker: "gopal",    text: "Gopal ne chai ka glass rakha aur shaant aawaaz mein bola...", emotion: "calm", targetX: 0, shot: "chai_down" },
  { start: 1512, end: 1775, speaker: "gopal",    text: "“Munna, pehle apni aankh aur aawaaz dono ka gear kam kar! Har garagarahat hamla nahi hoti.”", emotion: "calm", targetX: 0, shot: "gopal_calm" },

  // Chunk 03 — Scene 03 (1775..2449)
  { start: 1775, end: 1920, speaker: "narrator", text: "Phir unhone ek-ek karke pichle hafte ki teen chhoti ghatnayein yaad ki.", emotion: "calm", targetX: 0, shot: "trio_recall" },
  { start: 1920, end: 2011, speaker: "narrator", text: "Pehle din fence ke paas khaali plastic drum mila.", emotion: "suspicious", targetX: 80, shot: "fb_drum" },
  { start: 2011, end: 2095, speaker: "narrator", text: "Doosre din radar par pakshi ka jhund...", emotion: "laugh", targetX: -60, shot: "fb_birds" },
  { start: 2095, end: 2231, speaker: "narrator", text: "Aur teesre din ek toota loudspeaker khud-ba-khud “SAAVDHAN!” bol raha tha!", emotion: "laugh", targetX: 30, shot: "fb_speaker" },
  { start: 2231, end: 2449, speaker: "munna",    text: "“Matlab dushman ke paas budget kam hai, par drama full hai!”", emotion: "laugh", targetX: 90, shot: "murga_laugh" },

  // Chunk 04 — Scene 04 (2449..3068)
  { start: 2449, end: 2615, speaker: "narrator", text: "Dopeher hote-hote aasman mein ek chhota sa drone aaya — zig-zag, tez, makkhi ki tarah!", emotion: "excited", targetX: 40, shot: "drone_zigzag" },
  { start: 2615, end: 2776, speaker: "munna",    text: "“Ab gaya kaam se! Yeh toh seedha humare upar girne wala hai!”", emotion: "nervous", targetX: 130, shot: "munna_drone" },
  { start: 2776, end: 2934, speaker: "gopal",    text: "“Dekh toh sahi, iski battery aadhe raaste mein hi gir gayi!”", emotion: "calm", targetX: -30, shot: "gopal_point" },
  { start: 2934, end: 3068, speaker: "narrator", text: "THUD! Door jhaadiyon mein jaake gira aur khaamoshi chha gayi.", emotion: "calm", targetX: 140, shot: "drone_crash" },

  // Chunk 05 — Scene 05 (3068..3880)
  { start: 3068, end: 3414, speaker: "haru",     text: "“Gopal babu, agar sab nakli hai toh iske peeche mehnat kaun kar raha hai?”", emotion: "suspicious", targetX: -120, shot: "haru_bino" },
  { start: 3414, end: 3690, speaker: "narrator", text: "Flashback: Teen din pehle mechanic ne bataya tha ki purane radio parts khareede ja rahe hain.", emotion: "calm", targetX: 0, shot: "fb_workshop" },
  { start: 3690, end: 3880, speaker: "gopal",    text: "“Jo aadmi nakli signal bhejta hai, woh asal mein humara sabr naap raha hota hai.”", emotion: "serious", targetX: 0, shot: "gopal_thought" },

  // Chunk 06 — Scene 06 (3880..4765)
  { start: 3880, end: 4076, speaker: "gopal",    text: "“Ek chhota sa break, paani pee lo — ab purani almari khulne wali hai.”", emotion: "wink", targetX: -20, shot: "gopal_wink" },
  { start: 4076, end: 4354, speaker: "narrator", text: "Chowki ke peeche purani lohe ki almari se ek phati hui logbook mili. Panna palat-te hi dhool udi...", emotion: "suspicious", targetX: 0, shot: "almari_open" },
  { start: 4354, end: 4536, speaker: "munna",    text: "“Sector 7 ke baad rasta band nahi, badla hua hai — Time table mat badalna.”", emotion: "excited", targetX: 0, shot: "logbook_cu" },
  { start: 4536, end: 4765, speaker: "haru",     text: "“Yahan saalon purani likhai hai, par beech mein ek line bilkul nayi si lagti hai.”", emotion: "suspicious", targetX: -110, shot: "haru_glasses" },

  // Chunk 07 — Scene 07 (4765..5610)
  { start: 4765, end: 4874, speaker: "narrator", text: "Gopal ne pencil ghumayi aur teeno hisson ka hisaab joda...", emotion: "serious", targetX: -30, shot: "gopal_eyes" },
  { start: 4874, end: 5110, speaker: "gopal",    text: "“Pehla: reflector ka chamakna. Doosra: drone ka girna. Teesra: badla hua mod.”", emotion: "serious", targetX: 0, shot: "clue_board" },
  { start: 5110, end: 5386, speaker: "gopal",    text: "“Sab ek hi khel ka tukda hai! Koi humein kamzor pehre wale raaste bhejna chahta hai.”", emotion: "smirk", targetX: -20, shot: "map_trap" },
  { start: 5386, end: 5458, speaker: "munna",    text: "“Toh kya hum wahan jayein?”", emotion: "excited", targetX: 140, shot: "munna_ask" },
  { start: 5458, end: 5610, speaker: "gopal",    text: "“Jayenge zaroor, par unke nakshe se nahi... apne dimaag se!”", emotion: "smirk", targetX: 0, shot: "gopal_plan" },

  // Chunk 08 — Scene 08 (5610..6842)
  { start: 5610, end: 5896, speaker: "munna",    text: "“Ustaad main aage chaloon! Koi trap mila toh ek second mein ulat jaunga!”", emotion: "excited", targetX: 140, shot: "munna_eager" },
  { start: 5896, end: 6090, speaker: "haru",     text: "“Tu pehle apna boot toh baandh le, warna khud hi taar mein ulajh jayega!”", emotion: "laugh", targetX: -120, shot: "boot_gag" },
  { start: 6090, end: 6337, speaker: "gopal",    text: "“Dono chup! Pehle dekhenge jahan signal kat-ta hai wahan aawaaz kyun goonjti hai.”", emotion: "calm", targetX: 0, shot: "gopal_hush" },
  { start: 6337, end: 6632, speaker: "narrator", text: "Pichli baar ek chhote se patthar ne poore gate ka lock jaam kar diya tha!", emotion: "laugh", targetX: 0, shot: "fb_pebble" },
  { start: 6632, end: 6842, speaker: "narrator", text: "Hans-mazaak ke beech sabko ehsaas hua — border par chhoti detail bhi bada raaz chhupati hai.", emotion: "calm", targetX: 0, shot: "trio_laugh" },

  // Chunk 09 — Scene 09 (6842..7130)
  { start: 6842, end: 6940, speaker: "narrator", text: "Door se ek halka horn bajta hai...", emotion: "serious", targetX: 90, shot: "horizon_horn" },
  { start: 6940, end: 7130, speaker: "gopal",    text: "“Bas do minute aur... ab asli khiladi saamne aayega.”", emotion: "serious", targetX: 0, shot: "gopal_whisper" },

  // Chunk 10 — Scene 10 (7130..8040)
  { start: 7130, end: 7298, speaker: "narrator", text: "Raat ke andhere mein reflector chamakta hai, aur nakshe par ek nayi line khul jaati hai.", emotion: "suspicious", targetX: 60, shot: "night_reflector" },
  { start: 7298, end: 7400, speaker: "narrator", text: "Munna saans rokkar aage badhta hai.", emotion: "nervous", targetX: 120, shot: "munna_sneak" },
  { start: 7400, end: 7498, speaker: "narrator", text: "Chacha Haru lantern ooncha karte hain, aur Gopal gate ke paas ruk jaate hain.", emotion: "serious", targetX: -60, shot: "haru_lantern" },
  { start: 7498, end: 7610, speaker: "narrator", text: "Lekin wahan koi fauj nahi — ek khaali gate khula milta hai...", emotion: "suspicious", targetX: 0, shot: "open_gate" },
  { start: 7610, end: 7710, speaker: "narrator", text: "Aur zameen par sirf do taaze kadmon ke nishaan.", emotion: "serious", targetX: 0, shot: "footprints_cu" },
  { start: 7710, end: 7830, speaker: "gopal",    text: "“Aaj tumne sirf border ka darwaza dekha hai.”", emotion: "smirk", targetX: 0, shot: "gopal_finale" },
  { start: 7830, end: 8040, speaker: "gopal",    text: "“Part 2 mein dekhenge is gate ke peeche kaun baitha hai, aur naksha kyun badla!”", emotion: "wink", targetX: 0, shot: "part2_tease" },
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

// Story-motivated 5.0s (150-frame) directional camera motion — NEVER frozen on one coordinate!
export function cameraAtFrame(frame: number): Camera2DState {
  const f = clamp(frame, 0, GOPAL_P1_FRAMES - 1);
  const seg = Math.floor(f / CAM_SEGMENT_FRAMES);
  const localT = (f - seg * CAM_SEGMENT_FRAMES) / CAM_SEGMENT_FRAMES;
  const e = easeInOut(localT);
  const chunk = getChunkAt(f);
  const dlg = getDialogueAt(f);

  // Use slower, suspenseful moves for mystery/cliffhanger & energetic tracking for action/comedy
  const suspenseScale =
    chunk.mood === "cliffhanger" || chunk.mood === "rising_suspense" || chunk.mood === "discovery"
      ? 0.72
      : chunk.mood === "action_comedy"
        ? 1.1
        : 0.9;

  const kind: CamMoveKind =
    chunk.id === 10 && f >= AUDIO_EVENTS.footprintsReveal && f < AUDIO_EVENTS.gopalFinalSmile
      ? "push_in"
      : MOVE_CYCLE[seg % MOVE_CYCLE.length];

  let panX = dlg.targetX * 0.24;
  let panY = 0;
  let zoom = 1.04;
  let rotDeg = 0;

  switch (kind) {
    case "push_in":
      zoom = lerp(1.01, 1.15, e);
      panX += lerp(-24, 18, e) * suspenseScale;
      panY = lerp(12, -16, e) * suspenseScale;
      rotDeg = lerp(-0.35, 0.3, e) * suspenseScale;
      break;
    case "pan_right":
      panX += lerp(-78, 78, e) * suspenseScale;
      panY = Math.sin(localT * Math.PI) * -12;
      zoom = lerp(1.04, 1.1, Math.sin(localT * Math.PI));
      rotDeg = lerp(-0.35, 0.45, e) * suspenseScale;
      break;
    case "crane_down":
      panY = lerp(-48, 36, e) * suspenseScale;
      panX += lerp(22, -16, e) * suspenseScale;
      zoom = lerp(1.02, 1.12, e);
      rotDeg = lerp(0.4, -0.3, e) * suspenseScale;
      break;
    case "arc_orbit":
      panX += Math.sin(localT * Math.PI * 1.1 - 0.45) * 66 * suspenseScale;
      panY = Math.cos(localT * Math.PI) * 24 * suspenseScale;
      zoom = lerp(1.06, 1.13, Math.sin(localT * Math.PI));
      rotDeg = Math.sin(localT * Math.PI) * 0.9 * suspenseScale;
      break;
    case "pull_back":
      zoom = lerp(1.16, 1.01, e);
      panX += lerp(28, -24, e) * suspenseScale;
      panY = lerp(-18, 14, e) * suspenseScale;
      rotDeg = lerp(0.45, -0.3, e) * suspenseScale;
      break;
    case "pan_left":
      panX += lerp(78, -78, e) * suspenseScale;
      panY = Math.sin(localT * Math.PI) * 12;
      zoom = lerp(1.05, 1.11, Math.sin(localT * Math.PI));
      rotDeg = lerp(0.4, -0.45, e) * suspenseScale;
      break;
    case "crane_up":
      panY = lerp(42, -44, e) * suspenseScale;
      panX += lerp(-20, 22, e) * suspenseScale;
      zoom = lerp(1.11, 1.02, e);
      rotDeg = lerp(-0.45, 0.25, e) * suspenseScale;
      break;
    case "bank_tilt":
      panX += lerp(-40, 40, e) * suspenseScale;
      panY = lerp(-14, 18, e) * suspenseScale;
      zoom = lerp(1.03, 1.12, e);
      rotDeg = lerp(-1.1, 1.1, e) * suspenseScale;
      break;
  }

  return { panX, panY, zoom, rotDeg, moveKind: kind, segmentIndex: seg };
}
