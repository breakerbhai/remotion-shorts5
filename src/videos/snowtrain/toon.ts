// 2.5D Thick-Outlined Character Renderer for SnowTrainCodeReveal
// Integrates rig25d.ts (solveWalkStride25D, solveArmPose25D, drawHandPose2D)
// Supports both full-color 2.5D mode and glowing cyan/green IK wireframe mode after 00:09.2 laser scan!
import {
  solveWalkStride25D,
  solveArmPose25D,
  drawHandPose2D,
  type ArmGesturePreset,
} from "../../utils/rig25d";

export const INK = "#0b0a0c";
export const SKIN = "#e5af84";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2];
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export class Pen {
  g: CanvasRenderingContext2D;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const [a, cx, cy, dx = 0, dy = 0] = this.rot;
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol = 10, strokeCol = INK) {
    const g = this.g;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (ol > 0) { g.lineWidth = ol; g.strokeStyle = strokeCol; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol = 10, a0 = 0, a1 = 360, strokeCol = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = rad(a0 + ((a1 - a0) * i) / 40);
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    this.poly(pts, fill, ol, strokeCol);
  }
  stroke(pts: P2[], w: number, col = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = col; g.lineWidth = w; g.stroke();
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  band(pts: P2[], fill: string, w: number, rim: number, strokeCol = INK, wire = false) {
    const g = this.g; g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = strokeCol; g.lineWidth = w + 2 * rim; g.stroke();
    if (!wire) {
      this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    }
  }
}

export type HeroOpts = {
  walkPhase: number;
  walking: boolean;
  gesture: ArmGesturePreset;
  gesturePhase: number;
  expr: "hero" | "smile" | "grin" | "shock";
  blink: number;
  mouthOpen: number;
  windPhase: number;
  breath: number;
  wireframe?: boolean;
};

export function drawTrainHero(p: Pen, opts: HeroOpts): void {
  const {
    walkPhase, walking, gesture, gesturePhase, expr, blink,
    mouthOpen, windPhase, breath, wireframe = false,
  } = opts;

  const wireCyan = "#00F5D4";
  const wireGreen = "#39FF14";
  const wireDark = "rgba(8, 12, 16, 0.85)";
  const outline = wireframe ? wireCyan : INK;

  const W = 236, HH = 224, u = W / 100;
  const sole = 975;
  const ankleY = sole - 6 * u;
  const baseHipY = sole - 1.42 * HH;
  const ow = wireframe ? 4.4 * u : 4.8 * u;

  // 1. Solve 2.5D IK walking stride or heroic stance via rig25d.ts
  const stride = solveWalkStride25D({
    phase: walkPhase,
    hipY: baseHipY,
    ankleY,
    hipX: 300,
    stanceWidth: 16 * u,
    strideLen: walking ? 115 : 22,
    liftHeight: walking ? 44 : 0,
    viewYawDeg: 24,
    hipBobAmp: walking ? 9 : 1.5,
  });

  const hipY = walking ? stride.hipCenterY : baseHipY + breath * 3.5 * u;
  const torsoH = 1.08 * HH;
  const chin = hipY - torsoH + 0.12 * HH;
  const hc = chin - HH * 0.50;

  // Draw legs sorted by depth (far leg first, near leg second)
  const legsSorted = [...stride.legs].sort((a, b) => a.depth - b.depth);
  for (const leg of legsSorted) {
    const legCol = wireframe ? wireDark : (leg.side < 0 ? "#18233c" : "#1f2e4e");
    const bootCol = wireframe ? wireDark : "#261d1a";
    p.band(curve(leg.hip, leg.knee, leg.ankle), legCol, 9.5 * u, 3.0 * u, outline, wireframe);

    // Boot oriented with ankle pitch
    const dir = Math.cos(leg.footPitchRad), up = Math.sin(leg.footPitchRad);
    const b0: P2 = [leg.ankle[0] - 4 * u * dir, leg.ankle[1] - 4 * u * up];
    const b1: P2 = [leg.ankle[0] + 15 * u * dir, leg.ankle[1] + 15 * u * up];
    p.band([b0, b1], bootCol, 10.5 * u, 3.0 * u, outline, wireframe);

    if (wireframe) {
      // Glowing matrix-green IK joint gizmos (hip -> knee -> ankle)
      p.dot(leg.hip[0], leg.hip[1], 4.5 * u, wireGreen);
      p.dot(leg.knee[0], leg.knee[1], 5.0 * u, wireGreen);
      p.dot(leg.ankle[0], leg.ankle[1], 4.5 * u, wireGreen);
    }
  }

  // 2. Torso (charcoal sleeveless vest over grey shirt + brown belt with gold buckle)
  const leanDeg = walking ? stride.bodyLeanDeg : Math.sin(windPhase) * 1.5;
  p.rot = [rad(leanDeg), 300, hipY];

  const tcx = 300, tcy = (chin + hipY) * 0.5;
  const tw = 38 * u, th = (hipY - chin) * 0.56;
  const torsoPts: P2[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x = tcx + tw * Math.cos(a) * (1 + 0.1 * Math.sin(a));
    const y = tcy + th * Math.sin(a);
    torsoPts.push([x, y]);
  }

  const shL: P2 = [tcx - 0.85 * tw, chin + 0.14 * HH];
  const shR: P2 = [tcx + 0.85 * tw, chin + 0.14 * HH];
  const armUpper = 0.52 * HH, armLower = 0.50 * HH;

  const leftArm = solveArmPose25D({
    shoulder: shL, side: -1, upperLen: armUpper, lowerLen: armLower,
    gesture: walking ? "walkSwing" : gesture, gesturePhase, walkPhase,
    headCenter: [300, hc], headRadius: 112,
  });
  const rightArm = solveArmPose25D({
    shoulder: shR, side: 1, upperLen: armUpper, lowerLen: armLower,
    gesture: gesture === "phoneEar" ? "phoneEar" : (walking ? "walkSwing" : gesture),
    gesturePhase, walkPhase,
    headCenter: [300, hc], headRadius: 112,
    faceFree: gesture === "phoneEar",
  });

  const drawArm = (arm: typeof leftArm) => {
    const armPts = curve(arm.shoulder, arm.elbow, arm.hand);
    p.band(armPts, wireframe ? wireDark : "#7d8694", 8.2 * u, 3.0 * u, outline, wireframe);
    drawHandPose2D(
      p.g,
      p.P(arm.hand[0], arm.hand[1]),
      arm.handAngleRad + rad(leanDeg),
      arm.handPose,
      u,
      wireframe ? wireDark : SKIN,
      outline,
    );
    if (wireframe) {
      p.dot(arm.shoulder[0], arm.shoulder[1], 4.2 * u, wireGreen);
      p.dot(arm.elbow[0], arm.elbow[1], 4.8 * u, wireGreen);
      p.dot(arm.hand[0], arm.hand[1], 4.2 * u, wireGreen);
    }
  };

  if (!leftArm.inFront) drawArm(leftArm);
  if (!rightArm.inFront) drawArm(rightArm);

  // Vest + collar + belt
  p.poly(torsoPts, wireframe ? wireDark : "#2c323c", ow, outline);
  // Grey inner shirt collar
  p.poly([[tcx - 18 * u, chin], [tcx + 18 * u, chin], [tcx, chin + 20 * u]], wireframe ? wireDark : "#7d8694", 3.0 * u, outline);
  // Brown tool belt + gold buckle
  const by = hipY - 0.14 * HH;
  p.poly([[tcx - tw - 4 * u, by - 6 * u], [tcx + tw + 4 * u, by - 6 * u], [tcx + tw + 4 * u, by + 6 * u], [tcx - tw - 4 * u, by + 6 * u]], wireframe ? wireDark : "#6b3e22", 2.8 * u, outline);
  p.poly([[tcx - 8 * u, by - 6 * u], [tcx + 8 * u, by - 6 * u], [tcx + 8 * u, by + 6 * u], [tcx - 8 * u, by + 6 * u]], wireframe ? wireGreen : "#f0c040", 2.4 * u, outline);

  if (leftArm.inFront) drawArm(leftArm);
  if (rightArm.inFront) drawArm(rightArm);

  // 3. Head + Wind-Blown Jagged Hair + Open Expressive White Cartoon Eyes + Lip-Sync
  const headPts: P2[] = [];
  const hrX = 114, hrY = 108;
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    const x = 300 + hrX * Math.cos(a) * (1 - 0.10 * Math.sin(a));
    const y = hc + hrY * Math.sin(a);
    headPts.push([x, y]);
  }
  p.poly(headPts, wireframe ? wireDark : SKIN, ow, outline);

  // Jagged black hair blowing slightly in icy train wind
  const windShift = Math.sin(windPhase * 2.8) * 6 * u;
  const crown = hc - hrY;
  const hairPts: P2[] = [
    [300 - 44 * u, hc - 6 * u],
    [300 - 46 * u, crown + 16 * u],
    [300 - 28 * u + windShift * 0.5, crown - 4 * u],
    [300 - 12 * u + windShift, crown - 14 * u],
    [300 + 2 * u + windShift * 0.6, crown + 2 * u],
    [300 + 18 * u + windShift, crown - 13 * u],
    [300 + 36 * u + windShift * 0.5, crown + 6 * u],
    [300 + 46 * u, hc - 8 * u],
    [300 + 24 * u, hc - 14 * u],
    [300 + 4 * u, hc - 10 * u],
    [300 - 18 * u, hc - 15 * u],
  ];
  p.poly(hairPts, wireframe ? wireDark : "#141318", 4.0 * u, outline);

  // Open expressive white cartoon eyes + pupils (or smooth blink)
  const ey = hc + 2 * u;
  for (const s of [-1, 1]) {
    const ex = 300 + s * 14 * u;
    if (blink >= 0.8) {
      p.stroke([[ex - 9 * u, ey], [ex + 9 * u, ey]], 3.6 * u, outline);
    } else {
      p.ell(ex, ey, 9.6 * u, 10.6 * u, wireframe ? wireDark : WHITE, 2.6 * u, 0, 360, outline);
      p.dot(ex + 2 * u, ey + 0.5 * u, 4.3 * u, wireframe ? wireGreen : INK);
      if (!wireframe) p.dot(ex + 3.4 * u, ey - 1.5 * u, 1.3 * u, WHITE);
      if (blink > 0.2) {
        p.ell(ex, ey - 2 * u, 9.8 * u, 6.0 * u, wireframe ? wireDark : SKIN, 0, 180, 360, outline);
        p.stroke([[ex - 10 * u, ey - 2 * u], [ex + 10 * u, ey - 2 * u]], 2.6 * u, outline);
      }
    }
    // Expressive eyebrows
    const browLift = expr === "shock" ? -6 * u : expr === "smile" || expr === "grin" ? -3 * u : 0;
    p.stroke([[ex - 8 * u, ey - 18 * u + browLift], [ex + 8 * u, ey - 19 * u + browLift]], 4.0 * u, outline);
  }

  // Mouth + audio-RMS lip-sync
  const mx = 300 + 2 * u, my = hc + 21 * u;
  if (mouthOpen > 0.14) {
    const rx = (4.5 + 5.2 * mouthOpen) * u, ry = (2.2 + 7.0 * mouthOpen) * u;
    p.ell(mx, my, rx, ry, wireframe ? wireDark : MOUTH, 3.0 * u, 0, 180, outline);
    if (!wireframe && mouthOpen > 0.55) p.ell(mx + 1.5 * u, my + 0.55 * ry, 0.35 * rx, 0.25 * ry, TONGUE, 0);
  } else if (expr === "smile" || expr === "grin") {
    p.ell(mx, my - 2 * u, 10.5 * u, 6.5 * u, wireframe ? wireDark : WHITE, 3.0 * u, 0, 180, outline);
  } else {
    p.stroke([[mx - 7 * u, my], [mx + 7 * u, my - 1 * u]], 3.6 * u, outline);
  }

  // Subtle wireframe HUD vector axis on character center
  if (wireframe) {
    p.stroke([[300, hc], [300, hipY]], 2.2 * u, wireGreen);
    p.dot(300, hc, 4 * u, wireCyan);
    void rnd(1, 1);
  }

  p.rot = null;
}
