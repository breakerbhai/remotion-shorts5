// 2.5D Thick-Outlined Layered Cartoon Cast for Day 9:
// - 1024x1024 Canvas cutouts, uniform 4px black ink outlines (#0b0a0c), castShadow=true
// - Open expressive cartoon eyes (white sclera + black pupils) on all awake expressions + natural blinks
// - Audio-RMS driven mouth lip-sync + articulated gestures (phoneEar, holdStomach, wipeSweat, liftSofa, showWatch)
// - Custom Day 9 FX cards: phone vibration waves, orange hunger waves, stapler air puffs, speed lines, HONK waves, speech bubbles
export const INK = "#0b0a0c";
export const SKIN = "#e6b084";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.95, 0.86, 0.83];
const SH_CLOTH: C3 = [0.66, 0.67, 0.75];
const SH_FELT: C3 = [0.64, 0.64, 0.72];

export type Build = "adult" | "stout";
export type Outfit = {
  jacket: string; pants: string; boots: string;
  sleeves?: string;
  hair?: string; hairStyle?: "messy" | "thin" | "neat";
  topi?: boolean;
  toolBelt?: boolean;
  moustache?: string; saltPepper?: boolean;
  checkered?: [string, string];
  collar?: string;
  glasses?: boolean;
  skin?: string;
  build?: Build;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

// ---------------- Day 9 Cast Outfits ----------------
// Protagonist: Charcoal sleeveless vest (#2c323c) over grey shirt (#7d8694), brown belt with gold buckle, jagged black hair
export const PROTAG: Outfit = {
  jacket: "#2c323c",
  sleeves: "#7d8694",
  collar: "#7d8694",
  pants: "#1f2e4e",
  boots: "#261d1a",
  hair: "#141318",
  hairStyle: "messy",
  toolBelt: true,
  skin: "#e5af84",
  build: "adult",
};

export const SETH: Outfit = {
  jacket: "#e5d7be",
  checkered: ["#3c5e86", "#9a4f44"],
  collar: "#d5c4a6",
  pants: "#32353d",
  boots: "#28201d",
  hair: "#7a7d84",
  hairStyle: "thin",
  moustache: "#44474e",
  saltPepper: true,
  glasses: true,
  skin: "#d89f76",
  build: "stout",
};

export const DOST: Outfit = {
  jacket: "#426a62",
  sleeves: "#426a62",
  collar: "#2f4e48",
  pants: "#242c3b",
  boots: "#201c22",
  hair: "#1e1a22",
  hairStyle: "neat",
  skin: "#dfb088",
  build: "adult",
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, _thick: number, _k = 0.45, col = INK) {
    // Uniform bold black ink outline for crisp 2.5D cutout consistency
    this.poly(pts, null, w0);
    void _thick; void _k; void col;
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.06 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.25 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.25 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.04 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.03 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(6 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- Open Expressive Cartoon Eyes + Faces ----------------
export type Expr = "neutral" | "stern" | "angry" | "grin" | "laugh" | "nervous" | "shock" | "relief" | "pained" | "smile" | "smirk" | "openPalm" | "tired" | "speak" | "hungry";
type EyeK = "open" | "hooded" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "O" | "wave" | "teeth" | "o";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["open", "open"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["hooded", "hooded"], brow: [5, -3], mouth: "frown" },
  angry: { eye: ["hooded", "hooded"], brow: [7, -5], mouth: "O" },
  grin: { eye: ["open", "open"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["happy", "happy"], brow: [-4, -4], mouth: "laugh" },
  nervous: { eye: ["open", "open"], brow: [-4, 3], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-8, -6], mouth: "O" },
  relief: { eye: ["open", "open"], brow: [-2, 1], mouth: "smileWide" },
  pained: { eye: ["hooded", "hooded"], brow: [-4, 4], mouth: "teeth" },
  smile: { eye: ["open", "open"], brow: [-1, -1], mouth: "smile" },
  smirk: { eye: ["open", "hooded"], brow: [-2, 2], mouth: "smirk" },
  openPalm: { eye: ["open", "open"], brow: [-2, -2], mouth: "smile" },
  tired: { eye: ["hooded", "hooded"], brow: [-3, 3], mouth: "frown" },
  speak: { eye: ["open", "open"], brow: [-2, -2], mouth: "o" },
  hungry: { eye: ["hooded", "hooded"], brow: [-4, 4], mouth: "wave" },
};
const halfLid = (k: EyeK): EyeK => (k === "open" ? "hooded" : k === "hooded" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3.2 * u, lw = 3.4 * u;
  switch (kind) {
    case "open":
      // Big expressive white sclera + black pupil cartoon eye
      p.ell(x, ey, 9.6 * u, 10.6 * u, WHITE, 2.5 * u);
      p.dot(lx, ey + 0.6 * u, 4.4 * u, INK);
      p.dot(lx + 1.5 * u, ey - 1.5 * u, 1.3 * u, WHITE);
      break;
    case "hooded":
      // White sclera + pupil with expressive upper eyelid
      p.ell(x, ey, 9.5 * u, 10.0 * u, WHITE, 2.4 * u);
      p.dot(lx, ey + 1.5 * u, 4.1 * u, INK);
      p.ell(x, ey - 1.0 * u, 9.8 * u, 10.2 * u, skin, 0, 180, 360);
      p.ell(x, ey, 9.5 * u, 10.0 * u, null, 2.4 * u);
      p.stroke([[x - 10.2 * u, ey - 1.0 * u], [x + 10.2 * u, ey - 1.0 * u]], 2.8 * u, INK);
      break;
    case "slit":
      p.ell(x, ey + 1.0 * u, 8.8 * u, 4.2 * u, WHITE, 2.2 * u);
      p.dot(lx, ey + 1.4 * u, 2.6 * u, INK);
      p.stroke([[x - 9.5 * u, ey - 0.5 * u], [x + 9.5 * u, ey - 0.5 * u]], lw);
      break;
    case "happy":
      p.arc(x, ey + 3 * u, 8.5 * u, 6.2 * u, 200, 340, lw);
      break;
    case "dash":
      p.stroke([[x - 9.0 * u, ey], [x + 9.0 * u, ey]], lw);
      break;
    case "squeeze":
      p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw);
      break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11.8 * u, 12.2 * u, WHITE, 2.8 * u);
      p.dot(lx - side * 1.2 * u, ey + 1.0 * u, 3.6 * u, INK);
      if (kind === "shockHalf") {
        p.ell(x, ey, 11.8 * u, 12.2 * u, skin, 0, 180, 360);
        p.stroke([[x - 11.8 * u, ey], [x + 11.8 * u, ey]], 2.8 * u);
      }
      break;
  }
};

