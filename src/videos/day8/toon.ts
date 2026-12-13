// 2.5D Thick-Outlined Layered Cartoon Cast (Rick's Clips / Coded Shorts Studio reference style):
// 1024x1024 Canvas cutouts, thick #0b0a0c black ink outlines, smooth curved thick-outlined limbs,
// layered shirt/collar/carpenter tool-belt, squash-and-stretch spring bounce, and castShadow=true.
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

// ---------------- Day 6 Cast Outfits ----------------
export const PROTAG: Outfit = {
  jacket: "#3b424d",     // charcoal work shirt
  pants: "#1f2e4e",      // dark navy pants
  boots: "#261d1a",
  hair: "#16141a",
  hairStyle: "messy",
  toolBelt: true,
  skin: "#e5af84",
  collar: "#262b33",
  build: "adult",
};

export const PROTAG_KURTA: Outfit = {
  jacket: "#f4f1ea",     // crisp white Jumma kurta
  pants: "#e6e2d8",
  boots: "#28221e",
  hair: "#1e1922",
  hairStyle: "neat",
  topi: true,
  skin: "#e3ac82",
  collar: "#d4cec2",
  build: "adult",
};

export const SETH: Outfit = {
  jacket: "#e5d7be",     // checkered shirt base
  checkered: ["#3c5e86", "#9a4f44"],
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

export const PARTNER: Outfit = {
  jacket: "#c98236",     // warm ochre work shirt
  pants: "#2c3442",
  boots: "#221d1c",
  hair: "#1c181d",
  hairStyle: "neat",
  toolBelt: true,
  moustache: "#2b2220",
  skin: "#d69a70",
  collar: "#a46625",
  build: "adult",
};

export const DOST: Outfit = {
  jacket: "#426a62",     // olive-teal workshop friend shirt
  pants: "#242c3b",
  boots: "#201c22",
  hair: "#1e1a22",
  hairStyle: "neat",
  skin: "#dfb088",
  collar: "#2f4e48",
  build: "adult",
};

export const CHILDHOOD_FRIEND: Outfit = {
  jacket: "#c94c38",     // warm brick-red casual jacket
  pants: "#28354a",
  boots: "#242024",
  hair: "#1b171f",
  hairStyle: "messy",
  skin: "#e1ad84",
  collar: "#993424",
  build: "adult",
};

export const BROTHER: Outfit = {
  jacket: "#3c6cb8",     // school shirt / navy sweater
  pants: "#232a3a",
  boots: "#1f1c20",
  hair: "#18151d",
  hairStyle: "neat",
  skin: "#e6b38a",
  collar: "#e9edf5",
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
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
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

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "angry" | "grin" | "laugh" | "nervous" | "shock" | "relief" | "pained" | "smile" | "smile_closed" | "smirk" | "openPalm" | "tired" | "speak" | "eat";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "O" | "wave" | "teeth" | "o";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [4, -2], mouth: "frown" },
  angry: { eye: ["lid", "lid"], brow: [5, -3], mouth: "O" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  smirk: { eye: ["dot", "lid"], brow: [-2, 1], mouth: "smirk" },
  openPalm: { eye: ["dot", "dot"], brow: [-2, -2], mouth: "smile" },
  tired: { eye: ["lid", "lid"], brow: [-2, 2], mouth: "frown" },
  speak: { eye: ["dot", "dot"], brow: [-2, -2], mouth: "o" },
  eat: { eye: ["happy", "happy"], brow: [-2, -2], mouth: "laugh" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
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
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 2 * u, my, 5.2 * u, 5.8 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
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
    taper(p, [mx + 8 * u, cy + 13.5 * u], [mx - 10 * u, cy + (stout ? 12 : 16) * u], stout ? 6.5 * u : 4.5 * u, 1.8 * u, o.moustache);
    if (o.saltPepper) taper(p, [mx + 5 * u, cy + 13 * u], [mx - 6 * u, cy + 13 * u], 2.2 * u, 0.8 * u, "#cfd4dc");
  } else {
    for (const s of [-1, 1]) {
      taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 21 : 15) * u, cy + (stout ? 11 : 15) * u], stout ? 6.8 * u : 4.5 * u, 1.8 * u, o.moustache);
      if (o.saltPepper) {
        taper(p, [mx + s * 3 * u, cy + 12.2 * u], [mx + s * 14 * u, cy + 11.4 * u], 2.4 * u, 0.9 * u, "#d4d8e0");
      }
    }
  }
};

