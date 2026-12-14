export type Expr =
  | "neutral"
  | "excited"
  | "shocked"
  | "angry"
  | "sad"
  | "smug"
  | "laughing"
  | "pointing"
  | "thinking"
  | "facepalm";

export type Pose =
  | "idle"
  | "pointing-left"
  | "pointing-right"
  | "arms-up"
  | "walking"
  | "sitting";

export type BgKind =
  | "empty_road"
  | "chai_thela"
  | "sunset_road"
  | "uncle_visit"
  | "crowd_rush"
  | "line_thela"
  | "night_closed";

export type CameraBeat =
  | "punch"
  | "pan-left"
  | "pan-right"
  | "shake"
  | "zoom-out";

export type SfxKind = "whoosh" | "pop" | "impact" | "cash" | "riser";

export type TransitionKind = "whip" | "flash" | "zoom" | "glitch" | "cut";

export interface PopupSpec {
  type: "money" | "card" | "image";
  value?: number;
  prefix?: string;
  color?: "yellow" | "green" | "red";
  title?: string;
  subtitle?: string;
  durationSec?: number;
}

export interface Beat {
  at: number; // seconds from start of video
  expression: Expr;
  pose?: Pose;
  camera?: CameraBeat;
  sfx?: SfxKind;
  popup?: PopupSpec;
  flash?: boolean;
}

export interface SceneDef {
  id: string;
  start: number;
  end: number;
  bg: BgKind;
  fg?: string;
  side?: string[];
  title?: string;
  tag?: string;
  progress?: { earned: number; target: number };
  beats: Beat[];
  transition: TransitionKind;
}

export const EPISODE_META = {
  episode: "Day 2",
  title: "Chai wala aur ₹500",
  tag: "02 / REAL STORY",
  targetAmount: 30000,
};

export const VOICEOVER_LINES: Array<{
  sceneId: string;
  start: number;
  end: number;
  text: string;
}> = [
  { sceneId: "s1", start: 0.25, end: 4.55, text: "Day 2. Aaj mere paas sirf ₹500 the." },
  { sceneId: "s2", start: 5.25, end: 9.55, text: "Maine socha, chai ka thela lagata hoon." },
  { sceneId: "s3", start: 10.25, end: 14.55, text: "Pehle ghante me... zero customer." },
  { sceneId: "s4", start: 15.25, end: 21.45, text: "Phir ek uncle aaye. Bole, chai me adrak kahan hai?" },
  { sceneId: "s5", start: 22.25, end: 27.55, text: "Maine adrak daala. Aur wahin se sab badal gaya." },
  { sceneId: "s6", start: 28.25, end: 32.55, text: "Shaam tak 43 chai bik gayi. ₹860 ki kamai." },
  { sceneId: "s7", start: 33.25, end: 37.55, text: "Kal Day 3. Comment karo CHAI, aur dekho aage kya hua." },
];