const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 7.0 * u * k, 4.0 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7.5 * u * k, 4.2 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8.5 * u * k, 4.8 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 2 * u, my, 5.2 * u, 5.8 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.8 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
  }
};

const drawMoustache = (p: Pen, o: Outfit, mx: number, cy: number, u: number, sideView = false) => {
  if (!o.moustache) return;
  const stout = o.build === "stout";
  if (sideView) {
    taper(p, [mx + 8 * u, cy + 14.5 * u], [mx - 10 * u, cy + (stout ? 13 : 16) * u], stout ? 6.5 * u : 4.5 * u, 1.8 * u, o.moustache);
    if (o.saltPepper) taper(p, [mx + 5 * u, cy + 14 * u], [mx - 6 * u, cy + 14 * u], 2.2 * u, 0.8 * u, "#cfd4dc");
  } else {
    for (const s of [-1, 1]) {
      taper(p, [mx + s * 1.5 * u, cy + 13.5 * u], [mx + s * (stout ? 21 : 15) * u, cy + (stout ? 12 : 15) * u], stout ? 6.8 * u : 4.5 * u, 1.8 * u, o.moustache);
      if (o.saltPepper) {
        taper(p, [mx + s * 3 * u, cy + 13.2 * u], [mx + s * 14 * u, cy + 12.4 * u], 2.4 * u, 0.9 * u, "#d4d8e0");
      }
    }
  }
};

