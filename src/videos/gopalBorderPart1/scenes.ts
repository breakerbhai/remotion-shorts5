// GOPAL BORDER: THE MYSTERIOUS GATE — CINEMATIC SCENE & SHOT RENDERER
// Implements all 10 story sequences with wide/medium/close-up/insert shot variety,
// exact narration sync, distinct character acting, parallax depth, flashbacks,
// evidence board, legible torn logbook close-up, bootlace comedy insert,
// pebble-in-lock flashback, distant horn suspense, and open-gate footprints cliffhanger.
// Strictly imports locked palettes/styles from MASTER_ASSETS.ts (ZERO URLs, ZERO 3D primitives).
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
  drawDustMotes,
  drawFlashbackFrame,
  drawGroundMist,
  drawLanternGlow,
  drawOutpostStorageBg,
  drawQuadDrone,
  drawRadarScreen,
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ============================================================================
// SEQUENCE 01 — MYSTERIOUS RADAR ALERT & MURGA-DABA REVEAL (f0..515)
// ============================================================================
function renderSeq01(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const md = PROP_REGISTRY.murga_daba;
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
  drawWindStreaks(g, frame, 0.25);
  drawGroundMist(g, frame, 0.16);

  if (frame < AUDIO_EVENTS.murgaRevealStart) {
    // Establishing outpost + radar screen with 3 red lights illuminating on pings!
    const blipsOn =
      frame >= AUDIO_EVENTS.radarBlip3 ? 3 : frame >= AUDIO_EVENTS.radarBlip2 ? 2 : frame >= AUDIO_EVENTS.radarBlip1 ? 1 : 0;
    const pulse = Math.sin(frame * 0.28) > 0;
    const rg = g.createRadialGradient(1320, 420, 20, 1320, 420, 460);
    rg.addColorStop(0, pulse && blipsOn > 0 ? "rgba(239,68,68,0.44)" : "rgba(239,68,68,0.14)");
    rg.addColorStop(1, "rgba(239,68,68,0)");
    g.fillStyle = rg; g.fillRect(840, -40, 960, 920);

    drawRadarScreen(g, 1320, 420, 205, frame, blipsOn);

    drawHavildarGopal(g, {
      x: 610, y: 956, scale: 1.06, zoom, frame, speaking: false, rms,
      emotion: "suspicious", gesture: "idle", lookX: 0.9, lookY: -0.5, nightRim: true,
    });
    drawMunna(g, {
      x: 920, y: 956, scale: 0.95, zoom, frame, speaking: false, rms,
      emotion: "nervous", gesture: "idle", lookX: 0.95, lookY: -0.6, nightRim: true, sweatDrop: blipsOn >= 2,
    });
  } else if (frame < AUDIO_EVENTS.gopalLaughStart) {
    // Comedy reveal: riveted rusty tin murga-daba swinging & clanging in the wind!
    drawLanternGlow(g, 960, 360, 460, Math.sin(frame * 0.14));
    g.save();
    g.translate(960, 80);
    const swing = Math.sin(frame * 0.22) * 0.28;
    g.rotate(swing);
    g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, -140); g.lineTo(0, 132); g.stroke();
    // Rusty riveted tin body
    g.fillStyle = md.bodyColor; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, -112, 132, 224, 272, 24); g.fill(); g.stroke();
    g.fillStyle = md.rustColor;
    g.beginPath(); g.ellipse(-52, 236, 46, 30, 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(58, 318, 40, 26, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = md.rivetColor;
    for (const ry of [162, 372]) {
      for (const rx of [-88, -32, 32, 88]) {
        g.beginPath(); g.arc(rx, ry, 7, 0, Math.PI * 2); g.fill();
      }
    }
    // Strap + wooden wind clapper
    g.fillStyle = md.clapperStrap; g.fillRect(-10, 402, 20, 26); g.strokeRect(-10, 402, 20, 26);
    g.fillStyle = md.clapperWood; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 434, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    // Comic metallic clang rings
    if (Math.abs(swing) > 0.2) {
      g.strokeStyle = HP.accentAmber; g.lineWidth = 6;
      g.beginPath(); g.arc(-138, 290, 46, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
      g.beginPath(); g.arc(138, 290, 46, -Math.PI * 0.28, Math.PI * 0.28); g.stroke();
      g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 4;
      g.font = "900 44px Arial, sans-serif"; g.textAlign = "center";
      g.strokeText("TANG!", 0, 514); g.fillText("TANG!", 0, 514);
    }
    g.restore();

    drawFaujiMurga(g, { x: 1470, y: 954, scale: 0.92, zoom, flipX: true, frame, speaking: false, rms });
    drawMunna(g, {
      x: 420, y: 956, scale: 0.92, zoom, frame, speaking: false, rms,
      emotion: "embarrassed", lookX: 0.85, lookY: -0.6, nightRim: true,
    });
  } else {
    // Gopal laughing hard & delivering humorous punchline!
    drawLanternGlow(g, 960, 620, 480, Math.sin(frame * 0.08));
    const laughing = frame < 372;
    drawChachaHaru(g, {
      x: 480, y: 956, scale: 0.92, zoom, frame, speaking: false, rms,
      emotion: "smirk", prop: "chai", lookX: 0.65, nightRim: true,
    });
    drawHavildarGopal(g, {
      x: 960, y: 1026, scale: 1.32, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: laughing ? "laugh" : "smirk",
      gesture: laughing ? "idle" : "point_right",
      lookX: 0.1, lanternRim: true,
    });
    drawMunna(g, {
      x: 1430, y: 956, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms,
      emotion: "laugh", lookX: -0.7, nightRim: true,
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

  // Clock stamp (cleanly below top HUD bar)
  rr(g, 48, 96, 178, 42, 10);
  g.fillStyle = HP.panelBg; g.fill();
  g.strokeStyle = HP.accentCyan; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = HP.accentCyan; g.font = "900 20px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12:00 AM", 137, 117);

  // Distant engine rumble waves from dark right horizon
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

  // Distinct shot progression synced to narration & speakers
  if (dlg.speaker === "munna") {
    drawHavildarGopal(g, {
      x: 520, y: 956, scale: 0.96, zoom, frame, speaking: false, rms,
      emotion: "calm", lookX: 0.85, nightRim: true,
    });
    drawMunna(g, {
      x: 1120, y: 1030, scale: 1.32, zoom, flipX: true, frame,
      speaking: true, rms, emotion: "nervous", gesture: "point_right",
      lookX: 0.8, sweatDrop: true, lanternRim: true,
    });
  } else if (dlg.speaker === "haru") {
    drawChachaHaru(g, {
      x: 840, y: 1028, scale: 1.3, zoom, frame,
      speaking: true, rms, emotion: "suspicious", prop: "chai",
      lookX: 0.65, headTiltDeg: -3, lanternRim: true,
    });
    drawMunna(g, {
      x: 1410, y: 956, scale: 0.92, zoom, flipX: true, frame, speaking: false, rms,
      emotion: "nervous", lookX: -0.7, nightRim: true,
    });
  } else if (dlg.speaker === "gopal") {
    // Calm close-up of Gopal with chai glass placed on wooden crate
    const ct = ENV_REGISTRY.chai_tapri;
    g.fillStyle = ct.woodBase; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, 1170, 888, 170, 96, 8); g.fill(); g.stroke();
    g.fillStyle = ct.kulhadClay; g.strokeStyle = INK; g.lineWidth = 4;
    rr(g, 1232, 836, 38, 52, 6); g.fill(); g.stroke();
    // Rising chai steam
    g.strokeStyle = "rgba(255,255,255,0.72)"; g.lineWidth = 3;
    const st = Math.sin(frame * 0.1) * 8;
    g.beginPath(); g.moveTo(1251, 828); g.quadraticCurveTo(1240 + st, 796, 1255 - st * 0.4, 764); g.stroke();

    drawHavildarGopal(g, {
      x: 920, y: 1034, scale: 1.34, zoom, frame,
      speaking: true, rms, emotion: "calm",
      gesture: frame < 1512 ? "idle" : "hush",
      lookX: 0.15, lanternRim: true,
    });
  } else {
    drawChachaHaru(g, {
      x: 500, y: 956, scale: 0.94, zoom, frame, speaking: false, rms,
      emotion: "suspicious", prop: "chai", lookX: 0.7, nightRim: true,
    });
    drawHavildarGopal(g, {
      x: 950, y: 960, scale: 1.06, zoom, frame, speaking: false, rms,
      emotion: "calm", lookX: 0.4, lanternRim: true,
    });
    drawMunna(g, {
      x: 1350, y: 956, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms,
      emotion: frame >= AUDIO_EVENTS.engineRumbleStart ? "nervous" : "excited",
      lookX: frame >= AUDIO_EVENTS.engineRumbleStart ? 0.9 : -0.4,
      nightRim: true,
      sweatDrop: frame >= AUDIO_EVENTS.engineRumbleStart,
    });
  }
}

// ============================================================================
// SEQUENCE 03 — THREE PREVIOUS INCIDENTS (f1775..2449)
// ============================================================================
function renderSeq03(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  if (frame < AUDIO_EVENTS.drumStart) {
    // Lead-in: Trio recalling last week
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
    drawLanternGlow(g, 960, 620, 440, Math.sin(frame * 0.08));
    drawChachaHaru(g, { x: 520, y: 956, scale: 0.94, zoom, frame, speaking: false, rms, emotion: "suspicious", prop: "chai", nightRim: true });
    drawHavildarGopal(g, { x: 950, y: 960, scale: 1.08, zoom, frame, speaking: false, rms, emotion: "smirk", gesture: "think", lanternRim: true });
    drawMunna(g, { x: 1360, y: 956, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited", nightRim: true });
  } else if (frame < AUDIO_EVENTS.birdsStart) {
    // Incident A: Empty blue plastic drum rolling across fence line in wind!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawWindStreaks(g, frame, 0.52);
    const u = clamp01((frame - AUDIO_EVENTS.drumStart) / (AUDIO_EVENTS.birdsStart - AUDIO_EVENTS.drumStart));
    const dx = 480 + u * 860;
    const dy = 742 + Math.sin(u * Math.PI * 6) * 8;
    g.save();
    g.translate(dx, dy);
    g.rotate(u * Math.PI * 2.4);
    g.fillStyle = "#2b6cb0"; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -74, -98, 148, 196, 22); g.fill(); g.stroke();
    g.strokeStyle = "#63b3ed"; g.lineWidth = 7;
    for (const ry of [-44, 0, 44]) { g.beginPath(); g.moveTo(-66, ry); g.lineTo(66, ry); g.stroke(); }
    g.fillStyle = "rgba(11,10,12,0.22)"; g.fillRect(24, -92, 42, 184);
    g.restore();
    drawFlashbackFrame(g, "INCIDENT 1 · KHAALI PLASTIC DRUM", HP.accentAmber);
  } else if (frame < AUDIO_EVENTS.loudspeakerStart) {
    // Incident B: Radar blips vs V-flock of birds flying across moonlit sky
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    const u = clamp01((frame - AUDIO_EVENTS.birdsStart) / (AUDIO_EVENTS.loudspeakerStart - AUDIO_EVENTS.birdsStart));
    // Left mini radar
    drawRadarScreen(g, 520, 480, 155, frame, 3);
    // Right V-flock soaring in sky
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
    // Incident C: Broken vibrating horn loudspeaker shouting SAAVDHAN!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    const vibX = Math.sin(frame * 1.1) * 5;
    const vibY = Math.cos(frame * 1.3) * 3;
    g.save();
    g.translate(820 + vibX, 460 + vibY);
    g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, 290); g.lineTo(-40, -150); g.stroke();
    g.fillStyle = "#6c757d"; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-40, -64); g.lineTo(154, -162); g.lineTo(154, 72); g.lineTo(-40, 14); g.closePath(); g.fill(); g.stroke();
    // Crack line on speaker
    g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(64, -90); g.lineTo(82, -40); g.lineTo(58, -10); g.lineTo(78, 30); g.stroke();
    drawSoundWaves(g, 165, -45, frame, HP.accentAlert, 1);
    g.fillStyle = HP.accentAlert; g.strokeStyle = INK; g.lineWidth = 5;
    g.font = "900 58px Arial, sans-serif"; g.textAlign = "left";
    g.strokeText("SAAVDHAN!", 225, -26); g.fillText("SAAVDHAN!", 225, -26);
    g.restore();
    drawFlashbackFrame(g, "INCIDENT 3 · BROKEN SPEAKER", HP.accentAlert);
  } else {
    // Punchline: Budget kam hai, par drama FULL hai!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true });
    drawLanternGlow(g, 960, 660, 460, Math.sin(frame * 0.08));
    drawFaujiMurga(g, { x: 640, y: 954, scale: 1.24, zoom, frame, speaking: true, rms });
    drawHavildarGopal(g, { x: 960, y: 962, scale: 1.06, zoom, frame, speaking: false, rms, emotion: "smirk", lanternRim: true });
    drawMunna(g, {
      x: 1320, y: 1018, scale: 1.22, zoom, flipX: true, frame,
      speaking: dlg.speaker === "munna", rms, emotion: "laugh", lanternRim: true,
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

  const fallU = clamp01((u - detachU) / Math.max(0.05, thudU - detachU));
  const dx = 220 + Math.min(u, thudU) * 1460;
  const dy =
    u < detachU
      ? 250 + Math.sin(u * Math.PI * 14) * 72
      : 250 + fallU * fallU * 490;

  // Roadside scrub bushes (crash target on right!)
  const bushShake = u >= thudU && u < thudU + 0.16 ? 1 - (u - thudU) / 0.16 : 0;
  drawRoadsideBushes(g, 1340, 770, 1.15, bushShake);

  // Motion trail ribbon during zig-zag flight
  if (u < thudU) {
    g.save();
    g.strokeStyle = "rgba(34,211,238,0.42)"; g.lineWidth = 6; g.setLineDash([16, 12]);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const pu = Math.max(0, u - k * 0.025);
      const px = 220 + Math.min(pu, thudU) * 1460;
      const py = pu < detachU ? 250 + Math.sin(pu * Math.PI * 14) * 72 : 250 + Math.pow((pu - detachU) / Math.max(0.05, thudU - detachU), 2) * 490;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.restore();
  }

  // Quad-drone body
  if (u < thudU + 0.02) {
    drawQuadDrone(g, dx, dy, 1.1, fallU * 1.45, u >= detachU, frame);
  }

  // Detaching ribbed battery pack
  if (u >= detachU && u < thudU + 0.12) {
    const bu = clamp01((u - detachU) / 0.22);
    const bx = 220 + detachU * 1460 + bu * 90;
    const by = 278 + bu * bu * 465;
    g.fillStyle = dr.batteryBody; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, bx - 30, by, 60, 36, 8); g.fill(); g.stroke();
    g.fillStyle = dr.batteryRib; g.fillRect(bx - 18, by + 10, 36, 8);
  }

  // THUD impact leaf/dust burst right at AUDIO_EVENTS.droneThud!
  if (u >= thudU && u < thudU + 0.22) {
    const p = (u - thudU) / 0.22;
    g.fillStyle = `rgba(116, 130, 82, ${Math.max(0, 0.8 * (1 - p))})`;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI + Math.PI;
      g.beginPath();
      g.arc(1340 + Math.cos(ang) * p * 140, 742 + Math.sin(ang) * p * 110, 22 + p * 28, 0, Math.PI * 2);
      g.fill();
    }
    if (p < 0.65) {
      g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 5;
      g.font = "900 54px Arial, sans-serif"; g.textAlign = "center";
      g.strokeText("THUD!", 1340, 620 - p * 40); g.fillText("THUD!", 1340, 620 - p * 40);
    }
  }

  drawChachaHaru(g, {
    x: 440, y: 956, scale: 0.96, zoom, frame, speaking: false, rms,
    prop: "binoculars", lookX: 0.85, lookY: -0.5,
  });
  drawHavildarGopal(g, {
    x: 840, y: 960, scale: 1.06, zoom, frame,
    speaking: dlg.speaker === "gopal", rms, emotion: "calm",
    gesture: u >= detachU - 0.08 && u < thudU + 0.05 ? "point_up" : "idle",
    lookX: 0.6, lookY: -0.6,
  });
  drawMunna(g, {
    x: 1210, y: 956, scale: 0.96, zoom, flipX: true, frame,
    speaking: dlg.speaker === "munna", rms,
    emotion: u < thudU ? "nervous" : "embarrassed",
    gesture: u >= 0.25 && u < thudU ? "cover_head" : "idle",
    sweatDrop: u < thudU,
  });
}

// ============================================================================
// SEQUENCE 05 — OLD RADIO PARTS FLASHBACK (f3068..3880)
// ============================================================================
function renderSeq05(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  if (frame >= AUDIO_EVENTS.workshopFlashbackStart && frame < AUDIO_EVENTS.workshopFlashbackEnd) {
    drawWorkshopInteriorBg(g, frame);
    drawFlashbackFrame(g, "3 DAYS EARLIER · MECHANIC REPORT", HP.accentAmber, 0.16);
    drawHavildarGopal(g, {
      x: 520, y: 992, scale: 1.12, zoom, frame, speaking: false, rms,
      emotion: "serious", gesture: "think", lookX: 0.8, lanternRim: true,
    });
  } else {
    drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });
    const gopalClose = frame >= AUDIO_EVENTS.workshopFlashbackEnd;
    drawChachaHaru(g, {
      x: gopalClose ? 520 : 660, y: 984, scale: gopalClose ? 0.96 : 1.18, zoom, frame,
      speaking: dlg.speaker === "haru", rms,
      emotion: "suspicious", prop: "binoculars", lookX: 0.7,
    });
    drawHavildarGopal(g, {
      x: gopalClose ? 1040 : 1220, y: gopalClose ? 1028 : 986,
      scale: gopalClose ? 1.32 : 1.12, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: gopalClose ? "serious" : "calm",
      gesture: gopalClose ? "think" : "idle",
      lookX: gopalClose ? 0.15 : -0.7,
    });
  }
}

