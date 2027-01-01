// GOPAL BORDER: THE MYSTERIOUS GATE — CINEMATIC SCENE & SHOT RENDERER
// Implements all 10 story sequences with wide/medium/close-up/insert shot variety,
// flashbacks, evidence board, legible logbook close-up, bootlace comedy insert,
// stone-in-gate flashback, and low-angle open-gate footprints reveal.
// Strictly imports locked palettes/styles from MASTER_ASSETS.ts (ZERO URLs, ZERO 3D primitives).
import {
  ENV_REGISTRY,
  PROP_REGISTRY,
  SKY_PRESETS,
  STYLE_LOCK,
  strokeForZoom,
} from "../../kit/gopal_border/MASTER_ASSETS";
import {
  drawChachaHaru,
  drawFaujiMurga,
  drawHavildarGopal,
  drawMunna,
} from "./drawCharacters";
import { drawSkyAndBorderBase } from "./drawWorld";
import type { DialogueCue } from "./timeline";

const INK = STYLE_LOCK.inkColor;
const HP = STYLE_LOCK.hudPalette;
const WHITE = STYLE_LOCK.inkWhite;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + q, y); g.lineTo(x + w - q, y); g.quadraticCurveTo(x + w, y, x + w, y + q);
  g.lineTo(x + w, y + h - q); g.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  g.lineTo(x + q, y + h); g.quadraticCurveTo(x, y + h, x, y + h - q);
  g.lineTo(x, y + q); g.quadraticCurveTo(x, y, x + q, y);
  g.closePath();
}

function drawFlashbackBorder(g: CanvasRenderingContext2D, title: string, accent: string) {
  g.save();
  g.fillStyle = "rgba(11,10,12,0.22)";
  g.fillRect(0, 0, 1920, 1080);
  g.strokeStyle = accent;
  g.lineWidth = 10;
  g.setLineDash([28, 16]);
  g.strokeRect(24, 24, 1872, 1032);
  g.setLineDash([]);
  rr(g, 82, 134, 360, 48, 10);
  g.fillStyle = HP.panelBg; g.fill();
  g.strokeStyle = accent; g.lineWidth = 3; g.stroke();
  g.fillStyle = accent;
  g.font = "900 22px Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(title, 262, 158);
  g.restore();
}

function drawLanternGlow(g: CanvasRenderingContext2D, x: number, y: number, r: number, pulse: number) {
  const grad = g.createRadialGradient(x, y, 8, x, y, r * (0.94 + pulse * 0.08));
  grad.addColorStop(0, "rgba(255, 224, 130, 0.55)");
  grad.addColorStop(0.42, "rgba(255, 174, 66, 0.24)");
  grad.addColorStop(1, "rgba(255, 174, 66, 0.0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

function drawWindStreaks(g: CanvasRenderingContext2D, frame: number, alpha = 0.28) {
  g.save();
  g.strokeStyle = `rgba(220, 232, 248, ${alpha})`;
  g.lineWidth = 3.2;
  g.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const x = 1980 - ((frame * (7 + (i % 3) * 2) + i * 290) % 2180);
    const y = 260 + i * 82 + Math.sin(frame * 0.06 + i) * 14;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 90, y - 10, x + 180 + (i % 3) * 40, y);
    g.stroke();
  }
  g.restore();
}