const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, skin: string, o: Outfit, mouthOpen = 0, sweat = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 13.5 : 13.0) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - 19.5 * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 5.5 * u, 9.5 * u, 3.2 * u, 200, 340, 4.2 * u);
    else taper(p, [x - side * 9 * u, by + dI * u], [x + side * 9 * u, by + dO * u], 5.2 * u, 2.6 * u);
  }
  if (o.glasses) {
    p.arc(fx - ex, ey, 14.5 * u, 12.5 * u, 0, 360, 2.8 * u, "#2a2830");
    p.arc(fx + ex, ey, 14.5 * u, 12.5 * u, 0, 360, 2.8 * u, "#2a2830");
    p.stroke([[fx - ex + 14.5 * u, ey], [fx + ex - 14.5 * u, ey]], 2.8 * u, "#2a2830");
  }
  const mx = cx + 8 * u * facing, my = cy + 21 * u;
  if (mouthOpen > 0.14) {
    if (expr === "shock" || expr === "nervous" || expr === "pained" || expr === "tired" || expr === "hungry" || expr === "angry") {
      p.ell(mx, my + 2 * u, (5.5 + 4.5 * mouthOpen) * u, (5.5 + 6.5 * mouthOpen) * u, MOUTH, 3 * u);
    } else {
      const rx = (4.5 + 5.2 * mouthOpen) * u, ry = (2.2 + 7.2 * mouthOpen) * u;
      dmouth(p, mx, my - u, rx, ry, u, mouthOpen > 0.55);
    }
  } else {
    mouth(p, F.mouth, mx, my, u);
  }
  drawMoustache(p, o, mx, cy, u, false);
  if (sweat || expr === "nervous" || expr === "pained") {
    // Cartoon tear-shaped blue-white sweat drop on temple
    const sx = cx + 38 * u * (facing || 1), sy = cy - 22 * u;
    p.poly([[sx, sy - 7 * u], [sx + 4.5 * u, sy + 2 * u], [sx, sy + 6 * u], [sx - 4.5 * u, sy + 2 * u]], "#74c0fc", 2.2 * u);
    p.dot(sx - 1.2 * u, sy + 1 * u, 1.4 * u, "#ffffff");
  }
};

const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, skin: string, o: Outfit, mouthOpen = 0, sweat = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - 19.5 * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 5.5 * u, 9.5 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8.5 * u, by + dI * u], [ex - 7.5 * u, by - u + dO * u], 5 * u, 2.5 * u);
  if (o.glasses) p.arc(ex, ey, 13.5 * u, 11.5 * u, 0, 360, 2.6 * u, "#2a2830");
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (mouthOpen > 0.14) {
    dmouth(p, hx + 33 * u, hy + 20.5 * u, (3.5 + 4.0 * mouthOpen) * u, (1.8 + 5.5 * mouthOpen) * u, u);
  } else {
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  }
  drawMoustache(p, o, hx + 33 * u, hy, u, true);
  if (sweat || expr === "nervous") {
    const sx = hx - 28 * u, sy = hy - 22 * u;
    p.poly([[sx, sy - 6.5 * u], [sx + 4 * u, sy + 2 * u], [sx, sy + 5.5 * u], [sx - 4 * u, sy + 2 * u]], "#74c0fc", 2 * u);
  }
};

