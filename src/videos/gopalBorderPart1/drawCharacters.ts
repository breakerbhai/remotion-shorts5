// GOPAL BHAR BORDER SERIES PART 1 — 2D FLAT-VECTOR CEL/TOON CHARACTER RENDERER
// Imports 100% from src/kit/gopal_border/MASTER_ASSETS.ts (zero inline duplicate hexes, zero URLs).
// Active-speaker lip-sync differentiated by character rhythm (Munna fast, Haru slow, Gopal calm, Kasim stern, Murga comic).
import {
  CHARACTER_REGISTRY,
  STYLE_LOCK,
  strokeForZoom,
} from "../../kit/gopal_border/MASTER_ASSETS";

const INK = STYLE_LOCK.inkColor;
const WHITE = STYLE_LOCK.inkWhite;
const MOUTH_COL = STYLE_LOCK.mouthInner;
const TONGUE_COL = STYLE_LOCK.tongueColor;

export interface CharDrawOpts {
  x: number;
  y: number;
  scale?: number;
  zoom?: number;
  flipX?: boolean;
  frame: number;
  speaking: boolean;
  rms: number;
  emotion?: "calm" | "excited" | "suspicious" | "smirk" | "laugh" | "wink";
  prop?: "none" | "chai" | "binoculars" | "lantern" | "pencil";
  looseBoot?: boolean;
}

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

function drawShadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  g.save();
  g.fillStyle = "rgba(11,10,12,0.34)";
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawEyesAndBrows(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sep: number,
  eyeR: number,
  lw: number,
  emotion: NonNullable<CharDrawOpts["emotion"]>,
  blink: boolean,
  winkLeft = false
) {
  for (const side of [-1, 1]) {
    const ex = cx + side * sep;
    if (blink || (winkLeft && side === -1)) {
      g.strokeStyle = INK;
      g.lineWidth = lw;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - eyeR, cy);
      g.quadraticCurveTo(ex, cy + (winkLeft ? -eyeR * 0.45 : eyeR * 0.2), ex + eyeR, cy);
      g.stroke();
    } else {
      g.fillStyle = WHITE;
      g.strokeStyle = INK;
      g.lineWidth = Math.max(2.2, lw * 0.7);
      g.beginPath();
      g.ellipse(ex, cy, eyeR, eyeR * 1.08, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(ex + eyeR * 0.14, cy + eyeR * 0.06, eyeR * 0.46, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = WHITE;
      g.beginPath();
      g.arc(ex - eyeR * 0.08, cy - eyeR * 0.2, eyeR * 0.18, 0, Math.PI * 2);
      g.fill();
    }
    // Brows
    const tilt = emotion === "suspicious" ? side * 6 : emotion === "smirk" ? -side * 5 : emotion === "excited" ? -8 : 0;
    const by = cy - eyeR * 1.55;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(3, lw * 1.05);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(ex - eyeR * 0.95, by + (emotion === "excited" ? -4 : tilt));
    g.lineTo(ex + eyeR * 0.95, by - (emotion === "excited" ? 4 : tilt));
    g.stroke();
  }
}

function drawMouth(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  openAmt: number,
  lw: number,
  emotion: NonNullable<CharDrawOpts["emotion"]>
) {
  if (openAmt > 0.14) {
    const h = Math.max(6, w * 0.75 * openAmt);
    g.fillStyle = MOUTH_COL;
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.beginPath();
    g.ellipse(cx, cy, w * (0.72 + openAmt * 0.28), h, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (openAmt > 0.42) {
      g.fillStyle = TONGUE_COL;
      g.beginPath();
      g.ellipse(cx, cy + h * 0.35, w * 0.36, h * 0.3, 0, 0, Math.PI);
      g.fill();
    }
  } else {
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.beginPath();
    if (emotion === "suspicious") {
      g.moveTo(cx - w * 0.55, cy + 4);
      g.quadraticCurveTo(cx, cy - 3, cx + w * 0.55, cy + 4);
    } else {
      g.moveTo(cx - w * 0.65, cy - 2);
      g.quadraticCurveTo(cx, cy + (emotion === "smirk" || emotion === "wink" ? 13 : 10), cx + w * 0.65, cy - 4);
    }
    g.stroke();
  }
}

function jawOpen(speaking: boolean, rms: number, frame: number, rhythmHz: number): number {
  if (!speaking) return 0;
  const mod = 0.55 + 0.45 * Math.abs(Math.sin(frame * rhythmHz));
  return Math.min(1, Math.max(0.18, rms * 1.15 * mod));
}

export function drawHavildarGopal(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.havildar_gopal.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.8);
  const blink = o.frame % 98 >= 95;
  const bob = Math.sin(o.frame * 0.08) * 3;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.24); // calm/sharp rhythm

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 96, 16);

  // Legs & dark brown combat boots
  for (const s of [-1, 1]) {
    g.fillStyle = C.camoA!;
    g.strokeStyle = INK;
    g.lineWidth = lw;
    rrect(g, s * 32 - 20, -108 + bob, 40, 88, 12);
    g.fill();
    g.stroke();
    g.fillStyle = C.bootsOrLegs;
    rrect(g, s * 34 - 22, -32, 54, 30, 8);
    g.fill();
    g.stroke();
  }

  // Stout friendly camo tunic torso
  g.fillStyle = C.uniformBase;
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.beginPath();
  g.ellipse(0, -182 + bob, 94, 96, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = C.camoA!;
  g.beginPath(); g.ellipse(-42, -212 + bob, 38, 22, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.camoB!;
  g.beginPath(); g.ellipse(46, -158 + bob, 36, 22, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.bootsOrLegs;
  g.fillRect(-100, -124 + bob, 200, 24);
  g.fillStyle = C.headgearTrim;
  rrect(g, -18, -127 + bob, 36, 30, 5); g.fill(); g.stroke();
  g.restore();
  g.beginPath(); g.ellipse(0, -182 + bob, 94, 96, 0, 0, Math.PI * 2); g.stroke();

  // IND chest badge
  g.fillStyle = C.accentPrimary;
  rrect(g, 18, -220 + bob, 50, 22, 5); g.fill(); g.stroke();
  g.fillStyle = INK;
  g.font = "900 13px Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("IND", 43, -208 + bob);

  // Red-white check gamchha with tassels over left shoulder
  const [gc1, gc2] = C.gamchha!;
  g.save();
  rrect(g, -68, -262 + bob, 44, 152, 8);
  g.fillStyle = gc2; g.fill();
  g.save(); g.clip();
  g.fillStyle = gc1;
  for (let gx = -68; gx < -20; gx += 14) g.fillRect(gx, -264 + bob, 6, 156);
  g.globalAlpha = 0.72;
  for (let gy = -260 + bob; gy < -108 + bob; gy += 14) g.fillRect(-68, gy, 44, 6);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw * 0.85; g.stroke();
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = gc1; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-62 + i * 10, -110 + bob); g.lineTo(-64 + i * 10, -96 + bob); g.stroke();
  }
  g.restore();

  // Arms
  for (const s of [-1, 1]) {
    const raise = s === 1 && (o.speaking || o.emotion === "wink") ? -32 : 0;
    g.strokeStyle = INK; g.lineWidth = 34; g.lineCap = "round";
    g.beginPath(); g.moveTo(s * 82, -220 + bob); g.quadraticCurveTo(s * 114, -172 + bob, s * 96, -138 + bob + raise); g.stroke();
    g.strokeStyle = C.skin; g.lineWidth = 22; g.stroke();
    g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath(); g.arc(s * 96, -138 + bob + raise, 15, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Head
  const hy = -336 + bob;
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy, 78, 72, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  drawEyesAndBrows(g, 4, hy - 8, 26, 15, lw * 0.65, o.emotion ?? "calm", blink, o.emotion === "wink");
  drawMouth(g, 4, hy + 30, 26, open, lw * 0.65, o.emotion ?? "calm");

  // Handlebar mustache
  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.6;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(4, hy + 14);
    g.quadraticCurveTo(4 + s * 28, hy + 4, 4 + s * 46, hy + 20);
    g.quadraticCurveTo(4 + s * 52, hy + 8, 4 + s * 44, hy + 2);
    g.quadraticCurveTo(4 + s * 24, hy + 14, 4, hy + 22);
    g.closePath(); g.fill(); g.stroke();
  }

  // Olive beret + circular gold emblem
  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath();
  g.moveTo(-80, hy - 34);
  g.bezierCurveTo(-86, hy - 96, 86, hy - 98, 86, hy - 34);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.headgearTrim;
  g.beginPath(); g.arc(-28, hy - 56, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
}

export function drawMunna(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.havildar_gopal.palette;
  const sc = (o.scale ?? 1) * 0.88;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6);
  const bounce = o.speaking ? Math.abs(Math.sin(o.frame * 0.34)) * -12 : Math.sin(o.frame * 0.12) * 3;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.42); // fast/bouncy rhythm!
  const blink = o.frame % 82 >= 79;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 74, 14);

  // Legs (loose bootlace gag in Chunk 08!)
  for (const s of [-1, 1]) {
    g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
    rrect(g, s * 24 - 14, -126 + bounce, 28, 104, 10); g.fill(); g.stroke();
    g.fillStyle = C.bootsOrLegs;
    rrect(g, s * 28 - 18, -28 + (o.looseBoot && s === 1 ? -6 : 0), 42, 26, 7); g.fill(); g.stroke();
    if (o.looseBoot && s === 1) {
      g.strokeStyle = C.accentPrimary; g.lineWidth = 4;
      g.beginPath(); g.moveTo(28, -22); g.quadraticCurveTo(54, -4, 68, -14); g.stroke();
    }
  }

  // Lean energetic torso
  g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -196 + bounce, 64, 82, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  rrect(g, -22, -234 + bounce, 44, 18, 4); g.fill(); g.stroke();

  // Arms swinging excitedly
  for (const s of [-1, 1]) {
    const wave = o.speaking ? Math.sin(o.frame * 0.36 + s) * 28 : 0;
    g.strokeStyle = INK; g.lineWidth = 26; g.lineCap = "round";
    g.beginPath(); g.moveTo(s * 58, -230 + bounce); g.lineTo(s * 88, -162 + bounce + wave); g.stroke();
    g.strokeStyle = C.uniformBase; g.lineWidth = 16; g.stroke();
    g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw * 0.7;
    g.beginPath(); g.arc(s * 88, -162 + bounce + wave, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Round youthful head + wide eyes
  const hy = -326 + bounce;
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy, 68, 64, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  drawEyesAndBrows(g, 0, hy - 6, 22, 16, lw * 0.65, o.emotion ?? "excited", blink);
  drawMouth(g, 0, hy + 28, 22, open, lw * 0.65, o.emotion ?? "excited");

  // Slightly oversized tilted cap
  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy - 48, 64, 24, -0.08, Math.PI, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(22, hy - 48, 44, 9, 0.08, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
}

export function drawChachaHaru(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.chacha_haru.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6);
  const bob = Math.sin(o.frame * 0.04) * 2.5;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.14); // slow/shakki rhythm!
  const blink = o.frame % 115 >= 111;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 88, 15);

  // Feet & chappals
  for (const s of [-1, 1]) {
    g.fillStyle = C.bootsOrLegs; g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath(); g.ellipse(s * 34, -8, 26, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Blue-white check lungi
  const [l1, l2] = C.lungi!;
  rrect(g, -74, -148 + bob, 148, 134, 10);
  g.fillStyle = l2; g.fill();
  g.save(); g.clip();
  g.fillStyle = l1;
  for (let x = -74; x < 74; x += 26) g.fillRect(x, -150 + bob, 12, 138);
  g.globalAlpha = 0.72;
  for (let y = -148 + bob; y < -14 + bob; y += 26) g.fillRect(-74, y, 148, 10);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw; g.stroke();

  // Cream kurta + tan vest
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(0, -214 + bob, 78, 86, 0, 0, Math.PI * 2); g.fill();
  g.save(); g.clip();
  g.fillStyle = C.camoA!; g.fillRect(-84, -304 + bob, 62, 180);
  g.fillStyle = C.camoB!; g.fillRect(22, -304 + bob, 62, 180);
  g.restore();
  g.beginPath(); g.ellipse(0, -214 + bob, 78, 86, 0, 0, Math.PI * 2); g.stroke();

  // Yellow-brown gamchha
  const [g1, g2] = C.gamchha!;
  rrect(g, -62, -280 + bob, 32, 126, 6);
  g.fillStyle = g1; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.75; g.stroke();
  g.strokeStyle = g2; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-46, -278 + bob); g.lineTo(-46, -156 + bob); g.stroke();

  // Right arm holding chai cup / binoculars / brass lantern
  const armY = o.prop === "binoculars" ? -318 : o.prop === "lantern" ? -246 : -232;
  g.strokeStyle = INK; g.lineWidth = 28; g.lineCap = "round";
  g.beginPath(); g.moveTo(68, -238 + bob); g.lineTo(108, armY + bob); g.stroke();
  g.strokeStyle = C.uniformBase; g.lineWidth = 18; g.stroke();
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw * 0.75;
  g.beginPath(); g.arc(108, armY + bob, 14, 0, Math.PI * 2); g.fill(); g.stroke();
  if (o.prop === "chai") {
    g.fillStyle = C.accentPrimary; rrect(g, 96, armY - 34 + bob, 24, 28, 4); g.fill(); g.stroke();
    g.strokeStyle = WHITE; g.lineWidth = 3;
    g.beginPath(); g.moveTo(108, armY - 40 + bob); g.quadraticCurveTo(96, armY - 58 + bob, 110, armY - 76 + bob); g.stroke();
  }

  // Bald dome head + side hair tufts
  const hy = -336 + bob;
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy, 72, 66, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const s of [-1, 1]) {
    g.fillStyle = C.hairOrComb;
    g.beginPath(); g.ellipse(s * 68, hy - 8, 14, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  drawEyesAndBrows(g, 0, hy - 4, 24, 13, lw * 0.65, o.emotion ?? "suspicious", blink);
  // Wire round glasses low on nose
  g.strokeStyle = C.accentSecondary; g.lineWidth = 4;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 24, hy + 8, 16, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(-8, hy + 8); g.lineTo(8, hy + 8); g.stroke();
  drawMouth(g, 0, hy + 34, 20, open, lw * 0.6, o.emotion ?? "suspicious");
  // White elder mustache
  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.55;
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * 18, hy + 20, 22, 9, s * 0.16, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
}

export function drawCommanderKasim(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.commander_kasim.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.8);
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.2); // authoritative
  const blink = o.frame % 108 >= 105;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 82, 15);

  for (const s of [-1, 1]) {
    g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
    rrect(g, s * 28 - 16, -158, 32, 108, 10); g.fill(); g.stroke();
    g.fillStyle = C.bootsOrLegs;
    rrect(g, s * 28 - 18, -78, 42, 76, 8); g.fill(); g.stroke();
  }
  g.fillStyle = C.uniformBase; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -238, 72, 94, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  rrect(g, 18, -280, 44, 20, 4); g.fill(); g.stroke();
  g.fillStyle = WHITE; g.font = "900 12px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("PAK", 40, -270);

  const hy = -378;
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy, 64, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  drawEyesAndBrows(g, 0, hy - 6, 22, 13, lw * 0.65, o.emotion ?? "smirk", blink);
  drawMouth(g, 0, hy + 28, 22, open, lw * 0.65, o.emotion ?? "smirk");
  g.fillStyle = C.mustache!;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(0, hy + 14); g.quadraticCurveTo(s * 24, hy + 6, s * 40, hy + 14); g.quadraticCurveTo(s * 24, hy + 22, 0, hy + 20); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = C.headgear;
  rrect(g, -68, hy - 72, 136, 40, 12); g.fill(); g.stroke();
  g.fillStyle = C.bootsOrLegs;
  g.beginPath(); g.ellipse(0, hy - 32, 70, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
}

