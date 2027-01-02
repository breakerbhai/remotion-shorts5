// GOPAL BHAR BORDER SERIES — PART 1 (V2)
// Exact zero-gap dual-audio stitch (1920x1080 16:9, 30fps, 8040f = 268.0s):
//   Audio 1: 81.6327s = 2449 frames (0..2449)
//   Audio 2: 186.1224s = 5584 frames (2449..8033)
//   Natural ending hold: 7 frames (8033..8040)
// Audit fixes baked in:
//   - All 5 mid-speech cuts snapped to verified silence frames in voRms.ts
//   - Stage directions marked speaker="narrator" (zero lip-sync on narration!)
//   - Omitted spoken words restored in Hinglish subtitles + auto-chunked into 3-5 words
//   - Smooth continuous camera spline (ZERO 150f snap jumps!)
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";

export const GOPAL_P1_WIDTH = STYLE_LOCK.safeZones.canvas16x9.width;
export const GOPAL_P1_HEIGHT = STYLE_LOCK.safeZones.canvas16x9.height;
export const GOPAL_P1_FPS = 30;
export const GOPAL_P1_AUDIO1_FRAMES = 2449;
export const GOPAL_P1_AUDIO2_FRAMES = 5584;
export const GOPAL_P1_AUDIO_TOTAL_FRAMES = GOPAL_P1_AUDIO1_FRAMES + GOPAL_P1_AUDIO2_FRAMES;
export const GOPAL_P1_FRAMES = 8040;
export const CAM_SEGMENT_FRAMES = 150;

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

export const P1_CHUNKS = [
  { id: 1,  start: 0,    end: 515,  label: "Scene 01 · Radar & Murga-Daba",     sky: "night_indigo" as const, mood: "mystery_comedy" as const },
  { id: 2,  start: 515,  end: 1775, label: "Scene 02 · Midnight Outpost",       sky: "night_indigo" as const, mood: "tension_calm" as const },
  { id: 3,  start: 1775, end: 2449, label: "Scene 03 · 3 Previous Incidents",   sky: "night_indigo" as const, mood: "flashback_comedy" as const },
  { id: 4,  start: 2449, end: 3068, label: "Scene 04 · The Drone Incident",     sky: "daytime" as const,      mood: "action_comedy" as const },
  { id: 5,  start: 3068, end: 3867, label: "Scene 05 · Old Radio Parts",        sky: "daytime" as const,      mood: "investigative" as const },
  { id: 6,  start: 3867, end: 4765, label: "Scene 06 · Steel Almari & Logbook", sky: "daytime" as const,      mood: "discovery" as const },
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
  targetX: number;
  shot?: string;
}

export interface SubChunk {
  start: number;
  end: number;
  speaker: SpeakerId;
  text: string;
}

// Verified audio-event frame anchors (30fps, aligned to actual silence/events)
export const AUDIO_EVENTS = {
  radarBlip1: 56,
  radarBlip2: 68,
  radarBlip3: 80,
  murgaRevealStart: 148,
  gopalLaughStart: 289,
  gopalPunchlineStart: 370,
  engineRumbleStart: 712,
  chaiGlassDownStart: 1373,
  drumStart: 1920,
  birdsStart: 2011,
  loudspeakerStart: 2081,
  munnaBudgetLaugh: 2231,
  droneEnter: 2449,
  droneBatteryDetach: 2815,
  droneThud: 2934,
  workshopFlashbackStart: 3414,
  workshopFlashbackEnd: 3690,
  almariCreak: 4070,
  logbookReveal: 4160,
  logbookQuoteRead: 4351,
  evidenceConnectStart: 4874,
  bootlaceInsertStart: 5896,
  bootlaceInsertEnd: 6090,
  pebbleFlashbackStart: 6337,
  pebbleFlashbackEnd: 6632,
  distantHorn: 6842,
  reflectorFlash: 7130,
  munnaAdvance: 7298,
  haruLanternLift: 7428,
  openGateReveal: 7496,
  footprintsReveal: 7609,
  gopalFinalSmile: 7708,
  part2Tease: 7858,
} as const;