const drawHair = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, facing: number, side: boolean) => {
  if (!o.hair) return;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 4.6 * u;
  const cut = crown + (o.hairStyle === "thin" ? 0.25 : 0.37) * HH;
  const keep = (x: number, y: number) => y < cut || (side && x < cx - 8 * u && y < hc + 0.32 * H.b);
  const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
    .map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
  if (arc.length < 3) return;
  if (o.hairStyle === "messy") {
    const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i % 2 ? 8.5 * u : -3 * u)]);
    }
  }
  p.shadedFill(arc, o.hair, mul(o.hair, SH_FELT), light, H.a, 0.35);
  p.poly(arc, null, ow);
  if (o.hairStyle === "messy") {
    const s = side ? -1 : facing || 1;
    // Jagged spiky hair tufts at top
    p.poly([[cx - 12 * u, crown + 6 * u], [cx - 2 * u, crown - 12 * u], [cx + 6 * u, crown + 4 * u]], o.hair, 3.2 * u);
    p.poly([[cx + s * 4 * u, crown + 6 * u], [cx + s * 18 * u, crown - 11 * u], [cx + s * 24 * u, crown + 7 * u]], o.hair, 3.2 * u);
  }
};

// ---------------- bodies & props ----------------
export type Prop =
  | null
  | ["stapler", number]
  | "phone"
  | "phoneRing"
  | "watch";

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.94 },
};

export type Gesture =
  | "openPalm"
  | "work"
  | "holdStomach"
  | "wipeSweat"
  | "phoneEar"
  | "liftSofa"
  | "showWatch"
  | "talk";

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "kneel"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number; pointDir?: -1 | 1;
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  mouthOpen?: number; sweat?: boolean; breath?: number; gesture?: Gesture; gesturePhase?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3.2, INK);
  p.stroke([a, b], w, col);
};

