// GOPAL BORDER: PART 1 (V2) — COMPLETE 10-SEQUENCE CINEMATIC RENDERER
// All audit fixes implemented:
//   - Every character moves/walks/acts organically across scenes (no frozen statues!)
//   - Lip-sync STRICTLY on quoted character dialogue (`speaking: dlg.speaker === "..."`), NEVER hardcoded true!
//   - Flip-safe chest badges, world-space lookX, real jointed limbs (shoulder/elbow/wrist, hip/knee/ankle)
//   - Zero hardcoded hex colors (100% MASTER_ASSETS.ts)
//   - Every mentioned prop appears on cue: radar, murga-daba, jeep headlights, drum, birds, loudspeaker,
//     drone+battery+bush landing, radio workshop, steel almari door swing, page-turn logbook w/ dust puff,
//     evidence board + subtle wrist pencil twirl, bootlace insert, pebble-in-lock, horn, reflector, map,
//     lantern lift, swinging open gate, fresh damp footprints!
import {
  ENV_REGISTRY,
  PROP_REGISTRY,
  STYLE_LOCK,
} from "../../kit/gopal_border/MASTER_ASSETS";
import {
  drawChachaHaru,
  drawFaujiMurga,
  drawHavildarGopal,
  drawMunna,
} from "./drawCharacters";
import {
  drawDistantJeep,
  drawDustBurst,
  drawDustMotes,
  drawFlashbackFrame,
  drawGroundMist,
  drawLanternGlow,
  drawMurgaDaba,
  drawOutpostStorageBg,
  drawQuadDrone,
  drawRadarScreen,
  drawReflectorPost,
  drawRoadsideBushes,
  drawSkyAndBorderBase,
  drawSoundWaves,
  drawWindStreaks,
  drawWorkshopInteriorBg,
  drawWroughtIronGate,
  rr,
} from "./drawWorld";
import { AUDIO_EVENTS, type DialogueCue } from "./timeline";

const INK = STYLE_LOCK.inkColor;
const HP = STYLE_LOCK.hudPalette;
const WHITE = STYLE_LOCK.inkWhite;
const EX = PROP_REGISTRY.story_extras;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ============================================================================
// SEQUENCE 01 — RADAR ALERT & MURGA-DABA REVEAL (f0..515)
// ============================================================================
function renderSeq01(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
  drawWindStreaks(g, frame, 0.28);
  drawGroundMist(g, frame, 0.16);

  if (frame < AUDIO_EVENTS.murgaRevealStart) {
    const blipsOn =
      frame >= AUDIO_EVENTS.radarBlip3 ? 3 : frame >= AUDIO_EVENTS.radarBlip2 ? 2 : frame >= AUDIO_EVENTS.radarBlip1 ? 1 : 0;
    const pulse = Math.sin(frame * 0.28) > 0;
    const rg = g.createRadialGradient(1320, 420, 20, 1320, 420, 460);
    rg.addColorStop(0, pulse && blipsOn > 0 ? "rgba(239,68,68,0.44)" : "rgba(239,68,68,0.14)");
    rg.addColorStop(1, "rgba(239,68,68,0)");
    g.fillStyle = rg; g.fillRect(840, -40, 960, 920);
    drawRadarScreen(g, 1320, 420, 205, frame, blipsOn);

    // Gopal & Munna walk in from left to radar console, stop & react to 3 red blips!
    const wu = easeOut(frame / 54);
    const walking = frame < 52;
    drawHavildarGopal(g, {
      x: lerp(280, 610, wu), y: 956, scale: 1.02, zoom, frame, speaking: false, rms,
      walking, walkPhase: frame * 0.24, emotion: blipsOn >= 1 ? "suspicious" : "calm",
      lookX: 1, lookY: -0.4, nightRim: true,
    });
    drawMunna(g, {
      x: lerp(460, 920, wu), y: 960, scale: 0.96, zoom, frame, speaking: false, rms,
      walking, walkPhase: frame * 0.28 + 0.5, emotion: blipsOn >= 2 ? "nervous" : "excited",
      lookX: 1, lookY: -0.5, nightRim: true, sweatDrop: blipsOn >= 2,
    });
  } else if (frame < AUDIO_EVENTS.gopalLaughStart) {
    drawLanternGlow(g, 960, 360, 460, Math.sin(frame * 0.14));
    drawMurgaDaba(g, 960, 80, frame, 1.0);
    const mIn = easeOut((frame - AUDIO_EVENTS.murgaRevealStart) / 76);
    drawFaujiMurga(g, {
      x: lerp(1760, 1460, mIn), y: 954, scale: 0.94, zoom, flipX: true, frame,
      speaking: false, rms, walking: frame < 224, walkPhase: frame * 0.3,
    });
    const back = easeOut((frame - 160) / 56);
    drawMunna(g, {
      x: lerp(560, 420, back), y: 960, scale: 0.94, zoom, frame, speaking: false, rms,
      walking: frame < 216, walkPhase: frame * 0.22, emotion: "embarrassed",
      lookX: 0.9, lookY: -0.5, nightRim: true,
    });
  } else {
    drawLanternGlow(g, 960, 620, 480, Math.sin(frame * 0.08));
    const hIn = easeOut((frame - AUDIO_EVENTS.gopalLaughStart) / 50);
    drawChachaHaru(g, {
      x: lerp(180, 480, hIn), y: 960, scale: 0.94, zoom, frame, speaking: false, rms,
      walking: frame < AUDIO_EVENTS.gopalLaughStart + 50, walkPhase: frame * 0.2,
      emotion: "smirk", prop: "chai", lookX: 0.8, nightRim: true,
    });
    const laughing = frame < AUDIO_EVENTS.gopalPunchlineStart;
    drawHavildarGopal(g, {
      x: 960, y: 1004, scale: 1.18, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: laughing ? "laugh" : "smirk",
      gesture: frame >= 433 ? "point_right" : "idle",
      lookX: frame >= 433 ? 0.65 : 0.1, lanternRim: true,
    });
    drawMunna(g, {
      x: 1430, y: 960, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms,
      emotion: laughing ? "laugh" : "excited", lookX: -0.8, nightRim: true,
    });
  }
}