// ============================================================================
// SEQUENCE 01 — THE THREE RED LIGHTS & MURGA-DABA REVEAL (f0..810)
// ============================================================================
function renderSeq01(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const rd = PROP_REGISTRY.radar_dish;
  const md = PROP_REGISTRY.murga_daba;
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
  drawWindStreaks(g, frame, 0.25);

  if (frame < 190) {
    // Shot 1A: Cinematic radar installation push-in + 3 red warning lights illuminating
    const pulse = Math.sin(frame * 0.26) > 0;
    const redGlow = g.createRadialGradient(1320, 440, 20, 1320, 440, 420);
    redGlow.addColorStop(0, pulse ? "rgba(239,68,68,0.42)" : "rgba(239,68,68,0.16)");
    redGlow.addColorStop(1, "rgba(239,68,68,0)");
    g.fillStyle = redGlow; g.fillRect(900, 20, 840, 840);

    // Radar screen close panel
    g.save();
    g.translate(1320, 440);
    g.fillStyle = "#16202a"; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.arc(0, 0, 210, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = rd.alertBlip; g.lineWidth = 4;
    for (const r of [68, 134, 194]) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(-200, 0); g.lineTo(200, 0); g.moveTo(0, -200); g.lineTo(0, 200); g.stroke();
    // Sweep beam
    const a = frame * 0.09;
    g.strokeStyle = rd.sweepGlow; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 195, Math.sin(a) * 195); g.stroke();
    // 3 glowing red warning blips
    const lights: [number, number, number][] = [[-78, -56, 35], [84, -22, 65], [14, 96, 95]];
    for (const [bx, by, onAt] of lights) {
      if (frame >= onAt) {
        g.fillStyle = pulse ? rd.alertFlash : rd.alertBlip;
        g.beginPath(); g.arc(bx, by, 19, 0, Math.PI * 2); g.fill();
        g.strokeStyle = WHITE; g.lineWidth = 3; g.stroke();
      }
    }
    g.restore();

    drawHavildarGopal(g, { x: 640, y: 955, scale: 1.05, zoom, frame, speaking: false, rms, emotion: "suspicious" });
    drawMunna(g, { x: 960, y: 955, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited" });
  } else if (frame < 430) {
    // Shot 1B: Comedy reveal — swinging riveted rusty tin murga-daba hitting wind clapper!
    g.save();
    g.translate(960, 120);
    const swing = Math.sin(frame * 0.19) * 0.28;
    g.rotate(swing);
    g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, -140); g.lineTo(0, 120); g.stroke();
    // Riveted rusty tin can
    g.fillStyle = md.bodyColor; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -110, 120, 220, 270, 24); g.fill(); g.stroke();
    g.fillStyle = md.rustColor;
    g.beginPath(); g.ellipse(-52, 230, 44, 30, 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(58, 310, 38, 24, -0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = md.rivetColor;
    for (const ry of [150, 360]) for (const rx of [-88, -32, 32, 88]) {
      g.beginPath(); g.arc(rx, ry, 7, 0, Math.PI * 2); g.fill();
    }
    // Wind clapper & comic CLANG rings
    g.fillStyle = md.clapperWood; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 420, 28, 0, Math.PI * 2); g.fill(); g.stroke();
    if (Math.abs(swing) > 0.22) {
      g.strokeStyle = HP.accentAmber; g.lineWidth = 5;
      g.beginPath(); g.arc(-132, 290, 42, Math.PI * 0.7, Math.PI * 1.3); g.stroke();
      g.beginPath(); g.arc(132, 290, 42, -Math.PI * 0.3, Math.PI * 0.3); g.stroke();
      g.fillStyle = HP.accentAmber; g.font = "900 42px Arial, sans-serif"; g.textAlign = "center";
      g.fillText("TANG!", 0, 500);
    }
    g.restore();
    drawFaujiMurga(g, { x: 1460, y: 952, scale: 0.9, zoom, flipX: true, frame, speaking: false, rms });
  } else {
    // Shot 1C: Gopal confident close-medium laugh & punchline!
    drawChachaHaru(g, { x: 520, y: 955, scale: 0.92, zoom, frame, speaking: false, rms, emotion: "suspicious", prop: "chai" });
    drawHavildarGopal(g, { x: 960, y: 1020, scale: 1.32, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "smirk" });
    drawMunna(g, { x: 1400, y: 955, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "laugh" });
  }
}

// ============================================================================
// SEQUENCE 02 — MIDNIGHT AT THE OUTPOST (f810..1620)
// ============================================================================
function renderSeq02(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
  drawWindStreaks(g, frame, 0.34);
  drawLanternGlow(g, 960, 620, 380, Math.sin(frame * 0.14));

  // Clock stamp 12:00 AM (cleanly below top header bar!)
  rr(g, 82, 138, 210, 44, 10);
  g.fillStyle = HP.panelBg; g.fill();
  g.strokeStyle = HP.accentCyan; g.lineWidth = 3; g.stroke();
  g.fillStyle = HP.accentCyan; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12:00 AM", 187, 160);

  // Subtle distant rumble waveform from darkness on the right
  if (frame < 1300) {
    g.strokeStyle = "rgba(255, 190, 96, 0.52)"; g.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const rrR = 70 + ((frame * 3 + i * 75) % 240);
      g.beginPath(); g.arc(1780, 640, rrR, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
    }
  }

  // Distinct reaction shots synced to active speaker
  if (dlg.speaker === "munna") {
    drawMunna(g, { x: 1080, y: 1030, scale: 1.32, zoom, flipX: true, frame, speaking: true, rms, emotion: "excited" });
    drawHavildarGopal(g, { x: 560, y: 952, scale: 0.96, zoom, frame, speaking: false, rms, emotion: "calm" });
  } else if (dlg.speaker === "haru") {
    drawChachaHaru(g, { x: 860, y: 1025, scale: 1.3, zoom, frame, speaking: true, rms, emotion: "suspicious", prop: "chai" });
    drawMunna(g, { x: 1380, y: 954, scale: 0.92, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited" });
  } else if (dlg.speaker === "gopal") {
    drawHavildarGopal(g, { x: 960, y: 1032, scale: 1.36, zoom, frame, speaking: true, rms, emotion: "calm" });
    // Chai glass calmly resting on crate in foreground
    const ct = ENV_REGISTRY.chai_tapri;
    g.fillStyle = ct.kettleBrass; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, 1180, 860, 44, 62, 6); g.fill(); g.stroke();
  } else {
    drawChachaHaru(g, { x: 520, y: 952, scale: 0.92, zoom, frame, speaking: false, rms, emotion: "suspicious", prop: "chai" });
    drawHavildarGopal(g, { x: 940, y: 956, scale: 1.04, zoom, frame, speaking: false, rms, emotion: "calm" });
    drawMunna(g, { x: 1320, y: 952, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "excited" });
  }
}

// ============================================================================
// SEQUENCE 03 — THREE STRANGE INCIDENTS FLASHBACKS (f1620..2460)
// ============================================================================
function renderSeq03(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const local = frame - 1620;
  if (local < 180) {
    // Flashback A: Empty plastic drum rolling near fence
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
    drawFlashbackBorder(g, "FLASHBACK A • DRUM", HP.accentAmber);
    const dx = 640 + (local / 180) * 520;
    const dy = 740 + Math.sin(local * 0.14) * 8;
    g.save(); g.translate(dx, dy); g.rotate(local * 0.06);
    g.fillStyle = "#2b6cb0"; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -68, -94, 136, 188, 22); g.fill(); g.stroke();
    g.strokeStyle = "#63b3ed"; g.lineWidth = 6;
    for (const ry of [-44, 0, 44]) { g.beginPath(); g.moveTo(-62, ry); g.lineTo(62, ry); g.stroke(); }
    g.restore();
    drawWindStreaks(g, frame, 0.48);
  } else if (local < 330) {
    // Flashback B: V-flock of birds appearing on radar
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
    drawFlashbackBorder(g, "FLASHBACK B • BIRDS", HP.accentCyan);
    g.save(); g.translate(960, 480);
    g.fillStyle = "#16202a"; g.strokeStyle = HP.accentCyan; g.lineWidth = 8;
    g.beginPath(); g.arc(0, 0, 230, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(34,211,238,0.45)"; g.lineWidth = 3;
    for (const r of [80, 155]) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
    const shift = ((local - 180) * 2.5) - 240;
    g.strokeStyle = WHITE; g.lineWidth = 6; g.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const bx = shift + Math.abs(i - 3) * -28;
      const by = (i - 3) * 30 + Math.sin(frame * 0.3 + i) * 6;
      g.beginPath(); g.moveTo(bx - 18, by - 10); g.lineTo(bx, by + 6); g.lineTo(bx + 18, by - 10); g.stroke();
    }
    g.restore();
  } else if (local < 480) {
    // Flashback C: Broken loudspeaker shouting SAAVDHAN! (cuts to Murga right at f2100!)
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
    drawFlashbackBorder(g, "FLASHBACK C • SPEAKER", HP.accentAlert);
    g.save(); g.translate(820, 460);
    g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(-40, 220); g.lineTo(-40, -140); g.stroke();
    g.fillStyle = "#6c757d"; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-40, -60); g.lineTo(140, -150); g.lineTo(140, 60); g.lineTo(-40, 10); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = HP.accentAlert; g.lineWidth = 6;
    const pulse = (frame % 24) / 24;
    g.beginPath(); g.arc(170, -45, 40 + pulse * 95, -0.7, 0.7); g.stroke();
    g.fillStyle = HP.accentAlert; g.font = "900 58px Arial, sans-serif"; g.textAlign = "left";
    g.fillText("SAAVDHAN!", 220, -28);
    g.restore();
  } else {
    // Punchline: Fauji Murga crow + Munna laugh!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
    drawFaujiMurga(g, { x: 840, y: 940, scale: 1.35, zoom, frame, speaking: dlg.speaker === "murga", rms });
    drawMunna(g, { x: 1260, y: 990, scale: 1.2, zoom, flipX: true, frame, speaking: dlg.speaker === "munna", rms, emotion: "laugh" });
  }
}