const drawCheckeredPattern = (p: Pen, tcx: number, tcy: number, a: number, b: number, cols: [string, string], u: number) => {
  const g = p.g;
  const step = 13 * u;
  g.strokeStyle = cols[0]; g.lineWidth = 3.2 * u;
  for (let x = tcx - a - 10 * u; x <= tcx + a + 10 * u; x += step) {
    const [x0, y0] = p.P(x, tcy - b - 10 * u), [x1, y1] = p.P(x, tcy + b + 10 * u);
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.strokeStyle = cols[1]; g.lineWidth = 2.2 * u;
  for (let y = tcy - b - 10 * u; y <= tcy + b + 10 * u; y += step) {
    const [x0, y0] = p.P(tcx - a - 10 * u, y), [x1, y1] = p.P(tcx + a + 10 * u, y);
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
};

const drawHeldProp = (p: Pen, prop: Prop, hx: number, hy: number, u: number) => {
  if (Array.isArray(prop) && prop[0] === "stapler") {
    const ang = rad(-40 + 55 * clamp(prop[1], 0, 1));
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.poly(Rh([[hx - 8 * u, hy - 12 * u], [hx + 30 * u, hy - 12 * u], [hx + 30 * u, hy + 4 * u], [hx - 8 * u, hy + 4 * u]]), "#d95038", 3.2 * u);
    p.band(Rh([[hx, hy + 4 * u], [hx - 4 * u, hy + 22 * u]]), "#2c2f36", 5.2 * u, 1.8 * u, "round");
  }
  if (prop === "phone" || prop === "phoneRing") {
    p.poly([[hx - 7.5 * u, hy - 16 * u], [hx + 7.5 * u, hy - 16 * u], [hx + 7.5 * u, hy + 6 * u], [hx - 7.5 * u, hy + 6 * u]], "#1f2430", 2.8 * u);
    p.poly([[hx - 5 * u, hy - 13 * u], [hx + 5 * u, hy - 13 * u], [hx + 5 * u, hy + 3 * u], [hx - 5 * u, hy + 3 * u]], prop === "phoneRing" ? "#51cf66" : "#64b5f6", 0);
  }
  if (prop === "watch") {
    p.poly([[hx - 12 * u, hy - 6 * u], [hx + 2 * u, hy - 6 * u], [hx + 2 * u, hy + 6 * u], [hx - 12 * u, hy + 6 * u]], "#212529", 2.4 * u);
    p.ell(hx - 5 * u, hy, 5 * u, 5 * u, "#fff9db", 2 * u);
  }
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "stand", look = 0, blink = false, lift = 55, prop = null, tilt = 0, headTilt = 0, wave, pointDir,
    light = DEF_LIGHT, facing = 0, seed = 1, mouthOpen = 0, sweat = false, breath = 0, gesture, gesturePhase = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const breathY = breath * 4.5 * u;
  const bob = (mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.016 * tall * Math.cos(2 * two * phase) : 0) + breathY;
  const torsoBot = mode === "kneel" ? sole - 0.56 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 4.8 * u;
  const legCol = o.pants, armCol = o.sleeves ?? mix(o.jacket, skin, 0.22), footCol = o.boots;
  const legW = 9.5 * u, footW = 10.5 * u, limbRim = 3.0 * u;

  // Articulated legs + alternating left/right stride + boots locked to sole = 975 (y=0 in 3D)
  p.rot = null;
  if (mode === "kneel") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 32 * u, hipY + 0.25 * HH], f: P2 = [300 + side * 18 * u, sole - 6 * u];
      p.band(curve(h, k, f), legCol, legW, limbRim, "round");
      footStroke(p, [f[0] - side * 4 * u, f[1]], [f[0] + side * 12 * u, f[1]], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.2 : mode === "stroll" ? lift * 0.65 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const strideX = mode === "stroll" || mode === "march" ? Math.cos(two * (phase + ph)) * 12 * u : 0;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u + strideX, fy = sole - 6 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (2.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.band(curve([hx, hipY], k, [fx, fy]), legCol, legW, limbRim, "round");
      footStroke(p, [fx - side * 4 * u, fy], [fx + side * 15 * u, fy + 0.5 * u], footW, footCol);
    }
  }

  // Upper body
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.2 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.18 : 0.1,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];

  if (gesture === "openPalm") {
    const k = Math.sin(two * gesturePhase) * 6 * u;
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.25 * T.a + 14 * u), S_L[1] + 0.25 * HH], [tcx - (1.42 * T.a + 26 * u), S_L[1] + 0.06 * HH + k]], front: true });
    arms.push({ pts: [S_R, [tcx + (1.25 * T.a + 14 * u), S_R[1] + 0.25 * HH], [tcx + (1.42 * T.a + 26 * u), S_R[1] + 0.06 * HH - k]], front: true });
  } else if (gesture === "work") {
    const k = 0.5 + 0.5 * Math.sin(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.1 * T.a + 8 * u), S_L[1] + 0.35 * HH], [tcx - (0.95 * T.a + 12 * u), S_L[1] + 0.12 * HH + k * 14 * u]], front: true });
    arms.push({ pts: [S_R, [tcx + (1.15 * T.a + 10 * u), S_R[1] + 0.22 * HH], [tcx + (1.35 * T.a + 22 * u), S_R[1] + 0.05 * HH + (1 - k) * 18 * u]], front: true });
  } else if (gesture === "holdStomach") {
    // One hand clutching stomach (bhookh beat), other hand drooping/gesturing
    const S_L = sh(-1), S_R = sh(1);
    const k = Math.sin(two * gesturePhase) * 3 * u;
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.35 * HH], [tcx + 0.12 * T.a, torsoBot - 0.24 * HH + k]], front: true });
  } else if (gesture === "wipeSweat") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.2 * T.a + 10 * u, S_R[1] - 0.05 * HH], [tcx + 0.45 * T.a, hc - 0.25 * H.b]], front: true });
  } else if (gesture === "phoneEar") {
    const S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.12 * HH], [tcx + 0.78 * T.a + 14 * u, hc + 2 * u]], front: true });
  } else if (gesture === "liftSofa") {
    const dir = facing || 1;
    const S_L = sh(-1), S_R = sh(1);
    const bobL = Math.sin(two * gesturePhase) * 4 * u;
    arms.push({ pts: [S_L, [tcx - 0.9 * T.a + dir * 16 * u, S_L[1] + 0.30 * HH], [tcx - 0.3 * T.a + dir * 32 * u, torsoBot - 0.15 * HH + bobL]], front: true });
    arms.push({ pts: [S_R, [tcx + 0.9 * T.a + dir * 16 * u, S_R[1] + 0.30 * HH], [tcx + 0.3 * T.a + dir * 32 * u, torsoBot - 0.15 * HH + bobL]], front: true });
  } else if (gesture === "showWatch") {
    // Seth pointing to watch on raised left wrist + stern right gesture
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.1 * T.a, S_L[1] + 0.15 * HH], [tcx - 0.55 * T.a, S_L[1] - 0.02 * HH]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.25 * T.a + 12 * u, S_R[1] + 0.08 * HH], [tcx + 1.45 * T.a + 26 * u, S_R[1] - 0.08 * HH]], front: true });
  } else if (gesture === "talk") {
    const s1 = Math.sin(two * gesturePhase), s2 = Math.cos(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.18 * T.a, S_L[1] + 0.28 * HH], [tcx - (1.05 * T.a + 14 * u), S_L[1] + 0.12 * HH + s1 * 10 * u]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.20 * T.a, S_R[1] + 0.24 * HH], [tcx + (1.10 * T.a + 16 * u), S_R[1] + 0.08 * HH + s2 * 12 * u]], front: true });
  } else {
    arms.push({ pts: hang(-1, -sw), front: false });
    if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: true });
    } else if (pointDir !== undefined) {
      const S = sh(pointDir);
      arms.push({ pts: [S, [tcx + pointDir * (1.25 * T.a + 16 * u), S[1] + 0.05 * HH], [tcx + pointDir * (1.45 * T.a + 32 * u), S[1] - 0.08 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] + 0.12 * HH], [tcx + 1.2 * T.a + 12 * u, S[1] + 0.32 * HH], k);
      const Hd = lerp2([tcx + 1.2 * T.a + 18 * u, S[1] - 0.08 * HH], [tcx + 1.45 * T.a + 24 * u, S[1] + 0.25 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (prop === "phone" || prop === "phoneRing") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 6 * u, S[1] + 0.35 * HH], [tcx + 0.55 * T.a, S[1] + 0.25 * HH]], front: true });
    } else {
      arms.push({ pts: hang(1, sw), front: false });
    }
  }

  const drawArm = (a: Arm) => {
    const pts = curve(a.pts[0], a.pts[1], a.pts[2]);
    p.band(pts, armCol, 8.2 * u, 3.0 * u, "round");
    p.ell(a.pts[2][0], a.pts[2][1], 6.8 * u, 6.8 * u, skin, 2.8 * u);
  };
  for (const a of arms) if (!a.front) drawArm(a);

  // Torso + vest/shirt collar + brown tool-belt with gold buckle
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.checkered) drawCheckeredPattern(p, tcx, tcy, T.a, T.b, o.checkered, u);
    if (o.collar) {
      p.poly([[tcx - 22 * u, chin - 2 * u], [tcx + 22 * u, chin - 2 * u], [tcx, chin + 22 * u]], o.collar, 3.0 * u);
    }
    if (o.toolBelt) {
      const by = torsoBot - 0.18 * HH;
      p.poly([[tcx - T.a - 6 * u, by - 7 * u], [tcx + T.a + 6 * u, by - 7 * u], [tcx + T.a + 6 * u, by + 7 * u], [tcx - T.a - 6 * u, by + 7 * u]], "#6b3e22", 3.0 * u);
      p.poly([[tcx - 8 * u, by - 6 * u], [tcx + 8 * u, by - 6 * u], [tcx + 8 * u, by + 6 * u], [tcx - 8 * u, by + 6 * u]], "#f0c040", 2.5 * u);
      p.poly([[tcx + 18 * u, by + 3 * u], [tcx + 32 * u, by + 3 * u], [tcx + 30 * u, by + 19 * u], [tcx + 16 * u, by + 19 * u]], "#784928", 2.5 * u);
    }
    if (o.checkered) {
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.14 * HH + i * 0.2 * HH;
        p.dot(tcx + 2 * u * facing, y, 2.4 * u, INK);
      }
    }
  });
  p.inkRing(tp, ow, thick);

  for (const a of arms) if (a.front) drawArm(a);
  if (prop) {
    const targetArm = prop === "watch" ? arms[0] : arms[arms.length - 1];
    drawHeldProp(p, prop, targetArm.pts[2][0], targetArm.pts[2][1], u);
  }

  // Head
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawHair(p, o, hp, H, 300, hc, light, facing, false);
  faceFront(p, 300, hc, W, expr, facing, look, lid, skin, o, mouthOpen, sweat);
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand"; blink?: boolean | number; stomp?: number;
  stride?: number; light?: number; seed?: number; prop?: Prop; mouthOpen?: number; sweat?: boolean;
};