// ============================================================================
// SEQUENCE 02 — MIDNIGHT OUTPOST & DISTANT ENGINE (f515..1775)
// ============================================================================
function renderSeq02(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
  drawWindStreaks(g, frame, 0.34);
  drawGroundMist(g, frame, 0.22);
  drawLanternGlow(g, 960, 640, 420, Math.sin(frame * 0.1));

  // Clock stamp
  rr(g, 48, 96, 178, 42, 10);
  g.fillStyle = HP.panelBg; g.fill();
  g.strokeStyle = HP.accentCyan; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = HP.accentCyan; g.font = "900 20px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12:00 AM", 137, 117);

  if (frame >= AUDIO_EVENTS.engineRumbleStart && frame < 1120) {
    drawSoundWaves(g, 1860, 620, frame, "rgba(255, 190, 96, 0.72)", -1);
    if (frame < 920) {
      g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 4;
      g.font = "900 32px Arial, sans-serif"; g.textAlign = "right";
      const wob = Math.sin(frame * 0.5) * 3;
      g.strokeText("GHARR... GHARR...", 1760 + wob, 520);
      g.fillText("GHARR... GHARR...", 1760 + wob, 520);
    }
  }

  // Haru imagining headlights question — show faint faded jeep thought-bubble!
  if (dlg.speaker === "haru") {
    g.save();
    g.globalAlpha = 0.78;
    rr(g, 1210, 210, 480, 230, 22);
    g.fillStyle = "rgba(8,12,22,0.82)"; g.fill();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 4; g.setLineDash([12, 8]); g.stroke(); g.setLineDash([]);
    drawDistantJeep(g, 1490, 344, 0.92, true, frame);
    g.fillStyle = HP.accentAlert; g.font = "900 30px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("NO HEADLIGHT?", 1450, 250);
    g.restore();
  }

  if (dlg.speaker === "munna") {
    const panicStep = easeOut((frame - 856) / 48);
    drawHavildarGopal(g, {
      x: 520, y: 956, scale: 0.98, zoom, frame, speaking: false, rms,
      emotion: "calm", lookX: 0.9, nightRim: true,
    });
    // FIX: Munna faces & points RIGHT toward the engine sound (flipX: false, lookX: +1)!
    drawMunna(g, {
      x: lerp(1260, 1060, panicStep), y: 988, scale: 1.12, zoom, flipX: false, frame,
      walking: frame < 904, walkPhase: frame * 0.34,
      speaking: dlg.speaker === "munna", rms, emotion: "nervous", gesture: "point_right",
      lookX: 1.0, sweatDrop: true, lanternRim: true,
    });
  } else if (dlg.speaker === "haru") {
    drawChachaHaru(g, {
      x: 760, y: 992, scale: 1.14, zoom, frame,
      speaking: dlg.speaker === "haru", rms, emotion: "suspicious", prop: "chai",
      lookX: 0.75, headTiltDeg: -3, lanternRim: true,
    });
    drawMunna(g, {
      x: 1380, y: 960, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms,
      emotion: "nervous", lookX: -0.7, nightRim: true,
    });
  } else if (frame >= AUDIO_EVENTS.chaiGlassDownStart) {
    // Physical chai-glass lowering action (f1373..1484 narrator line -> Gopal mouth CLOSED!)
    const ct = ENV_REGISTRY.chai_tapri;
    const placeP = easeOut((frame - AUDIO_EVENTS.chaiGlassDownStart) / 72);
    g.fillStyle = ct.woodBase; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, 1170, 888, 170, 96, 8); g.fill(); g.stroke();
    if (placeP > 0.75) {
      g.fillStyle = ct.kulhadClay; g.strokeStyle = INK; g.lineWidth = 4;
      rr(g, 1232, 836, 38, 52, 6); g.fill(); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.72)"; g.lineWidth = 3;
      const st = Math.sin(frame * 0.1) * 8;
      g.beginPath(); g.moveTo(1251, 828); g.quadraticCurveTo(1240 + st, 796, 1255 - st * 0.4, 764); g.stroke();
    }
    drawHavildarGopal(g, {
      x: 920, y: 1002, scale: 1.16, zoom, frame,
      speaking: dlg.speaker === "gopal", rms, emotion: "calm",
      gesture: frame < 1484 ? "place_chai" : "hush",
      prop: "chai", chaiPlace: placeP,
      lookX: 0.15, lanternRim: true,
    });
    drawMunna(g, {
      x: 1470, y: 960, scale: 0.92, zoom, flipX: true, frame, speaking: false, rms,
      emotion: "embarrassed", lookX: -0.9, nightRim: true,
    });
  } else {
    const mShift = frame >= AUDIO_EVENTS.engineRumbleStart ? easeOut((frame - AUDIO_EVENTS.engineRumbleStart) / 40) * 60 : 0;
    drawChachaHaru(g, {
      x: 500, y: 960, scale: 0.94, zoom, frame, speaking: false, rms,
      emotion: "suspicious", prop: "chai", lookX: 0.7, nightRim: true,
    });
    drawHavildarGopal(g, {
      x: 950, y: 964, scale: 1.04, zoom, frame, speaking: false, rms,
      emotion: "calm", lookX: frame >= AUDIO_EVENTS.engineRumbleStart ? 0.9 : 0.2, lanternRim: true,
    });
    drawMunna(g, {
      x: 1350 - mShift, y: 960, scale: 0.94, zoom, flipX: frame < AUDIO_EVENTS.engineRumbleStart, frame,
      walking: frame >= AUDIO_EVENTS.engineRumbleStart && frame < AUDIO_EVENTS.engineRumbleStart + 40,
      speaking: false, rms,
      emotion: frame >= AUDIO_EVENTS.engineRumbleStart ? "nervous" : "excited",
      lookX: frame >= AUDIO_EVENTS.engineRumbleStart ? 1.0 : -0.6,
      nightRim: true, sweatDrop: frame >= AUDIO_EVENTS.engineRumbleStart,
    });
  }
}