const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, skin: string, o: Outfit, mouthOpen = 0, sweat = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - 19 * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  if (o.glasses) {
    p.arc(fx - ex, ey, 14 * u, 12 * u, 0, 360, 2.6 * u, "#2a2830");
    p.arc(fx + ex, ey, 14 * u, 12 * u, 0, 360, 2.6 * u, "#2a2830");
    p.stroke([[fx - ex + 14 * u, ey], [fx + ex - 14 * u, ey]], 2.6 * u, "#2a2830");
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (mouthOpen > 0.14) {
    if (expr === "shock" || expr === "nervous" || expr === "pained" || expr === "tired") {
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
    p.ell(cx + 38 * u * (facing || 1), cy - 22 * u, 3.4 * u, 5.6 * u, "#9fd4ff", 2 * u);
  }
};

const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, skin: string, o: Outfit, mouthOpen = 0, sweat = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - 19 * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  if (o.glasses) p.arc(ex, ey, 13 * u, 11 * u, 0, 360, 2.5 * u, "#2a2830");
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (mouthOpen > 0.14) {
    dmouth(p, hx + 33 * u, hy + 20 * u, (3.5 + 4.0 * mouthOpen) * u, (1.8 + 5.5 * mouthOpen) * u, u);
  } else {
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  }
  drawMoustache(p, o, hx + 33 * u, hy, u, true);
  if (sweat || expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

const drawHair = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, facing: number, side: boolean) => {
  if (!o.hair) return;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const cut = crown + (o.hairStyle === "thin" ? 0.25 : 0.36) * HH;
  const keep = (x: number, y: number) => y < cut || (side && x < cx - 8 * u && y < hc + 0.32 * H.b);
  const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
    .map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
  if (arc.length < 3) return;
  if (o.hairStyle === "messy") {
    const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (i % 2 ? 7 * u : -2 * u)]);
    }
  }
  p.shadedFill(arc, o.hair, mul(o.hair, SH_FELT), light, H.a, 0.35);
  p.poly(arc, null, ow);
  if (o.hairStyle === "messy") {
    const s = side ? -1 : facing || 1;
    p.stroke([[cx + s * 6 * u, crown + 6 * u], [cx + s * 18 * u, crown - 8 * u]], 3.2 * u, o.hair);
  }
  if (o.topi) {
    // Traditional white crocheted prayer cap (topi)
    p.poly([
      [cx - 34 * u, crown + 18 * u],
      [cx + 34 * u, crown + 18 * u],
      [cx + 30 * u, crown - 6 * u],
      [cx - 30 * u, crown - 6 * u],
    ], "#fbfaf7", ow * 0.85);
    p.stroke([[cx - 31 * u, crown + 7 * u], [cx + 31 * u, crown + 7 * u]], 2.2 * u, "#c9c4b8");
  }
};

// ---------------- bodies ----------------
export type Prop = null | "toolbag" | "machine" | "plate" | ["stapler", number] | ["hammer", number] | ["screwdriver", number] | "bagAndMachine" | "phone" | "bricks" | "glue" | "schoolBag" | "staplerAndBag" | "cash270" | "kiteSpool";

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.94 },
};

export type Gesture = "shrug" | "openPalm" | "eat" | "drive" | "work" | "tired" | "carryBricks" | "heartHand" | "phoneEar" | "talk";
export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "kneel"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number; pointDir?: -1 | 1;
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  mouthOpen?: number; sweat?: boolean; breath?: number; gesture?: Gesture; gesturePhase?: number;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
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

