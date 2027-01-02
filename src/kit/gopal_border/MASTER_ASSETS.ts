// SINGLE SOURCE-OF-TRUTH MASTER ASSET LOCK REGISTRY
// src/kit/gopal_border/MASTER_ASSETS.ts
// Locks visual style constants, all characters, factions, props/gadgets, border environments,
// and sky presets in one place so every composition, scene, and 10-chunk render imports from here.
// STRICT RULES: ZERO external URLs, ZERO 3D placeholder boxes/cylinders, bold #0b0a0c toon ink.

export const STYLE_LOCK = {
  renderStyle: "2d_flat_vector_cel_toon",
  inkColor: "#0b0a0c",
  inkMid: "#1d2028",
  inkFar: "#3a4252",
  inkWhite: "#ffffff",
  mouthInner: "#5a1e28",
  tongueColor: "#e86e78",
  keyLightDeg: -125,
  strokeBase: {
    hero: 10.5,
    limb: 7.5,
    prop: 5.5,
    detail: 3.2,
    midground: 4.0,
    far: 3.0,
    hudBorder: 2.5,
    subtitleStroke: 4.0,
  },
  safeZones: {
    canvas16x9: { width: 1920, height: 1080 },
    canvas9x16: { width: 1080, height: 1920 },
    characterSheet: { width: 1024, height: 1024 },
    topHeaderPct: 0.19,
    topHeaderPx9x16: 148,
    badgeTopPx9x16: 222,
    bottomSubtitlePct: 0.26,
    bottomSubtitlePx9x16: 240,
    sideMarginPx: 52,
    hudSideMarginPx: 64,
  },
  hudPalette: {
    panelBg: "rgba(8, 12, 22, 0.90)",
    panelShadow: "rgba(0, 0, 0, 0.56)",
    textPrimary: "#F8FAFC",
    textMuted: "#CBD5E1",
    accentSaffron: "#FF9933",
    accentWhite: "#FFFFFF",
    accentGreen: "#138808",
    accentChakra: "#000080",
    accentGold: "#FFD700",
    accentAmber: "#FACC15",
    accentAlert: "#EF4444",
    accentAlertSoft: "#FECACA",
    accentAlertLight: "#FCA5A5",
    accentCyan: "#22D3EE",
    accentLaser: "#00F2FF",
    accentBeamFlash: "#67E8F9",
    accentOrange: "#F97316",
    accentBlue: "#60A5FA",
    accentSuccess: "#22C55E",
    accentSuccessBright: "#4ADE80",
    accentBarTrack: "#1E293B",
    accentWarnText: "#FEF08A",
  },
  fxPalette: {
    smokeCore: "#1c1e23",
    smokeMid: "#26282e",
    ashFlake: "#9ca3af",
    emberHot: "#fff3c4",
    emberMid: "#ff7b1a",
    emberGlow: "#ff8c2e",
    emberCool: "#c82e08",
    coalGlow: "#ff5a14",
    craterBerm: "#4a3c30",
    scorchBlend: "#3b2f26",
    moteCyan: "#7deaff",
    arcBlue: "#38bdf8",
    shockwaveLight: "#e6edf5",
    condensationRing: "#e5eef7",
    dustSkirt: "#c8b594",
    groundHorizonFill: "#5e5340",
    dustLight: "#e2c89d",
    dustMid: "#c5a06e",
    dustDark: "#a67e4f",
  },
  policies: {
    allowExternalUrls: false,
    allowBoxParticles: false,
    allow3DPlaceholderBoxes: false,
    requireMasterImport: true,
    preserveGetupLock: true,
  },
} as const;

export function strokeForZoom(
  kind: keyof typeof STYLE_LOCK.strokeBase,
  zoom = 1.0,
  minPx = 1.6
): number {
  const safeZoom = Math.max(0.25, zoom);
  return Math.max(minPx, Number((STYLE_LOCK.strokeBase[kind] / safeZoom).toFixed(2)));
}

