/**
 * Pure-code preview renderer for `src/kit/military/soldier.ts`.
 * Outputs a 1280x720 contact sheet to `out/soldier_preview.png`:
 * - Hero Center: `india` soldier (wide-open eyes, beret, Tiranga patch, vest, AK-47) + `@indiakifauj`
 * - Left: `india` (`shield_grenade`) + `india` (waving `flag`)
 * - Right: `pakistan` + `china` opponent pair in laughing / pointing poses
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";

type RGBA = [number, number, number, number];

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function parseColor(col: string): RGBA {
  if (!col || typeof col !== "string") return [0, 0, 0, 255];
  const s = col.trim();
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        255,
      ];
    }
    if (hex.length >= 6) {
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) : 255;
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        a,
      ];
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (m) {
    const a = m[4] !== undefined ? Math.round(parseFloat(m[4]) * 255) : 255;
    return [
      clampByte(parseFloat(m[1])),
      clampByte(parseFloat(m[2])),
      clampByte(parseFloat(m[3])),
      clampByte(a),
    ];
  }
  return [0, 0, 0, 255];
}

class MiniGradient {
  stops: Array<{ offset: number; color: RGBA }> = [];
  constructor(
    public kind: "linear" | "radial",
    public p0: number,
    public p1: number,
    public p2: number,
    public p3: number,
    public p4 = 0,
    public p5 = 0
  ) {}
  addColorStop(offset: number, color: string): void {
    this.stops.push({ offset, color: parseColor(color) });
    this.stops.sort((a, b) => a.offset - b.offset);
  }
  sample(x: number, y: number): RGBA {
    if (this.stops.length === 0) return [0, 0, 0, 0];
    let t = 0;
    if (this.kind === "linear") {
      const dx = this.p2 - this.p0;
      const dy = this.p3 - this.p1;
      const len2 = dx * dx + dy * dy || 1;
      t = ((x - this.p0) * dx + (y - this.p1) * dy) / len2;
    } else {
      const d = Math.hypot(x - this.p3, y - this.p4);
      const span = this.p5 - this.p2 || 1;
      t = (d - this.p2) / span;
    }
    t = Math.max(0, Math.min(1, t));
    if (t <= this.stops[0].offset) return this.stops[0].color;
    const last = this.stops[this.stops.length - 1];
    if (t >= last.offset) return last.color;
    for (let i = 0; i < this.stops.length - 1; i++) {
      const a = this.stops[i];
      const b = this.stops[i + 1];
      if (t >= a.offset && t <= b.offset) {
        const u = (t - a.offset) / (b.offset - a.offset || 1);
        return [
          Math.round(a.color[0] + (b.color[0] - a.color[0]) * u),
          Math.round(a.color[1] + (b.color[1] - a.color[1]) * u),
          Math.round(a.color[2] + (b.color[2] - a.color[2]) * u),
          Math.round(a.color[3] + (b.color[3] - a.color[3]) * u),
        ];
      }
    }
    return last.color;
  }
}

const FONT_5X7: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "@": ["01110", "10001", "10111", "10101", "10111", "10000", "01110"],
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ",": ["00000", "00000", "00000", "00000", "00100", "00100", "01000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

interface CtxState {
  mat: [number, number, number, number, number, number];
  globalAlpha: number;
  fillStyle: string | MiniGradient;
  strokeStyle: string | MiniGradient;
  lineWidth: number;
  lineJoin: string;
  lineCap: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  clipMask: Uint8Array | null;
}

class MiniContext2D {
  state: CtxState = {
    mat: [1, 0, 0, 1, 0, 0],
    globalAlpha: 1,
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    lineJoin: "miter",
    lineCap: "butt",
    font: "10px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    clipMask: null,
  };
  stack: CtxState[] = [];
  subpaths: Array<Array<[number, number]>> = [];
  cur: Array<[number, number]> = [];
  constructor(public canvas: MiniCanvas) {}

  get globalAlpha() { return this.state.globalAlpha; }
  set globalAlpha(v: number) { this.state.globalAlpha = v; }
  get fillStyle() { return this.state.fillStyle; }
  set fillStyle(v: string | MiniGradient) { this.state.fillStyle = v; }
  get strokeStyle() { return this.state.strokeStyle; }
  set strokeStyle(v: string | MiniGradient) { this.state.strokeStyle = v; }
  get lineWidth() { return this.state.lineWidth; }
  set lineWidth(v: number) { this.state.lineWidth = v; }
  get lineJoin() { return this.state.lineJoin; }
  set lineJoin(v: string) { this.state.lineJoin = v; }
  get lineCap() { return this.state.lineCap; }
  set lineCap(v: string) { this.state.lineCap = v; }
  get font() { return this.state.font; }
  set font(v: string) { this.state.font = v; }
  get textAlign() { return this.state.textAlign; }
  set textAlign(v: string) { this.state.textAlign = v; }
  get textBaseline() { return this.state.textBaseline; }
  set textBaseline(v: string) { this.state.textBaseline = v; }

  save(): void {
    this.stack.push({
      ...this.state,
      mat: [...this.state.mat] as [number, number, number, number, number, number],
      clipMask: this.state.clipMask ? new Uint8Array(this.state.clipMask) : null,
    });
  }
  restore(): void {
    const prev = this.stack.pop();
    if (prev) this.state = prev;
  }
  private mul(m: [number, number, number, number, number, number]): void {
    const [a1, b1, c1, d1, e1, f1] = this.state.mat;
    const [a2, b2, c2, d2, e2, f2] = m;
    this.state.mat = [
      a1 * a2 + c1 * b2,
      b1 * a2 + d1 * b2,
      a1 * c2 + c1 * d2,
      b1 * c2 + d1 * d2,
      a1 * e2 + c1 * f2 + e1,
      b1 * e2 + d1 * f2 + f1,
    ];
  }
  translate(x: number, y: number): void { this.mul([1, 0, 0, 1, x, y]); }
  rotate(rad: number): void {
    const c = Math.cos(rad); const s = Math.sin(rad);
    this.mul([c, s, -s, c, 0, 0]);
  }
  scale(sx: number, sy: number): void { this.mul([sx, 0, 0, sy, 0, 0]); }
  private xform(x: number, y: number): [number, number] {
    const [a, b, c, d, e, f] = this.state.mat;
    return [a * x + c * y + e, b * x + d * y + f];
  }
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): MiniGradient {
    const [p0, p1] = this.xform(x0, y0);
    const [p2, p3] = this.xform(x1, y1);
    return new MiniGradient("linear", p0, p1, p2, p3);
  }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): MiniGradient {
    const [p0, p1] = this.xform(x0, y0);
    const [p3, p4] = this.xform(x1, y1);
    return new MiniGradient("radial", p0, p1, r0, p3, p4, r1);
  }
  private blendPx(x: number, y: number, col: RGBA): void {
    const w = this.canvas.width; const h = this.canvas.height;
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    if (this.state.clipMask && !this.state.clipMask[y * w + x]) return;
    const a = (col[3] / 255) * this.state.globalAlpha;
    if (a <= 0) return;
    const idx = (y * w + x) * 4;
    const d = this.canvas.data;
    if (a >= 0.999) {
      d[idx] = col[0]; d[idx + 1] = col[1]; d[idx + 2] = col[2]; d[idx + 3] = 255;
      return;
    }
    const inv = 1 - a;
    d[idx] = Math.round(col[0] * a + d[idx] * inv);
    d[idx + 1] = Math.round(col[1] * a + d[idx + 1] * inv);
    d[idx + 2] = Math.round(col[2] * a + d[idx + 2] * inv);
    d[idx + 3] = Math.min(255, Math.round(255 * a + d[idx + 3] * inv));
  }
  private sampleStyle(style: string | MiniGradient, x: number, y: number): RGBA {
    return typeof style === "string" ? parseColor(style) : style.sample(x, y);
  }
  clearRect(x: number, y: number, w: number, h: number): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.canvas.width, Math.ceil(x + w));
    const y1 = Math.min(this.canvas.height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const idx = (py * this.canvas.width + px) * 4;
        this.canvas.data[idx] = 0; this.canvas.data[idx + 1] = 0;
        this.canvas.data[idx + 2] = 0; this.canvas.data[idx + 3] = 0;
      }
    }
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    this.beginPath(); this.rect(x, y, w, h); this.fill();
  }
  strokeRect(x: number, y: number, w: number, h: number): void {
    this.beginPath(); this.rect(x, y, w, h); this.stroke();
  }
  beginPath(): void { this.subpaths = []; this.cur = []; }
  moveTo(x: number, y: number): void {
    if (this.cur.length > 0) this.subpaths.push(this.cur);
    this.cur = [this.xform(x, y)];
  }
  lineTo(x: number, y: number): void { this.cur.push(this.xform(x, y)); }
  closePath(): void {
    if (this.cur.length > 1) {
      this.cur.push(this.cur[0]);
      this.subpaths.push(this.cur);
      this.cur = [];
    }
  }
  rect(x: number, y: number, w: number, h: number): void {
    this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath();
  }
  arc(cx: number, cy: number, r: number, a0: number, a1: number): void {
    this.ellipse(cx, cy, r, r, 0, a0, a1);
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number): void {
    const steps = Math.max(12, Math.min(48, Math.ceil((Math.abs(a1 - a0) / (Math.PI * 2)) * 32)));
    const cr = Math.cos(rot); const sr = Math.sin(rot);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const lx = Math.cos(a) * rx; const ly = Math.sin(a) * ry;
      const px = cx + lx * cr - ly * sr; const py = cy + lx * sr + ly * cr;
      if (i === 0 && this.cur.length === 0) this.moveTo(px, py);
      else this.lineTo(px, py);
    }
  }
  quadraticCurveTo(x1: number, y1: number, x2: number, y2: number): void {
    const [p1x, p1y] = this.xform(x1, y1);
    const [p2x, p2y] = this.xform(x2, y2);
    const p0 = this.cur[this.cur.length - 1] ?? [p1x, p1y];
    for (let i = 1; i <= 12; i++) {
      const t = i / 12; const u = 1 - t;
      this.cur.push([
        u * u * p0[0] + 2 * u * t * p1x + t * t * p2x,
        u * u * p0[1] + 2 * u * t * p1y + t * t * p2y,
      ]);
    }
  }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
    const [p1x, p1y] = this.xform(x1, y1);
    const [p2x, p2y] = this.xform(x2, y2);
    const [p3x, p3y] = this.xform(x3, y3);
    const p0 = this.cur[this.cur.length - 1] ?? [p1x, p1y];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16; const u = 1 - t;
      this.cur.push([
        u * u * u * p0[0] + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x,
        u * u * u * p0[1] + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y,
      ]);
    }
  }
  private getAllPaths(): Array<Array<[number, number]>> {
    const all = [...this.subpaths];
    if (this.cur.length > 0) all.push(this.cur);
    return all;
  }
  clip(): void {
    const paths = this.getAllPaths();
    const w = this.canvas.width; const h = this.canvas.height;
    const nextMask = new Uint8Array(w * h);
    if (paths.length === 0) {
      this.state.clipMask = nextMask;
      return;
    }
    let minY = Infinity; let maxY = -Infinity;
    for (const p of paths) for (const [, y] of p) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(h - 1, Math.ceil(maxY));
    const xs: number[] = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (const poly of paths) {
        for (let i = 0; i < poly.length; i++) {
          const [x1, y1p] = poly[i];
          const [x2, y2p] = poly[(i + 1) % poly.length];
          if ((y1p <= sy && y2p > sy) || (y2p <= sy && y1p > sy)) {
            xs.push(x1 + ((sy - y1p) * (x2 - x1)) / (y2p - y1p));
          }
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xStart = Math.max(0, Math.floor(xs[i]));
        const xEnd = Math.min(w - 1, Math.ceil(xs[i + 1]));
        for (let x = xStart; x <= xEnd; x++) {
          const idx = y * w + x;
          nextMask[idx] = this.state.clipMask ? this.state.clipMask[idx] : 1;
        }
      }
    }
    this.state.clipMask = nextMask;
  }
  fill(): void {
    const paths = this.getAllPaths();
    if (paths.length === 0) return;
    let minY = Infinity; let maxY = -Infinity;
    for (const p of paths) for (const [, y] of p) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.canvas.height - 1, Math.ceil(maxY));
    const style = this.state.fillStyle;
    const isSolid = typeof style === "string";
    const solidCol = isSolid ? parseColor(style) : ([0, 0, 0, 255] as RGBA);
    const xs: number[] = [];
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (const poly of paths) {
        for (let i = 0; i < poly.length; i++) {
          const [x1, y1p] = poly[i];
          const [x2, y2p] = poly[(i + 1) % poly.length];
          if ((y1p <= sy && y2p > sy) || (y2p <= sy && y1p > sy)) {
            xs.push(x1 + ((sy - y1p) * (x2 - x1)) / (y2p - y1p));
          }
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xStart = Math.max(0, Math.floor(xs[i]));
        const xEnd = Math.min(this.canvas.width - 1, Math.ceil(xs[i + 1]));
        for (let x = xStart; x <= xEnd; x++) {
          this.blendPx(x, y, isSolid ? solidCol : (style as MiniGradient).sample(x, y));
        }
      }
    }
  }
  stroke(): void {
    const paths = this.getAllPaths();
    const style = this.state.strokeStyle;
    const scaleEst = Math.hypot(this.state.mat[0], this.state.mat[1]) || 1;
    const r = Math.max(0.5, this.state.lineWidth * scaleEst * 0.5);
    const r2 = r * r;
    for (const poly of paths) {
      for (let i = 0; i + 1 < poly.length; i++) {
        const [x0, y0] = poly[i]; const [x1, y1] = poly[i + 1];
        const dx = x1 - x0; const dy = y1 - y0; const len2 = dx * dx + dy * dy;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r));
        const maxX = Math.min(this.canvas.width - 1, Math.ceil(Math.max(x0, x1) + r));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r));
        const maxY = Math.min(this.canvas.height - 1, Math.ceil(Math.max(y0, y1) + r));
        for (let py = minY; py <= maxY; py++) {
          for (let px = minX; px <= maxX; px++) {
            const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2)) : 0;
            const ddx = px - (x0 + t * dx); const ddy = py - (y0 + t * dy);
            if (ddx * ddx + ddy * ddy <= r2) this.blendPx(px, py, this.sampleStyle(style, px, py));
          }
        }
      }
    }
  }
  measureText(text: string): { width: number } {
    const m = this.state.font.match(/(\d+(?:\.\d+)?)px/);
    const pxSize = m ? parseFloat(m[1]) : 16;
    const cell = Math.max(1, pxSize / 7);
    return { width: String(text).length * cell * 6.0 };
  }
  fillText(text: string, x: number, y: number): void {
    const m = this.state.font.match(/(\d+(?:\.\d+)?)px/);
    const pxSize = m ? parseFloat(m[1]) : 16;
    const cell = Math.max(1, pxSize / 7);
    const str = String(text).toUpperCase();
    const totalW = str.length * cell * 6.0;
    let curX = this.state.textAlign === "center" ? x - totalW * 0.5 : x;
    const yOff = this.state.textBaseline === "middle" ? -pxSize * 0.5 : 0;
    for (const ch of str) {
      const glyph = FONT_5X7[ch] ?? FONT_5X7[" "];
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === "1") {
            this.fillRect(curX + col * cell, y + yOff + row * cell, cell * 0.96, cell * 0.96);
          }
        }
      }
      curX += cell * 6.0;
    }
  }
}

class MiniCanvas {
  private _w: number;
  private _h: number;
  data: Uint8ClampedArray;
  private ctx2d: MiniContext2D | null = null;
  constructor(w = 1, h = 1) {
    this._w = w; this._h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
  get width() { return this._w; }
  set width(v: number) { this._w = v; this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  get height() { return this._h; }
  set height(v: number) { this._h = v; this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  getContext(type: string) {
    if (type === "2d") {
      if (!this.ctx2d) this.ctx2d = new MiniContext2D(this);
      return this.ctx2d as unknown as CanvasRenderingContext2D;
    }
    return null;
  }
}

(globalThis as Record<string, unknown>).document = {
  createElement: (tag: string) => (tag === "canvas" ? new MiniCanvas(1, 1) : {}),
};

import { renderSoldier, talk } from "../src/kit/military/soldier";

function main() {
  const outDir = path.resolve(process.cwd(), "out");
  fs.mkdirSync(outDir, { recursive: true });

  const W = 1280;
  const H = 720;
  const canvas = new MiniCanvas(W, H);
  const ctx = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;

  // Clean dusty-sky / light neutral studio backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#CBD7E3");
  bg.addColorStop(0.68, "#E8E3D8");
  bg.addColorStop(0.685, "#D2C9B8");
  bg.addColorStop(1, "#BEB39E");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizon divider line
  ctx.strokeStyle = "rgba(70, 62, 48, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.683);
  ctx.lineTo(W, H * 0.683);
  ctx.stroke();

  // 1. Left-side India variants: waving Tiranga flag + shield_grenade
  renderSoldier(ctx, {
    faction: "india",
    loadout: "flag",
    brow: "proud",
    mouth: "grin",
    windPhase: 0.72,
    username: "@jai_hind",
    canvas2D: { x: 130, y: 608, scale: 0.88 },
  });

  renderSoldier(ctx, {
    faction: "india",
    loadout: "shield_grenade",
    brow: "angry",
    mouth: talk(0.25),
    username: "@rahul_07",
    canvas2D: { x: 410, y: 608, scale: 0.88 },
  });

  // 2. Hero Center: India Soldier (wide-open eyes, beret, Tiranga patch, vest, AK-47 rifle)
  renderSoldier(ctx, {
    faction: "india",
    loadout: "rifle",
    brow: "proud",
    mouth: "grin",
    username: "@indiakifauj",
    canvas2D: { x: 658, y: 642, scale: 1.10 },
  });

  // 3. Right-side Opponents: Pakistan (laughing) + China (pointing)
  renderSoldier(ctx, {
    faction: "pakistan",
    loadout: "none",
    pose: "laugh",
    brow: "laughing",
    mouth: "laugh",
    windPhase: 0.25,
    username: "@pak_op",
    canvas2D: { x: 916, y: 608, scale: 0.88, flipX: true },
  });

  renderSoldier(ctx, {
    faction: "china",
    loadout: "none",
    pose: "point",
    brow: "angry",
    mouth: "grin",
    username: "@pla_op",
    canvas2D: { x: 1134, y: 608, scale: 0.88 },
  });

  // Labels at top-left
  ctx.fillStyle = "#1E221A";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("2.5D SOLDIER LINEUP (INDIA KI FAUJ) - FLAG / SHIELD+GRENADE / HERO RIFLE / PAK + CHINA", 24, 20);

  const rawBin = path.join(outDir, "_soldier_rgba.bin");
  const outPng = path.join(outDir, "soldier_preview.png");
  fs.writeFileSync(rawBin, Buffer.from(canvas.data.buffer, canvas.data.byteOffset, canvas.data.byteLength));

  const res = spawnSync(
    "python3",
    [
      "-c",
      "import sys; from PIL import Image; d=open(sys.argv[1],'rb').read(); Image.frombytes('RGBA',(1280,720),d).convert('RGB').save(sys.argv[2]); print('Saved',sys.argv[2])",
      rawBin,
      outPng,
    ],
    { stdio: "inherit" }
  );

  try { fs.unlinkSync(rawBin); } catch {}
  if (res.status !== 0) process.exit(res.status ?? 1);
}

main();
