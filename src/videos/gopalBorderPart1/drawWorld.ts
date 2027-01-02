// GOPAL BHAR BORDER SERIES PART 1 (V2) — 16:9 LAYERED ENVIRONMENTS & STORY PROPS
// Strictly imports locked palettes/styles from MASTER_ASSETS.ts (zero hardcoded scene hexes).
// Adds missing story props: distant jeep silhouette, border reflector post, rolling drum dust,
// page-turn dust puff, and clean outpost yard (NO Pakistan booth / NO Commander Kasim!).
import {
  ENV_REGISTRY,
  PROP_REGISTRY,
  SKY_PRESETS,
  STYLE_LOCK,
  strokeForZoom,
} from "../../kit/gopal_border/MASTER_ASSETS";

const INK = STYLE_LOCK.inkColor;
const HP = STYLE_LOCK.hudPalette;
const WHITE = STYLE_LOCK.inkWhite;
const EX = PROP_REGISTRY.story_extras;

export function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + q, y);
  g.lineTo(x + w - q, y);
  g.quadraticCurveTo(x + w, y, x + w, y + q);
  g.lineTo(x + w, y + h - q);
  g.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  g.lineTo(x + q, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - q);
  g.lineTo(x, y + q);
  g.quadraticCurveTo(x, y, x + q, y);
  g.closePath();
}

export function drawLanternGlow(g: CanvasRenderingContext2D, x: number, y: number, r: number, pulse = 0) {
  const rad = r * (0.94 + pulse * 0.08);
  const grad = g.createRadialGradient(x, y, 8, x, y, rad);
  grad.addColorStop(0, "rgba(255, 226, 140, 0.56)");
  grad.addColorStop(0.4, "rgba(255, 174, 66, 0.22)");
  grad.addColorStop(1, "rgba(255, 174, 66, 0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fill();
}

export function drawWindStreaks(g: CanvasRenderingContext2D, frame: number, alpha = 0.28) {
  g.save();
  g.strokeStyle = `rgba(220, 232, 248, ${alpha})`;
  g.lineWidth = 3;
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const speed = 7 + (i % 3) * 3;
    const x = 2050 - ((frame * speed + i * 280) % 2320);
    const y = 210 + i * 78 + Math.sin(frame * 0.06 + i) * 16;
    const len = 130 + (i % 3) * 55;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len * 0.5, y - 12, x + len, y);
    g.stroke();
  }
  g.restore();
}