export interface CharacterAssetDef {
  id: string;
  displayName: string;
  faction: string;
  build: "stout_short" | "tall_lean" | "elder_hunched" | "rooster_plump" | "standard";
  archetype: string;
  voiceCueTags: readonly string[];
  proportions: {
    headRadius: number;
    torsoW: number;
    torsoH: number;
    legLen: number;
    scaleInWorld: number;
  };
  palette: {
    skin: string;
    uniformBase: string;
    camoA?: string;
    camoB?: string;
    camoC?: string;
    accentPrimary: string;
    accentSecondary: string;
    hairOrComb: string;
    mustache?: string;
    bootsOrLegs: string;
    headgear: string;
    headgearTrim: string;
    gamchha?: readonly [string, string];
    lungi?: readonly [string, string];
  };
  headgearType: "beret" | "peaked_cap" | "bald_dome" | "comb" | "visor_helmet" | "helmet";
  chestBadge: { text: string; bg: string; fg: string } | null;
  flagColors: readonly [string, string, string];
  accessories: readonly string[];
}

export const CHARACTER_REGISTRY = {
  havildar_gopal: {
    id: "havildar_gopal",
    displayName: "Havildar Gopal",
    faction: "india",
    build: "stout_short",
    archetype: "calm/sharp BSF hero (Gopal Bhar comic silhouette)",
    voiceCueTags: ["calm", "sharp", "witty", "confident", "friendly"],
    proportions: { headRadius: 134, torsoW: 168, torsoH: 178, legLen: 170, scaleInWorld: 1.48 },
    palette: {
      skin: "#c88a5b",
      uniformBase: "#8a7954",
      camoA: "#5d6b44",
      camoB: "#3e4a2c",
      camoC: "#2b2e22",
      accentPrimary: "#FF9933",
      accentSecondary: "#138808",
      hairOrComb: "#161618",
      mustache: "#161618",
      bootsOrLegs: "#3b2619",
      headgear: "#3a4b26",
      headgearTrim: "#eab308",
      gamchha: ["#c82333", "#f8f9fa"],
    },
    headgearType: "beret",
    chestBadge: { text: "IND", bg: "#FF9933", fg: "#111111" },
    flagColors: ["#FF9933", "#FFFFFF", "#138808"],
    accessories: [
      "olive_beret_circular_emblem",
      "camo_tunic_belt_brass_buckle",
      "ind_chest_patch",
      "tiranga_shoulder_patch",
      "red_white_check_gamchha_with_tassels",
      "handlebar_mustache",
      "dark_brown_combat_boots",
    ],
  },
  munna: {
    id: "munna",
    displayName: "Munna",
    faction: "india",
    build: "tall_lean",
    archetype: "young energetic slim BSF jawan (distinct face & palette)",
    voiceCueTags: ["excited", "nervous", "fast", "loyal", "funny"],
    proportions: { headRadius: 102, torsoW: 108, torsoH: 152, legLen: 260, scaleInWorld: 1.24 },
    palette: {
      skin: "#d9a074",
      uniformBase: "#7d9165",
      camoA: "#3e4d34",
      camoB: "#61734d",
      camoC: "#2a3524",
      accentPrimary: "#FF9933",
      accentSecondary: "#0e7490",
      hairOrComb: "#1c1917",
      bootsOrLegs: "#2e241d",
      headgear: "#2f4f4f",
      headgearTrim: "#facc15",
    },
    headgearType: "peaked_cap",
    chestBadge: { text: "BSF", bg: "#0e7490", fg: "#FFFFFF" },
    flagColors: ["#FF9933", "#FFFFFF", "#138808"],
    accessories: [
      "tilted_dark_teal_field_cap",
      "spiky_dark_young_hair",
      "sage_olive_shirt_cargo_pants",
      "orange_whistle_lanyard",
      "diagonal_canvas_satchel",
      "bsf_cyan_chest_badge",
      "untied_orange_bootlace",
    ],
  },
  commander_kasim: {
    id: "commander_kasim",
    displayName: "Commander Kasim",
    faction: "pakistan",
    build: "tall_lean",
    archetype: "authoritative rival border commander",
    voiceCueTags: ["authoritative", "stern", "smirk", "rival", "proud"],
    proportions: { headRadius: 108, torsoW: 112, torsoH: 158, legLen: 318, scaleInWorld: 1.35 },
    palette: {
      skin: "#c9936b",
      uniformBase: "#4a5344",
      camoA: "#353c31",
      camoB: "#5c6555",
      camoC: "#2a3026",
      accentPrimary: "#0E6B38",
      accentSecondary: "#d1d5db",
      hairOrComb: "#1c1917",
      mustache: "#1c1917",
      bootsOrLegs: "#181b1a",
      headgear: "#3e4639",
      headgearTrim: "#d1d5db",
    },
    headgearType: "peaked_cap",
    chestBadge: { text: "PAK", bg: "#0E6B38", fg: "#FFFFFF" },
    flagColors: ["#0E6B38", "#FFFFFF", "#0E6B38"],
    accessories: [
      "peaked_service_cap_visor_badge",
      "dark_olive_charcoal_uniform",
      "sam_browne_cross_strap",
      "braided_whistle_cord",
      "pak_chest_badge",
      "upturned_mustache",
      "tall_black_boots",
    ],
  },
  chacha_haru: {
    id: "chacha_haru",
    displayName: "Chacha Haru",
    faction: "civilian_border",
    build: "elder_hunched",
    archetype: "slow/shakki border chai-wala village elder",
    voiceCueTags: ["slow", "shakki", "suspicious", "warm", "elder"],
    proportions: { headRadius: 126, torsoW: 142, torsoH: 148, legLen: 250, scaleInWorld: 1.15 },
    palette: {
      skin: "#b87c52",
      uniformBase: "#efe5cc",
      camoA: "#a68a64",
      camoB: "#9b7e58",
      accentPrimary: "#b86b3f",
      accentSecondary: "#2f333a",
      hairOrComb: "#e2e8f0",
      mustache: "#edf2f7",
      bootsOrLegs: "#5c3d28",
      headgear: "#b87c52",
      headgearTrim: "#e2e8f0",
      gamchha: ["#d4a24c", "#8c5a2b"],
      lungi: ["#2c5d8f", "#f1f5f9"],
    },
    headgearType: "bald_dome",
    chestBadge: null,
    flagColors: ["#FF9933", "#FFFFFF", "#138808"],
    accessories: [
      "bald_dome_white_side_tufts",
      "round_glasses_low_on_nose",
      "white_elder_mustache",
      "cream_kurta_tan_vest",
      "blue_white_check_lungi",
      "yellow_brown_gamchha",
      "steaming_clay_kulhad_chai_cup",
    ],
  },
  fauji_murga: {
    id: "fauji_murga",
    displayName: "Fauji Murga",
    faction: "india",
    build: "rooster_plump",
    archetype: "fast comic relief border rooster",
    voiceCueTags: ["fast", "comic_relief", "cheeky", "smug", "strut"],
    proportions: { headRadius: 68, torsoW: 184, torsoH: 146, legLen: 180, scaleInWorld: 0.72 },
    palette: {
      skin: "#facc15",
      uniformBase: "#f5e6c8",
      camoA: "#d97706",
      camoB: "#b45309",
      camoC: "#0f766e",
      accentPrimary: "#ef4444",
      accentSecondary: "#0d9488",
      hairOrComb: "#ef4444",
      bootsOrLegs: "#eab308",
      headgear: "#ef4444",
      headgearTrim: "#b91c1c",
    },
    headgearType: "comb",
    chestBadge: null,
    flagColors: ["#FF9933", "#FFFFFF", "#138808"],
    accessories: [
      "bright_red_scalloped_comb_wattle",
      "yellow_beak_and_scaly_legs",
      "cream_ochre_body_plumage",
      "teal_black_sickle_tail_plumes",
      "tricolour_wing_mark",
    ],
  },
} as const satisfies Record<string, CharacterAssetDef>;