const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, stride = 1, light = DEF_LIGHT, seed = 1, prop = null, mouthOpen = 0, sweat = false } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 4.6 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = o.pants, farCol = mix(o.pants, INK, 0.35), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march" || mode === "stroll") {
    const S = (mode === "stroll" ? 260 : 370) * stride, liftH = Math.max(20, 36 + 52 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5;
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(32 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase);
    nearFwd = nL.x / (S / 2);
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.band([hp0, knee, L.ank], L.near ? nearCol : farCol, 9.2 * u, 3.0 * u, "round");
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 4 * u * c, L.ank[1] - 4 * u * s], [L.ank[0] + 15 * u * c, L.ank[1] + 15 * u * s + 0.5 * u],
      10.2 * u, L.near ? footCol : shade(footCol, 0.82));
  }
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shY = chin + 0.12 * HH, armLen = 0.92 * HH;
  const armCol = o.sleeves ?? mix(o.jacket, INK, 0.35), farArm = shade(armCol, 0.72);
  const swingArm = (fwd: number, near: boolean) => {
    const a = rad(fwd * 28), S: P2 = [tcx + (near ? 4 : -6) * u, shY];
    const E: P2 = [S[0] + Math.sin(a * 0.65) * armLen * 0.5, S[1] + Math.cos(a * 0.65) * armLen * 0.5];
    const Hd: P2 = [E[0] + Math.sin(a + 0.25) * armLen * 0.5, E[1] + Math.cos(a + 0.25) * armLen * 0.5];
    p.band(curve(S, E, Hd), near ? armCol : farArm, 8.0 * u, 2.8 * u, "round");
    p.ell(Hd[0], Hd[1], 6.4 * u, 6.4 * u, skin, 2.6 * u);
    return Hd;
  };
  swingArm(mode === "march" || mode === "stroll" ? nearFwd : 0, false);
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.checkered) drawCheckeredPattern(p, tcx, tcy, T.a, T.b, o.checkered, u);
  });
  p.inkRing(tp, ow, thick);
  const nearHd = swingArm(mode === "march" || mode === "stroll" ? -nearFwd : 0, true);
  if (prop) drawHeldProp(p, prop, nearHd[0], nearHd[1], u);

  const [cpx, cpy] = rotAbout([300, chin], rad(lean), [300, hipY]);
  p.rot = lean ? [rad(lean), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawHair(p, o, hp, H, 300, hc, light, 1, true);
  faceSide(p, 300, hc, W, expr, lid, skin, o, mouthOpen, sweat);
  p.rot = null;
};