const drawHeldProp = (p: Pen, prop: Prop, hx: number, hy: number, u: number, leftHx?: number, leftHy?: number) => {
  if (prop === "toolbag" || prop === "bagAndMachine") {
    // canvas toolbag hanging from hand
    p.poly([[hx - 24 * u, hy + 6 * u], [hx + 24 * u, hy + 6 * u], [hx + 28 * u, hy + 46 * u], [hx - 28 * u, hy + 46 * u]], "#8a5a32", 3.5 * u);
    p.poly([[hx - 26 * u, hy + 18 * u], [hx + 26 * u, hy + 18 * u], [hx + 26 * u, hy + 26 * u], [hx - 26 * u, hy + 26 * u]], "#694121", 2.5 * u);
    p.arc(hx, hy + 6 * u, 12 * u, 8 * u, 180, 360, 4 * u, "#3b2416");
    // wrench handle peeking out
    p.band([[hx + 12 * u, hy + 6 * u], [hx + 20 * u, hy - 14 * u]], "#aeb6c0", 4 * u, 1.5 * u, "round");
  }
  if (prop === "machine" || prop === "bagAndMachine") {
    const mx = prop === "bagAndMachine" && leftHx !== undefined ? leftHx : hx;
    const my = prop === "bagAndMachine" && leftHy !== undefined ? leftHy : hy;
    // portable sewing/upholstery machine box
    p.poly([[mx - 24 * u, my + 2 * u], [mx + 24 * u, my + 2 * u], [mx + 26 * u, my + 38 * u], [mx - 26 * u, my + 38 * u]], "#3f748c", 3.5 * u);
    p.poly([[mx - 14 * u, my + 8 * u], [mx + 14 * u, my + 8 * u], [mx + 14 * u, my + 20 * u], [mx - 14 * u, my + 20 * u]], "#d6dde2", 2.5 * u);
    p.dot(mx + 22 * u, my + 20 * u, 7 * u, "#23262e");
  }
  if (prop === "plate") {
    // steel plate with 2 golden-brown parathas
    p.ell(hx, hy + 2 * u, 28 * u, 9 * u, "#cfd6de", 3 * u);
    p.poly([[hx - 18 * u, hy - 2 * u], [hx + 2 * u, hy - 10 * u], [hx + 6 * u, hy + 4 * u]], "#d99b43", 2.6 * u);
    p.poly([[hx - 4 * u, hy + 2 * u], [hx + 18 * u, hy - 7 * u], [hx + 14 * u, hy + 5 * u]], "#c88630", 2.6 * u);
  }
  if (Array.isArray(prop) && prop[0] === "stapler") {
    const ang = rad(-45 + 65 * clamp(prop[1], 0, 1));
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.poly(Rh([[hx - 8 * u, hy - 12 * u], [hx + 28 * u, hy - 12 * u], [hx + 28 * u, hy + 4 * u], [hx - 8 * u, hy + 4 * u]]), "#d95038", 3 * u);
    p.band(Rh([[hx, hy + 4 * u], [hx - 4 * u, hy + 22 * u]]), "#2c2f36", 5 * u, 1.5 * u, "round");
  }
  if (prop === "phone") {
    p.poly([[hx - 7 * u, hy - 16 * u], [hx + 7 * u, hy - 16 * u], [hx + 7 * u, hy + 6 * u], [hx - 7 * u, hy + 6 * u]], "#232732", 2.5 * u);
    p.poly([[hx - 5 * u, hy - 13 * u], [hx + 5 * u, hy - 13 * u], [hx + 5 * u, hy + 3 * u], [hx - 5 * u, hy + 3 * u]], "#64b5f6", 0);
  }
  if (prop === "bricks") {
    const bx = leftHx !== undefined ? (hx + leftHx) / 2 : hx;
    const by = leftHy !== undefined ? (hy + leftHy) / 2 : hy;
    for (let i = 0; i < 2; i++) {
      const yy = by - i * 16 * u;
      p.poly([[bx - 24 * u, yy - 7 * u], [bx + 24 * u, yy - 7 * u], [bx + 24 * u, yy + 7 * u], [bx - 24 * u, yy + 7 * u]], i ? "#c4563d" : "#ad4630", 3 * u);
      p.stroke([[bx - 16 * u, yy], [bx + 16 * u, yy]], 2 * u, "#7c2d1d");
    }
  }
  if (Array.isArray(prop) && prop[0] === "hammer") {
    const ang = rad(-55 + 85 * clamp(prop[1], 0, 1));
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.band(Rh([[hx, hy + 10 * u], [hx + 4 * u, hy - 28 * u]]), "#8a522b", 5.5 * u, 1.8 * u, "round");
    p.poly(Rh([[hx - 12 * u, hy - 34 * u], [hx + 22 * u, hy - 34 * u], [hx + 22 * u, hy - 22 * u], [hx - 12 * u, hy - 22 * u]]), "#5c6470", 3 * u);
  }
  if (prop === "glue") {
    p.poly([[hx - 8 * u, hy - 18 * u], [hx + 8 * u, hy - 18 * u], [hx + 10 * u, hy + 8 * u], [hx - 10 * u, hy + 8 * u]], "#f5b82e", 2.8 * u);
    p.poly([[hx - 3 * u, hy - 28 * u], [hx + 3 * u, hy - 28 * u], [hx + 4 * u, hy - 18 * u], [hx - 4 * u, hy - 18 * u]], "#d93d32", 2 * u);
  }
  if (prop === "schoolBag" || prop === "staplerAndBag") {
    const bx = prop === "staplerAndBag" && leftHx !== undefined ? leftHx : hx;
    const by = prop === "staplerAndBag" && leftHy !== undefined ? leftHy : hy;
    // School backpack held by strap
    p.arc(bx, by + 2 * u, 11 * u, 10 * u, 180, 360, 4 * u, "#222938");
    p.poly([[bx - 22 * u, by + 6 * u], [bx + 22 * u, by + 6 * u], [bx + 26 * u, by + 48 * u], [bx - 26 * u, by + 48 * u]], "#2d5c9e", 3.5 * u);
    p.poly([[bx - 22 * u, by + 6 * u], [bx + 22 * u, by + 6 * u], [bx + 24 * u, by + 24 * u], [bx - 24 * u, by + 24 * u]], "#1f4275", 3.0 * u);
    p.poly([[bx - 14 * u, by + 28 * u], [bx + 14 * u, by + 28 * u], [bx + 14 * u, by + 42 * u], [bx - 14 * u, by + 42 * u]], "#ffd43b", 2.4 * u);
  }
  if (prop === "staplerAndBag") {
    // Red pneumatic sofa stapler in right hand
    p.poly([[hx - 8 * u, hy - 14 * u], [hx + 30 * u, hy - 14 * u], [hx + 30 * u, hy + 3 * u], [hx - 8 * u, hy + 3 * u]], "#d95038", 3.2 * u);
    p.band([[hx, hy + 3 * u], [hx - 4 * u, hy + 22 * u]], "#2c2f36", 5 * u, 1.8 * u, "round");
  }
  if (Array.isArray(prop) && prop[0] === "screwdriver") {
    const ang = rad(-40 + 75 * clamp(prop[1], 0, 1));
    const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
    p.poly(Rh([[hx - 6 * u, hy - 4 * u], [hx + 6 * u, hy - 4 * u], [hx + 6 * u, hy + 18 * u], [hx - 6 * u, hy + 18 * u]]), "#f59f00", 2.8 * u);
    p.band(Rh([[hx, hy - 4 * u], [hx, hy - 34 * u]]), "#aeb6c0", 3.6 * u, 1.5 * u, "round");
  }
  if (prop === "cash270") {
    // Crisp green/magenta Indian rupee notes fanned in hand
    p.poly([[hx - 20 * u, hy - 10 * u], [hx + 16 * u, hy - 18 * u], [hx + 20 * u, hy + 2 * u], [hx - 16 * u, hy + 10 * u]], "#51cf66", 2.8 * u);
    p.poly([[hx - 14 * u, hy - 4 * u], [hx + 24 * u, hy - 10 * u], [hx + 26 * u, hy + 8 * u], [hx - 12 * u, hy + 14 * u]], "#2f9e44", 2.8 * u);
    p.dot(hx + 6 * u, hy + 2 * u, 4 * u, "#ffd43b");
  }
  if (prop === "kiteSpool") {
    // Wooden kite spool (charkhi)
    p.poly([[hx - 16 * u, hy - 12 * u], [hx + 16 * u, hy - 12 * u], [hx + 16 * u, hy + 12 * u], [hx - 16 * u, hy + 12 * u]], "#f06595", 2.8 * u);
    p.band([[hx - 24 * u, hy], [hx + 24 * u, hy]], "#8c5228", 4.5 * u, 1.5 * u, "round");
  }
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "stand", look = 0, blink = false, lift = 55, prop = null, tilt = 0, headTilt = 0, wave, pointDir,
    light = DEF_LIGHT, facing = 0, seed = 1, mouthOpen = 0, sweat = false, breath = 0, gesture, gesturePhase = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const breathY = breath * 4.5 * u;
  const bob = (mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0) + breathY;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.56 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 6.2 * u;
  const legCol = o.pants, armCol = mix(o.jacket, skin, 0.22), footCol = o.boots;
  const legW = 9.5 * u, footW = 10.5 * u, limbRim = 3.2 * u;

  // thick curved 2.5D outlined legs + knees + boots
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 34 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 42 * u, sole - 8 * u];
      p.band(curve(h, k, f), legCol, legW, limbRim, "round");
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 14 * u, f[1] - 4 * u], footW, footCol);
    }
  } else if (mode === "kneel") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 32 * u, hipY + 0.25 * HH], f: P2 = [300 + side * 18 * u, sole - 6 * u];
      p.band(curve(h, k, f), legCol, legW, limbRim, "round");
      footStroke(p, [f[0] - side * 4 * u, f[1]], [f[0] + side * 12 * u, f[1]], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.2 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 6 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (2.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.band(curve([hx, hipY], k, [fx, fy]), legCol, legW, limbRim, "round");
      footStroke(p, [fx - side * 4 * u, fy], [fx + side * 15 * u, fy + 0.5 * u], footW, footCol);
    }
  }

  // upper body
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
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
  if (mode === "sit" && gesture === "eat") {
    const k = 0.5 - 0.5 * Math.cos(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.1 * T.a + 6 * u), S_L[1] + 0.4 * HH], [tcx - 0.6 * T.a, torsoBot - 0.04 * HH]], front: true });
    const E_R = lerp2([tcx + 1.1 * T.a + 8 * u, S_R[1] + 0.35 * HH], [tcx + 1.15 * T.a + 14 * u, S_R[1] + 0.05 * HH], k);
    const H_R = lerp2([tcx + 0.35 * T.a, torsoBot - 0.02 * HH], [tcx + 18 * u * (facing || 1), chin - 0.14 * HH], k);
    arms.push({ pts: [S_R, E_R, H_R], front: true });
  } else if (mode === "sit" && gesture === "drive") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 0.9 * T.a, S_L[1] + 0.22 * HH], [tcx - 0.35 * T.a + 24 * u, S_L[1] + 0.16 * HH]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.2 * T.a + 10 * u, S_R[1] + 0.2 * HH], [tcx + 1.3 * T.a + 26 * u, S_R[1] + 0.12 * HH]], front: true });
  } else if (mode === "sit") {
    arms.push({ pts: [sh(-1), [tcx - (1.1 * T.a + 6 * u), sh(-1)[1] + 0.4 * HH], [tcx - (0.6 * T.a), torsoBot - 0.06 * HH]], front: prop === "plate" });
    arms.push({ pts: [sh(1), [tcx + (1.1 * T.a + 6 * u), sh(1)[1] + 0.4 * HH], [tcx + (0.6 * T.a), torsoBot - 0.06 * HH]], front: true });
  } else if (gesture === "openPalm" || gesture === "shrug") {
    const k = Math.sin(two * gesturePhase) * 6 * u;
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.25 * T.a + 14 * u), S_L[1] + 0.25 * HH], [tcx - (1.42 * T.a + 26 * u), S_L[1] + 0.06 * HH + k]], front: true });
    arms.push({ pts: [S_R, [tcx + (1.25 * T.a + 14 * u), S_R[1] + 0.25 * HH], [tcx + (1.42 * T.a + 26 * u), S_R[1] + 0.06 * HH - k]], front: true });
  } else if (gesture === "work") {
    const k = 0.5 + 0.5 * Math.sin(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.1 * T.a + 8 * u), S_L[1] + 0.35 * HH], [tcx - (0.95 * T.a + 12 * u), S_L[1] + 0.12 * HH + k * 14 * u]], front: true });
    arms.push({ pts: [S_R, [tcx + (1.15 * T.a + 10 * u), S_R[1] + 0.22 * HH], [tcx + (1.35 * T.a + 22 * u), S_R[1] + 0.05 * HH + (1 - k) * 18 * u]], front: true });
  } else if (gesture === "tired") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - (1.1 * T.a + 6 * u), S_L[1] + 0.44 * HH], [tcx - 0.7 * T.a, hipY + 4 * u]], front: false });
    arms.push({ pts: [S_R, [tcx + (1.15 * T.a + 8 * u), S_R[1] + 0.1 * HH], [tcx + 0.65 * T.a, chin - 0.28 * HH]], front: true });
  } else if (gesture === "carryBricks") {
    const bobB = Math.sin(two * gesturePhase) * 4 * u;
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.05 * T.a, S_L[1] + 0.35 * HH], [tcx - 0.28 * T.a, torsoBot - 0.18 * HH + bobB]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.05 * T.a, S_R[1] + 0.35 * HH], [tcx + 0.28 * T.a, torsoBot - 0.18 * HH + bobB]], front: true });
  } else if (gesture === "heartHand") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.15 * T.a, S_R[1] + 0.26 * HH], [tcx + 0.18 * T.a, chin + 0.28 * HH]], front: true });
  } else if (gesture === "phoneEar") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.12 * HH], [tcx + 0.88 * T.a + 16 * u, hc + 4 * u]], front: true });
  } else if (gesture === "talk") {
    // Spring-overshoot animated talking hands
    const s1 = Math.sin(two * gesturePhase), s2 = Math.cos(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.18 * T.a, S_L[1] + 0.28 * HH], [tcx - (1.05 * T.a + 14 * u), S_L[1] + 0.12 * HH + s1 * 10 * u]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.20 * T.a, S_R[1] + 0.24 * HH], [tcx + (1.10 * T.a + 16 * u), S_R[1] + 0.08 * HH + s2 * 12 * u]], front: true });
  } else {
    arms.push({ pts: hang(-1, -sw), front: prop === "bagAndMachine" });
    if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (pointDir !== undefined) {
      const S = sh(pointDir);
      arms.push({ pts: [S, [tcx + pointDir * (1.25 * T.a + 16 * u), S[1] + 0.05 * HH], [tcx + pointDir * (1.45 * T.a + 32 * u), S[1] - 0.08 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] + 0.12 * HH], [tcx + 1.2 * T.a + 12 * u, S[1] + 0.32 * HH], k);
      const Hd = lerp2([tcx + 1.2 * T.a + 18 * u, S[1] - 0.08 * HH], [tcx + 1.45 * T.a + 24 * u, S[1] + 0.25 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (prop === "phone") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 6 * u, S[1] + 0.35 * HH], [tcx + 0.55 * T.a, S[1] + 0.25 * HH]], front: true });
    } else {
      arms.push({ pts: hang(1, sw), front: prop === "toolbag" || prop === "machine" || prop === "bagAndMachine" });
    }
  }
  const drawArm = (a: Arm) => {
    const pts = curve(a.pts[0], a.pts[1], a.pts[2]);
    // Smooth curved thick-outlined sleeve + forearm + rounded cartoon hand
    p.band(pts, armCol, 8.2 * u, 3.0 * u, "round");
    p.ell(a.pts[2][0], a.pts[2][1], 6.8 * u, 6.8 * u, skin, 2.8 * u);
  };
  for (const a of arms) if (!a.front) drawArm(a);

  // torso + layered collar + carpenter tool-belt
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.checkered) drawCheckeredPattern(p, tcx, tcy, T.a, T.b, o.checkered, u);
    if (o.collar) {
      p.poly([[tcx - 22 * u, chin - 2 * u], [tcx + 22 * u, chin - 2 * u], [tcx, chin + 20 * u]], o.collar, 3.0 * u);
    }
    if (o.toolBelt) {
      const by = torsoBot - 0.18 * HH;
      p.poly([[tcx - T.a - 6 * u, by - 7 * u], [tcx + T.a + 6 * u, by - 7 * u], [tcx + T.a + 6 * u, by + 7 * u], [tcx - T.a - 6 * u, by + 7 * u]], "#5a351e", 3.0 * u);
      p.poly([[tcx - 8 * u, by - 6 * u], [tcx + 8 * u, by - 6 * u], [tcx + 8 * u, by + 6 * u], [tcx - 8 * u, by + 6 * u]], "#e0b248", 2.5 * u);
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
    const rightArm = arms[arms.length - 1];
    const leftArm = arms[0];
    drawHeldProp(p, prop, rightArm.pts[2][0], rightArm.pts[2][1], u, leftArm.pts[2][0], leftArm.pts[2][1]);
  }

  // head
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
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = o.pants, farCol = mix(o.pants, INK, 0.35), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 60 * (stomp - 1));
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
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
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
  const armCol = mix(o.jacket, INK, 0.35), farArm = shade(armCol, 0.72);
  const swingArm = (fwd: number, near: boolean) => {
    const a = rad(fwd * 28), S: P2 = [tcx + (near ? 4 : -6) * u, shY];
    const E: P2 = [S[0] + Math.sin(a * 0.65) * armLen * 0.5, S[1] + Math.cos(a * 0.65) * armLen * 0.5];
    const Hd: P2 = [E[0] + Math.sin(a + 0.25) * armLen * 0.5, E[1] + Math.cos(a + 0.25) * armLen * 0.5];
    p.band(curve(S, E, Hd), near ? armCol : farArm, 8.0 * u, 2.8 * u, "round");
    p.ell(Hd[0], Hd[1], 6.4 * u, 6.4 * u, skin, 2.6 * u);
    return Hd;
  };
  const farHd = swingArm(mode === "march" ? nearFwd : 0, false);
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.checkered) drawCheckeredPattern(p, tcx, tcy, T.a, T.b, o.checkered, u);
  });
  p.inkRing(tp, ow, thick);
  const nearHd = swingArm(mode === "march" ? -nearFwd : 0, true);
  if (prop) drawHeldProp(p, prop, nearHd[0], nearHd[1], u, farHd[0], farHd[1]);

  const [cpx, cpy] = rotAbout([300, chin], rad(lean), [300, hipY]);
  p.rot = lean ? [rad(lean), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  drawHair(p, o, hp, H, 300, hc, light, 1, true);
  faceSide(p, 300, hc, W, expr, lid, skin, o, mouthOpen, sweat);
  p.rot = null;
};