export interface FactionSoldierAssetDef {
  id: "chn" | "usa" | "rus" | "jpn" | "irn";
  factionKey: "china" | "usa" | "russia" | "japan" | "iran";
  displayName: string;
  camoStyle: "disruptive" | "digital" | "solid_tint";
  voiceCueTags: readonly string[];
  palette: {
    base: string;
    camoA: string;
    camoB: string;
    camoC: string;
    vest: string;
    boot: string;
    skin: string;
    headgearColor: string;
    headgearTrim: string;
  };
  headgearType: "visor_helmet" | "helmet";
  chestBadge: { text: string; bg: string; fg: string };
  flagColors: readonly [string, string, string];
  hasMustache: boolean;
  tankCamo: readonly [string, string, string];
  shelterBase: string;
  shelterAccent: string;
}

export const FACTION_SOLDIER_REGISTRY = {
  chn: {
    id: "chn",
    factionKey: "china",
    displayName: "China PLA Soldier",
    camoStyle: "digital",
    voiceCueTags: ["stern", "tactical", "alert"],
    palette: {
      base: "#5A6356",
      camoA: "#41493E",
      camoB: "#747D6E",
      camoC: "#2C322A",
      vest: "#3B4238",
      boot: "#232722",
      skin: "#DFB58E",
      headgearColor: "#485045",
      headgearTrim: "#94A3B8",
    },
    headgearType: "visor_helmet",
    chestBadge: { text: "CHN", bg: "#DE2910", fg: "#FFDE00" },
    flagColors: ["#DC2626", "#FACC15", "#DC2626"],
    hasMustache: false,
    tankCamo: ["#5A6356", "#41493E", "#747D6E"],
    shelterBase: "#656e60",
    shelterAccent: "#dc2626",
  },
  usa: {
    id: "usa",
    factionKey: "usa",
    displayName: "USA Soldier",
    camoStyle: "disruptive",
    voiceCueTags: ["confident", "steady", "command"],
    palette: {
      base: "#6C7158",
      camoA: "#4C503E",
      camoB: "#9A9173",
      camoC: "#2F3126",
      vest: "#524E3B",
      boot: "#4D3D2A",
      skin: "#DEB08E",
      headgearColor: "#5C5E4B",
      headgearTrim: "#94A3B8",
    },
    headgearType: "visor_helmet",
    chestBadge: { text: "USA", bg: "#0A3161", fg: "#FFFFFF" },
    flagColors: ["#0A3161", "#FFFFFF", "#B22234"],
    hasMustache: false,
    tankCamo: ["#6C7158", "#4C503E", "#9A9173"],
    shelterBase: "#5c5e4b",
    shelterAccent: "#0A3161",
  },
  rus: {
    id: "rus",
    factionKey: "russia",
    displayName: "Russia Soldier",
    camoStyle: "disruptive",
    voiceCueTags: ["heavy", "stern", "artillery"],
    palette: {
      base: "#525D3F",
      camoA: "#3B442D",
      camoB: "#6E7754",
      camoC: "#272D1E",
      vest: "#353C2A",
      boot: "#1F221C",
      skin: "#E5BFA4",
      headgearColor: "#424B34",
      headgearTrim: "#3B82F6",
    },
    headgearType: "helmet",
    chestBadge: { text: "RUS", bg: "#0039A6", fg: "#FFFFFF" },
    flagColors: ["#FFFFFF", "#1D4ED8", "#DC2626"],
    hasMustache: false,
    tankCamo: ["#424B34", "#2F3625", "#6E7754"],
    shelterBase: "#424B34",
    shelterAccent: "#3B82F6",
  },
  jpn: {
    id: "jpn",
    factionKey: "japan",
    displayName: "Japan Soldier",
    camoStyle: "digital",
    voiceCueTags: ["calm", "precise", "focused"],
    palette: {
      base: "#636B50",
      camoA: "#4B523B",
      camoB: "#828868",
      camoC: "#313627",
      vest: "#464D38",
      boot: "#24261E",
      skin: "#E2BA95",
      headgearColor: "#535B44",
      headgearTrim: "#E2E8F0",
    },
    headgearType: "visor_helmet",
    chestBadge: { text: "JPN", bg: "#FFFFFF", fg: "#DC2626" },
    flagColors: ["#FFFFFF", "#DC2626", "#FFFFFF"],
    hasMustache: false,
    tankCamo: ["#636B50", "#4B523B", "#828868"],
    shelterBase: "#535B44",
    shelterAccent: "#DC2626",
  },
  irn: {
    id: "irn",
    factionKey: "iran",
    displayName: "Iran Soldier",
    camoStyle: "solid_tint",
    voiceCueTags: ["gritty", "stern", "warning"],
    palette: {
      base: "#6E654B",
      camoA: "#544D38",
      camoB: "#8C8162",
      camoC: "#363123",
      vest: "#4A4331",
      boot: "#26231B",
      skin: "#C78E64",
      headgearColor: "#5A533D",
      headgearTrim: "#16A34A",
    },
    headgearType: "helmet",
    chestBadge: { text: "IRN", bg: "#16A34A", fg: "#FFFFFF" },
    flagColors: ["#16A34A", "#FFFFFF", "#DC2626"],
    hasMustache: true,
    tankCamo: ["#6E654B", "#544D38", "#8C8162"],
    shelterBase: "#5A533D",
    shelterAccent: "#16A34A",
  },
} as const satisfies Record<string, FactionSoldierAssetDef>;