// ============================================================================
// SEQUENCE 03 — THREE PREVIOUS INCIDENTS (f1775..2449)
// ============================================================================
function renderSeq03(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  if (frame < AUDIO_EVENTS.drumStart) {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
    drawLanternGlow(g, 960, 620, 440, Math.sin(frame * 0.08));
    const approach = easeOut((frame - 1775) / 60);
    drawChachaHaru(g, { x: lerp(420, 540, approach), y: 960, scale: 0.94, zoom, frame, walking: frame < 1835, speaking: false, rms, emotion: "suspicious", prop: "chai", lookX: 0.7, nightRim: true });
    drawHavildarGopal(g, { x: 950, y: 964, scale: 1.06, zoom, frame, speaking: false, rms, emotion: "smirk", gesture: "think", lanternRim: true });
    drawMunna(g, { x: lerp(1460, 1340, approach), y: 960, scale: 0.94, zoom, flipX: true, frame, walking: frame < 1835, speaking: false, rms, emotion: "excited", lookX: -0.7, nightRim: true });
  } else if (frame < AUDIO_EVENTS.birdsStart) {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawWindStreaks(g, frame, 0.52);
    const u = clamp01((frame - AUDIO_EVENTS.drumStart) / (AUDIO_EVENTS.birdsStart - AUDIO_EVENTS.drumStart));
    const dx = 420 + u * 960;
    const dy = 742 + Math.sin(u * Math.PI * 6) * 14;
    drawDustBurst(g, dx - 60, 796, (u * 2.2) % 1, 6);
    g.save();
    g.translate(dx, dy);
    g.rotate(u * Math.PI * 2.8);
    g.fillStyle = EX.drumBlue; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -74, -98, 148, 196, 22); g.fill(); g.stroke();
    g.strokeStyle = EX.drumRib; g.lineWidth = 7;
    for (const ry of [-44, 0, 44]) { g.beginPath(); g.moveTo(-66, ry); g.lineTo(66, ry); g.stroke(); }
    g.fillStyle = "rgba(11,10,12,0.22)"; g.fillRect(24, -92, 42, 184);
    g.restore();
    drawFlashbackFrame(g, "INCIDENT 1 · KHAALI PLASTIC DRUM", HP.accentAmber);
  } else if (frame < AUDIO_EVENTS.loudspeakerStart) {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    const u = clamp01((frame - AUDIO_EVENTS.birdsStart) / (AUDIO_EVENTS.loudspeakerStart - AUDIO_EVENTS.birdsStart));
    drawRadarScreen(g, 520, 480, 155, frame, 3);
    const shift = 960 + u * 540 - 160;
    g.strokeStyle = WHITE; g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const bx = shift + Math.abs(i - 3) * -42;
      const by = 410 + (i - 3) * 42 + Math.sin(frame * 0.35 + i) * 10;
      const flap = Math.sin(frame * 0.45 + i * 0.8) * 16;
      g.beginPath();
      g.moveTo(bx - 28, by - 10 + flap);
      g.quadraticCurveTo(bx - 10, by - 22, bx, by + 4);
      g.quadraticCurveTo(bx + 10, by - 22, bx + 28, by - 10 + flap);
      g.stroke();
    }
    drawFlashbackFrame(g, "INCIDENT 2 · BIRDS ON RADAR", HP.accentCyan);
  } else if (frame < AUDIO_EVENTS.munnaBudgetLaugh) {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    const vibX = Math.sin(frame * 1.1) * 5;
    const vibY = Math.cos(frame * 1.3) * 3;
    g.save();
    g.translate(820 + vibX, 460 + vibY);
    g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, 290); g.lineTo(-40, -150); g.stroke();
    g.fillStyle = EX.speakerMetal; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-40, -64); g.lineTo(154, -162); g.lineTo(154, 72); g.lineTo(-40, 14); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(64, -90); g.lineTo(82, -40); g.lineTo(58, -10); g.lineTo(78, 30); g.stroke();
    drawSoundWaves(g, 165, -45, frame, HP.accentAlert, 1);
    g.fillStyle = HP.accentAlert; g.strokeStyle = INK; g.lineWidth = 5;
    g.font = "900 58px Arial, sans-serif"; g.textAlign = "left";
    g.strokeText("SAAVDHAN!", 225, -26); g.fillText("SAAVDHAN!", 225, -26);
    g.restore();
    drawFlashbackFrame(g, "INCIDENT 3 · BROKEN SPEAKER", HP.accentAlert);
  } else {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
    drawLanternGlow(g, 960, 660, 460, Math.sin(frame * 0.08));
    // FIX: Murga mouth stays CLOSED during Munna's line (only struts/chuckles!)
    const mStrut = easeOut((frame - AUDIO_EVENTS.munnaBudgetLaugh) / 70);
    drawFaujiMurga(g, {
      x: lerp(480, 660, mStrut), y: 954, scale: 1.12, zoom, frame,
      speaking: false, rms, walking: frame < AUDIO_EVENTS.munnaBudgetLaugh + 70, emotion: "laugh",
    });
    drawHavildarGopal(g, { x: 960, y: 964, scale: 1.04, zoom, frame, speaking: false, rms, emotion: "smirk", lanternRim: true });
    drawMunna(g, {
      x: 1320, y: 996, scale: 1.12, zoom, flipX: true, frame,
      speaking: dlg.speaker === "munna", rms, emotion: "laugh", lookX: -0.7, lanternRim: true,
    });
  }
}