export function drawDustMotes(g: CanvasRenderingContext2D, frame: number, count = 18, alpha = 0.42) {
  g.save();
  for (let i = 0; i < count; i++) {
    const x = ((i * 193 + frame * (0.4 + (i % 3) * 0.22)) % 2080) - 80;
    const y = 140 + ((i * 137 + Math.sin(frame * 0.03 + i) * 40) % 780);
    const r = 2.5 + (i % 4) * 1.4;
    g.fillStyle = `rgba(245, 236, 214, ${alpha * (0.45 + 0.55 * Math.sin(frame * 0.05 + i))})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawDustBurst(g: CanvasRenderingContext2D, x: number, y: number, p: number, count = 8) {
  if (p <= 0 || p >= 1) return;
  g.save();
  g.fillStyle = `rgba(220, 206, 178, ${Math.max(0, 0.72 * (1 - p))})`;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    g.beginPath();
    g.arc(x + Math.cos(ang) * p * 120, y + Math.sin(ang) * p * 70, 14 + p * 26, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawGroundMist(g: CanvasRenderingContext2D, frame: number, alpha = 0.24) {
  g.save();
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 480 + frame * (0.55 + i * 0.08)) % 2560) - 320;
    const cy = 670 + (i % 2) * 38;
    const gr = g.createRadialGradient(cx, cy, 20, cx, cy, 340);
    gr.addColorStop(0, `rgba(205, 222, 240, ${alpha})`);
    gr.addColorStop(1, "rgba(205, 222, 240, 0)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(cx, cy, 340, 62, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawTree(g: CanvasRenderingContext2D, x: number, y: number, sc: number, frame: number, lw: number, night: boolean) {
  const ml = ENV_REGISTRY.midground_landscape;
  const sway = Math.sin(frame * 0.04 + x * 0.01) * 3.5;
  g.save();
  g.translate(x, y);
  g.scale(sc, sc);
  g.fillStyle = ml.treeTrunk; g.strokeStyle = INK; g.lineWidth = lw;
  rr(g, -9, -56, 18, 58, 4); g.fill(); g.stroke();
  g.fillStyle = night ? EX.soilMid : ml.foliageDark;
  g.beginPath(); g.arc(sway, -84, 42, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = night ? EX.jeepBody : ml.foliageLit;
  g.beginPath(); g.arc(-10 + sway, -96, 28, 0, Math.PI * 2); g.fill();
  if (!night) {
    g.fillStyle = ml.crownRim;
    g.beginPath(); g.arc(-16 + sway, -108, 12, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function drawCloud(g: CanvasRenderingContext2D, x: number, y: number, sc: number, fill: string, shade: string, lw: number) {
  g.save();
  g.translate(x, y);
  g.scale(sc, sc);
  g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath();
  g.moveTo(-76, 20);
  g.arc(-44, 6, 30, Math.PI, Math.PI * 1.85);
  g.arc(0, -10, 42, Math.PI * 1.05, Math.PI * 1.92);
  g.arc(46, 6, 28, Math.PI * 1.15, Math.PI * 2);
  g.closePath();
  g.fill();
  g.save(); g.clip();
  g.fillStyle = shade; g.fillRect(-90, 8, 180, 24);
  g.restore();
  g.stroke();
  g.restore();
}

export function drawFlashbackFrame(g: CanvasRenderingContext2D, title: string, accent: string, sepiaAlpha = 0.22) {
  g.save();
  g.fillStyle = `rgba(68, 48, 28, ${sepiaAlpha})`;
  g.fillRect(-200, -200, 2320, 1480);
  g.strokeStyle = accent;
  g.lineWidth = 8;
  g.setLineDash([28, 16]);
  g.strokeRect(28, 28, 1864, 1024);
  g.setLineDash([]);
  rr(g, 56, 106, 404, 46, 10);
  g.fillStyle = HP.panelBg; g.fill();
  g.strokeStyle = accent; g.lineWidth = 3; g.stroke();
  g.fillStyle = accent;
  g.font = "900 20px Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(title, 258, 129);
  g.restore();
}

export function drawSkyAndBorderBase(
  g: CanvasRenderingContext2D,
  skyId: "daytime" | "night_indigo",
  frame: number,
  zoom: number,
  opts?: { hideBooth?: boolean; hideTapri?: boolean; hideWatchtower?: boolean; parallaxX?: number }
) {
  const sky = SKY_PRESETS[skyId];
  const rd = ENV_REGISTRY.border_road;
  const fw = ENV_REGISTRY.barbed_wire_fence;
  const bp = ENV_REGISTRY.border_pillars;
  const sb = ENV_REGISTRY.sandbag_bunkers;
  const wt = ENV_REGISTRY.watchtower_and_flags;
  const ct = ENV_REGISTRY.chai_tapri;
  const ml = ENV_REGISTRY.midground_landscape;
  const lw = strokeForZoom("prop", zoom, 2.2) * 0.55;
  const night = skyId === "night_indigo";
  const pxOff = opts?.parallaxX ?? 0;

  // L1: Sky gradient
  const sg = g.createLinearGradient(0, -220, 0, 680);
  for (const s of sky.stops) sg.addColorStop(s.pos, s.color);
  g.fillStyle = sg;
  g.fillRect(-460, -320, 2840, 1140);

  if (night) {
    g.fillStyle = sky.sunDisc;
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 197 + 80) % 2200) - 140;
      const sy = (i * 89 + 30) % 410;
      g.globalAlpha = 0.3 + 0.55 * Math.sin(frame * 0.04 + i * 1.7);
      g.beginPath(); g.arc(sx, sy, 1.6 + (i % 3) * 0.9, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    const mg = g.createRadialGradient(1540, 165, 24, 1540, 165, 190);
    mg.addColorStop(0, "rgba(226,232,240,0.42)");
    mg.addColorStop(1, "rgba(226,232,240,0)");
    g.fillStyle = mg; g.beginPath(); g.arc(1540, 165, 190, 0, Math.PI * 2); g.fill();
    g.fillStyle = sky.sunDisc; g.beginPath(); g.arc(1540, 165, 52, 0, Math.PI * 2); g.fill();
  } else {
    const sgGlow = g.createRadialGradient(320, 168, 40, 320, 168, 220);
    sgGlow.addColorStop(0, "rgba(255,244,189,0.52)");
    sgGlow.addColorStop(1, "rgba(255,244,189,0)");
    g.fillStyle = sgGlow; g.beginPath(); g.arc(320, 168, 220, 0, Math.PI * 2); g.fill();
    g.fillStyle = sky.sunDisc; g.strokeStyle = "rgba(245,201,110,0.85)"; g.lineWidth = 4;
    g.beginPath(); g.arc(320, 168, 62, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  const drift = (frame * 0.22) % 2400;
  drawCloud(g, ((260 + drift + pxOff * 0.15) % 2400) - 240, 260, 0.85, sky.cloudFill, sky.cloudShade, lw * 0.7);
  drawCloud(g, ((1020 + drift * 0.7 + pxOff * 0.15) % 2400) - 240, 175, 1.0, sky.cloudFill, sky.cloudShade, lw * 0.7);
  drawCloud(g, ((1680 + drift * 0.9 + pxOff * 0.15) % 2400) - 240, 225, 1.15, sky.cloudFill, sky.cloudShade, lw * 0.7);

  // L2: Midground rolling hills & trees
  g.save();
  g.translate(pxOff * 0.25, 0);
  g.fillStyle = night ? EX.inkDarkSlate : ml.ridgeFarLit;
  g.beginPath();
  g.moveTo(-480, 625); g.quadraticCurveTo(220, 520, 740, 565); g.quadraticCurveTo(1320, 495, 2400, 595);
  g.lineTo(2400, 720); g.lineTo(-480, 720); g.closePath(); g.fill();
  g.strokeStyle = STYLE_LOCK.inkMid; g.lineWidth = lw * 0.7; g.stroke();

  g.fillStyle = night ? EX.soilBot : ml.ridgeMidDark;
  g.beginPath();
  g.moveTo(-480, 635); g.quadraticCurveTo(440, 565, 1020, 600); g.quadraticCurveTo(1620, 550, 2400, 610);
  g.lineTo(2400, 720); g.lineTo(-480, 720); g.closePath(); g.fill(); g.stroke();

  for (const [tx, ty, ts] of [[110, 610, 0.9], [470, 592, 0.85], [710, 600, 0.72], [1190, 598, 0.8], [1790, 608, 1.0]] as const) {
    drawTree(g, tx, ty, ts, frame, lw * 0.7, night);
  }
  g.restore();

  // L4: Ground + perspective road
  g.fillStyle = night ? EX.soilMid : rd.earthMid;
  g.fillRect(-480, 620, 2880, 820);
  g.fillStyle = night ? "rgba(16,24,40,0.42)" : "rgba(166,126,79,0.22)";
  g.fillRect(-480, 620, 2880, 46);

  g.fillStyle = night ? EX.boardWood : rd.trackLit;
  g.beginPath();
  g.moveTo(760, 622); g.lineTo(1160, 622); g.lineTo(1560, 1400); g.lineTo(360, 1400);
  g.closePath(); g.fill();
  g.strokeStyle = night ? "rgba(255,255,255,0.22)" : rd.dashedCenterLine;
  g.lineWidth = 6; g.setLineDash([28, 22]);
  g.beginPath(); g.moveTo(960, 632); g.lineTo(960, 1340); g.stroke(); g.setLineDash([]);

  for (let i = 0; i < 14; i++) {
    const gx = 60 + ((i * 157) % 1800);
    const gy = 695 + ((i * 83) % 340);
    if (gx > 660 && gx < 1260 && gy > 720) continue;
    g.fillStyle = night ? EX.soilTop : rd.pebbleDark;
    g.strokeStyle = INK; g.lineWidth = 2;
    rr(g, gx, gy, 14 + (i % 3) * 4, 8, 3); g.fill(); g.stroke();
    if (i % 2 === 0) {
      const gw = Math.sin(frame * 0.08 + i) * 3;
      g.strokeStyle = night ? EX.jeepBody : rd.grassTuft; g.lineWidth = 4; g.lineCap = "round";
      g.beginPath();
      g.moveTo(gx + 34, gy + 16); g.lineTo(gx + 28 + gw, gy - 8);
      g.moveTo(gx + 34, gy + 16); g.lineTo(gx + 38 + gw, gy - 12);
      g.moveTo(gx + 34, gy + 16); g.lineTo(gx + 46 + gw, gy - 6);
      g.stroke();
    }
  }

  // L3: Barbed-wire fence & pillars
  g.strokeStyle = fw.wireColor; g.lineWidth = 2.6;
  for (const fy of [564, 588, 612]) { g.beginPath(); g.moveTo(-360, fy); g.lineTo(2280, fy); g.stroke(); }
  for (let px = -120; px <= 2040; px += 180) {
    g.strokeStyle = fw.postColor; g.lineWidth = 9;
    g.beginPath(); g.moveTo(px, 652); g.lineTo(px, 540); g.stroke();
    g.strokeStyle = fw.coilColor; g.lineWidth = 2.6;
    for (let c = 0; c < 3; c++) { g.beginPath(); g.arc(px + 42 + c * 46, 550, 17, 0, Math.PI * 2); g.stroke(); }
  }

  for (const [px, lbl] of [[780, bp.labels[0]], [1140, bp.labels[1]]] as const) {
    g.fillStyle = night ? EX.stoneGrey : bp.bodyWhite; g.strokeStyle = INK; g.lineWidth = lw;
    g.beginPath(); g.moveTo(px - 26, 706); g.lineTo(px + 26, 706); g.lineTo(px + 20, 616); g.lineTo(px - 20, 616); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = bp.crownYellow;
    g.beginPath(); g.moveTo(px - 20, 616); g.lineTo(px, 594); g.lineTo(px + 20, 616); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = bp.textColor; g.font = "900 18px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(lbl, px, 660);
  }

  // Indian BSF Watchtower + waving Tiranga flag
  if (!opts?.hideWatchtower) {
    g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath();
    g.moveTo(220, 722); g.lineTo(250, 405);
    g.moveTo(392, 722); g.lineTo(362, 405);
    g.moveTo(232, 622); g.lineTo(374, 505);
    g.moveTo(380, 622); g.lineTo(238, 505);
    g.stroke();
    g.strokeStyle = wt.steelColor; g.lineWidth = 5; g.stroke();
    g.fillStyle = wt.roofOlive; g.strokeStyle = INK; g.lineWidth = lw;
    rr(g, 196, 250, 220, 32, 6); g.fill(); g.stroke();
    for (const bx of [244, 306, 368]) { g.fillStyle = wt.steelColor; g.fillRect(bx - 5, 282, 10, 104); g.strokeRect(bx - 5, 282, 10, 104); }
    g.fillStyle = wt.parapetBag; rr(g, 212, 366, 188, 34, 8); g.fill(); g.stroke();
    g.fillStyle = wt.plaqueBg; rr(g, 252, 386, 108, 25, 5); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = "900 13px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(wt.plaqueText, 306, 399);
    const wv = Math.sin(frame * 0.16) * 7;
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(388, 250); g.lineTo(388, 142); g.stroke();
    const [f0, f1, f2] = wt.indiaFlagColors;
    for (let s = 0; s < 3; s++) {
      g.fillStyle = [f0, f1, f2][s];
      g.beginPath();
      g.moveTo(390, 146 + s * 13);
      g.quadraticCurveTo(422, 146 + s * 13 + wv, 456, 146 + s * 13 + wv * 0.4);
      g.lineTo(456, 159 + s * 13 + wv * 0.4);
      g.quadraticCurveTo(422, 159 + s * 13 + wv, 390, 159 + s * 13);
      g.closePath(); g.fill();
    }
    g.strokeStyle = INK; g.lineWidth = 2.6; g.strokeRect(390, 146, 66, 39);
  }

  // Sandbags (Indian side only — zero Pakistan booth/Kasim!)
  for (const [sx, pal] of [[490, sb.india], [1340, sb.neighbor]] as const) {
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 3 - r; i++) {
        g.fillStyle = i === 0 ? pal.lit : i === 1 ? pal.mid : pal.dark;
        rr(g, sx + r * 24 + i * 62, 740 - r * 26, 66, 28, 12);
        g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.85; g.stroke();
      }
    }
  }

  // L5: Chacha Haru Chai Tapri (ref match)
  if (!opts?.hideTapri) {
    g.fillStyle = ct.woodBase; rr(g, 38, 720, 214, 152, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    g.fillStyle = ct.woodTop; rr(g, 28, 710, 234, 18, 5); g.fill(); g.stroke();
    g.fillStyle = ct.kettleBrass; g.beginPath(); g.arc(82, 692, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    for (let s = 0; s < 3; s++) {
      g.fillStyle = ct.kulhadClay;
      rr(g, 146 + s * 20, 686 - (s % 2) * 14, 18, 22, 3); g.fill(); g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,0.68)"; g.lineWidth = 3.2; g.lineCap = "round";
    const stm = Math.sin(frame * 0.08) * 10;
    g.beginPath(); g.moveTo(82, 660); g.quadraticCurveTo(68 + stm, 628, 86 - stm * 0.5, 594); g.stroke();
    g.fillStyle = ct.awningBlue; rr(g, 18, 622, 252, 32, 6); g.fill(); g.stroke();
    for (let i = 0; i < 6; i++) {
      const bf = Math.sin(frame * 0.14 + i) * 3;
      g.fillStyle = ct.buntingColors[i % 2];
      g.beginPath(); g.moveTo(30 + i * 39, 654); g.lineTo(62 + i * 39, 654); g.lineTo(46 + i * 39 + bf, 680); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = ct.signYellow; rr(g, 76, 762, 138, 52, 8); g.fill(); g.stroke();
    g.fillStyle = ct.signRed; g.font = "900 28px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(ct.signText, 145, 789);
  }
}

export function drawWorkshopInteriorBg(g: CanvasRenderingContext2D, frame: number) {
  const wb = PROP_REGISTRY.copper_workbench;
  g.fillStyle = EX.soilMid; g.fillRect(-300, -200, 2520, 920);
  g.fillStyle = EX.boardWood; g.fillRect(-300, 620, 2520, 660);
  g.strokeStyle = EX.soilBot; g.lineWidth = 4;
  for (let x = 0; x < 1920; x += 140) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 620); g.stroke(); }
  g.fillStyle = EX.soilMid; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 420, 180, 1080, 260, 12); g.fill(); g.stroke();
  for (let px = 470; px < 1460; px += 62) {
    for (let py = 225; py < 410; py += 58) {
      g.fillStyle = EX.soilTop; g.beginPath(); g.arc(px, py, 4, 0, Math.PI * 2); g.fill();
    }
  }
  const sway = Math.sin(frame * 0.04) * 14;
  g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(960, 0); g.lineTo(960 + sway, 140); g.stroke();
  drawLanternGlow(g, 960 + sway, 175, 580, Math.sin(frame * 0.08));
  g.fillStyle = EX.inkDarkSlate; rr(g, 916 + sway, 136, 88, 30, 12); g.fill(); g.stroke();
  g.fillStyle = STYLE_LOCK.fxPalette.emberHot; g.beginPath(); g.arc(960 + sway, 172, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = wb.tableWood; g.strokeStyle = INK; g.lineWidth = 8;
  rr(g, 240, 560, 1440, 360, 14); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = wb.copperCoil; g.lineWidth = 14;
    g.beginPath(); g.arc(520 + i * 168, 520, 44, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = wb.copperHighlight; g.lineWidth = 4;
    g.beginPath(); g.arc(516 + i * 168, 514, 38, -Math.PI * 0.8, -Math.PI * 0.2); g.stroke();
  }
  g.fillStyle = PROP_REGISTRY.steel_almari.cabinetShade; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 1180, 444, 320, 128, 12); g.fill(); g.stroke();
  g.fillStyle = EX.inkDarkSlate; rr(g, 1208, 470, 140, 74, 8); g.fill(); g.stroke();
  for (let d = 0; d < 2; d++) {
    g.fillStyle = HP.accentAmber; g.beginPath(); g.arc(1408 + d * 50, 508, 18, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.fillStyle = HP.accentAmber; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("OLD RADIO PARTS", 1340, 412);
  drawDustMotes(g, frame, 20, 0.35);
}

export function drawOutpostStorageBg(g: CanvasRenderingContext2D, frame: number) {
  g.fillStyle = PROP_REGISTRY.steel_almari.louverSlit; g.fillRect(-300, -200, 2520, 960);
  g.fillStyle = PROP_REGISTRY.steel_almari.cabinetShade; g.fillRect(-300, 710, 2520, 560);
  g.fillStyle = "rgba(11,10,12,0.18)";
  for (let x = -100; x < 2100; x += 72) g.fillRect(x, 0, 24, 710);
  g.fillStyle = "rgba(190,218,248,0.12)";
  g.beginPath(); g.moveTo(180, 120); g.lineTo(420, 120); g.lineTo(1060, 820); g.lineTo(520, 820); g.closePath(); g.fill();
  g.fillStyle = EX.stoneGrey; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, 180, 100, 240, 90, 6); g.fill(); g.stroke();
  drawDustMotes(g, frame, 26, 0.45);
}

export function drawRoadsideBushes(g: CanvasRenderingContext2D, x: number, y: number, sc: number, shake = 0) {
  const ml = ENV_REGISTRY.midground_landscape;
  const sx = Math.sin(shake * 28) * Math.max(0, shake) * 14;
  g.save();
  g.translate(x + sx, y);
  g.scale(sc, sc);
  g.fillStyle = ml.foliageDark; g.strokeStyle = INK; g.lineWidth = 6;
  for (const [bx, by, br] of [[-58, -10, 42], [0, -34, 54], [62, -12, 44], [24, 2, 38]] as const) {
    g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.fillStyle = ml.foliageLit;
  for (const [bx, by, br] of [[-46, -24, 24], [-4, -50, 32], [52, -26, 26]] as const) {
    g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function drawMurgaDaba(g: CanvasRenderingContext2D, cx: number, cy: number, frame: number, sc = 1) {
  const md = PROP_REGISTRY.murga_daba;
  g.save();
  g.translate(cx, cy);
  g.scale(sc, sc);
  const swing = Math.sin(frame * 0.22) * 0.28;
  g.rotate(swing);
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, -140); g.lineTo(0, 132); g.stroke();
  g.fillStyle = md.bodyColor; g.strokeStyle = INK; g.lineWidth = 9;
  rr(g, -112, 132, 224, 272, 24); g.fill(); g.stroke();
  g.fillStyle = md.rustColor;
  g.beginPath(); g.ellipse(-52, 236, 46, 30, 0.3, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(58, 318, 40, 26, -0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = md.rivetColor;
  for (const ry of [162, 372]) {
    for (const rx of [-88, -32, 32, 88]) { g.beginPath(); g.arc(rx, ry, 7, 0, Math.PI * 2); g.fill(); }
  }
  g.fillStyle = md.clapperStrap; g.fillRect(-10, 402, 20, 26); g.strokeRect(-10, 402, 20, 26);
  g.fillStyle = md.clapperWood; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.arc(0, 434, 26, 0, Math.PI * 2); g.fill(); g.stroke();
  if (Math.abs(swing) > 0.2) {
    g.strokeStyle = HP.accentAmber; g.lineWidth = 6;
    g.beginPath(); g.arc(-138, 290, 46, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
    g.beginPath(); g.arc(138, 290, 46, -Math.PI * 0.28, Math.PI * 0.28); g.stroke();
    g.fillStyle = HP.accentAmber; g.strokeStyle = INK; g.lineWidth = 4;
    g.font = "900 44px Arial, sans-serif"; g.textAlign = "center";
    g.strokeText("TANG!", 0, 514); g.fillText("TANG!", 0, 514);
  }
  g.restore();
}

export function drawDistantJeep(g: CanvasRenderingContext2D, x: number, y: number, sc: number, headlightsOn: boolean, frame: number) {
  const wob = Math.sin(frame * 0.5) * 2;
  g.save();
  g.translate(x, y + wob);
  g.scale(sc, sc);
  if (headlightsOn) {
    const lg = g.createLinearGradient(-74, -18, -260, -18);
    lg.addColorStop(0, "rgba(254,240,138,0.68)");
    lg.addColorStop(1, "rgba(254,240,138,0)");
    g.fillStyle = lg;
    g.beginPath(); g.moveTo(-74, -24); g.lineTo(-260, -78); g.lineTo(-260, 42); g.lineTo(-74, -6); g.closePath(); g.fill();
  }
  g.fillStyle = EX.jeepBody; g.strokeStyle = INK; g.lineWidth = 5;
  rr(g, -76, -42, 150, 48, 8); g.fill(); g.stroke();
  rr(g, -28, -82, 88, 44, 8); g.fill(); g.stroke();
  g.fillStyle = EX.jeepGlass; rr(g, -20, -72, 26, 28, 4); g.fill(); g.stroke();
  g.fillStyle = headlightsOn ? HP.accentWarnText : EX.inkMidSlate;
  g.beginPath(); g.arc(-70, -18, 9, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const wx of [-46, 44]) {
    g.fillStyle = INK; g.beginPath(); g.arc(wx, 10, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = EX.stoneGrey; g.beginPath(); g.arc(wx, 10, 9, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function drawReflectorPost(g: CanvasRenderingContext2D, x: number, y: number, flashAmt: number) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = EX.reflectorPost; g.lineWidth = 12;
  g.beginPath(); g.moveTo(0, 120); g.lineTo(0, -30); g.stroke();
  if (flashAmt > 0.08) {
    g.fillStyle = `rgba(255,255,255,${0.72 * flashAmt})`;
    g.beginPath(); g.moveTo(-14, -20); g.lineTo(-560, -140); g.lineTo(-420, 60); g.closePath(); g.fill();
  }
  g.fillStyle = flashAmt > 0.2 ? WHITE : EX.stoneGrey; g.strokeStyle = INK; g.lineWidth = 5;
  rr(g, -22, -46, 44, 58, 7); g.fill(); g.stroke();
  g.fillStyle = EX.reflectorRed; rr(g, -14, -36, 28, 38, 4); g.fill();
  g.restore();
}

export function drawWroughtIronGate(g: CanvasRenderingContext2D, cx: number, cy: number, openAmt: number, lw = 6) {
  const gt = PROP_REGISTRY.wrought_iron_gate;
  const openW = 240 * openAmt;
  for (const s of [-1, 1]) {
    const px = cx + s * 320;
    g.fillStyle = PROP_REGISTRY.steel_almari.cabinetShade; g.strokeStyle = INK; g.lineWidth = lw;
    rr(g, px - 38, cy - 300, 76, 360, 8); g.fill(); g.stroke();
    g.fillStyle = EX.inkMidSlate;
    rr(g, px - 48, cy - 322, 96, 28, 6); g.fill(); g.stroke();
  }
  const drawWing = (hingeX: number, dir: number) => {
    const wingW = Math.max(96, 265 - openW * 0.55);
    g.strokeStyle = gt.ironDark; g.lineWidth = 10;
    g.beginPath(); g.moveTo(hingeX, cy - 260); g.lineTo(hingeX + dir * wingW, cy - 260);
    g.moveTo(hingeX, cy + 16); g.lineTo(hingeX + dir * wingW, cy + 16); g.stroke();
    const bars = 6;
    for (let i = 0; i <= bars; i++) {
      const bx = hingeX + dir * ((wingW / bars) * i);
      g.strokeStyle = i % 2 === 0 ? gt.ironDark : gt.ironHighlight;
      g.lineWidth = 10;
      g.beginPath(); g.moveTo(bx, cy - 278); g.lineTo(bx, cy + 28); g.stroke();
      g.fillStyle = gt.ironHighlight; g.beginPath(); g.moveTo(bx - 8, cy - 274); g.lineTo(bx, cy - 296); g.lineTo(bx + 8, cy - 274); g.closePath(); g.fill();
    }
    if (openAmt < 0.25) {
      g.fillStyle = gt.padlockBrass; g.strokeStyle = INK; g.lineWidth = 4;
      rr(g, cx - 18, cy - 120, 36, 38, 6); g.fill(); g.stroke();
    }
  };
  drawWing(cx - 282, 1);
  drawWing(cx + 282, -1);
}

export function drawRadarScreen(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, frame: number, blipsOn: number) {
  const rd = PROP_REGISTRY.radar_dish;
  g.save();
  g.translate(cx, cy);
  g.fillStyle = EX.inkDarkSlate; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.arc(0, 0, r + 14, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = PROP_REGISTRY.steel_almari.louverSlit;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(239,68,68,0.45)"; g.lineWidth = 3.5;
  for (const k of [0.34, 0.66, 0.94]) { g.beginPath(); g.arc(0, 0, r * k, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
  const ang = frame * 0.095;
  g.save();
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip();
  g.fillStyle = "rgba(239,68,68,0.16)";
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, ang - 0.48, ang); g.closePath(); g.fill();
  g.strokeStyle = rd.sweepGlow; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); g.stroke();
  g.restore();

  const pulse = Math.sin(frame * 0.3) > 0;
  const pts: [number, number][] = [[-r * 0.38, -r * 0.28], [r * 0.4, -r * 0.14], [r * 0.08, r * 0.46]];
  for (let i = 0; i < Math.min(3, blipsOn); i++) {
    const [bx, by] = pts[i];
    g.fillStyle = pulse ? rd.alertFlash : rd.alertBlip;
    g.beginPath(); g.arc(bx, by, 16, 0, Math.PI * 2); g.fill();
    g.strokeStyle = WHITE; g.lineWidth = 3; g.stroke();
  }
  g.restore();
}

export function drawQuadDrone(g: CanvasRenderingContext2D, x: number, y: number, sc: number, rotRad: number, alert: boolean, frame: number) {
  const dr = PROP_REGISTRY.quad_drone;
  g.save();
  g.translate(x, y);
  g.rotate(rotRad);
  g.scale(sc, sc);
  g.strokeStyle = dr.armAccent; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(-78, -10); g.lineTo(78, -10); g.stroke();
  g.fillStyle = dr.frameColor; g.strokeStyle = INK; g.lineWidth = 6;
  rr(g, -68, -22, 136, 40, 12); g.fill(); g.stroke();
  const spinW = 36 + Math.sin(frame * 1.4) * 14;
  for (const sx of [-78, 78]) {
    g.fillStyle = dr.rotorColor;
    g.beginPath(); g.ellipse(sx, -28, spinW, 8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.28)";
    g.beginPath(); g.ellipse(sx, -28, spinW * 0.72, 4, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = alert ? dr.ledAlert : dr.ledActive;
  g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawSoundWaves(g: CanvasRenderingContext2D, x: number, y: number, frame: number, color: string, dir: -1 | 1 = 1) {
  g.save();
  g.strokeStyle = color; g.lineWidth = 6; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const u = (frame * 0.04 + i * 0.33) % 1;
    const rad = 55 + u * 210;
    g.globalAlpha = (1 - u) * 0.75;
    g.beginPath();
    if (dir === 1) g.arc(x, y, rad, -0.65, 0.65);
    else g.arc(x, y, rad, Math.PI - 0.65, Math.PI + 0.65);
    g.stroke();
  }
  g.restore();
}