export const SCENES: SceneDef[] = [
  {
    id: "s1",
    start: 0,
    end: 5,
    bg: "empty_road",
    fg: "curb",
    title: "DAY 2",
    tag: "02 / REAL STORY",
    progress: { earned: 500, target: 30000 },
    transition: "whip",
    beats: [
      { at: 0.0, expression: "excited", pose: "arms-up", camera: "punch", sfx: "pop" },
      {
        at: 1.6,
        expression: "pointing",
        pose: "pointing-right",
        sfx: "pop",
        popup: {
          type: "money",
          value: 500,
          prefix: "₹",
          color: "yellow",
          subtitle: "STARTING CASH",
          durationSec: 2.6,
        },
      },
      { at: 3.4, expression: "excited", pose: "idle", camera: "pan-right", flash: true, sfx: "whoosh" },
    ],
  },
  {
    id: "s2",
    start: 5,
    end: 10,
    bg: "chai_thela",
    fg: "steam",
    title: "DAY 2",
    tag: "CHAI KA THELA",
    progress: { earned: 500, target: 30000 },
    transition: "zoom",
    beats: [
      { at: 5.1, expression: "thinking", pose: "idle", camera: "punch", sfx: "pop" },
      {
        at: 6.8,
        expression: "pointing",
        pose: "pointing-left",
        sfx: "pop",
        popup: {
          type: "card",
          title: "CHAI SETUP ☕",
          subtitle: "Kettle + Cups = ₹500",
          durationSec: 2.3,
        },
      },
      { at: 8.5, expression: "excited", pose: "arms-up", camera: "pan-left", sfx: "whoosh" },
    ],
  },
  {
    id: "s3",
    start: 10,
    end: 15,
    bg: "sunset_road",
    title: "DAY 2",
    tag: "1ST HOUR",
    progress: { earned: 0, target: 30000 },
    transition: "whip",
    beats: [
      { at: 10.1, expression: "sad", pose: "idle", camera: "zoom-out", sfx: "riser" },
      {
        at: 11.9,
        expression: "facepalm",
        pose: "idle",
        sfx: "pop",
        popup: {
          type: "card",
          title: "ZERO CUSTOMERS",
          subtitle: "1 Ghanta Khali Road 😢",
          durationSec: 2.4,
        },
      },
      { at: 13.7, expression: "sad", pose: "sitting", camera: "shake", sfx: "whoosh" },
    ],
  },
  {
    id: "s4",
    start: 15,
    end: 22,
    bg: "uncle_visit",
    side: ["uncle"],
    title: "DAY 2",
    tag: "THE TWIST",
    progress: { earned: 0, target: 30000 },
    transition: "flash",
    beats: [
      { at: 15.1, expression: "neutral", pose: "idle", camera: "pan-right", sfx: "whoosh" },
      { at: 17.0, expression: "shocked", pose: "arms-up", camera: "punch", sfx: "impact", flash: true },
      {
        at: 19.1,
        expression: "thinking",
        pose: "pointing-right",
        sfx: "pop",
        popup: {
          type: "card",
          title: "UNCLE POOCHTE HAIN",
          subtitle: "Adrak kahan hai? 🫚",
          durationSec: 2.4,
        },
      },
    ],
  },
  {
    id: "s5",
    start: 22,
    end: 28,
    bg: "crowd_rush",
    fg: "steam",
    side: ["uncle", "customer1", "customer2"],
    title: "DAY 2",
    tag: "GAME CHANGER",
    progress: { earned: 420, target: 30000 },
    transition: "flash",
    beats: [
      { at: 22.1, expression: "pointing", pose: "pointing-right", camera: "punch", sfx: "pop" },
      {
        at: 24.0,
        expression: "excited",
        pose: "arms-up",
        flash: true,
        sfx: "impact",
        popup: {
          type: "card",
          title: "ADRAK SPECIAL ☕",
          subtitle: "Sab Badal Gaya! 🔥",
          durationSec: 2.3,
        },
      },
      { at: 25.9, expression: "laughing", pose: "walking", camera: "shake", sfx: "whoosh" },
    ],
  },
  {
    id: "s6",
    start: 28,
    end: 33,
    bg: "line_thela",
    side: ["customer1", "customer2", "customer3"],
    title: "DAY 2",
    tag: "43 CHAI SOLD",
    progress: { earned: 860, target: 30000 },
    transition: "whip",
    beats: [
      { at: 28.1, expression: "smug", pose: "idle", camera: "punch", sfx: "pop" },
      {
        at: 29.6,
        expression: "excited",
        pose: "arms-up",
        sfx: "cash",
        popup: {
          type: "money",
          value: 860,
          prefix: "₹",
          color: "green",
          subtitle: "43 CHAI BIK GAYI!",
          durationSec: 2.8,
        },
      },
      { at: 31.4, expression: "smug", pose: "pointing-left", camera: "pan-left", flash: true, sfx: "whoosh" },
    ],
  },
  {
    id: "s7",
    start: 33,
    end: 38,
    bg: "night_closed",
    title: "DAY 3?",
    tag: "KAL DEKHO",
    progress: { earned: 1360, target: 30000 },
    transition: "cut",
    beats: [
      { at: 33.1, expression: "neutral", pose: "idle", camera: "zoom-out", sfx: "whoosh" },
      {
        at: 34.5,
        expression: "pointing",
        pose: "pointing-right",
        sfx: "pop",
        popup: {
          type: "card",
          title: "COMMENT CHAI ☕",
          subtitle: "Dekho Day 3 me kya hua!",
          durationSec: 3.1,
        },
      },
      { at: 36.4, expression: "excited", pose: "arms-up", camera: "punch", sfx: "impact" },
    ],
  },
];

export function getSceneAt(t: number): SceneDef {
  return SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
}