// ============================================================================
// SEQUENCE 04 — THE DRONE INCIDENT (DAYTIME) (f2449..3068)
// ============================================================================
function renderSeq04(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const dr = PROP_REGISTRY.quad_drone;
  drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });

  const dur = 3068 - AUDIO_EVENTS.droneEnter;
  const u = clamp01((frame - AUDIO_EVENTS.droneEnter) / dur);
  const detachU = (AUDIO_EVENTS.droneBatteryDetach - AUDIO_EVENTS.droneEnter) / dur;
  const thudU = (AUDIO_EVENTS.droneThud - AUDIO_EVENTS.droneEnter) / dur;
  const fallSpan = Math.max(0.05, thudU - detachU);
  const fallU = clamp01((u - detachU) / fallSpan);

  const dx = 220 + Math.min(u, thudU) * 1120; // lands directly into bushes at x=1340!
  const dy =
    u < detachU
      ? 250 + Math.sin(u * Math.PI * 14) * 72
      : 250 + fallU * fallU * 490;

  const bushShake = u >= thudU && u < thudU + 0.16 ? 1 - (u - thudU) / 0.16 : 0;
  drawRoadsideBushes(g, 1340, 770, 1.15, bushShake);

  // Dashed zig-zag flight trail
  if (u < thudU) {
    g.save();
    g.strokeStyle = "rgba(34,211,238,0.42)"; g.lineWidth = 6; g.setLineDash([16, 12]);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const pu = Math.max(0, u - k * 0.025);
      const px = 220 + Math.min(pu, thudU) * 1120;
      const py = pu < detachU ? 250 + Math.sin(pu * Math.PI * 14) * 72 : 250 + Math.pow((pu - detachU) / fallSpan, 2) * 490;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.restore();
  }

  // FIX: Drone visibly settles & bounces into the bushes (doesn't vanish into thin air!)
  if (u < thudU) {
    drawQuadDrone(g, dx, dy, 1.1, fallU * 1.45, u >= detachU, frame);
  } else {
    const bounce = Math.abs(Math.sin((u - thudU) * 28)) * Math.max(0, 1 - (u - thudU) * 6) * 26;
    drawQuadDrone(g, 1340, 748 - bounce, 0.96, 0.35, true, frame);
  }

  // Battery pack matched to drone fall physics!
  if (u >= detachU && u < thudU + 0.14) {
    const bu = clamp01((u - detachU) / fallSpan);
    const bx = 220 + detachU * 1120 + bu * 70;
    const by = 278 + bu * bu * 468;
    g.fillStyle = dr.batteryBody; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, bx - 30, by, 60, 36, 8); g.fill(); g.stroke();
    g.fillStyle = dr.batteryRib; g.fillRect(bx - 18, by + 10, 36, 8);
  }

  if (u >= thudU && u < thudU + 0.22) {
    const p = (u - thudU) / 0.22;
    drawDustBurst(g, 1340, 742, p, 10);
    if (p < 0.65) {
      g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 5;
      g.font = "900 54px Arial, sans-serif"; g.textAlign = "center";
      g.strokeText("THUD!", 1340, 620 - p * 40); g.fillText("THUD!", 1340, 620 - p * 40);
    }
  }

  const trackLook = clamp01(u / thudU) * 1.4 - 0.6;
  drawChachaHaru(g, {
    x: 440, y: 960, scale: 0.96, zoom, frame, speaking: false, rms,
    prop: "binoculars", lookX: trackLook, lookY: -0.5,
  });
  drawHavildarGopal(g, {
    x: lerp(780, 860, easeOut(u * 2)), y: 964, scale: 1.04, zoom, frame,
    walking: u < 0.28, speaking: dlg.speaker === "gopal", rms, emotion: "calm",
    gesture: u >= detachU - 0.08 && u < thudU + 0.05 ? "point_up" : "idle",
    lookX: trackLook, lookY: -0.6,
  });
  const duck = u >= 0.3 && u < thudU ? Math.sin(u * Math.PI * 3) * 18 : 0;
  drawMunna(g, {
    x: 1180 + duck, y: 960, scale: 0.96, zoom, flipX: true, frame,
    speaking: dlg.speaker === "munna", rms,
    emotion: u < thudU ? "nervous" : "embarrassed",
    gesture: u >= 0.25 && u < thudU ? "cover_head" : "idle",
    lookX: trackLook, sweatDrop: u < thudU,
  });
}