// ---------------- Day 9 Emotion & Action Micro-Particle FX ----------------
export const fxPhoneWaves = (p: Pen, u: number) => {
  const g = p.g;
  for (let i = 0; i < 3; i++) {
    const k = (u + i * 0.33) % 1;
    g.globalAlpha = (1 - k) * 0.92;
    const r = 34 + k * 56;
    p.arc(100, 100, r, r, -55, 55, 6, i % 2 ? "#40c057" : "#22b8cf");
    p.arc(100, 100, r, r, 125, 235, 6, i % 2 ? "#40c057" : "#22b8cf");
  }
  g.globalAlpha = 1;
};

export const fxHungerWaves = (p: Pen, u: number) => {
  const g = p.g;
  for (let i = 0; i < 3; i++) {
    const k = (u + i * 0.33) % 1;
    g.globalAlpha = (1 - k) * 0.9;
    const r = 28 + k * 52;
    p.arc(100, 100, r, r * 0.72, -45, 45, 7, i % 2 ? "#ff922b" : "#ffd43b");
    p.arc(100, 100, r, r * 0.72, 135, 225, 7, i % 2 ? "#ff922b" : "#ffd43b");
  }
  // Empty stomach swirl icon
  g.globalAlpha = 0.85;
  const sw: P2[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 3.5 + u * Math.PI * 2;
    const rr = 3 + (i / 24) * 20;
    sw.push([100 + Math.cos(a) * rr, 100 + Math.sin(a) * rr]);
  }
  p.stroke(sw, 5, "#ff6b2b");
  g.globalAlpha = 1;
};

