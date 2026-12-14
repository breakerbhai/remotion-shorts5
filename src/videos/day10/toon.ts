// 2.5D Thick-Outlined Layered Cartoon Cast for Day 10:
// - 1024x1024 Canvas cutouts, uniform black ink outlines (#0b0a0c), castShadow=true
// - Reuses Day 9 cast (PROTAG, SETH, DOST) + adds CLIENT for Berhampore night ride & hotel treat
// - Adds Day 10 props (cash, wrench, cushion) & gestures (holdCash, carryCushion, tyreWork, eatFood)
// - Adds Day 10 comic FX cards (fxCashFloat, fxShockBurst, fxFoodSteam)
export {
  INK, SKIN, mul, shade, mix, Pen, blobPts, headBlob, thickAngle,
  PROTAG, SETH, DOST,
  fxPhoneWaves, fxHungerWaves, fxStaplerPuff, fxSpeedLines, fxHonkWaves, fxSpeechBubble, fxContact, fxShadow,
} from "../day9/toon";
import { INK, SKIN, mul, shade, mix, Pen, blobPts, headBlob, thickAngle, Outfit, Expr } from "../day9/toon";

type C3 = [number, number, number];
const SH_SKIN: C3 = [0.95, 0.86, 0.83];
const SH_CLOTH: C3 = [0.66, 0.67, 0.75];
const SH_FELT: C3 = [0.64, 0.64, 0.72];
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type P2 = [number, number];

export const CLIENT: Outfit = {
  jacket: "#efe6d2",
  sleeves: "#efe6d2",
  collar: "#8d4e38",
  pants: "#2d3442",
  boots: "#281e18",
  hair: "#1a1820",
  hairStyle: "neat",
  moustache: "#2c2830",
  skin: "#dfa87c",
  build: "stout",
};

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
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
const DEF_LIGHT = rad(-120);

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

const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3.2 * u, lw = 3.4 * u;
  switch (kind) {
    case "open":
      p.ell(x, ey, 9.6 * u, 10.6 * u, WHITE, 2.5 * u);
      p.dot(lx, ey + 0.6 * u, 4.4 * u, INK);
      p.dot(lx + 1.5 * u, ey - 1.5 * u, 1.3 * u, WHITE);
      break;
    case "hooded":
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
      if (o.saltPepper) taper(p, [mx + s * 3 * u, cy + 13.2 * u], [mx + s * 14 * u, cy + 12.4 * u], 2.4 * u, 0.9 * u, "#d4d8e0");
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

const drawHair = (p: Pen, o: Outfit, hp: P2[], H: { a: number; b: number }, cx: number, hc: number, light: number, facing: number, side: boolean) => {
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
    p.poly([[cx - 12 * u, crown + 6 * u], [cx - 2 * u, crown - 12 * u], [cx + 6 * u, crown + 4 * u]], o.hair, 3.2 * u);
    p.poly([[cx + s * 4 * u, crown + 6 * u], [cx + s * 18 * u, crown - 11 * u], [cx + s * 24 * u, crown + 7 * u]], o.hair, 3.2 * u);
  }
};

export type Prop =
  | null
  | ["stapler", number]
  | "phone"
  | "phoneRing"
  | "watch"
  | "cash"
  | "wrench"
  | "cushion";

