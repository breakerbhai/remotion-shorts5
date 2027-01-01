// GOPAL BHAR BORDER SERIES PART 1 — 16:9 LAYERED WORLD & STORY PROPS
// Imports 100% from src/kit/gopal_border/MASTER_ASSETS.ts (ZERO inline duplicate hexes, ZERO URLs, ZERO 3D boxes).
import {
  ENV_REGISTRY,
  PROP_REGISTRY,
  SKY_PRESETS,
  STYLE_LOCK,
  strokeForZoom,
} from "../../kit/gopal_border/MASTER_ASSETS";

const INK = STYLE_LOCK.inkColor;

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y); g.lineTo(x + w - rr, y); g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr); g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h); g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr); g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

export function drawSkyAndBorderBase(
  g: CanvasRenderingContext2D,
  skyId: "daytime" | "night_indigo",
  frame: number,
  zoom: number
) {
  const sky = SKY_PRESETS[skyId];
  const rd = ENV_REGISTRY.border_road;
  const fw = ENV_REGISTRY.barbed_wire_fence;
  const bp = ENV_REGISTRY.border_pillars;
  const sb = ENV_REGISTRY.sandbag_bunkers;
  const wt = ENV_REGISTRY.watchtower_and_flags;
  const ct = ENV_REGISTRY.chai_tapri;
  const ml = ENV_REGISTRY.midground_landscape;
  const lw = strokeForZoom("prop", zoom, 2.2);

  // Oversized sky fill so pans/rotations never show border seams
  const sg = g.createLinearGradient(0, -180, 0, 680);
  for (const s of sky.stops) sg.addColorStop(s.pos, s.color);
  g.fillStyle = sg;
  g.fillRect(-400, -280, 2720, 1100);

  // Moon / Sun + Stars
  if (skyId === "night_indigo") {
    g.fillStyle = sky.sunDisc;
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 80) % 2100) - 90;
      const sy = ((i * 89 + 40) % 420);
      g.globalAlpha = 0.35 + 0.45 * Math.sin(frame * 0.04 + i);
      g.beginPath(); g.arc(sx, sy, 1.8 + (i % 3), 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    g.beginPath(); g.arc(1540, 170, 52, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = sky.sunDisc;
    g.beginPath(); g.arc(320, 170, 62, 0, Math.PI * 2); g.fill();
  }

  // Rolling dunes / midground ridge
  g.fillStyle = ml.ridgeFarDark;
  g.beginPath();
  g.moveTo(-400, 620); g.quadraticCurveTo(340, 515, 960, 585); g.quadraticCurveTo(1560, 510, 2320, 600);
  g.lineTo(2320, 740); g.lineTo(-400, 740); g.closePath(); g.fill();
  g.strokeStyle = STYLE_LOCK.inkMid; g.lineWidth = lw * 0.7; g.stroke();

  // Arid border ground + ochre road with dashed center line
  g.fillStyle = rd.earthMid;
  g.fillRect(-400, 625, 2720, 760);
  g.fillStyle = rd.trackLit;
  g.beginPath();
  g.moveTo(760, 625); g.lineTo(1160, 625); g.lineTo(1520, 1340); g.lineTo(420, 1340);
  g.closePath(); g.fill();
  g.strokeStyle = rd.dashedCenterLine; g.lineWidth = 6; g.setLineDash([28, 22]);
  g.beginPath(); g.moveTo(960, 635); g.lineTo(960, 1280); g.stroke(); g.setLineDash([]);

  // Barbed-wire fence & Y posts
  g.strokeStyle = fw.wireColor; g.lineWidth = 2.6;
  for (const fy of [560, 585, 610]) { g.beginPath(); g.moveTo(-260, fy); g.lineTo(2180, fy); g.stroke(); }
  for (let px = -120; px <= 2040; px += 180) {
    g.strokeStyle = fw.postColor; g.lineWidth = 9;
    g.beginPath(); g.moveTo(px, 650); g.lineTo(px, 540); g.stroke();
    g.strokeStyle = fw.coilColor; g.lineWidth = 2.6;
    g.beginPath(); g.arc(px + 90, 550, 18, 0, Math.PI * 2); g.stroke();
  }

  // Painted "01" & "BP" border pillars
  for (const [px, lbl] of [[780, bp.labels[0]], [1140, bp.labels[1]]] as const) {
    g.fillStyle = bp.bodyWhite; g.strokeStyle = INK; g.lineWidth = lw;
    g.beginPath(); g.moveTo(px - 26, 706); g.lineTo(px + 26, 706); g.lineTo(px + 20, 616); g.lineTo(px - 20, 616); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = bp.crownYellow;
    g.beginPath(); g.moveTo(px - 20, 616); g.lineTo(px, 594); g.lineTo(px + 20, 616); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = bp.textColor; g.font = "900 18px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(lbl, px, 660);
  }

  // Lattice watchtower + waving Tiranga on left
  g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.moveTo(220, 720); g.lineTo(250, 410); g.moveTo(390, 720); g.lineTo(360, 410);
  g.moveTo(232, 620); g.lineTo(372, 510); g.moveTo(378, 620); g.lineTo(238, 510); g.stroke();
  g.fillStyle = wt.roofOlive; rrect(g, 196, 254, 218, 30, 6); g.fill(); g.lineWidth = lw; g.stroke();
  g.fillStyle = wt.plaqueBg; rrect(g, 252, 386, 106, 24, 5); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = "900 13px Arial, sans-serif"; g.fillText(wt.plaqueText, 305, 399);
  const wv = Math.sin(frame * 0.14) * 6;
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(388, 254); g.lineTo(388, 152); g.stroke();
  const [f0, f1, f2] = wt.indiaFlagColors;
  g.fillStyle = f0; g.fillRect(390, 156 + wv * 0.2, 66, 12);
  g.fillStyle = f1; g.fillRect(390, 168 + wv * 0.2, 66, 12);
  g.fillStyle = f2; g.fillRect(390, 180 + wv * 0.2, 66, 12);
  g.strokeRect(390, 156 + wv * 0.2, 66, 36);

  // Sandbag bunkers
  for (const [sx, pal] of [[500, sb.india], [1420, sb.neighbor]] as const) {
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 3 - r; i++) {
        g.fillStyle = i === 0 ? pal.lit : i === 1 ? pal.mid : pal.dark;
        rrect(g, sx + r * 24 + i * 62, 740 - r * 26, 66, 28, 12);
        g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.85; g.stroke();
      }
    }
  }

  // CHAI Tapri with bunting flags on far left
  g.fillStyle = ct.woodBase; rrect(g, 38, 720, 210, 146, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  g.fillStyle = ct.awningBlue; rrect(g, 20, 622, 246, 32, 6); g.fill(); g.stroke();
  for (let i = 0; i < 6; i++) {
    g.fillStyle = ct.buntingColors[i % 2];
    g.beginPath(); g.moveTo(32 + i * 38, 654); g.lineTo(62 + i * 38, 654); g.lineTo(47 + i * 38, 678); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = ct.signYellow; rrect(g, 76, 760, 134, 52, 8); g.fill(); g.stroke();
  g.fillStyle = ct.signRed; g.font = "900 28px Arial, sans-serif"; g.fillText(ct.signText, 143, 787);
}

export function drawChunkPropOverlay(g: CanvasRenderingContext2D, chunkId: number, frame: number) {
  const rd = PROP_REGISTRY.radar_dish;
  const md = PROP_REGISTRY.murga_daba;
  const dr = PROP_REGISTRY.quad_drone;
  const wb = PROP_REGISTRY.copper_workbench;
  const al = PROP_REGISTRY.steel_almari;
  const ln = PROP_REGISTRY.brass_lantern;
  const gt = PROP_REGISTRY.wrought_iron_gate;
  const fp = PROP_REGISTRY.fresh_footprints;

  if (chunkId === 1) {
    // Radar dish + 3 crimson blips + swinging riveted tin murga-daba
    g.save();
    g.translate(1540, 420);
    g.fillStyle = rd.mastColor; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, 130, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = rd.alertBlip; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.stroke();
    const ang = frame * 0.08;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang) * 124, Math.sin(ang) * 124); g.stroke();
    for (const [bx, by, p] of [[-48, -32, 0], [52, -18, 1], [12, 58, 2]]) {
      g.fillStyle = Math.sin(frame * 0.25 + p) > 0 ? rd.alertFlash : rd.alertDim;
      g.beginPath(); g.arc(bx, by, 12, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    // Swinging riveted rusty tin murga-daba
    g.save();
    g.translate(640, 320);
    g.rotate(Math.sin(frame * 0.16) * 0.22);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -110); g.lineTo(0, 0); g.stroke();
    g.fillStyle = md.bodyColor; rrect(g, -48, 0, 96, 118, 14); g.fill(); g.stroke();
    g.fillStyle = md.clapperWood; g.beginPath(); g.arc(0, 126, 14, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }

  if (chunkId === 3) {
    // 3 structured flashback gags
    const labels = ["1. KHAALI DRUM", "2. V-FLOCK BIRDS", "3. TOOTA SPEAKER"];
    labels.forEach((lbl, i) => {
      const bx = 260 + i * 520;
      g.fillStyle = STYLE_LOCK.hudPalette.panelBg; rrect(g, bx, 170, 360, 190, 16); g.fill();
      g.strokeStyle = STYLE_LOCK.hudPalette.accentAmber; g.lineWidth = 5; g.stroke();
      g.fillStyle = STYLE_LOCK.hudPalette.accentAmber; g.font = "900 26px Arial, sans-serif"; g.textAlign = "center";
      g.fillText(lbl, bx + 180, 224);
      g.strokeStyle = STYLE_LOCK.inkWhite; g.lineWidth = 5;
      if (i === 0) { rrect(g, bx + 140, 248, 80, 86, 14); g.stroke(); }
      if (i === 1) { g.beginPath(); g.moveTo(bx + 110, 300); g.lineTo(bx + 180, 258); g.lineTo(bx + 250, 300); g.stroke(); }
      if (i === 2) { g.fillStyle = STYLE_LOCK.hudPalette.accentAlert; g.font = "900 30px Arial, sans-serif"; g.fillText("SAAVDHAN!", bx + 180, 298); }
    });
  }

  if (chunkId === 4) {
    // Quad-drone zig-zag chase + detaching ribbed battery pack
    const u = (frame - 2460) / 810;
    const dx = 320 + u * 1120;
    const dy = 290 + Math.sin(u * Math.PI * 6) * 58;
    g.save(); g.translate(dx, dy);
    g.fillStyle = dr.frameColor; g.strokeStyle = INK; g.lineWidth = 5;
    rrect(g, -68, -18, 136, 36, 10); g.fill(); g.stroke();
    g.fillStyle = dr.rotorColor;
    g.beginPath(); g.ellipse(-68, -32, 46, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(68, -32, 46, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
    // Detaching battery pack dropping into shrubs
    const bu = Math.max(0, Math.min(1, (u - 0.35) * 2.2));
    const batY = dy + 32 + bu * 460;
    g.fillStyle = dr.batteryBody; rrect(g, dx - 28, batY, 56, 34, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.fillStyle = dr.batteryRib; g.fillRect(dx - 16, batY + 8, 32, 6);
  }

  if (chunkId === 5) {
    // Copper-coil workbench vignette
    g.fillStyle = wb.tableWood; rrect(g, 1140, 560, 420, 170, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = wb.copperCoil; g.lineWidth = 10;
      g.beginPath(); g.arc(1240 + i * 74, 530, 26, 0, Math.PI * 2); g.stroke();
    }
  }

  if (chunkId === 6) {
    // Louvered steel almari + Sector 7 ruled logbook
    g.fillStyle = al.cabinetBase; rrect(g, 1280, 420, 260, 380, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.fillStyle = al.logbookPage; rrect(g, 1020, 520, 220, 160, 8); g.fill(); g.stroke();
    g.fillStyle = STYLE_LOCK.hudPalette.accentAlert; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("SECTOR 7", 1130, 588);
    g.fillStyle = INK; g.font = "700 16px Arial, sans-serif"; g.fillText("TIME CHANGED", 1130, 626);
  }

  if (chunkId === 7) {
    // Overhead 16:9 tactical map connecting 3 clues
    g.fillStyle = al.logbookPage; rrect(g, 520, 170, 880, 340, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.strokeStyle = STYLE_LOCK.hudPalette.accentAlert; g.lineWidth = 5; g.setLineDash([16, 12]);
    g.beginPath(); g.moveTo(680, 340); g.lineTo(960, 260); g.lineTo(1240, 360); g.stroke(); g.setLineDash([]);
    for (const [mx, my, lbl] of [[680, 340, "REFLECTOR"], [960, 260, "DRONE SITE"], [1240, 360, "LOGBOOK"]] as const) {
      g.fillStyle = STYLE_LOCK.hudPalette.accentAlert; g.beginPath(); g.arc(mx, my, 18, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK; g.font = "900 20px Arial, sans-serif"; g.textAlign = "center"; g.fillText(lbl, mx, my + 44);
    }
  }

  if (chunkId === 9) {
    // Hanging brass lantern + amber glow + reflector prism flash
    const lx = 960, ly = 320 + Math.sin(frame * 0.08) * 16;
    g.fillStyle = "rgba(255,174,66,0.22)"; g.beginPath(); g.arc(lx, ly, 160, 0, Math.PI * 2); g.fill();
    g.fillStyle = ln.brassBody; rrect(g, lx - 34, ly - 44, 68, 88, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = ln.flameOuter; g.beginPath(); g.arc(lx, ly + 4, 18, 0, Math.PI * 2); g.fill();
    if (frame % 70 < 12) {
      g.fillStyle = "rgba(255,255,255,0.68)";
      g.beginPath(); g.moveTo(1600, 560); g.lineTo(1220, 460); g.lineTo(1320, 620); g.closePath(); g.fill();
    }
  }

  if (chunkId === 10) {
    // Wrought-iron gate + two crisp heel-and-toe footprints in damp soil
    g.strokeStyle = gt.ironDark; g.lineWidth = 10;
    for (let x = 760; x <= 1160; x += 66) {
      g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 760); g.stroke();
    }
    for (const [fx, fy] of [[910, 810], [1005, 860]] as const) {
      g.fillStyle = fp.soleFill; g.strokeStyle = fp.outline; g.lineWidth = 3;
      g.beginPath(); g.ellipse(fx, fy, 18, 32, 0.14, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(fx + 2, fy + 40, 14, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  }
}