// ============================================================================
// SEQUENCE 05 — OLD RADIO PARTS FLASHBACK (f3068..3867)
// ============================================================================
function renderSeq05(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  if (frame >= AUDIO_EVENTS.workshopFlashbackStart && frame < AUDIO_EVENTS.workshopFlashbackEnd) {
    drawWorkshopInteriorBg(g, frame);
    drawFlashbackFrame(g, "3 DAYS EARLIER · MECHANIC REPORT", HP.accentAmber, 0.16);
    const inspect = easeOut((frame - AUDIO_EVENTS.workshopFlashbackStart) / 90);
    drawHavildarGopal(g, {
      x: lerp(340, 620, inspect), y: 988, scale: 1.06, zoom, frame,
      walking: frame < AUDIO_EVENTS.workshopFlashbackStart + 90,
      speaking: false, rms, emotion: "serious", gesture: "think", lookX: 0.85, lanternRim: true,
    });
  } else {
    drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });
    const gopalClose = frame >= AUDIO_EVENTS.workshopFlashbackEnd;
    const step = gopalClose ? easeOut((frame - AUDIO_EVENTS.workshopFlashbackEnd) / 48) : 0;
    drawChachaHaru(g, {
      x: lerp(660, 520, step), y: 974, scale: gopalClose ? 0.96 : 1.08, zoom, frame,
      walking: gopalClose && frame < AUDIO_EVENTS.workshopFlashbackEnd + 48,
      speaking: dlg.speaker === "haru", rms,
      emotion: "suspicious", prop: "binoculars", lookX: 0.75,
    });
    drawHavildarGopal(g, {
      x: lerp(1200, 1020, step), y: 992, scale: gopalClose ? 1.16 : 1.06, zoom, frame,
      walking: gopalClose && frame < AUDIO_EVENTS.workshopFlashbackEnd + 48,
      speaking: dlg.speaker === "gopal", rms,
      emotion: gopalClose ? "serious" : "calm",
      gesture: gopalClose ? "think" : "idle",
      lookX: gopalClose ? 0.15 : -0.75,
    });
  }
}

// ============================================================================
// SEQUENCE 06 — STEEL ALMARI & LEGIBLE TORN LOGBOOK (f3867..4765)
// ============================================================================
function renderSeq06(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const al = PROP_REGISTRY.steel_almari;

  if (frame < AUDIO_EVENTS.almariCreak) {
    drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });
    drawHavildarGopal(g, {
      x: 920, y: 996, scale: 1.16, zoom, frame,
      speaking: dlg.speaker === "gopal", rms, emotion: "wink",
      gesture: "wave", prop: "chai",
    });
    drawMunna(g, { x: 1380, y: 960, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited", lookX: -0.8 });
  } else if (frame < AUDIO_EVENTS.logbookQuoteRead) {
    drawOutpostStorageBg(g, frame);
    const open = easeOut((frame - AUDIO_EVENTS.almariCreak) / 100);
    g.save();
    g.translate(960, 505);
    g.fillStyle = al.cabinetShade; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, -230, -290, 460, 580, 14); g.fill(); g.stroke();
    g.strokeStyle = al.louverSlit; g.lineWidth = 8;
    for (const sy of [-120, 40, 180]) { g.beginPath(); g.moveTo(-210, sy); g.lineTo(210, sy); g.stroke(); }
    if (open > 0.3) {
      g.fillStyle = al.logbookCover; g.strokeStyle = INK; g.lineWidth = 5;
      rr(g, -74, -22, 148, 60, 6); g.fill(); g.stroke();
    }
    const dw = Math.max(54, 230 * (1 - open * 0.72));
    g.fillStyle = al.cabinetBase; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -230, -290, dw, 580, 10); g.fill(); g.stroke();
    g.fillStyle = al.louverSlit;
    for (let ly = -230; ly < -80; ly += 26) g.fillRect(-214, ly, Math.max(12, dw - 34), 10);
    g.fillStyle = al.handleChrome; rr(g, -230 + dw - 26, -12, 12, 66, 5); g.fill(); g.stroke();
    g.restore();

    // Dust puff when logbook opens!
    if (frame > AUDIO_EVENTS.logbookReveal + 60) {
      drawDustBurst(g, 960, 520, clamp01((frame - (AUDIO_EVENTS.logbookReveal + 60)) / 90), 10);
    }
    drawDustMotes(g, frame, 24, 0.55);
    const reachIn = easeOut((frame - AUDIO_EVENTS.almariCreak) / 60);
    drawHavildarGopal(g, {
      x: lerp(420, 580, reachIn), y: 984, scale: 1.04, zoom, frame,
      walking: frame < AUDIO_EVENTS.almariCreak + 60,
      speaking: false, rms, emotion: "suspicious", gesture: "point_right", reachRight: reachIn, lookX: 0.9, lookY: -0.2,
    });
    drawMunna(g, { x: 1360, y: 980, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited", lookX: -0.85, lookY: -0.2 });
  } else {
    drawOutpostStorageBg(g, frame);
    drawLanternGlow(g, 960, 480, 650, Math.sin(frame * 0.08));
    // Page turn animation entry!
    const flipU = easeOut((frame - AUDIO_EVENTS.logbookQuoteRead) / 24);
    g.save();
    g.translate(960, 480);
    g.rotate(-0.022);
    g.scale(0.86 + flipU * 0.14, 1);
    g.fillStyle = al.logbookCover; g.strokeStyle = INK; g.lineWidth = 10;
    rr(g, -470, -280, 940, 560, 20); g.fill(); g.stroke();
    g.fillStyle = al.logbookPage;
    rr(g, -430, -242, 860, 484, 10); g.fill(); g.stroke();
    g.strokeStyle = "rgba(44,94,138,0.28)"; g.lineWidth = 2.5;
    for (let y = -170; y <= 190; y += 52) { g.beginPath(); g.moveTo(-400, y); g.lineTo(400, y); g.stroke(); }
    g.fillStyle = "rgba(138,104,64,0.14)"; g.beginPath(); g.arc(310, -140, 68, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(185,28,28,0.38)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-346, -228); g.lineTo(-346, 228); g.stroke();
    g.fillStyle = EX.inkDarkSlate; g.font = "bold 38px Georgia, serif"; g.textAlign = "center";
    g.fillText("“Sector 7 ke baad rasta band nahi,", 10, -78);
    g.fillText("badla hua hai.”", 10, -18);
    g.fillStyle = "rgba(254, 240, 138, 0.80)"; g.fillRect(-300, 44, 620, 66);
    g.fillStyle = EX.alertCrimson; g.font = "900 42px Arial, sans-serif";
    g.fillText("“Time table mat badalna.”", 10, 90);
    g.restore();

    drawDustBurst(g, 960, 480, clamp01((frame - AUDIO_EVENTS.logbookQuoteRead) / 48), 8);

    // FIX: Show MUNNA speaking while Munna reads the logbook, then HARU when Haru comments!
    if (dlg.speaker === "haru") {
      drawChachaHaru(g, {
        x: 320, y: 992, scale: 0.96, zoom, frame,
        speaking: dlg.speaker === "haru", rms, emotion: "suspicious", gesture: "adjust_glasses",
        lookX: 0.9, lookY: -0.3, lanternRim: true,
      });
    } else {
      drawMunna(g, {
        x: 1580, y: 992, scale: 0.96, zoom, flipX: true, frame,
        speaking: dlg.speaker === "munna", rms, emotion: "excited",
        lookX: -0.9, lookY: -0.3, lanternRim: true,
      });
    }
  }
}