export const PAK_SECTOR_COLORS = {
  tankCamo: ["#4A5344", "#353C31", "#5C6555"] as const,
  shelterBase: "#5a6453",
  shelterAccent: "#0E6B38",
} as const;

export const PROP_REGISTRY = {
  murga_daba: {
    id: "murga_daba",
    label: "Riveted Rusty Tin Murga-Daba + Wind Clapper",
    bodyColor: "#7c4a32",
    rustColor: "#9a4b26",
    rivetColor: "#2d2624",
    clapperWood: "#8c5c34",
    clapperStrap: "#495057",
    outline: STYLE_LOCK.inkColor,
  },
  radar_dish: {
    id: "radar_dish",
    label: "Border Radar Dish + Crimson Blips",
    mastColor: "#3d4654",
    dishColor: "#556070",
    alertBlip: "#ef4444",
    alertFlash: "#ff2222",
    alertDim: "#7f1d1d",
    sweepGlow: "#fca5a5",
    outline: STYLE_LOCK.inkColor,
  },
  quad_drone: {
    id: "quad_drone",
    label: "Quad-Drone + Detachable Ribbed Battery Pack",
    frameColor: "#2e3440",
    rotorColor: "#1b1f26",
    armAccent: "#64748b",
    batteryBody: "#334155",
    batteryRib: "#f59e0b",
    ledActive: "#22d3ee",
    ledAlert: "#ef4444",
    outline: STYLE_LOCK.inkColor,
  },
  copper_workbench: {
    id: "copper_workbench",
    label: "Copper-Coil Workbench",
    tableWood: "#704224",
    frameIron: "#323a46",
    copperCoil: "#d97706",
    copperHighlight: "#f59e0b",
    ceramicInsulator: "#e2e8f0",
    outline: STYLE_LOCK.inkColor,
  },
  steel_almari: {
    id: "steel_almari",
    label: "Louvered Steel Almari + Torn Logbook",
    cabinetBase: "#475569",
    cabinetShade: "#334155",
    louverSlit: "#1e293b",
    handleChrome: "#cbd5e1",
    logbookCover: "#7f1d1d",
    logbookPage: "#f5ecd6",
    outline: STYLE_LOCK.inkColor,
  },
  brass_lantern: {
    id: "brass_lantern",
    label: "Brass Lantern",
    brassBody: "#d99b26",
    brassRim: "#92400e",
    glassTint: "#fef3c7",
    flameCore: "#fffbeb",
    flameOuter: "#f97316",
    outline: STYLE_LOCK.inkColor,
  },
  wrought_iron_gate: {
    id: "wrought_iron_gate",
    label: "Wrought-Iron Border Gate",
    ironDark: "#22262c",
    ironHighlight: "#495057",
    rustAccent: "#6b3e22",
    padlockBrass: "#eab308",
    outline: STYLE_LOCK.inkColor,
  },
  fresh_footprints: {
    id: "fresh_footprints",
    label: "Fresh Heel-and-Toe Footprints",
    soleFill: "#6b4e31",
    rimDust: "#d4b483",
    shadowAlpha: 0.48,
    outline: STYLE_LOCK.inkMid,
  },
  story_extras: {
    id: "story_extras",
    label: "Scene Props Locked Palette (Drum, Speaker, Board, Soil, Logbook)",
    drumBlue: "#2b6cb0",
    drumRib: "#63b3ed",
    speakerMetal: "#6c757d",
    boardWood: "#3a2e25",
    inkDarkSlate: "#1e293b",
    inkMidSlate: "#475569",
    alertCrimson: "#b91c1c",
    stoneGrey: "#94a3b8",
    soilTop: "#181412",
    soilMid: "#342921",
    soilBot: "#231b16",
    bootLeather: "#3b2619",
    sandFloor: "#d4b483",
    jeepBody: "#4a5344",
    jeepGlass: "#94a3b8",
    reflectorPost: "#4f5659",
    reflectorRed: "#ef4444",
    satchelStrap: "#8c5c34",
    satchelBag: "#a37044",
    capVisor: "#1f3535",
  },
  launch_rail: {
    id: "launch_rail",
    label: "Russian Rocket Launch Rail",
    sledColor: "#343b2d",
    tubeColor: "#4e5940",
    outline: STYLE_LOCK.inkColor,
  },
  launch_bay_pad: {
    id: "launch_bay_pad",
    label: "Kaali-5000 Launch Bay Pad",
    padColor: "#323a46",
    shelterRoof: "#3d463e",
    beamVolumetric: "#7deaff",
    outline: STYLE_LOCK.inkColor,
  },
} as const;