export const fxStaplerPuff = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = (1 - u) * 0.55;
  p.dot(100 + u * 45, 100 - u * 18, 14 * (1 - u * 0.4), "#f1f3f5");
  p.dot(114 + u * 58, 92 - u * 26, 9 * (1 - u * 0.4), "#ffffff");
  g.globalAlpha = (1 - u) * 0.9;
  // Tiny metallic staple glint
  p.stroke([[95 + u * 30, 105 - u * 15], [108 + u * 35, 100 - u * 18]], 4, "#ffd43b");
  p.stroke([[102 + u * 28, 94 - u * 20], [105 + u * 34, 110 - u * 10]], 3.5, "#ffffff");
  g.globalAlpha = 1;
};

export const fxSpeedLines = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = 0.75 * (0.5 + 0.5 * Math.sin(u * Math.PI * 2));
  for (let i = 0; i < 6; i++) {
    const y = 30 + i * 28 + Math.sin(u * 6 + i) * 6;
    const x0 = 15 + ((i * 23 + u * 80) % 45);
    p.stroke([[x0, y], [x0 + 95, y - 10]], 6, i % 2 ? "#ffffff" : "#ffd43b");
  }
  g.globalAlpha = 1;
};

export const fxHonkWaves = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = 1 - u * 0.65;
  for (let i = 0; i < 2; i++) {
    const r = 36 + ((u + i * 0.45) % 1) * 52;
    p.arc(90, 110, r, r, -60, 60, 8, "#ff922b");
  }
  g.font = "900 36px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.strokeStyle = "#0b0a0c";
  g.strokeText("HONK!", 100, 62 - u * 16);
  g.fillStyle = "#ffd43b";
  g.fillText("HONK!", 100, 62 - u * 16);
  g.globalAlpha = 1;
};

export const fxSpeechBubble = (p: Pen, line1: string, line2 = "", bg = "#ffffff", fg = "#0b0a0c") => {
  const g = p.g;
  p.poly([[24, 24], [488, 24], [488, 176], [280, 176], [256, 220], [228, 176], [24, 176]], bg, 10);
  g.fillStyle = fg;
  g.textAlign = "center"; g.textBaseline = "middle";
  if (line2) {
    g.font = "900 42px sans-serif"; g.fillText(line1, 256, 76);
    g.font = "900 40px sans-serif"; g.fillText(line2, 256, 128);
  } else {
    g.font = "900 44px sans-serif"; g.fillText(line1, 256, 100);
  }
};

export const fxContact = (p: Pen, col = "#333554") => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  gr.addColorStop(0, col); gr.addColorStop(0.55, col); gr.addColorStop(1, "#ffffff");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = gr; g.beginPath(); g.ellipse(64, 64, 58, 42, 0, 0, Math.PI * 2); g.fill();
};

export const fxShadow = (p: Pen, col = "#6b709e") => {
  const g = p.g, gr = g.createLinearGradient(0, 225, 0, 18);
  gr.addColorStop(0, col); gr.addColorStop(0.7, col); gr.addColorStop(1, "#ffffff");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 256);
  g.save(); g.beginPath(); g.ellipse(64, 128, 38, 108, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256); g.restore();
};