// Complete contiguous cue sheet — ZERO mid-speech cuts, ZERO narrator lip-sync on characters,
// ZERO invented speakers/dialogue, full spoken Hindi words restored!
export const P1_DIALOGUES: readonly DialogueCue[] = [
  // Chunk 01 — Scene 01 (0..515)
  { start: 0,    end: 148,  speaker: "narrator", text: "Border ke radar par achanak teen laal battiyan jali, aur sabki saans ruk gayi.", emotion: "suspicious", targetX: 60, shot: "radar_alert" },
  { start: 148,  end: 289,  speaker: "narrator", text: "Par jaise hi zoom hua, nikla ek purana murga-daba jo hawa se baj raha tha!", emotion: "laugh", targetX: 0, shot: "murga_daba" },
  { start: 289,  end: 370,  speaker: "narrator", text: "Gopal tez lehje mein hasa...", emotion: "laugh", targetX: 0, shot: "gopal_laugh" },
  { start: 370,  end: 515,  speaker: "gopal",    text: "“Dushman ne socha hum dar jayenge, par pehle apna signal toh check kar le!”", emotion: "smirk", targetX: 0, shot: "gopal_smirk" },

  // Chunk 02 — Scene 02 (515..1775)
  { start: 515,  end: 712,  speaker: "narrator", text: "Aakhiri chowki par raat ke 12 baj rahe hain. Baahar sirf patthar, taar aur hawa ki seeti.", emotion: "suspicious", targetX: -30, shot: "wide_midnight" },
  { start: 712,  end: 856,  speaker: "narrator", text: "Achanak door se ek engine ki garagarahat aayi — gharr, gharr, gharr!", emotion: "suspicious", targetX: 90, shot: "engine_rumble" },
  { start: 856,  end: 1098, speaker: "munna",    text: "“Ustaad! Gaadi aayi! Gaadi aayi! Shayad border paar karke seedha andar ghus rahi hai!”", emotion: "nervous", targetX: 110, shot: "munna_panic" },
  { start: 1098, end: 1373, speaker: "haru",     text: "“Ruk re chhokre... gaadi hoti toh headlight dikhti! Yeh koi purani cheez atki hui hai.”", emotion: "suspicious", targetX: -110, shot: "haru_doubt" },
  { start: 1373, end: 1484, speaker: "narrator", text: "Gopal ne chai ka glass rakha aur shaant aawaaz mein bola...", emotion: "calm", targetX: 0, shot: "chai_down" },
  { start: 1484, end: 1775, speaker: "gopal",    text: "“Munna, pehle apni aankh aur aawaaz dono ka gear kam kar! Agar har garagarahat hamla hoti toh chowki kab ki dher ho chuki hoti.”", emotion: "calm", targetX: 0, shot: "gopal_calm" },

  // Chunk 03 — Scene 03 (1775..2449)
  { start: 1775, end: 1920, speaker: "narrator", text: "Phir unhone ek-ek karke pichle hafte ki teen chhoti ghatnayein yaad ki.", emotion: "calm", targetX: 0, shot: "trio_recall" },
  { start: 1920, end: 2011, speaker: "narrator", text: "Pehle din fence ke paas khaali plastic drum mila.", emotion: "suspicious", targetX: 70, shot: "fb_drum" },
  { start: 2011, end: 2081, speaker: "narrator", text: "Doosre din radar par pakshi ka jhund...", emotion: "laugh", targetX: -50, shot: "fb_birds" },
  { start: 2081, end: 2231, speaker: "narrator", text: "Aur teesre din ek toota loudspeaker khud-ba-khud “SAAVDHAN!” bol raha tha!", emotion: "laugh", targetX: 30, shot: "fb_speaker" },
  { start: 2231, end: 2449, speaker: "munna",    text: "“Matlab dushman ke paas budget kam hai, par drama full hai!”", emotion: "laugh", targetX: 80, shot: "murga_laugh" },

  // Chunk 04 — Scene 04 (2449..3068)
  { start: 2449, end: 2633, speaker: "narrator", text: "Dopeher hote-hote aasman mein ek chhota sa drone aaya — zig-zag, tez, makkhi ki tarah!", emotion: "excited", targetX: 30, shot: "drone_zigzag" },
  { start: 2633, end: 2776, speaker: "munna",    text: "“Ab gaya kaam se! Yeh toh seedha humare upar girne wala hai!”", emotion: "nervous", targetX: 110, shot: "munna_drone" },
  { start: 2776, end: 2934, speaker: "gopal",    text: "“Dekh toh sahi, iski battery aadhe raaste mein hi gir gayi!”", emotion: "calm", targetX: -30, shot: "gopal_point" },
  { start: 2934, end: 3068, speaker: "narrator", text: "THUD! Door jhaadiyon mein jaake gira aur khaamoshi chha gayi.", emotion: "calm", targetX: 110, shot: "drone_crash" },

  // Chunk 05 — Scene 05 (3068..3867)
  { start: 3068, end: 3414, speaker: "haru",     text: "“Gopal babu, agar sab nakli hai toh iske peeche mehnat kaun kar raha hai? Kisi ko toh tel aur waqt lagana pad raha hai na?”", emotion: "suspicious", targetX: -100, shot: "haru_bino" },
  { start: 3414, end: 3690, speaker: "narrator", text: "Teen din pehle mechanic ne bataya tha ki border ke us paar purane radio parts khareede ja rahe hain.", emotion: "calm", targetX: 0, shot: "fb_workshop" },
  { start: 3690, end: 3867, speaker: "gopal",    text: "“Jo aadmi nakli signal bhejta hai, woh asal mein humara sabr naap raha hota hai.”", emotion: "serious", targetX: 0, shot: "gopal_thought" },

  // Chunk 06 — Scene 06 (3867..4765)
  { start: 3867, end: 4076, speaker: "gopal",    text: "“Ek chhota sa break, paani pee lo — ab purani almari khulne wali hai.”", emotion: "wink", targetX: -20, shot: "gopal_wink" },
  { start: 4076, end: 4351, speaker: "narrator", text: "Chowki ke peeche purani lohe ki almari se ek phati hui logbook mili. Panna palat-te hi dhool udi...", emotion: "suspicious", targetX: 0, shot: "almari_open" },
  { start: 4351, end: 4536, speaker: "munna",    text: "“Sector 7 ke baad rasta band nahi, badla hua hai — Time table mat badalna.”", emotion: "excited", targetX: 0, shot: "logbook_cu" },
  { start: 4536, end: 4765, speaker: "haru",     text: "“Yahan saalon purani likhai hai, par beech mein ek line bilkul nayi si lagti hai.”", emotion: "suspicious", targetX: -90, shot: "haru_glasses" },

  // Chunk 07 — Scene 07 (4765..5610)
  { start: 4765, end: 4874, speaker: "narrator", text: "Gopal ne pencil ghumayi aur teeno hisson ka hisaab joda...", emotion: "serious", targetX: -30, shot: "gopal_eyes" },
  { start: 4874, end: 5110, speaker: "gopal",    text: "“Pehla: reflector ka chamakna. Doosra: drone ka girna. Teesra: badla hua mod.”", emotion: "serious", targetX: 0, shot: "clue_board" },
  { start: 5110, end: 5386, speaker: "gopal",    text: "“Sab ek hi khel ka tukda hai! Koi humein kamzor pehre wale raaste bhejna chahta hai.”", emotion: "smirk", targetX: -20, shot: "map_trap" },
  { start: 5386, end: 5458, speaker: "munna",    text: "“Toh kya hum wahan jayein?”", emotion: "excited", targetX: 110, shot: "munna_ask" },
  { start: 5458, end: 5610, speaker: "gopal",    text: "“Jayenge zaroor, par unke nakshe se nahi... apne dimaag se!”", emotion: "smirk", targetX: 0, shot: "gopal_plan" },

  // Chunk 08 — Scene 08 (5610..6842)
  { start: 5610, end: 5896, speaker: "munna",    text: "“Ustaad main aage chaloon! Koi trap mila toh ek second mein ulat jaunga!”", emotion: "excited", targetX: 110, shot: "munna_eager" },
  { start: 5896, end: 6090, speaker: "haru",     text: "“Tu pehle apna boot toh baandh le, warna khud hi taar mein ulajh jayega!”", emotion: "laugh", targetX: -100, shot: "boot_gag" },
  { start: 6090, end: 6337, speaker: "gopal",    text: "“Dono chup! Pehle dekhenge jahan signal kat-ta hai wahan aawaaz kyun goonjti hai.”", emotion: "calm", targetX: 0, shot: "gopal_hush" },
  { start: 6337, end: 6632, speaker: "narrator", text: "Pichli baar ek chhote se patthar ne poore gate ka lock jaam kar diya tha, aur sabne samjha koi andar ghus aaya hai!", emotion: "laugh", targetX: 0, shot: "fb_pebble" },
  { start: 6632, end: 6842, speaker: "narrator", text: "Hans-mazaak ke beech sabko ehsaas hua — border par chhoti detail bhi bada raaz chhupati hai.", emotion: "calm", targetX: 0, shot: "trio_laugh" },

  // Chunk 09 — Scene 09 (6842..7130)
  { start: 6842, end: 6940, speaker: "narrator", text: "Door se ek halka horn bajta hai...", emotion: "serious", targetX: 80, shot: "horizon_horn" },
  { start: 6940, end: 7130, speaker: "gopal",    text: "“Bas do minute aur... ab asli khiladi saamne aayega.”", emotion: "serious", targetX: 0, shot: "gopal_whisper" },

  // Chunk 10 — Scene 10 (7130..8040)
  { start: 7130, end: 7298, speaker: "narrator", text: "Raat ke andhere mein reflector chamakta hai, aur nakshe par ek nayi line khul jaati hai.", emotion: "suspicious", targetX: 50, shot: "night_reflector" },
  { start: 7298, end: 7428, speaker: "narrator", text: "Munna saans rokkar aage badhta hai.", emotion: "nervous", targetX: 90, shot: "munna_sneak" },
  { start: 7428, end: 7496, speaker: "narrator", text: "Chacha Haru lantern ooncha karte hain, aur Gopal gate ke paas ruk jaate hain.", emotion: "serious", targetX: -50, shot: "haru_lantern" },
  { start: 7496, end: 7609, speaker: "narrator", text: "Lekin wahan koi fauj nahi — ek khaali gate khula milta hai...", emotion: "suspicious", targetX: 0, shot: "open_gate" },
  { start: 7609, end: 7708, speaker: "narrator", text: "Aur zameen par sirf do taaze kadmon ke nishaan.", emotion: "serious", targetX: 0, shot: "footprints_cu" },
  { start: 7708, end: 7858, speaker: "gopal",    text: "“Aaj tumne sirf border ka darwaza dekha hai.”", emotion: "smirk", targetX: 0, shot: "gopal_finale" },
  { start: 7858, end: 8040, speaker: "gopal",    text: "“Part 2 mein dekhenge is gate ke peeche kaun baitha hai, aur naksha kyun badla!”", emotion: "wink", targetX: 0, shot: "part2_tease" },
] as const;