const BUILD = {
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
  | "talk"
  | "holdCash"
  | "carryCushion"
  | "tyreWork"
  | "eatFood";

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
  if (prop === "cash") {
    // Fan of green/gold rupee banknotes
    for (const [angDeg, col] of [[-22, "#51cf66"], [0, "#69db7c"], [22, "#a9e34b"]] as const) {
      const Rh = (pts: P2[]) => rotPts(pts, rad(angDeg), hx, hy);
      p.poly(Rh([[hx - 12 * u, hy - 22 * u], [hx + 12 * u, hy - 22 * u], [hx + 12 * u, hy + 2 * u], [hx - 12 * u, hy + 2 * u]]), col, 2.5 * u);
    }
    p.g.fillStyle = "#0b0a0c";
    p.g.font = `900 ${Math.round(13 * u)}px sans-serif`;
    p.g.textAlign = "center"; p.g.textBaseline = "middle";
    const [rx, ry] = p.P(hx + 2 * u, hy - 10 * u);
    p.g.fillText("₹", rx, ry);
  }
  if (prop === "wrench") {
    const Rh = (pts: P2[]) => rotPts(pts, rad(-35), hx, hy);
    p.band(Rh([[hx - 18 * u, hy + 10 * u], [hx + 24 * u, hy - 14 * u]]), "#adb5bd", 5.5 * u, 2.0 * u, "round");
    p.ell(hx + 22 * u, hy - 13 * u, 7.5 * u, 7.5 * u, "#868e96", 2.4 * u);
  }
  if (prop === "cushion") {
    p.poly([[hx - 24 * u, hy - 18 * u], [hx + 24 * u, hy - 18 * u], [hx + 24 * u, hy + 18 * u], [hx - 24 * u, hy + 18 * u]], "#88C9B9", 3.2 * u);
    p.stroke([[hx - 16 * u, hy - 8 * u], [hx + 16 * u, hy - 8 * u]], 2.2 * u, "#558B86");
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

  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.2 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.18 : 0.1,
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
    const S_R = sh(1), k = Math.sin(two * gesturePhase) * 3 * u;
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.35 * HH], [tcx + 0.12 * T.a, torsoBot - 0.24 * HH + k]], front: true });
  } else if (gesture === "wipeSweat") {
    const S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.2 * T.a + 10 * u, S_R[1] - 0.05 * HH], [tcx + 0.45 * T.a, hc - 0.25 * H.b]], front: true });
  } else if (gesture === "phoneEar") {
    const S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.12 * HH], [tcx + 0.78 * T.a + 14 * u, hc + 2 * u]], front: true });
  } else if (gesture === "liftSofa" || gesture === "carryCushion") {
    const dir = facing || 1;
    const S_L = sh(-1), S_R = sh(1);
    const bobL = Math.sin(two * gesturePhase) * 4 * u;
    arms.push({ pts: [S_L, [tcx - 0.9 * T.a + dir * 16 * u, S_L[1] + 0.30 * HH], [tcx - 0.3 * T.a + dir * 24 * u, torsoBot - 0.20 * HH + bobL]], front: true });
    arms.push({ pts: [S_R, [tcx + 0.9 * T.a + dir * 16 * u, S_R[1] + 0.30 * HH], [tcx + 0.3 * T.a + dir * 24 * u, torsoBot - 0.20 * HH + bobL]], front: true });
  } else if (gesture === "showWatch") {
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.1 * T.a, S_L[1] + 0.15 * HH], [tcx - 0.55 * T.a, S_L[1] - 0.02 * HH]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.25 * T.a + 12 * u, S_R[1] + 0.08 * HH], [tcx + 1.45 * T.a + 26 * u, S_R[1] - 0.08 * HH]], front: true });
  } else if (gesture === "talk") {
    const s1 = Math.sin(two * gesturePhase), s2 = Math.cos(two * gesturePhase);
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.18 * T.a, S_L[1] + 0.28 * HH], [tcx - (1.05 * T.a + 14 * u), S_L[1] + 0.12 * HH + s1 * 10 * u]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.20 * T.a, S_R[1] + 0.24 * HH], [tcx + (1.10 * T.a + 16 * u), S_R[1] + 0.08 * HH + s2 * 12 * u]], front: true });
  } else if (gesture === "holdCash") {
    const k = Math.sin(two * gesturePhase) * 4 * u;
    const S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.15 * T.a + 10 * u, S_R[1] + 0.18 * HH], [tcx + 0.9 * T.a + 18 * u, S_R[1] - 0.10 * HH + k]], front: true });
  } else if (gesture === "tyreWork") {
    const k = Math.sin(two * gesturePhase) * 10 * u;
    const S_L = sh(-1), S_R = sh(1);
    arms.push({ pts: [S_L, [tcx - 1.15 * T.a, S_L[1] + 0.35 * HH], [tcx - 0.55 * T.a, torsoBot + 0.06 * HH]], front: true });
    arms.push({ pts: [S_R, [tcx + 1.18 * T.a + 8 * u, S_R[1] + 0.28 * HH], [tcx + 0.85 * T.a + 10 * u, torsoBot + 0.02 * HH + k]], front: true });
  } else if (gesture === "eatFood") {
    const k = 0.5 + 0.5 * Math.sin(two * gesturePhase);
    const S_R = sh(1);
    arms.push({ pts: hang(-1, 0), front: false });
    arms.push({ pts: [S_R, [tcx + 1.12 * T.a + 8 * u, S_R[1] + 0.22 * HH], [tcx + 0.45 * T.a, lerp2([0, torsoBot - 0.2 * HH], [0, hc + 18 * u], k)[1]]], front: true });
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
  const H = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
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
  const T = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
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

// ---------------- Day 10 Bespoke Comic FX Cards ----------------
export const fxCashFloat = (p: Pen, u: number) => {
  const g = p.g;
  const notes = [
    { x: 52, y: 150 - u * 70, rot: -18, col: "#51cf66" },
    { x: 112, y: 132 - u * 88, rot: 12, col: "#69db7c" },
    { x: 162, y: 156 - u * 64, rot: 24, col: "#94d82d" },
  ];
  for (const n of notes) {
    g.globalAlpha = Math.sin(u * Math.PI) * 0.95;
    const pts = rotPts(
      [[n.x - 24, n.y - 13], [n.x + 24, n.y - 13], [n.x + 24, n.y + 13], [n.x - 24, n.y + 13]],
      rad(n.rot + Math.sin(u * Math.PI * 2) * 8), n.x, n.y,
    );
    p.poly(pts, n.col, 4);
    g.fillStyle = "#0b0a0c"; g.font = "900 22px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("₹", n.x, n.y);
  }
  g.globalAlpha = 1 - u * 0.6;
  g.fillStyle = "#ffd43b"; g.font = "900 32px sans-serif"; g.textAlign = "center";
  g.lineWidth = 6; g.strokeStyle = "#0b0a0c";
  g.strokeText("₹₹₹", 105, 58 - u * 20);
  g.fillText("₹₹₹", 105, 58 - u * 20);
  g.globalAlpha = 1;
};

export const fxShockBurst = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = 0.95 - u * 0.3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + u * 0.5;
    const r0 = 26 + u * 16, r1 = 68 + u * 22;
    p.stroke(
      [[100 + Math.cos(a) * r0, 100 + Math.sin(a) * r0], [100 + Math.cos(a) * r1, 100 + Math.sin(a) * r1]],
      6, i % 2 ? "#ff6b6b" : "#ffd43b",
    );
  }
  g.font = "900 38px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.strokeStyle = "#0b0a0c";
  g.strokeText("!?!", 100, 100);
  g.fillStyle = "#ffd43b";
  g.fillText("!?!", 100, 100);
  g.globalAlpha = 1;
};

export const fxFoodSteam = (p: Pen, u: number) => {
  const g = p.g;
  g.globalAlpha = Math.sin(u * Math.PI) * 0.85;
  for (let i = 0; i < 3; i++) {
    const x0 = 60 + i * 40;
    const pts: P2[] = [];
    for (let j = 0; j <= 10; j++) {
      const f = j / 10;
      pts.push([x0 + Math.sin(f * 5 + u * 6 + i) * 9, 175 - f * 95 - u * 24]);
    }
    p.stroke(pts, 6, "#fff3bf");
  }
  g.fillStyle = "#ffd43b";
  p.dot(55, 55 - u * 18, 5, "#ffd43b");
  p.dot(145, 70 - u * 22, 6, "#ffe066");
  g.globalAlpha = 1;
};