// ---------------- 2D FX ----------------
export const fxBurst = (p: Pen, u: number) => {
  const g = p.g, r0 = 70 + 110 * u, r1 = 150 + 130 * u;
  g.globalAlpha = 1 - u * u;
  const pts: P2[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, r = i % 2 ? r0 : r1;
    pts.push([250 + Math.cos(a) * r, 250 + Math.sin(a) * r]);
  }
  p.poly(pts, "#ffd43b", 12);
  g.globalAlpha = 1;
};

export const fxSteam = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = 0.7 * (1 - u);
  for (const dx of [-36, 0, 36]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([128 + dx + Math.sin(t * 7 + u * 6 + dx) * 14, 220 - t * 180]);
    }
    p.stroke(pts, 12, "#ffffff");
  }
  g.globalAlpha = 1;
};

export const fxSparkle = (p: Pen, u: number) => {
  const s = Math.sin(u * Math.PI), r = 70 * s, r2 = 18 * s;
  const pts: P2[] = [[100, 100 - r], [100 + r2, 100 - r2], [100 + r, 100], [100 + r2, 100 + r2], [100, 100 + r], [100 - r2, 100 + r2], [100 - r, 100], [100 - r2, 100 - r2]];
  p.poly(pts, "#ffd43b", 6);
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