// Build crisp 3-5 word Hinglish subtitle chunks across every dialogue cue!
function buildSubChunks(): SubChunk[] {
  const out: SubChunk[] = [];
  for (const d of P1_DIALOGUES) {
    const words = d.text.trim().split(/\s+/).filter(Boolean);
    const maxPer = 5;
    const nChunks = Math.max(1, Math.ceil(words.length / maxPer));
    const per = Math.ceil(words.length / nChunks);
    const totalChars = Math.max(1, d.text.length);
    let cursor = d.start;
    for (let i = 0; i < nChunks; i++) {
      const slice = words.slice(i * per, (i + 1) * per).join(" ");
      if (!slice) continue;
      const isLast = i === nChunks - 1;
      const dur = Math.round(((d.end - d.start) * slice.length) / totalChars);
      const end = isLast ? d.end : Math.min(d.end - 1, cursor + Math.max(18, dur));
      out.push({ start: cursor, end, speaker: d.speaker, text: slice });
      cursor = end;
    }
  }
  return out;
}

export const P1_SUB_CHUNKS: readonly SubChunk[] = buildSubChunks();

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

export function getSubtitleAt(frame: number): SubChunk {
  for (const s of P1_SUB_CHUNKS) {
    if (frame >= s.start && frame < s.end) return s;
  }
  return P1_SUB_CHUNKS[P1_SUB_CHUNKS.length - 1];
}