export const ENV_REGISTRY = {
  border_road: {
    id: "border_road",
    earthLit: "#d4b483",
    earthMid: "#c5a06e",
    earthDark: "#a67e4f",
    trackLit: "#e2c89d",
    trackDark: "#bb935f",
    dashedCenterLine: "rgba(255, 255, 255, 0.54)",
    pebbleLight: "#8d7960",
    pebbleDark: "#6f5f4b",
    grassTuft: "#4f6132",
  },
  barbed_wire_fence: {
    id: "barbed_wire_fence",
    postColor: "#4f5659",
    wireColor: "#1f2326",
    coilColor: "#181a1c",
  },
  border_pillars: {
    id: "border_pillars",
    labels: ["01", "BP"] as const,
    bodyWhite: "#f1f3f5",
    crownYellow: "#eab308",
    collarBlack: "#111111",
    textColor: "#111111",
  },
  sandbag_bunkers: {
    id: "sandbag_bunkers",
    india: { lit: "#9a8962", mid: "#8a7954", dark: "#6e6143" },
    neighbor: { lit: "#747d6e", mid: "#5c6555", dark: "#444c3f" },
  },
  watchtower_and_flags: {
    id: "watchtower_and_flags",
    steelColor: "#4d5549",
    deckWood: "#6c5a40",
    roofOlive: "#3d472b",
    parapetBag: "#8a7954",
    plaqueBg: "#FF9933",
    plaqueText: "BSF • IND",
    indiaFlagColors: ["#FF9933", "#FFFFFF", "#138808"] as const,
    pakistanFlagColors: ["#0E6B38", "#FFFFFF", "#0E6B38"] as const,
    checkBarrierRed: "#dc2626",
    checkBarrierWhite: "#f8f9fa",
    neighborBoothBase: "#4a5344",
    neighborBoothSide: "#353c31",
    neighborBoothRoof: "#2e352b",
  },
  chai_tapri: {
    id: "chai_tapri",
    signText: "CHAI",
    woodBase: "#8c5c34",
    woodTop: "#b07a48",
    postDark: "#54371e",
    awningBlue: "#3b6e8c",
    awningHighlight: "#5c9ec4",
    signYellow: "#facc15",
    signRed: "#b91c1c",
    kettleBrass: "#d99b26",
    kulhadClay: "#b86b3f",
    buntingColors: ["#f59e0b", "#dc2626"] as const,
    steamWhite: "#ffffff",
  },
  midground_landscape: {
    id: "midground_landscape",
    ridgeFarLit: "#b8a68a",
    ridgeFarDark: "#8d8a78",
    ridgeMidLit: "#a89d6b",
    ridgeMidDark: "#7c7b53",
    treeTrunk: "#6e4e34",
    foliageLit: "#6c8248",
    foliageDark: "#475931",
    crownRim: "#c8cf7e",
  },
} as const;