export function drawFaujiMurga(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.fauji_murga.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.5);
  const strut = Math.sin(o.frame * 0.25) * 6;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.45);

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 72, 12);

  // Tail plumes (teal-black)
  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 === 0 ? C.camoC! : INK;
    g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath();
    g.ellipse(-66 - i * 14, -92 - i * 18, 48, 16, -0.7 - i * 0.28, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  // Yellow legs
  g.strokeStyle = C.bootsOrLegs; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(-14, -56); g.lineTo(-14, -6); g.moveTo(16, -56); g.lineTo(26, -20 + strut); g.stroke();

  // Cream/ochre body
  g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -82, 62, 50, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(18, -74, 38, 36, 0, 0, Math.PI * 2); g.fill();

  // Tricolour wing mark
  const [f0, f1, f2] = CHARACTER_REGISTRY.fauji_murga.flagColors;
  g.fillStyle = f0; g.fillRect(-16, -90, 26, 8);
  g.fillStyle = f1; g.fillRect(-16, -82, 26, 8);
  g.fillStyle = f2; g.fillRect(-16, -74, 26, 8);

  // Head + crimson comb
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.arc(44, -142, 34, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.arc(28 + i * 16, -176 + (i === 1 ? -8 : 0), 14, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  // Beak (opens fast on comic crow!)
  g.fillStyle = C.skin;
  g.beginPath(); g.moveTo(72, -146); g.lineTo(106, -138 - open * 10); g.lineTo(72, -132); g.closePath(); g.fill(); g.stroke();
  if (open > 0.1) {
    g.beginPath(); g.moveTo(72, -134); g.lineTo(102, -124 + open * 10); g.lineTo(72, -124); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = WHITE; g.beginPath(); g.arc(54, -146, 10, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(58, -146, 4.5, 0, Math.PI * 2); g.fill();
  g.restore();
}
