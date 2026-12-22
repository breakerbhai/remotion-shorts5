/**
 * Pure-code preview renderer for `src/kit/military/tank.ts` (`createIndianTank`).
 * Uses a pure-TS Canvas2D shim for procedural textures + NumPy/PIL software rasterizer
 * (no Chromium, no Remotion render, no external assets).
 *
 * Output: `out/tank_preview.png` (1280x720)
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// 1. Minimal Pure-TS Canvas2D Shim (for createTankTextureBundle in Node)
// ---------------------------------------------------------------------------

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
    return [clampByte(parseFloat(m[1])), clampByte(parseFloat(m[2])), clampByte(parseFloat(m[3])), clampByte(a)];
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
      const dx = x - this.p3;
      const dy = y - this.p4;
      const d = Math.hypot(dx, dy);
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
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

interface CtxState {
  mat: [number, number, number, number, number, number];
  globalAlpha: number;
  fillStyle: string | MiniGradient;
  strokeStyle: string | MiniGradient;
  lineWidth: number;
  lineJoin: string;
  font: string;
  textBaseline: string;
}

class MiniContext2D {
  state: CtxState = {
    mat: [1, 0, 0, 1, 0, 0],
    globalAlpha: 1,
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    lineJoin: "miter",
    font: "10px sans-serif",
    textBaseline: "alphabetic",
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
  get font() { return this.state.font; }
  set font(v: string) { this.state.font = v; }
  get textBaseline() { return this.state.textBaseline; }
  set textBaseline(v: string) { this.state.textBaseline = v; }

  save(): void {
    this.stack.push({
      ...this.state,
      mat: [...this.state.mat] as [number, number, number, number, number, number],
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
    const c = Math.cos(rad);
    const s = Math.sin(rad);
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
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const a = (col[3] / 255) * this.state.globalAlpha;
    if (a <= 0) return;
    const idx = (y * w + x) * 4;
    const d = this.canvas.data;
    if (a >= 0.999) {
      d[idx] = col[0];
      d[idx + 1] = col[1];
      d[idx + 2] = col[2];
      d[idx + 3] = 255;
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
        this.canvas.data[idx] = 0;
        this.canvas.data[idx + 1] = 0;
        this.canvas.data[idx + 2] = 0;
        this.canvas.data[idx + 3] = 0;
      }
    }
  }

  fillRect(x: number, y: number, w: number, h: number): void {
    this.beginPath();
    this.rect(x, y, w, h);
    this.fill();
  }

  strokeRect(x: number, y: number, w: number, h: number): void {
    this.beginPath();
    this.rect(x, y, w, h);
    this.stroke();
  }

  beginPath(): void {
    this.subpaths = [];
    this.cur = [];
  }
  moveTo(x: number, y: number): void {
    if (this.cur.length > 0) this.subpaths.push(this.cur);
    this.cur = [this.xform(x, y)];
  }
  lineTo(x: number, y: number): void {
    const pt = this.xform(x, y);
    if (this.cur.length === 0) this.cur.push(pt);
    else this.cur.push(pt);
  }
  closePath(): void {
    if (this.cur.length > 1) {
      this.cur.push(this.cur[0]);
      this.subpaths.push(this.cur);
      this.cur = [];
    }
  }
  rect(x: number, y: number, w: number, h: number): void {
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }
  arc(cx: number, cy: number, r: number, a0: number, a1: number): void {
    this.ellipse(cx, cy, r, r, 0, a0, a1);
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, a0: number, a1: number): void {
    const steps = Math.max(12, Math.min(48, Math.ceil((Math.abs(a1 - a0) / (Math.PI * 2)) * 32)));
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const px = cx + lx * cr - ly * sr;
      const py = cy + lx * sr + ly * cr;
      if (i === 0 && this.cur.length === 0) this.moveTo(px, py);
      else this.lineTo(px, py);
    }
  }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
    const [p1x, p1y] = this.xform(x1, y1);
    const [p2x, p2y] = this.xform(x2, y2);
    const [p3x, p3y] = this.xform(x3, y3);
    const p0 = this.cur[this.cur.length - 1] ?? [p1x, p1y];
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const px = u * u * u * p0[0] + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
      const py = u * u * u * p0[1] + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
      this.cur.push([px, py]);
    }
  }

  private getAllPaths(): Array<Array<[number, number]>> {
    const all = [...this.subpaths];
    if (this.cur.length > 0) all.push(this.cur);
    return all;
  }

  fill(): void {
    const paths = this.getAllPaths();
    if (paths.length === 0) return;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of paths) {
      for (const [, y] of p) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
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
    const r = Math.max(0.5, this.state.lineWidth * 0.5);
    const r2 = r * r;
    for (const poly of paths) {
      for (let i = 0; i + 1 < poly.length; i++) {
        const [x0, y0] = poly[i];
        const [x1, y1] = poly[i + 1];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len2 = dx * dx + dy * dy;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1) - r));
        const maxX = Math.min(this.canvas.width - 1, Math.ceil(Math.max(x0, x1) + r));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1) - r));
        const maxY = Math.min(this.canvas.height - 1, Math.ceil(Math.max(y0, y1) + r));
        for (let py = minY; py <= maxY; py++) {
          for (let px = minX; px <= maxX; px++) {
            const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2)) : 0;
            const ddx = px - (x0 + t * dx);
            const ddy = py - (y0 + t * dy);
            if (ddx * ddx + ddy * ddy <= r2) {
              this.blendPx(px, py, this.sampleStyle(style, px, py));
            }
          }
        }
      }
    }
  }

  fillText(text: string, x: number, y: number): void {
    const m = this.state.font.match(/(\d+(?:\.\d+)?)px/);
    const pxSize = m ? parseFloat(m[1]) : 16;
    const cell = Math.max(1, pxSize / 7);
    const str = String(text).toUpperCase();
    const yOff = this.state.textBaseline === "middle" ? -pxSize * 0.5 : 0;
    let curX = x;
    for (const ch of str) {
      const glyph = FONT_5X7[ch] ?? FONT_5X7[" "];
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === "1") {
            this.fillRect(curX + col * cell, y + yOff + row * cell, cell * 0.95, cell * 0.95);
          }
        }
      }
      curX += cell * 6.2;
    }
  }
}

class MiniCanvas {
  private _w: number;
  private _h: number;
  data: Uint8ClampedArray;
  private ctx2d: MiniContext2D | null = null;
  constructor(w = 1, h = 1) {
    this._w = w;
    this._h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
  get width() { return this._w; }
  set width(v: number) {
    this._w = v;
    this.data = new Uint8ClampedArray(this._w * this._h * 4);
  }
  get height() { return this._h; }
  set height(v: number) {
    this._h = v;
    this.data = new Uint8ClampedArray(this._w * this._h * 4);
  }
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

// ---------------------------------------------------------------------------
// 2. Build 3D Tank Scene via src/kit/military/tank.ts & Export Geometry
// ---------------------------------------------------------------------------

import { createIndianTank } from "../src/kit/military/tank";

interface ExportMesh {
  triOffset: number;
  triCount: number;
  color: [number, number, number];
  emissive: [number, number, number];
  emissiveIntensity: number;
  roughness: number;
  metalness: number;
  transparent: boolean;
  opacity: number;
  doubleSide: boolean;
  isContactShadow: boolean;
  isMudShader: boolean;
  mapId: number;
  alphaMapId: number;
  bumpMapId: number;
  roughnessMapId: number;
  bumpScale: number;
}

interface ExportTexture {
  id: number;
  width: number;
  height: number;
  repeat: [number, number];
  byteOffset: number;
  byteLength: number;
}

function main() {
  const outDir = path.resolve(process.cwd(), "out");
  fs.mkdirSync(outDir, { recursive: true });

  const tank = createIndianTank({
    turretYaw: -0.18,
    gunElevation: 0.06,
    roadWheelCount: 7,
    showTiranga: true,
    inkOutlines: true,
    mudIntensity: 0.75,
    headlightsOn: true,
  });

  tank.group.updateMatrixWorld(true);

  const texMap = new Map<THREE.Texture, number>();
  const texList: ExportTexture[] = [];
  const texBuffers: Buffer[] = [];
  let texByteCursor = 0;

  const registerTexture = (t: THREE.Texture | null | undefined): number => {
    if (!t || !t.image) return -1;
    const existing = texMap.get(t);
    if (existing !== undefined) return existing;
    const img = t.image as MiniCanvas;
    if (!img.data) return -1;
    const id = texList.length;
    texMap.set(t, id);
    const buf = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength);
    texList.push({
      id,
      width: img.width,
      height: img.height,
      repeat: [t.repeat.x, t.repeat.y],
      byteOffset: texByteCursor,
      byteLength: buf.byteLength,
    });
    texBuffers.push(buf);
    texByteCursor += buf.byteLength;
    return id;
  };

  const posChunks: number[] = [];
  const normChunks: number[] = [];
  const uvChunks: number[] = [];
  const lineChunks: number[] = [];
  const meshes: ExportMesh[] = [];

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  const nC = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  tank.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const geo = obj.geometry;
      const posAttr = geo.getAttribute("position");
      if (!posAttr) return;
      const normAttr = geo.getAttribute("normal");
      const uvAttr = geo.getAttribute("uv");
      const indexAttr = geo.getIndex();
      normalMat.getNormalMatrix(obj.matrixWorld);

      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      const std = mat as THREE.MeshStandardMaterial;
      const basic = mat as THREE.MeshBasicMaterial;
      const isStd = std && (std as THREE.MeshStandardMaterial).isMeshStandardMaterial;

      const colorCol = (std?.color ?? basic?.color ?? new THREE.Color(1, 1, 1));
      const emissiveCol = isStd && std.emissive ? std.emissive : new THREE.Color(0, 0, 0);
      const triOffset = posChunks.length / 9;
      const idxCount = indexAttr ? indexAttr.count : posAttr.count;

      for (let i = 0; i + 2 < idxCount; i += 3) {
        const ia = indexAttr ? indexAttr.getX(i) : i;
        const ib = indexAttr ? indexAttr.getX(i + 1) : i + 1;
        const ic = indexAttr ? indexAttr.getX(i + 2) : i + 2;

        vA.fromBufferAttribute(posAttr, ia).applyMatrix4(obj.matrixWorld);
        vB.fromBufferAttribute(posAttr, ib).applyMatrix4(obj.matrixWorld);
        vC.fromBufferAttribute(posAttr, ic).applyMatrix4(obj.matrixWorld);
        posChunks.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, vC.x, vC.y, vC.z);

        if (normAttr) {
          nA.fromBufferAttribute(normAttr, ia).applyMatrix3(normalMat).normalize();
          nB.fromBufferAttribute(normAttr, ib).applyMatrix3(normalMat).normalize();
          nC.fromBufferAttribute(normAttr, ic).applyMatrix3(normalMat).normalize();
        } else {
          const e1 = new THREE.Vector3().subVectors(vB, vA);
          const e2 = new THREE.Vector3().subVectors(vC, vA);
          const fn = new THREE.Vector3().crossVectors(e1, e2).normalize();
          nA.copy(fn); nB.copy(fn); nC.copy(fn);
        }
        normChunks.push(nA.x, nA.y, nA.z, nB.x, nB.y, nB.z, nC.x, nC.y, nC.z);

        if (uvAttr) {
          uvChunks.push(
            uvAttr.getX(ia), uvAttr.getY(ia),
            uvAttr.getX(ib), uvAttr.getY(ib),
            uvAttr.getX(ic), uvAttr.getY(ic)
          );
        } else {
          uvChunks.push(0, 0, 0, 0, 0, 0);
        }
      }

      const triCount = posChunks.length / 9 - triOffset;
      const mapId = registerTexture(std?.map ?? basic?.map);
      const alphaMapId = registerTexture(std?.alphaMap ?? basic?.alphaMap);
      const bumpMapId = registerTexture(isStd ? std.bumpMap : null);
      const roughnessMapId = registerTexture(isStd ? std.roughnessMap : null);

      meshes.push({
        triOffset,
        triCount,
        color: [colorCol.r, colorCol.g, colorCol.b],
        emissive: [emissiveCol.r, emissiveCol.g, emissiveCol.b],
        emissiveIntensity: isStd ? (std.emissiveIntensity ?? 1) : 0,
        roughness: isStd ? (std.roughness ?? 0.85) : 1.0,
        metalness: isStd ? (std.metalness ?? 0.2) : 0.0,
        transparent: Boolean(mat.transparent),
        opacity: mat.opacity ?? 1.0,
        doubleSide: mat.side === THREE.DoubleSide || mapId === registerTexture(tank.textures.decalMap),
        isContactShadow: Boolean(mat.transparent && alphaMapId >= 0),
        isMudShader: Boolean(isStd && typeof std.customProgramCacheKey === "function"),
        mapId,
        alphaMapId,
        bumpMapId,
        roughnessMapId,
        bumpScale: isStd ? (std.bumpScale ?? 0.02) : 0,
      });
    } else if (obj instanceof THREE.LineSegments) {
      const posAttr = obj.geometry.getAttribute("position");
      if (!posAttr) return;
      for (let i = 0; i + 1 < posAttr.count; i += 2) {
        vA.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
        vB.fromBufferAttribute(posAttr, i + 1).applyMatrix4(obj.matrixWorld);
        lineChunks.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z);
      }
    }
  });

  const posBuf = Buffer.from(new Float32Array(posChunks).buffer);
  const normBuf = Buffer.from(new Float32Array(normChunks).buffer);
  const uvBuf = Buffer.from(new Float32Array(uvChunks).buffer);
  const lineBuf = Buffer.from(new Float32Array(lineChunks).buffer);

  const meta = {
    triCount: posChunks.length / 9,
    lineCount: lineChunks.length / 6,
    meshes,
    textures: texList,
    offsets: {
      texBytes: 0,
      posBytes: texByteCursor,
      normBytes: texByteCursor + posBuf.byteLength,
      uvBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength,
      lineBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength + uvBuf.byteLength,
    },
  };

  const jsonPath = path.join(outDir, "_tank_scene.json");
  const binPath = path.join(outDir, "_tank_scene.bin");
  const outPng = path.join(outDir, "tank_preview.png");

  fs.writeFileSync(jsonPath, JSON.stringify(meta));
  fs.writeFileSync(binPath, Buffer.concat([...texBuffers, posBuf, normBuf, uvBuf, lineBuf]));

  // ---------------------------------------------------------------------------
  // 3. Vectorized NumPy + PIL Software Renderer (1280x720 + Inset Rear Angle)
  // ---------------------------------------------------------------------------
  const pyCode = `
import json, math, struct, sys
import numpy as np
from PIL import Image, ImageDraw

json_path, bin_path, out_png = sys.argv[1], sys.argv[2], sys.argv[3]
with open(json_path, "r") as f:
    meta = json.load(f)
with open(bin_path, "rb") as f:
    raw = f.read()

N_TRI = meta["triCount"]
N_LINE = meta["lineCount"]
off = meta["offsets"]

textures = []
for t in meta["textures"]:
    arr = np.frombuffer(raw, dtype=np.uint8, count=t["byteLength"], offset=t["byteOffset"]).reshape(t["height"], t["width"], 4)
    textures.append((arr.astype(np.float32) / 255.0, t["repeat"][0], t["repeat"][1], t["width"], t["height"]))

pos = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 9, offset=off["posBytes"]).reshape(N_TRI, 3, 3)
nrm = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 9, offset=off["normBytes"]).reshape(N_TRI, 3, 3)
uvs = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 6, offset=off["uvBytes"]).reshape(N_TRI, 3, 2)
lines = np.frombuffer(raw, dtype=np.float32, count=N_LINE * 6, offset=off["lineBytes"]).reshape(N_LINE, 2, 3)

def look_at(eye, target, up=(0.0, 1.0, 0.0)):
    eye = np.array(eye, dtype=np.float64)
    target = np.array(target, dtype=np.float64)
    up = np.array(up, dtype=np.float64)
    f = target - eye
    f /= np.linalg.norm(f)
    r = np.cross(f, up)
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    M = np.eye(4, dtype=np.float64)
    M[0, :3] = r
    M[1, :3] = u
    M[2, :3] = -f
    M[:3, 3] = -M[:3, :3] @ eye
    return M

def perspective(fov_deg, aspect, near, far):
    f = 1.0 / math.tan(math.radians(fov_deg) * 0.5)
    M = np.zeros((4, 4), dtype=np.float64)
    M[0, 0] = f / aspect
    M[1, 1] = f
    M[2, 2] = (far + near) / (near - far)
    M[2, 3] = (2 * far * near) / (near - far)
    M[3, 2] = -1.0
    return M

def ortho(l, r, b, t, n, f):
    M = np.eye(4, dtype=np.float64)
    M[0, 0] = 2.0 / (r - l)
    M[1, 1] = 2.0 / (t - b)
    M[2, 2] = -2.0 / (f - n)
    M[0, 3] = -(r + l) / (r - l)
    M[1, 3] = -(t + b) / (t - b)
    M[2, 3] = -(f + n) / (f - n)
    return M

# Directional Sun Shadow Map (1024x1024)
sun_pos = np.array([-6.5, 9.5, -5.5], dtype=np.float64)
sun_dir = sun_pos / np.linalg.norm(sun_pos)
light_view = look_at(sun_pos, (0.0, 0.7, 0.0))
light_proj = ortho(-6.2, 6.2, -5.0, 5.0, 0.5, 25.0)
light_vp = light_proj @ light_view

SH_S = 768
shadow_z = np.full((SH_S, SH_S), 1.0, dtype=np.float32)

def project_pts(pts3, vp, W, H):
    pts4 = np.concatenate([pts3, np.ones((pts3.shape[0], 1), dtype=np.float32)], axis=1)
    clip = pts4 @ vp.T
    w = clip[:, 3]
    inv_w = 1.0 / np.where(np.abs(w) < 1e-6, 1e-6, w)
    ndc = clip[:, :3] * inv_w[:, None]
    sx = (ndc[:, 0] * 0.5 + 0.5) * W
    sy = (0.5 - ndc[:, 1] * 0.5) * H
    sz = ndc[:, 2] * 0.5 + 0.5
    return sx, sy, sz, inv_w, w

# Build shadow map from opaque triangles
sx, sy, sz, _, sw = project_pts(pos.reshape(-1, 3), light_vp, SH_S, SH_S)
sx = sx.reshape(N_TRI, 3)
sy = sy.reshape(N_TRI, 3)
sz = sz.reshape(N_TRI, 3)

for m in meta["meshes"]:
    if m["isContactShadow"] or m["transparent"]:
        continue
    o, c = m["triOffset"], m["triCount"]
    for i in range(o, o + c):
        x0, x1, x2 = sx[i]
        y0, y1, y2 = sy[i]
        area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 0.05:
            continue
        bx0 = max(0, int(math.floor(min(x0, x1, x2))))
        bx1 = min(SH_S - 1, int(math.ceil(max(x0, x1, x2))))
        by0 = max(0, int(math.floor(min(y0, y1, y2))))
        by1 = min(SH_S - 1, int(math.ceil(max(y0, y1, y2))))
        if bx1 < bx0 or by1 < by0:
            continue
        px = np.arange(bx0, bx1 + 1, dtype=np.float32)[None, :] + 0.5
        py = np.arange(by0, by1 + 1, dtype=np.float32)[:, None] + 0.5
        w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area
        w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area
        w2 = 1.0 - w0 - w1
        mask = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not np.any(mask):
            continue
        z = w0 * sz[i, 0] + w1 * sz[i, 1] + w2 * sz[i, 2]
        sub = shadow_z[by0:by1+1, bx0:bx1+1]
        upd = mask & (z < sub)
        sub[upd] = z[upd]

def render_view(W, H, eye, target, fov=36.0):
    eye_arr = np.array(eye, dtype=np.float32)
    view = look_at(eye, target)
    proj = perspective(fov, W / H, 0.2, 60.0)
    vp = proj @ view

    # Studio backdrop + ground plane raycast for crisp horizon & soft ground shadow
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ndc_x = (xx + 0.5) / W * 2.0 - 1.0
    ndc_y = 1.0 - (yy + 0.5) / H * 2.0
    inv_vp = np.linalg.inv(vp)

    # Ray origin & direction in world space
    rays_clip = np.stack([ndc_x, ndc_y, np.full_like(ndc_x, 0.5), np.ones_like(ndc_x)], axis=-1)
    rays_w = rays_clip @ inv_vp.T
    rays_w = rays_w[..., :3] / rays_w[..., 3:4]
    ray_dir = rays_w - eye_arr[None, None, :]
    ray_dir /= np.linalg.norm(ray_dir, axis=-1, keepdims=True)

    # Neutral dusty-sky gradient
    t_sky = np.clip((ndc_y + 0.15) * 0.75, 0.0, 1.0)
    sky_top = np.array([0.79, 0.83, 0.87], dtype=np.float32)
    sky_hor = np.array([0.92, 0.90, 0.85], dtype=np.float32)
    img = sky_hor[None, None, :] * (1 - t_sky[..., None]) + sky_top[None, None, :] * t_sky[..., None]
    zbuf = np.full((H, W), 1e9, dtype=np.float32)

    # Ground plane y = 0
    g_hit = ray_dir[..., 1] < -1e-4
    t_g = np.where(g_hit, -eye_arr[1] / np.where(g_hit, ray_dir[..., 1], -1.0), 1e9)
    g_valid = g_hit & (t_g > 0.1) & (t_g < 45.0)
    gx = eye_arr[0] + ray_dir[..., 0] * t_g
    gz = eye_arr[2] + ray_dir[..., 2] * t_g

    # Ground shadow lookup
    g_pts = np.stack([gx[g_valid], np.zeros(np.sum(g_valid), dtype=np.float32), gz[g_valid]], axis=1)
    gsx, gsy, gsz, _, _ = project_pts(g_pts, light_vp, SH_S, SH_S)
    ix = np.clip(np.round(gsx).astype(np.int32), 1, SH_S - 2)
    iy = np.clip(np.round(gsy).astype(np.int32), 1, SH_S - 2)
    # 3x3 PCF
    lit = np.zeros_like(gsz)
    for ox in (-1, 0, 1):
        for oy in (-1, 0, 1):
            lit += (gsz - 0.0025 <= shadow_z[iy + oy, ix + ox]).astype(np.float32)
    lit /= 9.0
    in_bounds = (gsx >= 2) & (gsx < SH_S - 2) & (gsy >= 2) & (gsy < SH_S - 2)
    lit = np.where(in_bounds, lit, 1.0)

    # Studio ground color with distance fog + subtle grid lines
    dist_g = np.hypot(gx[g_valid], gz[g_valid])
    fog = np.clip((dist_g - 6.0) / 28.0, 0.0, 1.0)
    g_base = np.array([0.81, 0.78, 0.72], dtype=np.float32)
    g_col = g_base[None, :] * (0.58 + 0.42 * lit[:, None])
    g_col = g_col * (1 - fog[:, None]) + sky_hor[None, :] * fog[:, None]
    img[g_valid] = g_col
    # Write ground clip depth
    g_clip = np.stack([gx[g_valid], np.zeros(np.sum(g_valid), dtype=np.float32), gz[g_valid], np.ones(np.sum(g_valid), dtype=np.float32)], axis=1) @ vp.T
    g_ndc_z = (g_clip[:, 2] / g_clip[:, 3]) * 0.5 + 0.5
    zbuf[g_valid] = g_ndc_z

    # Project all tank vertices
    vx, vy, vz, vinvw, vw = project_pts(pos.reshape(-1, 3), vp, W, H)
    vx = vx.reshape(N_TRI, 3)
    vy = vy.reshape(N_TRI, 3)
    vz = vz.reshape(N_TRI, 3)
    vinvw = vinvw.reshape(N_TRI, 3)
    vw = vw.reshape(N_TRI, 3)

    def sample_tex(tid, u_arr, v_arr, flip_y=True):
        arr, rx, ry, tw, th = textures[tid]
        uu = np.mod(u_arr * rx, 1.0)
        vv = np.mod(v_arr * ry, 1.0)
        if flip_y:
            vv = 1.0 - vv
        px = np.clip(uu * (tw - 1), 0, tw - 1.001)
        py = np.clip(vv * (th - 1), 0, th - 1.001)
        x0 = px.astype(np.int32)
        y0 = py.astype(np.int32)
        fx = (px - x0)[..., None]
        fy = (py - y0)[..., None]
        x1 = np.minimum(x0 + 1, tw - 1)
        y1 = np.minimum(y0 + 1, th - 1)
        c00 = arr[y0, x0]
        c10 = arr[y0, x1]
        c01 = arr[y1, x0]
        c11 = arr[y1, x1]
        return (c00 * (1 - fx) + c10 * fx) * (1 - fy) + (c01 * (1 - fx) + c11 * fx) * fy

    # Render opaque meshes first, then transparent contact shadow
    for pass_idx in (0, 1):
        for m in meta["meshes"]:
            is_trans = m["isContactShadow"] or m["transparent"]
            if (pass_idx == 0 and is_trans) or (pass_idx == 1 and not is_trans):
                continue
            o, c = m["triOffset"], m["triCount"]
            base_col = np.array(m["color"], dtype=np.float32)
            emis_col = np.array(m["emissive"], dtype=np.float32) * m["emissiveIntensity"]
            rough = m["roughness"]
            metal = m["metalness"]
            map_id = m["mapId"]
            alpha_id = m["alphaMapId"]
            rgh_id = m["roughnessMapId"]
            bmp_id = m["bumpMapId"]
            mud_on = m["isMudShader"]

            for i in range(o, o + c):
                if vw[i, 0] <= 0.1 or vw[i, 1] <= 0.1 or vw[i, 2] <= 0.1:
                    continue
                x0, x1, x2 = vx[i]
                y0, y1, y2 = vy[i]
                area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
                # Screen space Y is down, so CCW front faces have negative area
                if not m["doubleSide"] and area >= 0:
                    continue
                if abs(area) < 0.05:
                    continue
                bx0 = max(0, int(math.floor(min(x0, x1, x2))))
                bx1 = min(W - 1, int(math.ceil(max(x0, x1, x2))))
                by0 = max(0, int(math.floor(min(y0, y1, y2))))
                by1 = min(H - 1, int(math.ceil(max(y0, y1, y2))))
                if bx1 < bx0 or by1 < by0:
                    continue

                px = np.arange(bx0, bx1 + 1, dtype=np.float32)[None, :] + 0.5
                py = np.arange(by0, by1 + 1, dtype=np.float32)[:, None] + 0.5
                w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area
                w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area
                w2 = 1.0 - w0 - w1
                mask = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
                if not np.any(mask):
                    continue

                # Perspective-correct interpolation weights
                iw = w0 * vinvw[i, 0] + w1 * vinvw[i, 1] + w2 * vinvw[i, 2]
                z = w0 * vz[i, 0] + w1 * vz[i, 1] + w2 * vz[i, 2]
                sub_z = zbuf[by0:by1+1, bx0:bx1+1]
                vis = mask & (z < sub_z)
                if not np.any(vis):
                    continue

                ys_v, xs_v = np.where(vis)
                pw0 = (w0[ys_v, xs_v] * vinvw[i, 0]) / iw[ys_v, xs_v]
                pw1 = (w1[ys_v, xs_v] * vinvw[i, 1]) / iw[ys_v, xs_v]
                pw2 = 1.0 - pw0 - pw1

                wpos = pw0[:, None] * pos[i, 0] + pw1[:, None] * pos[i, 1] + pw2[:, None] * pos[i, 2]
                wnrm = pw0[:, None] * nrm[i, 0] + pw1[:, None] * nrm[i, 1] + pw2[:, None] * nrm[i, 2]
                wnrm /= np.maximum(1e-6, np.linalg.norm(wnrm, axis=1, keepdims=True))
                if m["doubleSide"] and area > 0:
                    wnrm = -wnrm
                wuv = pw0[:, None] * uvs[i, 0] + pw1[:, None] * uvs[i, 1] + pw2[:, None] * uvs[i, 2]

                if m["isContactShadow"]:
                    a_sample = sample_tex(alpha_id, wuv[:, 0], wuv[:, 1])[:, 0]
                    alpha = np.clip(a_sample * m["opacity"], 0.0, 1.0)[:, None]
                    dst = img[by0 + ys_v, bx0 + xs_v]
                    img[by0 + ys_v, bx0 + xs_v] = base_col[None, :] * alpha + dst * (1.0 - alpha)
                    continue

                albedo = np.broadcast_to(base_col[None, :], (wpos.shape[0], 3)).copy()
                if map_id >= 0:
                    ts = sample_tex(map_id, wuv[:, 0], wuv[:, 1])[:, :3]
                    albedo *= ts

                if mud_on:
                    low_band = 1.0 - np.clip((wpos[:, 1] - 0.05) / 0.90, 0.0, 1.0)
                    mud_col = np.array([0.22, 0.18, 0.13], dtype=np.float32)
                    albedo = albedo * (1 - low_band[:, None] * 0.42) + mud_col[None, :] * (low_band[:, None] * 0.42)

                rgh = np.full(wpos.shape[0], rough, dtype=np.float32)
                if rgh_id >= 0:
                    rgh = rgh * sample_tex(rgh_id, wuv[:, 0], wuv[:, 1])[:, 0]

                # Bump micro-contrast
                bump_fac = np.ones((wpos.shape[0], 1), dtype=np.float32)
                if bmp_id >= 0:
                    bv = sample_tex(bmp_id, wuv[:, 0], wuv[:, 1])[:, 0:1]
                    bump_fac = 0.88 + 0.24 * bv

                # Directional shadow lookup
                lsx, lsy, lsz, _, _ = project_pts(wpos, light_vp, SH_S, SH_S)
                lix = np.clip(np.round(lsx).astype(np.int32), 0, SH_S - 1)
                liy = np.clip(np.round(lsy).astype(np.int32), 0, SH_S - 1)
                sh_lit = (lsz - 0.003 <= shadow_z[liy, lix]).astype(np.float32)
                sh_lit = 0.32 + 0.68 * sh_lit

                # Lighting: Sunlight + Hemisphere Sky/Ground Fill + Specular
                ndotl = np.maximum(0.0, np.sum(wnrm * sun_dir[None, :], axis=1))
                hemi = 0.5 + 0.5 * wnrm[:, 1]
                amb = np.array([0.36, 0.35, 0.33], dtype=np.float32)[None, :] * (1 - hemi[:, None]) + np.array([0.52, 0.55, 0.58], dtype=np.float32)[None, :] * hemi[:, None]

                vdir = eye_arr[None, :] - wpos
                vdir /= np.maximum(1e-6, np.linalg.norm(vdir, axis=1, keepdims=True))
                hdir = sun_dir[None, :] + vdir
                hdir /= np.maximum(1e-6, np.linalg.norm(hdir, axis=1, keepdims=True))
                ndoth = np.maximum(0.0, np.sum(wnrm * hdir, axis=1))
                shininess = np.clip((1.0 - rgh) * 64.0 + 4.0, 4.0, 64.0)
                spec_str = (1.0 - rgh) * (0.25 + 0.55 * metal)
                spec = (ndoth ** shininess) * spec_str * sh_lit

                sun_col = np.array([1.05, 0.99, 0.90], dtype=np.float32)[None, :]
                col = albedo * bump_fac * (amb * 0.72 + sun_col * ndotl[:, None] * sh_lit[:, None]) + spec[:, None] * sun_col + emis_col[None, :]
                img[by0 + ys_v, bx0 + xs_v] = np.clip(col, 0.0, 1.0)
                zbuf[by0 + ys_v, bx0 + xs_v] = z[ys_v, xs_v]

    # Draw depth-tested ink outlines (THREE.EdgesGeometry LineSegments)
    lx, ly, lz, _, lw = project_pts(lines.reshape(-1, 3), vp, W, H)
    lx = lx.reshape(N_LINE, 2)
    ly = ly.reshape(N_LINE, 2)
    lz = lz.reshape(N_LINE, 2)
    lw = lw.reshape(N_LINE, 2)
    ink_col = np.array([0.07, 0.07, 0.07], dtype=np.float32)

    for i in range(N_LINE):
        if lw[i, 0] <= 0.1 or lw[i, 1] <= 0.1:
            continue
        x0, y0, z0 = lx[i, 0], ly[i, 0], lz[i, 0]
        x1, y1, z1 = lx[i, 1], ly[i, 1], lz[i, 1]
        if (x0 < -10 and x1 < -10) or (x0 > W + 10 and x1 > W + 10) or (y0 < -10 and y1 < -10) or (y0 > H + 10 and y1 > H + 10):
            continue
        steps = max(2, min(400, int(math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * 1.3))))
        ts = np.linspace(0.0, 1.0, steps, dtype=np.float32)
        px = np.round(x0 + (x1 - x0) * ts).astype(np.int32)
        py = np.round(y0 + (y1 - y0) * ts).astype(np.int32)
        pz = z0 + (z1 - z0) * ts
        inb = (px >= 0) & (px < W) & (py >= 0) & (py < H)
        px, py, pz = px[inb], py[inb], pz[inb]
        vis = pz <= zbuf[py, px] + 0.00055
        if np.any(vis):
            px, py = px[vis], py[vis]
            img[py, px] = img[py, px] * 0.32 + ink_col * 0.68

    # Tone curve (standard sRGB gamma)
    out_u8 = np.clip(np.power(np.clip(img, 0.0, 1.0), 1.0 / 1.35) * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(out_u8, "RGB")

# 1. Hero 3/4 Front-Left Render (1280x720) - framed to show full 125mm cannon & muzzle tip
hero = render_view(1280, 720, eye=(-6.9, 2.75, -7.1), target=(-0.55, 0.88, -0.85), fov=36.0)

# 2. Rear-Right 3/4 Inset (380x220) to inspect fuel drums, engine louvers, bustle & right Tiranga
inset = render_view(380, 220, eye=(5.0, 2.55, 5.2), target=(0.0, 0.88, 0.25), fov=38.0)

hero.paste(inset, (1280 - 380 - 18, 18))
draw = ImageDraw.Draw(hero)
draw.rectangle([1280 - 380 - 19, 17, 1280 - 18, 18 + 220], outline=(35, 38, 32), width=2)
draw.text((22, 18), "INDIAN ARMY MBT (createIndianTank) - 3/4 FRONT-LEFT HERO", fill=(28, 30, 24))
draw.text((1280 - 380 - 12, 24), "3/4 REAR-RIGHT", fill=(28, 30, 24))

hero.save(out_png)
print(f"Saved {out_png} ({hero.size[0]}x{hero.size[1]})")
`;

  const res = spawnSync("python3", ["-c", pyCode, jsonPath, binPath, outPng], {
    stdio: "inherit",
  });

  // Cleanup temp scene files
  try { fs.unlinkSync(jsonPath); } catch {}
  try { fs.unlinkSync(binPath); } catch {}

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

main();