// ============================================================================
// SEQUENCE 06 — STEEL ALMARI & LEGIBLE TORN LOGBOOK (f3880..4765)
// ============================================================================
function renderSeq06(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const al = PROP_REGISTRY.steel_almari;

  if (frame < AUDIO_EVENTS.almariCreak) {
    // Gopal winks: short break before opening the old cupboard
    drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });
    drawHavildarGopal(g, {
      x: 960, y: 1030, scale: 1.32, zoom, frame,
      speaking: dlg.speaker === "gopal", rms, emotion: "wink",
      gesture: "wave", prop: "chai",
    });
    drawMunna(g, { x: 1410, y: 956, scale: 0.92, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited" });
  } else if (frame < AUDIO_EVENTS.logbookQuoteRead) {
    // Inside dim outpost: hand opens creaking louvered steel almari!
    drawOutpostStorageBg(g, frame);
    const open = clamp01((frame - AUDIO_EVENTS.almariCreak) / 110);
    g.save();
    g.translate(960, 505);
    g.fillStyle = al.cabinetShade; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, -230, -290, 460, 580, 14); g.fill(); g.stroke();
    // Shelves inside
    g.strokeStyle = al.louverSlit; g.lineWidth = 8;
    for (const sy of [-120, 40, 180]) { g.beginPath(); g.moveTo(-210, sy); g.lineTo(210, sy); g.stroke(); }
    // Red torn logbook gleaming on middle shelf
    if (open > 0.3) {
      g.fillStyle = al.logbookCover; g.strokeStyle = INK; g.lineWidth = 5;
      rr(g, -74, -22, 148, 60, 6); g.fill(); g.stroke();
    }
    // Creaking louvered door swinging open
    const dw = Math.max(54, 230 * (1 - open * 0.72));
    g.fillStyle = al.cabinetBase; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -230, -290, dw, 580, 10); g.fill(); g.stroke();
    g.fillStyle = al.louverSlit;
    for (let ly = -230; ly < -80; ly += 26) g.fillRect(-214, ly, Math.max(12, dw - 34), 10);
    // Chrome handle
    g.fillStyle = al.handleChrome; rr(g, -230 + dw - 26, -12, 12, 66, 5); g.fill(); g.stroke();
    g.restore();

    drawDustMotes(g, frame, 24, 0.55);
    drawHavildarGopal(g, { x: 560, y: 988, scale: 1.06, zoom, frame, speaking: false, rms, emotion: "suspicious", gesture: "point_right", lookX: 0.9, lookY: -0.2 });
    drawMunna(g, { x: 1360, y: 984, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited", lookX: -0.85, lookY: -0.2 });
  } else {
    // Extreme close-up of the torn ruled logbook — razor-sharp legible story clues!
    drawOutpostStorageBg(g, frame);
    drawLanternGlow(g, 960, 480, 650, Math.sin(frame * 0.08));
    g.save();
    g.translate(960, 490);
    g.rotate(-0.022);
    g.fillStyle = al.logbookCover; g.strokeStyle = INK; g.lineWidth = 10;
    rr(g, -490, -296, 980, 592, 20); g.fill(); g.stroke();
    g.fillStyle = al.logbookPage;
    rr(g, -448, -256, 896, 512, 10); g.fill(); g.stroke();
    // Ruled lines & aged coffee stain
    g.strokeStyle = "rgba(44,94,138,0.28)"; g.lineWidth = 2.5;
    for (let y = -180; y <= 200; y += 52) { g.beginPath(); g.moveTo(-414, y); g.lineTo(414, y); g.stroke(); }
    g.fillStyle = "rgba(138,104,64,0.14)";
    g.beginPath(); g.arc(320, -150, 72, 0, Math.PI * 2); g.fill();
    // Red vertical margin line
    g.strokeStyle = "rgba(185,28,28,0.38)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-360, -240); g.lineTo(-360, 240); g.stroke();

    // Exact required legible Hindi-in-English clues
    g.fillStyle = "#1e293b"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center";
    g.fillText("“Sector 7 ke baad rasta band nahi,", 10, -82);
    g.fillText("badla hua hai.”", 10, -22);

    // Highlighted newer line!
    g.fillStyle = "rgba(254, 240, 138, 0.78)";
    g.fillRect(-310, 46, 640, 68);
    g.fillStyle = "#b91c1c"; g.font = "900 44px Arial, sans-serif";
    g.fillText("“Time table mat badalna.”", 10, 94);
    g.restore();

    if (dlg.speaker === "haru") {
      drawChachaHaru(g, {
        x: 245, y: 1004, scale: 0.96, zoom, frame,
        speaking: true, rms, emotion: "suspicious", gesture: "adjust_glasses",
        lookX: 0.9, lookY: -0.3, lanternRim: true,
      });
    } else {
      drawHavildarGopal(g, {
        x: 1680, y: 1008, scale: 0.94, zoom, flipX: true, frame,
        speaking: false, rms, emotion: "serious", lookX: -0.9, lookY: -0.3, lanternRim: true,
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

  // Clean investigation evidence board lifted clear of heads!
  g.fillStyle = "#3a2e25"; g.strokeStyle = INK; g.lineWidth = 10;
  rr(g, 190, 106, 1540, 456, 22); g.fill(); g.stroke();

  const prog = clamp01((frame - AUDIO_EVENTS.evidenceConnectStart) / 210);
  const cards = [
    { x: 264, y: 168, title: "1. REFLECTOR", sub: "Darkness Flash", col: HP.accentCyan, at: 0.0 },
    { x: 760, y: 158, title: "2. DRONE CRASH", sub: "Sector Bushes", col: HP.accentAmber, at: 0.32 },
    { x: 1256, y: 170, title: "3. ROUTE MAP", sub: "Weak Guard Trap", col: HP.accentAlert, at: 0.64 },
  ];

  // Animated crimson thread connecting clues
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
    // Push pin
    g.fillStyle = c.col; g.beginPath(); g.arc(c.x + 200, c.y + 18, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK; g.font = "900 32px Arial, sans-serif"; g.textAlign = "center";
    g.fillText(c.title, c.x + 200, c.y + 122);
    g.fillStyle = "#475569"; g.font = "700 24px Arial, sans-serif";
    g.fillText(c.sub, c.x + 200, c.y + 172);
    // Mini route icon on card 3
    if (c.title.includes("3.")) {
      g.strokeStyle = HP.accentAlert; g.lineWidth = 4; g.beginPath();
      g.moveTo(c.x + 90, c.y + 224); g.quadraticCurveTo(c.x + 200, c.y + 190, c.x + 310, c.y + 228); g.stroke();
    }
    g.globalAlpha = 1;
  }

  // Footer warning stamp inside board
  if (frame >= 5110) {
    rr(g, 640, 468, 640, 56, 12);
    g.fillStyle = HP.panelBg; g.fill();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 3; g.stroke();
    g.fillStyle = HP.accentAmber; g.font = "900 24px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("⚠  KAMZOR PEHRE WALA RAASTA", 960, 496);
  }

  drawHavildarGopal(g, {
    x: 740, y: 1030, scale: 1.08, zoom, frame,
    speaking: dlg.speaker === "gopal", rms,
    emotion: frame >= 5458 ? "smirk" : "serious",
    gesture: "pencil_twirl", prop: "pencil", lookX: 0.3,
  });
  drawMunna(g, {
    x: 1200, y: 1020, scale: 0.96, zoom, flipX: true, frame,
    speaking: dlg.speaker === "munna", rms,
    emotion: "excited", lookX: -0.6,
  });
}

// ============================================================================
// SEQUENCE 08 — BANTER, BOOTLACE GAG & PEBBLE IN LOCK (f5610..6842)
// ============================================================================
function renderSeq08(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "daytime", frame, zoom, { hideBooth: true });

  if (frame >= AUDIO_EVENTS.bootlaceInsertStart && frame < AUDIO_EVENTS.bootlaceInsertEnd) {
    // Visual comedy insert: Munna's untied flopping bootlace close-up!
    rr(g, 500, 178, 920, 540, 26);
    g.fillStyle = "#d4b483"; g.fill();
    g.strokeStyle = HP.accentAmber; g.lineWidth = 10; g.stroke();
    g.fillStyle = "#3b2619"; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, 720, 396, 370, 156, 46); g.fill(); g.stroke();
    // Animated flopping orange lace
    const flop = Math.sin(frame * 0.25) * 18;
    g.strokeStyle = HP.accentSaffron; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(850, 418); g.bezierCurveTo(960, 628 + flop, 1140, 512 - flop, 1300, 608 + flop * 0.5); g.stroke();
    g.fillStyle = INK; g.font = "900 38px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("BOOT TOH BAANDH LE, MUNNA!", 960, 256);

    drawMunna(g, { x: 260, y: 1004, scale: 0.9, zoom, frame, speaking: false, rms, emotion: "embarrassed", looseBoot: true, lookX: 0.8, lookY: 0.4 });
    drawChachaHaru(g, { x: 1650, y: 1004, scale: 0.92, zoom, flipX: true, frame, speaking: true, rms, emotion: "laugh", prop: "chai" });
  } else if (frame >= AUDIO_EVENTS.pebbleFlashbackStart && frame < AUDIO_EVENTS.pebbleFlashbackEnd) {
    // Past incident flashback: Small pebble jamming brass gate lock!
    const gt = PROP_REGISTRY.wrought_iron_gate;
    g.fillStyle = "rgba(18,22,28,0.42)"; g.fillRect(-200, -200, 2320, 1480);
    g.fillStyle = gt.ironDark; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, 790, 310, 340, 260, 32); g.fill(); g.stroke();
    g.fillStyle = gt.padlockBrass;
    rr(g, 882, 410, 156, 136, 18); g.fill(); g.stroke();
    // Little grey stone wedged in the shackle
    g.fillStyle = "#94a3b8"; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.ellipse(960, 424, 30, 20, 0.25, 0, Math.PI * 2); g.fill(); g.stroke();
    // Shock lines
    g.strokeStyle = HP.accentAmber; g.lineWidth = 6;
    for (const ang of [-2.4, -1.8, -1.2, -0.7]) {
      g.beginPath();
      g.moveTo(960 + Math.cos(ang) * 48, 424 + Math.sin(ang) * 48);
      g.lineTo(960 + Math.cos(ang) * 82, 424 + Math.sin(ang) * 82);
      g.stroke();
    }
    drawFlashbackFrame(g, "PAST INCIDENT · SMALL STONE IN LOCK", HP.accentAlert, 0.14);
  } else {
    drawChachaHaru(g, {
      x: 490, y: 956, scale: 0.96, zoom, frame,
      speaking: dlg.speaker === "haru", rms,
      emotion: frame >= 6632 ? "laugh" : "suspicious", prop: "chai", lookX: 0.6,
    });
    drawHavildarGopal(g, {
      x: 950, y: 960, scale: 1.08, zoom, frame,
      speaking: dlg.speaker === "gopal", rms,
      emotion: frame >= 6632 ? "smirk" : "calm",
      gesture: dlg.speaker === "gopal" ? "hush" : "idle",
      lookX: 0.05,
    });
    drawMunna(g, {
      x: 1380, y: 956, scale: 0.96, zoom, flipX: true, frame,
      speaking: dlg.speaker === "munna", rms,
      emotion: frame >= 6632 ? "laugh" : "excited",
      looseBoot: true, lookX: -0.5,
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
    // Faint distant horn ripples across dark border landscape — trio snaps alert!
    drawSoundWaves(g, 1840, 560, frame, "rgba(250, 204, 21, 0.72)", -1);
    drawChachaHaru(g, { x: 480, y: 956, scale: 0.94, zoom, frame, speaking: false, rms, emotion: "suspicious", prop: "lantern", lookX: 0.95, lanternRim: true });
    drawHavildarGopal(g, { x: 930, y: 960, scale: 1.08, zoom, frame, speaking: false, rms, emotion: "serious", lookX: 0.95, nightRim: true });
    drawMunna(g, { x: 1340, y: 956, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "nervous", lookX: 0.95, nightRim: true, sweatDrop: true });
  } else {
    // Tight suspenseful close-up of Gopal whispering: "Bas do minute aur..."
    drawLanternGlow(g, 960, 620, 440, Math.sin(frame * 0.08));
    drawHavildarGopal(g, {
      x: 960, y: 1036, scale: 1.38, zoom, frame,
      speaking: dlg.speaker === "gopal", rms, emotion: "serious",
      gesture: "hush", lookX: 0.25, lanternRim: true,
    });
  }
}

// ============================================================================
// SEQUENCE 10 — THE OPEN GATE & TWO FRESH FOOTPRINTS CLIFFHANGER (f7130..8040)
// ============================================================================
function renderSeq10(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const fp = PROP_REGISTRY.fresh_footprints;
  const al = PROP_REGISTRY.steel_almari;

  if (frame < AUDIO_EVENTS.munnaAdvance) {
    // Reflector flashes in darkness + new route line opens on map overlay
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.28);
    if (frame % 54 < 16) {
      g.fillStyle = "rgba(255,255,255,0.72)";
      g.beginPath(); g.moveTo(1640, 560); g.lineTo(1060, 440); g.lineTo(1240, 640); g.closePath(); g.fill();
    }
    // Translucent tactical map line opening
    g.fillStyle = "rgba(8,12,22,0.76)"; g.strokeStyle = HP.accentCyan; g.lineWidth = 4;
    rr(g, 600, 150, 720, 210, 16); g.fill(); g.stroke();
    const u = clamp01((frame - AUDIO_EVENTS.reflectorFlash) / 140);
    g.strokeStyle = HP.accentAlert; g.lineWidth = 6; g.setLineDash([16, 10]);
    g.beginPath(); g.moveTo(680, 280); g.lineTo(680 + u * 560, 210 + (1 - u) * 70); g.stroke(); g.setLineDash([]);
    g.fillStyle = al.logbookPage; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("NAYI ROUTE LINE DETECTED", 960, 326);
    drawHavildarGopal(g, { x: 960, y: 980, scale: 1.12, zoom, frame, speaking: false, rms, emotion: "serious", nightRim: true });
  } else if (frame < AUDIO_EVENTS.haruLanternLift) {
    // Munna advances cautiously, holding his breath
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.3);
    drawWroughtIronGate(g, 960, 700, 0.88, 7);
    const u = clamp01((frame - AUDIO_EVENTS.munnaAdvance) / (AUDIO_EVENTS.haruLanternLift - AUDIO_EVENTS.munnaAdvance));
    drawMunna(g, {
      x: 560 + u * 260, y: 970, scale: 1.08, zoom, frame,
      speaking: false, rms, emotion: "nervous", gesture: "sneak",
      lookX: 0.9, nightRim: true, sweatDrop: true,
    });
  } else if (frame < AUDIO_EVENTS.openGateReveal) {
    // Chacha Haru lifts brass lantern high + Gopal stops near gate
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.3);
    drawWroughtIronGate(g, 960, 700, 0.92, 7);
    drawLanternGlow(g, 640, 560, 540, Math.sin(frame * 0.08));
    drawChachaHaru(g, {
      x: 520, y: 976, scale: 1.06, zoom, frame, speaking: false, rms,
      emotion: "suspicious", prop: "lantern", gesture: "lantern_lift",
      lookX: 0.9, lanternRim: true,
    });
    drawHavildarGopal(g, {
      x: 960, y: 976, scale: 1.12, zoom, frame, speaking: false, rms,
      emotion: "serious", lookX: 0.3, lanternRim: true,
    });
    drawMunna(g, {
      x: 1380, y: 964, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms,
      emotion: "nervous", lookX: -0.6, nightRim: true,
    });
  } else if (frame < AUDIO_EVENTS.footprintsReveal) {
    // Empty wrought-iron gate wide open into misty darkness — NO army, NO enemy!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true, hideWatchtower: true });
    drawGroundMist(g, frame, 0.38);
    drawWroughtIronGate(g, 960, 708, 1.0, 8);
    drawLanternGlow(g, 960, 760, 420, Math.sin(frame * 0.07));
    drawChachaHaru(g, { x: 460, y: 964, scale: 0.94, zoom, frame, speaking: false, rms, prop: "lantern", gesture: "lantern_lift", lookX: 0.9, lanternRim: true });
    drawHavildarGopal(g, { x: 960, y: 968, scale: 1.02, zoom, frame, speaking: false, rms, emotion: "serious", lanternRim: true });
    drawMunna(g, { x: 1440, y: 964, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "nervous", lookX: -0.8, nightRim: true });
  } else if (frame < AUDIO_EVENTS.gopalFinalSmile) {
    // Slow push-in ground-level close-up: TWO fresh heel-and-toe footprints in damp soil!
    const soil = g.createLinearGradient(0, 0, 0, 1080);
    soil.addColorStop(0, "#181412"); soil.addColorStop(0.5, "#342921"); soil.addColorStop(1, "#231b16");
    g.fillStyle = soil; g.fillRect(-300, -200, 2520, 1480);
    drawLanternGlow(g, 960, 560, 680, Math.sin(frame * 0.08));
    // Crisp damp bootprints
    for (const [fx, fy, rot] of [[770, 505, 0.14], [1135, 625, -0.09]] as const) {
      g.save();
      g.translate(fx, fy);
      g.rotate(rot);
      g.fillStyle = fp.soleFill; g.strokeStyle = fp.rimDust; g.lineWidth = 7;
      g.beginPath(); g.ellipse(0, -40, 74, 132, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, 154, 58, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      // Subtle tread grooves
      g.strokeStyle = "rgba(11,10,12,0.38)"; g.lineWidth = 6;
      for (const ty of [-104, -64, -24, 16]) { g.beginPath(); g.moveTo(-46, ty); g.lineTo(46, ty); g.stroke(); }
      g.restore();
    }
    g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 4;
    g.font = "900 34px Arial, sans-serif"; g.textAlign = "center";
    g.strokeText("SIRF DO TAAZE KADMON KE NISHAAN...", 960, 170);
    g.fillText("SIRF DO TAAZE KADMON KE NISHAAN...", 960, 170);
  } else {
    // Final Gopal knowing half-smile close-up + Part 2 cliffhanger tease!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom, { hideBooth: true, hideTapri: true });
    drawGroundMist(g, frame, 0.28);
    drawLanternGlow(g, 960, 620, 560, Math.sin(frame * 0.08));
    drawHavildarGopal(g, {
      x: 960, y: 1036, scale: 1.4, zoom, frame,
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