export const SKY_PRESETS = {
  daytime: {
    id: "daytime",
    stops: [
      { pos: 0.0, color: "#3872ad" },
      { pos: 0.34, color: "#4e8bc4" },
      { pos: 0.64, color: "#8cc0e4" },
      { pos: 0.85, color: "#f2dec0" },
      { pos: 1.0, color: "#f6c98e" },
    ],
    background: "#4e8bc4",
    fogColor: "#f2dec0",
    fogDensity: 0.0022,
    sunDisc: "#fff4bd",
    cloudFill: "#fff8eb",
    cloudShade: "#d9e3ec",
    hemiSky: "#cfe8ff",
    hemiGround: "#a67e4f",
    sunLight: "#fff2cc",
    rimLight: "#a8c8ff",
  },
  night_indigo: {
    id: "night_indigo",
    stops: [
      { pos: 0.0, color: "#101828" },
      { pos: 0.38, color: "#293548" },
      { pos: 0.68, color: "#584842" },
      { pos: 0.86, color: "#8c5d3f" },
      { pos: 1.0, color: "#2b221e" },
    ],
    background: "#2a3444",
    fogColor: "#3b3533",
    fogDensity: 0.0052,
    sunDisc: "#e2e8f0",
    cloudFill: "#3f4959",
    cloudShade: "#1f2530",
    hemiSky: "#b7cee8",
    hemiGround: "#5c4a38",
    sunLight: "#ffd9a8",
    rimLight: "#7aaeff",
    fireBounce: "#ff6e24",
  },
} as const;