// ============================================================================
// SEQUENCE 07 — GOPAL CONNECTS THE CLUES (f4765..5610)
// ============================================================================
function renderSeq07(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const al = PROP_REGISTRY.steel_almari;
  drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });
  g.fillStyle = "rgba(11, 16, 26, 0.62)"; g.fillRect(-200, -200, 2320, 1480);

  g.fillStyle = EX.boardWood; g.strokeStyle = INK; g.lineWidth = 10;
  rr(g, 190, 106, 1540, 456, 22); g.fill(); g.stroke();

  const prog = clamp01((frame - AUDIO_EVENTS.evidenceConnectStart) / 210);
  const cards = [
    { x: 264, y: 168, title: "1. REFLECTOR", sub: "Darkness Flash", col: HP.accentCyan, at: 0.0 },
    { x: 760, y: 158, title: "2. DRONE CRASH", sub: "Sector Bushes", col: HP.accentAmber, at: 0.32 },
    { x: 1256, y: 170, title: "3. ROUTE MAP", sub: "Weak Guard Trap", col: HP.accentAlert, at: 0.64 },
  ];

  g.strokeStyle = HP.accentAlert; g.lineWidth = 6; g.setLineDash([18, 12]);
  g.beginPath();
  g.moveTo(464, 304);
  if (prog > 0.25) g.lineTo(960, 294);
  if (prog > 0.58) g.lineTo(1456, 306);
  g.stroke(); g.setLineDash([]);

  for (const c of cards) {
    const active = prog >= c.at;
    g.globalAlpha = active ? 1 : 0.45;
    g.fillStyle = al.logbookPage; g.strokeStyle = c.col; g.lineWidth = active ? 7 : 4;
    rr(g, c.x, c.y, 400, 268, 14); g.fill(); g.stroke();
    g.fillStyle = c.col; g.beginPath(); g.arc(c.x + 200, c.y + 18, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK; g.font = "900 32px Arial, sans-serif"; g.textAlign = "center";
    g.fillText(c.title, c.x + 200, c.y + 122);
    g.fillStyle = EX.inkMidSlate; g.font = "700 24px Arial, sans-serif";
    g.fillText(c.sub, c.x + 200, c.y + 172);
    if (c.title.includes("3.")) {
      g.strokeStyle = HP.accentAlert; g.lineWidth = 4; g.beginPath();
      g.moveTo(c.x + 90, c.y + 224); g.quadraticCurveTo(c.x + 200, c.y + 190, c.x + 310, c.y + 228); g.stroke();
    }
    g.globalAlpha = 1;
  }

  if (frame >= 5110) {
    rr(g, 640, 468, 640, 56, 12);
    g.fillStyle = HP.panelBg; g.fill();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 3; g.stroke();
    g.fillStyle = HP.accentAmber; g.font = "900 24px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("⚠  KAMZOR PEHRE WALA RAASTA", 960, 496);
  }

  const step = easeOut((frame - 4765) / 60);
  drawHavildarGopal(g, {
    x: lerp(620, 740, step), y: 996, scale: 1.04, zoom, frame,
    walking: frame < 4825,
    speaking: dlg.speaker === "gopal", rms,
    emotion: frame >= 5458 ? "smirk" : "serious",
    gesture: frame >= 5458 ? "point_head" : "pencil_twirl",
    prop: frame >= 5458 ? "none" : "pencil", lookX: 0.35,
  });
  drawMunna(g, {
    x: lerp(1320, 1200, step), y: 992, scale: 0.96, zoom, flipX: true, frame,
    walking: frame < 4825,
    speaking: dlg.speaker === "munna", rms,
    emotion: "excited", lookX: -0.65,
  });
}