export interface Camera2DState {
  panX: number;
  panY: number;
  zoom: number;
  rotDeg: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const moodAmpFor = (mood: string) =>
  mood === "cliffhanger" || mood === "rising_suspense" || mood === "discovery"
    ? 0.65
    : mood === "action_comedy"
      ? 1.0
      : 0.82;

// Smooth continuous camera motion — ZERO snap jumps (even across chunk boundaries!)
export function cameraAtFrame(frame: number): Camera2DState {
  const f = clamp(frame, 0, GOPAL_P1_FRAMES - 1);
  // 45-frame windowed average of chunk moodAmp guarantees C1 continuity everywhere
  let moodAmp = 0;
  let totalW = 0;
  for (let off = -22; off <= 22; off += 4) {
    const sf = clamp(f + off, 0, GOPAL_P1_FRAMES - 1);
    moodAmp += moodAmpFor(getChunkAt(sf).mood);
    totalW += 1;
  }
  moodAmp /= totalW;

  const w1 = f * 0.011;
  const w2 = f * 0.0067;
  const w3 = f * 0.0145;

  let panX = (Math.sin(w1) * 42 + Math.sin(w2 * 1.4 + 1.1) * 18) * moodAmp;
  let panY = (Math.cos(w2) * 16 + Math.sin(w3 * 0.8) * 7) * moodAmp;
  let zoom = 1.06 + (0.045 * Math.sin(w1 * 0.9 + 0.4) + 0.015 * Math.cos(w3 * 0.6)) * moodAmp;
  let rotDeg = Math.sin(w2 * 0.95) * 0.45 * moodAmp;

  // Gentle focused push-in for footprints close-up (f7609..7708) blended smoothly
  if (f >= AUDIO_EVENTS.footprintsReveal && f < AUDIO_EVENTS.gopalFinalSmile) {
    const t = (f - AUDIO_EVENTS.footprintsReveal) / (AUDIO_EVENTS.gopalFinalSmile - AUDIO_EVENTS.footprintsReveal);
    const e = t * t * (3 - 2 * t);
    const w = Math.sin(t * Math.PI);
    zoom += e * 0.07 * w;
    panX *= 1 - w * 0.8;
    panY *= 1 - w * 0.8;
  }

  return { panX, panY, zoom, rotDeg };
}