export type CharacterId = keyof typeof CHARACTER_REGISTRY;
export type FactionSoldierId = keyof typeof FACTION_SOLDIER_REGISTRY;
export type PropId = keyof typeof PROP_REGISTRY;
export type EnvId = keyof typeof ENV_REGISTRY;
export type SkyPresetId = keyof typeof SKY_PRESETS;

export function getCharacter(id: CharacterId) {
  return CHARACTER_REGISTRY[id];
}

export function getFactionSoldier(id: FactionSoldierId) {
  return FACTION_SOLDIER_REGISTRY[id];
}

export function getProp(id: PropId) {
  return PROP_REGISTRY[id];
}

export function getEnvironment(id: EnvId) {
  return ENV_REGISTRY[id];
}

export function getSkyPreset(id: SkyPresetId) {
  return SKY_PRESETS[id];
}

export function assertMasterAssetsIntegrity(): void {
  const requiredChars: CharacterId[] = ["havildar_gopal", "commander_kasim", "chacha_haru", "fauji_murga"];
  const requiredFactions: FactionSoldierId[] = ["chn", "usa", "rus", "jpn", "irn"];
  const requiredProps: PropId[] = [
    "murga_daba",
    "radar_dish",
    "quad_drone",
    "copper_workbench",
    "steel_almari",
    "brass_lantern",
    "wrought_iron_gate",
    "fresh_footprints",
  ];
  const requiredEnvs: EnvId[] = [
    "border_road",
    "barbed_wire_fence",
    "border_pillars",
    "sandbag_bunkers",
    "watchtower_and_flags",
    "chai_tapri",
  ];
  for (const c of requiredChars) {
    if (!CHARACTER_REGISTRY[c]) throw new Error(`Missing character in MASTER_ASSETS: ${c}`);
  }
  for (const f of requiredFactions) {
    if (!FACTION_SOLDIER_REGISTRY[f]) throw new Error(`Missing faction in MASTER_ASSETS: ${f}`);
  }
  for (const p of requiredProps) {
    if (!PROP_REGISTRY[p]) throw new Error(`Missing prop in MASTER_ASSETS: ${p}`);
  }
  for (const e of requiredEnvs) {
    if (!ENV_REGISTRY[e]) throw new Error(`Missing environment in MASTER_ASSETS: ${e}`);
  }
  if (!SKY_PRESETS.daytime || !SKY_PRESETS.night_indigo) {
    throw new Error("Missing required sky presets in MASTER_ASSETS");
  }
  if (STYLE_LOCK.inkColor !== "#0b0a0c") {
    throw new Error("STYLE_LOCK inkColor drifted from #0b0a0c");
  }
  const serialized = JSON.stringify({
    STYLE_LOCK,
    CHARACTER_REGISTRY,
    FACTION_SOLDIER_REGISTRY,
    PROP_REGISTRY,
    ENV_REGISTRY,
    SKY_PRESETS,
  });
  if (/https?:\/\/|www\./i.test(serialized)) {
    throw new Error("Forbidden external URL detected inside MASTER_ASSETS.ts");
  }
}