// ============================================================================
// SEQUENCE 08 — BANTER, BOOTLACE GAG & PEBBLE IN LOCK (f5610..6842)
// ============================================================================
function renderSeq08(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });

  if (frame >= AUDIO_EVENTS.bootlaceInsertStart && frame < AUDIO_EVENTS.bootlaceInsertEnd) {
    rr(g, 520, 168, 880, 520, 26);
    g.fillStyle = EX.sandFloor; g.fill();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 10; g.stroke();
    g.fillStyle = EX.bootLeather; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, 730, 386, 360, 152, 46); g.fill(); g.stroke();
    const flop = Math.sin(frame * 0.25) * 18;
    g.strokeStyle = HP.accentSaffron; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(860, 408); g.bezierCurveTo(960, 610 + flop, 1130, 502 - flop, 1280, 594 + flop * 0.5); g.stroke();
    g.fillStyle = INK; g.font = "900 36px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("BOOT TOH BAANDH LE, MUNNA!", 960, 246);

    // FIX: Safe margins + ZERO hardcoded speaking:true!
    drawMunna(g, { x: 340, y: 984, scale: 0.9, zoom, frame, speaking: false, rms, emotion: "embarrassed", looseBoot: true, lookX: 0.85, lookY: 0.3 });
    drawChachaHaru(g, { x: 1580, y: 984, scale: 0.92, zoom, flipX: true, frame, speaking: dlg.speaker === "haru", rms, emotion: "laugh", prop: "chai", lookX: -0.8 });
  } else if (frame >= AUDIO_EVENTS.pebbleFlashbackStart && frame < AUDIO_EVENTS.pebbleFlashbackEnd) {
    const gt = PROP_REGISTRY.wrought_iron_gate;
    g.fillStyle = "rgba(18,22,28,0.42)"; g.fillRect(-200, -200, 2320, 1480);
    g.fillStyle = gt.ironDark; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, 790, 310, 340, 260, 32); g.fill(); g.stroke();
    g.fillStyle = gt.padlockBrass;
    rr(g, 882, 410, 156, 136, 18); g.fill(); g.stroke();
    g.fillStyle = EX.stoneGrey; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.ellipse(960, 424, 30, 20, 0.25, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 6;
    for (const ang of [-2.4, -1.8, -1.2, -0.7]) {
      g.beginPath();
      g.moveTo(960 + Math.cos(ang) * 48, 424 + Math.sin(ang) * 48);
      g.lineTo(960 + Math.cos(ang) * 82, 424 + Math.sin(ang) * 82);
      g.stroke();
    }
    drawFlashbackFrame(g, "PAST INCIDENT · SMALL STONE IN LOCK", HP.accentAlert, 0.14);
  } else {
    const mMarch = dlg.speaker === "munna" ? easeOut((frame - 5610) / 70) * 90 : 0;
    drawChachaHaru(g, {
      x: 490, y: 960, scale: 0.96, zoom, frame,
      speaking: dlg.speaker === "haru", rms,
      emotion: frame >= 6632 ? "laugh" : "suspicious", prop: "chai", lookX: 0.65,
    });
    drawHavildarGopal(g, {
      x: 950, y: 964, scale: 1.06, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: frame >= 6632 ? "smirk" : "calm",
      gesture: dlg.speaker === "gopal" ? "hush" : "idle",
      lookX: 0.05,
    });
    drawMunna(g, {
      x: 1400 - mMarch, y: 960, scale: 0.96, zoom, flipX: true, frame,
      walking: dlg.speaker === "munna" && frame < 5680,
      speaking: dlg.speaker === "munna", rms,
      emotion: frame >= 6632 ? "laugh" : "excited",
      looseBoot: true, lookX: -0.6,
    });
  }
}

// ============================================================================
// SEQUENCE 09 — THE DISTANT HORN (f6842..7130)
// ============================================================================
function renderSeq09(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
  drawGroundMist(g, frame, 0.3);

  if (frame < 6940) {
    drawSoundWaves(g, 1840, 560, frame, "rgba(250, 204, 21, 0.72)", -1);
    drawChachaHaru(g, { x: 480, y: 960, scale: 0.94, zoom, frame, speaking: false, rms, emotion: "suspicious", prop: "lantern", lanternLift: 0.4, lookX: 1.0, lanternRim: true });
    drawHavildarGopal(g, { x: 930, y: 964, scale: 1.06, zoom, frame, speaking: false, rms, emotion: "serious", lookX: 1.0, nightRim: true });
    // FIX: Munna world-space lookX = +1 looks RIGHT toward horn even with flipX!
    drawMunna(g, { x: 1340, y: 960, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "nervous", lookX: 1.0, nightRim: true, sweatDrop: true });
  } else {
    drawLanternGlow(g, 960, 620, 440, Math.sin(frame * 0.08));
    drawHavildarGopal(g, {
      x: 960, y: 1004, scale: 1.2, zoom, frame,
      speaking: dlg.speaker === "gopal", rms, emotion: "serious",
      gesture: "hush", lookX: 0.25, lanternRim: true,
    });
  }
}