// ============================================================================
// SEQUENCE 04 — THE MYSTERIOUS DRONE (f2460..3270)
// ============================================================================
function renderSeq04(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const dr = PROP_REGISTRY.quad_drone;
  drawSkyAndBorderBase(g, "daytime", frame, zoom);
  const u = (frame - 2460) / 810;
  const fallStart = 0.44;
  const fallU = Math.max(0, Math.min(1, (u - fallStart) / 0.25));
  const dx = 280 + Math.min(u, 0.68) * 1450;
  const dy = u < fallStart ? 260 + Math.sin(u * Math.PI * 10) * 65 : 260 + fallU * 490;

  // Drone body & spinning rotors
  if (fallU < 0.98) {
    g.save(); g.translate(dx, dy); g.rotate(fallU * 1.4);
    g.fillStyle = dr.frameColor; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, -74, -20, 148, 40, 12); g.fill(); g.stroke();
    g.fillStyle = dr.rotorColor;
    g.beginPath(); g.ellipse(-74, -34, 48, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(74, -34, 48, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = u < fallStart ? dr.ledActive : dr.ledAlert;
    g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // Detaching ribbed battery pack + low-battery spark cue
  if (u > 0.36) {
    const bu = Math.min(1, (u - 0.36) * 2.8);
    const by = dy + 34 + bu * 440;
    g.fillStyle = dr.batteryBody; g.strokeStyle = INK; g.lineWidth = 5;
    rr(g, dx - 32, by, 64, 38, 8); g.fill(); g.stroke();
    g.fillStyle = dr.batteryRib; g.fillRect(dx - 20, by + 10, 40, 8);
  }
  // Leaf/dust puff when drone drops into bushes
  if (fallU > 0.9 && u < 0.85) {
    const p = (u - 0.69) / 0.16;
    g.fillStyle = `rgba(116, 130, 82, ${Math.max(0, 0.72 * (1 - p))})`;
    for (let i = 0; i < 6; i++) {
      g.beginPath(); g.arc(dx + Math.cos(i) * p * 110, 740 - p * 80 + Math.sin(i) * 22, 22 + p * 26, 0, Math.PI * 2); g.fill();
    }
  }

  drawChachaHaru(g, { x: 470, y: 954, scale: 0.96, zoom, frame, speaking: false, rms, prop: "binoculars" });
  drawHavildarGopal(g, { x: 880, y: 960, scale: 1.06, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "calm" });
  drawMunna(g, { x: 1270, y: 954, scale: 0.98, zoom, flipX: true, frame, speaking: dlg.speaker === "munna", rms, emotion: "excited" });
}

// ============================================================================
// SEQUENCE 05 — THE MECHANIC FLASHBACK (f3270..4080)
// ============================================================================
function renderSeq05(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const wb = PROP_REGISTRY.copper_workbench;
  if (frame >= 3600 && frame < 3900) {
    // Warm workshop flashback: oak workbench + copper coils + old radio parts
    g.fillStyle = "#2f2722"; g.fillRect(0, 0, 1920, 1080);
    g.fillStyle = "#4a3c32"; g.fillRect(0, 620, 1920, 460);
    drawFlashbackBorder(g, "3 DAYS EARLIER • WORKSHOP", HP.accentAmber);
    // Overhead lamp pool
    drawLanternGlow(g, 960, 420, 560, Math.sin(frame * 0.1));
    // Workbench table
    g.fillStyle = wb.tableWood; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, 340, 560, 1240, 320, 16); g.fill(); g.stroke();
    // Copper coils & radio parts close-up
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = wb.copperCoil; g.lineWidth = 14;
      g.beginPath(); g.arc(580 + i * 160, 520, 42, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = "#334155"; g.strokeStyle = INK; g.lineWidth = 6;
    rr(g, 1180, 450, 260, 120, 12); g.fill(); g.stroke();
    g.fillStyle = HP.accentAmber; g.font = "900 24px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("OLD RADIO PARTS", 1310, 514);
  } else {
    drawSkyAndBorderBase(g, "daytime", frame, zoom);
    drawChachaHaru(g, { x: 640, y: 985, scale: 1.15, zoom, frame, speaking: dlg.speaker === "haru", rms, emotion: "suspicious", prop: "binoculars" });
    drawHavildarGopal(g, { x: 1180, y: 988, scale: 1.18, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "calm" });
  }
}

// ============================================================================
// SEQUENCE 06 — THE OLD STEEL CUPBOARD & LEGIBLE LOGBOOK (f4080..4890)
// ============================================================================
function renderSeq06(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const al = PROP_REGISTRY.steel_almari;
  drawSkyAndBorderBase(g, "daytime", frame, zoom);
  // Subtle dim interior tone behind outpost
  g.fillStyle = "rgba(18, 22, 30, 0.36)"; g.fillRect(0, 0, 1920, 1080);

  if (frame < 4380) {
    // Louvered steel almari creaking open + dust motes
    const open = Math.min(1, (frame - 4080) / 140);
    g.save(); g.translate(960, 510);
    g.fillStyle = al.cabinetShade; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, -220, -280, 440, 560, 14); g.fill(); g.stroke();
    // Swinging door
    g.fillStyle = al.cabinetBase;
    rr(g, -220 + open * 165, -280, 220 * (1 - open * 0.45), 560, 10); g.fill(); g.stroke();
    // Dust puff motes
    g.fillStyle = "rgba(235, 224, 198, 0.55)";
    for (let i = 0; i < 16; i++) {
      g.beginPath(); g.arc(Math.sin(i * 1.9 + frame * 0.04) * 180, -140 + (i * 22 + frame * 0.6) % 340, 6 + (i % 4) * 2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    drawMunna(g, { x: 540, y: 970, scale: 1.0, zoom, frame, speaking: false, rms, emotion: "excited" });
  } else {
    // Extreme close-up of the torn logbook with CLEAR, LEGIBLE typography!
    drawLanternGlow(g, 960, 490, 620, Math.sin(frame * 0.08));
    g.save();
    g.translate(960, 500);
    g.rotate(-0.025);
    g.fillStyle = al.logbookCover; g.strokeStyle = INK; g.lineWidth = 10;
    rr(g, -460, -290, 920, 580, 20); g.fill(); g.stroke();
    g.fillStyle = al.logbookPage;
    rr(g, -420, -250, 840, 500, 10); g.fill(); g.stroke();
    // Ruled notebook lines
    g.strokeStyle = "rgba(44,94,138,0.28)"; g.lineWidth = 2.5;
    for (let y = -180; y <= 200; y += 52) { g.beginPath(); g.moveTo(-390, y); g.lineTo(390, y); g.stroke(); }
    // Exact legible story quotes!
    g.fillStyle = "#1e293b"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center";
    g.fillText("Sector 7 ke baad rasta band nahi,", 0, -90);
    g.fillText("badla hua hai.", 0, -32);
    // Suspicious newer-looking highlighted red line
    g.fillStyle = "rgba(254, 240, 138, 0.72)"; g.fillRect(-310, 42, 620, 64);
    g.fillStyle = "#b91c1c"; g.font = "900 44px Arial, sans-serif";
    g.fillText("Time table mat badalna.", 0, 88);
    g.restore();

    drawChachaHaru(g, { x: 250, y: 990, scale: 0.9, zoom, frame, speaking: dlg.speaker === "haru", rms, emotion: "suspicious" });
  }
}

// ============================================================================
// SEQUENCE 07 — CONNECTING THE THREE CLUES (EVIDENCE BOARD) (f4890..5700)
// ============================================================================
function renderSeq07(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const al = PROP_REGISTRY.steel_almari;
  drawSkyAndBorderBase(g, "daytime", frame, zoom);
  g.fillStyle = "rgba(11, 16, 26, 0.56)"; g.fillRect(0, 0, 1920, 1080);

  // Clean 3-panel investigation evidence board (lifted clear of Gopal's beret!)
  g.fillStyle = "#3a2e25"; g.strokeStyle = INK; g.lineWidth = 10;
  rr(g, 210, 118, 1500, 430, 22); g.fill(); g.stroke();
  const cards = [
    { x: 300, y: 194, title: "1. REFLECTOR", sub: "Darkness Flash", col: HP.accentCyan },
    { x: 770, y: 178, title: "2. DRONE DROP", sub: "Sector Bushes", col: HP.accentAmber },
    { x: 1240, y: 196, title: "3. LOGBOOK", sub: "Route Changed", col: HP.accentAlert },
  ];
  // Red connecting string
  const lineProg = Math.min(1, (frame - 4890) / 180);
  g.strokeStyle = HP.accentAlert; g.lineWidth = 6; g.setLineDash([18, 12]);
  g.beginPath();
  g.moveTo(490, 325);
  if (lineProg > 0.25) g.lineTo(960, 308);
  if (lineProg > 0.65) g.lineTo(1430, 328);
  g.stroke(); g.setLineDash([]);

  for (const c of cards) {
    g.fillStyle = al.logbookPage; g.strokeStyle = c.col; g.lineWidth = 6;
    rr(g, c.x, c.y, 380, 250, 14); g.fill(); g.stroke();
    g.fillStyle = c.col; g.beginPath(); g.arc(c.x + 190, c.y + 18, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK; g.font = "900 32px Arial, sans-serif"; g.textAlign = "center";
    g.fillText(c.title, c.x + 190, c.y + 114);
    g.fillStyle = "#475569"; g.font = "700 24px Arial, sans-serif";
    g.fillText(c.sub, c.x + 190, c.y + 162);
  }

  drawHavildarGopal(g, { x: 760, y: 1030, scale: 1.06, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "calm" });
  drawMunna(g, { x: 1180, y: 1020, scale: 0.96, zoom, flipX: true, frame, speaking: dlg.speaker === "munna", rms, emotion: "excited" });
}

// ============================================================================
// SEQUENCE 08 — THREE-WAY ARGUMENT, BOOTLACE GAG & STONE FLASHBACK (f5700..6510)
// ============================================================================
function renderSeq08(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const local = frame - 5700;
  drawSkyAndBorderBase(g, "daytime", frame, zoom);

  if (local >= 260 && local < 410) {
    // Visual comedy insert: Munna's untied bootlace close-up!
    rr(g, 520, 200, 880, 520, 24);
    g.fillStyle = "#d4b483"; g.fill(); g.strokeStyle = HP.accentAmber; g.lineWidth = 10; g.stroke();
    g.fillStyle = "#3b2619"; g.strokeStyle = INK; g.lineWidth = 9;
    rr(g, 740, 390, 360, 150, 44); g.fill(); g.stroke();
    g.strokeStyle = HP.accentSaffron; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(860, 410); g.bezierCurveTo(960, 620, 1140, 520, 1280, 610); g.stroke();
    g.fillStyle = INK; g.font = "900 38px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("BOOT TOH BAANDH LE, MUNNA!", 960, 275);
  } else if (local >= 540 && local < 700) {
    // Flashback: Small stone jamming the wrought-iron gate lock!
    drawFlashbackBorder(g, "PAST INCIDENT • JAMMED LOCK", HP.accentAlert);
    const gt = PROP_REGISTRY.wrought_iron_gate;
    g.fillStyle = gt.ironDark; g.strokeStyle = INK; g.lineWidth = 8;
    rr(g, 820, 330, 280, 240, 24); g.fill(); g.stroke();
    g.fillStyle = gt.padlockBrass;
    rr(g, 895, 420, 130, 120, 16); g.fill(); g.stroke();
    // Little pebble wedged inside lock
    g.fillStyle = "#94a3b8"; g.beginPath(); g.ellipse(960, 430, 26, 18, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    drawChachaHaru(g, { x: 510, y: 956, scale: 0.96, zoom, frame, speaking: dlg.speaker === "haru", rms, emotion: "laugh", prop: "chai" });
    drawHavildarGopal(g, { x: 950, y: 960, scale: 1.08, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "calm" });
    drawMunna(g, { x: 1360, y: 956, scale: 0.96, zoom, flipX: true, frame, speaking: dlg.speaker === "munna", rms, emotion: "excited", looseBoot: true });
  }
}

// ============================================================================
// SEQUENCE 09 — THE FINAL WARNING (f6510..7320)
// ============================================================================
function renderSeq09(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const ln = PROP_REGISTRY.brass_lantern;
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
  drawWindStreaks(g, frame, 0.32);
  drawLanternGlow(g, 960, 380, 460, Math.sin(frame * 0.1));
  g.fillStyle = ln.brassBody; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 922, 330, 76, 102, 14); g.fill(); g.stroke();
  g.fillStyle = ln.flameOuter; g.beginPath(); g.arc(960, 382, 20, 0, Math.PI * 2); g.fill();

  // Sharp prism reflector flash in far darkness
  if (frame % 90 < 14) {
    g.fillStyle = "rgba(255,255,255,0.72)";
    g.beginPath(); g.moveTo(1640, 560); g.lineTo(1220, 470); g.lineTo(1340, 620); g.closePath(); g.fill();
  }
  drawHavildarGopal(g, { x: 960, y: 1030, scale: 1.38, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "suspicious" });
}

// ============================================================================
// SEQUENCE 10 — THE MYSTERIOUS OPEN GATE & FOOTPRINTS (f7320..8040)
// ============================================================================
function renderSeq10(g: CanvasRenderingContext2D, frame: number, dlg: DialogueCue, rms: number, zoom: number) {
  const gt = PROP_REGISTRY.wrought_iron_gate;
  const fp = PROP_REGISTRY.fresh_footprints;
  const local = frame - 7320;
  drawSkyAndBorderBase(g, "night_indigo", frame, zoom);

  if (local < 180) {
    // Open empty wrought-iron gate + Chacha raising brass lantern
    drawLanternGlow(g, 640, 620, 380, Math.sin(frame * 0.08));
    g.strokeStyle = gt.ironDark; g.lineWidth = 14;
    for (let x = 620; x <= 820; x += 50) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 780); g.stroke(); }
    for (let x = 1160; x <= 1360; x += 50) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 780); g.stroke(); }
    drawChachaHaru(g, { x: 520, y: 954, scale: 0.94, zoom, frame, speaking: false, rms, prop: "lantern" });
    drawMunna(g, { x: 1380, y: 954, scale: 0.94, zoom, flipX: true, frame, speaking: false, rms, emotion: "suspicious" });
    drawHavildarGopal(g, { x: 960, y: 960, scale: 1.06, zoom, frame, speaking: false, rms, emotion: "calm" });
  } else if (local < 330) {
    // Low-angle ground-level extreme close-up: TWO fresh footprints in damp soil!
    const soil = g.createLinearGradient(0, 0, 0, 1080);
    soil.addColorStop(0, "#1d1a18"); soil.addColorStop(0.5, "#362b23"); soil.addColorStop(1, "#2a201a");
    g.fillStyle = soil; g.fillRect(0, 0, 1920, 1080);
    drawLanternGlow(g, 960, 560, 640, Math.sin(frame * 0.08));
    for (const [fx, fy, rot] of [[780, 500, 0.16], [1120, 620, -0.1]] as const) {
      g.save(); g.translate(fx, fy); g.rotate(rot);
      g.fillStyle = fp.soleFill; g.strokeStyle = fp.rimDust; g.lineWidth = 6;
      g.beginPath(); g.ellipse(0, -40, 74, 128, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, 148, 56, 56, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
    g.fillStyle = HP.accentAmber; g.font = "900 32px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("SIRF DO TAAZE KADMON KE NISHAAN...", 960, 175);
  } else {
    // Final Gopal slight smile close-up + TO BE CONTINUED — PART 2 cliffhanger!
    drawSkyAndBorderBase(g, "night_indigo", frame, zoom);
    drawLanternGlow(g, 960, 640, 540, Math.sin(frame * 0.08));
    drawHavildarGopal(g, { x: 960, y: 1030, scale: 1.4, zoom, frame, speaking: dlg.speaker === "gopal", rms, emotion: "wink" });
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

void SKY_PRESETS;
void strokeForZoom;