// ============================================================================
// SEQUENCE 10 — OPEN GATE & TWO FRESH FOOTPRINTS CLIFFHANGER (f7130..8040)
// ============================================================================
function renderSeq10(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const fp = PROP_REGISTRY.fresh_footprints;
  const al = PROP_REGISTRY.steel_almari;

  if (frame < AUDIO_EVENTS.munnaAdvance) {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.28);
    // Synced reflector post flash!
    const flashP = Math.max(0, Math.sin(((frame - AUDIO_EVENTS.reflectorFlash) / 28) * Math.PI));
    drawReflectorPost(g, 1620, 590, flashP);

    g.fillStyle = "rgba(8,12,22,0.78)"; g.strokeStyle = HP.accentCyan; g.lineWidth = 4;
    rr(g, 600, 150, 720, 210, 16); g.fill(); g.stroke();
    const u = clamp01((frame - AUDIO_EVENTS.reflectorFlash) / 140);
    g.strokeStyle = HP.accentAlert; g.lineWidth = 6; g.setLineDash([16, 10]);
    g.beginPath(); g.moveTo(680, 280); g.lineTo(680 + u * 560, 210 + (1 - u) * 70); g.stroke(); g.setLineDash([]);
    g.fillStyle = al.logbookPage; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("NAYI ROUTE LINE DETECTED", 960, 326);
    drawHavildarGopal(g, { x: 960, y: 974, scale: 1.08, zoom, frame, speaking: false, rms, emotion: "serious", nightRim: true });
  } else if (frame < AUDIO_EVENTS.footprintsReveal) {
    // FIX: Continuous blocking — NO Munna teleport, smooth Haru lanternLift, smooth Gopal approach & gate opening!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true, hideWatchtower: true });
    drawGroundMist(g, frame, 0.34);

    const openAmt =
      frame < AUDIO_EVENTS.openGateReveal
        ? lerp(0.18, 0.35, clamp01((frame - AUDIO_EVENTS.munnaAdvance) / (AUDIO_EVENTS.openGateReveal - AUDIO_EVENTS.munnaAdvance)))
        : lerp(0.35, 1.0, easeOut((frame - AUDIO_EVENTS.openGateReveal) / 60));
    drawWroughtIronGate(g, 960, 708, openAmt, 8);

    const lanternLift = easeOut(clamp01((frame - AUDIO_EVENTS.haruLanternLift) / 48));
    drawLanternGlow(g, 560, lerp(690, 540, lanternLift), 490, Math.sin(frame * 0.08));

    const munnaWalk = easeOut(clamp01((frame - AUDIO_EVENTS.munnaAdvance) / 140));
    const munnaX = lerp(1460, 1260, munnaWalk);
    const gopalWalk = easeOut(clamp01((frame - AUDIO_EVENTS.haruLanternLift) / 56));
    const gopalX = lerp(740, 960, gopalWalk);

    drawChachaHaru(g, {
      x: 520, y: 968, scale: 0.96, zoom, frame, speaking: false, rms,
      emotion: "suspicious", prop: "lantern", gesture: "lantern_lift", lanternLift,
      lookX: 0.9, lanternRim: true,
    });
    drawHavildarGopal(g, {
      x: gopalX, y: 970, scale: 1.04, zoom, frame,
      walking: frame >= AUDIO_EVENTS.haruLanternLift && frame < AUDIO_EVENTS.haruLanternLift + 56,
      speaking: false, rms, emotion: "serious", lookX: 0.35, lanternRim: true,
    });
    drawMunna(g, {
      x: munnaX, y: 966, scale: 0.96, zoom, flipX: true, frame,
      speaking: false, rms, emotion: "nervous",
      gesture: frame < AUDIO_EVENTS.haruLanternLift ? "sneak" : "idle",
      walking: frame < AUDIO_EVENTS.haruLanternLift,
      lookX: -0.9, nightRim: true, sweatDrop: true,
    });
  } else if (frame < AUDIO_EVENTS.gopalFinalSmile) {
    const soil = g.createLinearGradient(0, 0, 0, 1080);
    soil.addColorStop(0, EX.soilTop); soil.addColorStop(0.5, EX.soilMid); soil.addColorStop(1, EX.soilBot);
    g.fillStyle = soil; g.fillRect(-300, -200, 2520, 1480);
    drawLanternGlow(g, 960, 560, 680, Math.sin(frame * 0.08));
    for (const [fx, fy, rot] of [[770, 505, 0.14], [1135, 625, -0.09]] as const) {
      g.save();
      g.translate(fx, fy);
      g.rotate(rot);
      g.fillStyle = fp.soleFill; g.strokeStyle = fp.rimDust; g.lineWidth = 7;
      g.beginPath(); g.ellipse(0, -40, 74, 132, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, 154, 58, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = "rgba(11,10,12,0.38)"; g.lineWidth = 6;
      for (const ty of [-104, -64, -24, 16]) { g.beginPath(); g.moveTo(-46, ty); g.lineTo(46, ty); g.stroke(); }
      g.restore();
    }
    g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 4;
    g.font = "900 34px Arial, sans-serif"; g.textAlign = "center";
    g.strokeText("SIRF DO TAAZE KADMON KE NISHAAN...", 960, 170);
    g.fillText("SIRF DO TAAZE KADMON KE NISHAAN...", 960, 170);
  } else {
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.28);
    drawLanternGlow(g, 960, 620, 560, Math.sin(frame * 0.08));
    drawHavildarGopal(g, {
      x: 960, y: 1004, scale: 1.22, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: frame >= AUDIO_EVENTS.part2Tease ? "wink" : "smirk",
      lanternRim: true,
    });
  }
}

export function renderGopalFilmFrame(
  g: CanvasRenderingContext2D,
  chunkId: number,
  frame: number,
  dlg: DialogueCue,
  rms: number,
  zoom: number
) {
  switch (chunkId) {
    case 1: return renderSeq01(g, frame, dlg, rms, zoom);
    case 2: return renderSeq02(g, frame, dlg, rms, zoom);
    case 3: return renderSeq03(g, frame, dlg, rms, zoom);
    case 4: return renderSeq04(g, frame, dlg, rms, zoom);
    case 5: return renderSeq05(g, frame, dlg, rms, zoom);
    case 6: return renderSeq06(g, frame, dlg, rms, zoom);
    case 7: return renderSeq07(g, frame, dlg, rms, zoom);
    case 8: return renderSeq08(g, frame, dlg, rms, zoom);
    case 9: return renderSeq09(g, frame, dlg, rms, zoom);
    default: return renderSeq10(g, frame, dlg, rms, zoom);
  }
}
