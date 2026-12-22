/**
 * Pure-code preview renderer for `src/kit/military/fighterJet.ts` and `src/kit/military/missile.ts`.
 * Outputs a 1280x720 contact sheet to `out/jet_missile_preview.png`:
 * - Main view: 3/4 hero shot of the Fighter Jet banking mid-air with one missile dropping/firing.
 * - Top-right inset: Close-up of the Air-to-Ground Missile seeker, warning bands & cruciform fins.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// 1. Minimal Pure-TS Canvas2D Shim (for procedural CanvasTexture generation)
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
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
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
    const r = Math.max(0.5, this.state.lineWidth * 0.5);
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

// ---------------------------------------------------------------------------
// 2. Build Fighter Jet + Attached/Dropping Missiles + Close-up Missile Scene
// ---------------------------------------------------------------------------

import { createFighterJet } from "../src/kit/military/fighterJet";
import { createAirToGroundMissile } from "../src/kit/military/missile";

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
  unlit: boolean;
  centerZ: number;
  mapId: number;
  bumpMapId: number;
  roughnessMapId: number;
}

interface ExportTexture {
  id: number;
  width: number;
  height: number;
  repeat: [number, number];
  byteOffset: number;
  byteLength: number;
}

function serializeScene(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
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

  const isVisibleChain = (o: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = o;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  };

  root.traverse((obj) => {
    if (!isVisibleChain(obj)) return;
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
      const isStd = Boolean(std && (std as THREE.MeshStandardMaterial).isMeshStandardMaterial);
      const isPhys = Boolean((mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial);

      const colorCol = std?.color ?? basic?.color ?? new THREE.Color(1, 1, 1);
      const emissiveCol = isStd && std.emissive ? std.emissive : new THREE.Color(0, 0, 0);
      const triOffset = posChunks.length / 9;
      const idxCount = indexAttr ? indexAttr.count : posAttr.count;
      let sumZ = 0;

      for (let i = 0; i + 2 < idxCount; i += 3) {
        const ia = indexAttr ? indexAttr.getX(i) : i;
        const ib = indexAttr ? indexAttr.getX(i + 1) : i + 1;
        const ic = indexAttr ? indexAttr.getX(i + 2) : i + 2;

        vA.fromBufferAttribute(posAttr, ia).applyMatrix4(obj.matrixWorld);
        vB.fromBufferAttribute(posAttr, ib).applyMatrix4(obj.matrixWorld);
        vC.fromBufferAttribute(posAttr, ic).applyMatrix4(obj.matrixWorld);
        posChunks.push(vA.x, vA.y, vA.z, vB.x, vB.y, vB.z, vC.x, vC.y, vC.z);
        sumZ += vA.z + vB.z + vC.z;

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
      meshes.push({
        triOffset,
        triCount,
        color: [colorCol.r, colorCol.g, colorCol.b],
        emissive: [emissiveCol.r, emissiveCol.g, emissiveCol.b],
        emissiveIntensity: isStd || isPhys ? (std.emissiveIntensity ?? 1) : 0,
        roughness: isStd || isPhys ? (std.roughness ?? 0.8) : 1.0,
        metalness: isStd || isPhys ? (std.metalness ?? 0.25) : 0.0,
        transparent: Boolean(mat.transparent),
        opacity: mat.opacity ?? 1.0,
        doubleSide: mat.side === THREE.DoubleSide,
        unlit: Boolean((basic as THREE.MeshBasicMaterial).isMeshBasicMaterial),
        centerZ: triCount > 0 ? sumZ / (triCount * 3) : 0,
        mapId: registerTexture(std?.map ?? basic?.map),
        bumpMapId: registerTexture(isStd ? std.bumpMap : null),
        roughnessMapId: registerTexture(isStd ? std.roughnessMap : null),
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

  return {
    meta: {
      triCount: posChunks.length / 9,
      lineCount: lineChunks.length / 6,
      meshes,
      textures: texList,
      offsets: {
        posBytes: texByteCursor,
        normBytes: texByteCursor + posBuf.byteLength,
        uvBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength,
        lineBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength + uvBuf.byteLength,
      },
    },
    bin: Buffer.concat([...texBuffers, posBuf, normBuf, uvBuf, lineBuf]),
  };
}

function main() {
  const outDir = path.resolve(process.cwd(), "out");
  fs.mkdirSync(outDir, { recursive: true });

  // --- Scene 1: Fighter Jet banking mid-air + 3 attached missiles + 1 detaching/firing missile ---
  const heroScene = new THREE.Group();
  const jet = createFighterJet({
    rotation: [0.10, 0.08, 0.38],
    afterburner: 1.15,
    canardDeflection: -0.08,
    inkOutlines: true,
  });
  heroScene.add(jet.group);

  // Attach missiles on pylons 1, 2, 3
  for (const idx of [1, 2, 3]) {
    const m = createAirToGroundMissile({ isFiring: false, inkOutlines: true });
    jet.missileMounts[idx].add(m.group);
  }
  // Detaching/firing missile below port-inner pylon (index 0)
  const dropped = createAirToGroundMissile({
    position: [0.0, -2.35, 0.45],
    rotation: [-0.14, 0.0, 0.0],
    isFiring: true,
    dropPhase: 0.45,
    plumeIntensity: 1.2,
    inkOutlines: true,
  });
  jet.missileMounts[0].add(dropped.group);

  // --- Scene 2: Close-up Missile for top-right inset ---
  const insetScene = new THREE.Group();
  const closeMissile = createAirToGroundMissile({
    isFiring: true,
    dropPhase: 0.4,
    plumeIntensity: 0.95,
    inkOutlines: true,
  });
  insetScene.add(closeMissile.group);

  const s1 = serializeScene(heroScene);
  const s2 = serializeScene(insetScene);

  const j1 = path.join(outDir, "_jet_s1.json");
  const b1 = path.join(outDir, "_jet_s1.bin");
  const j2 = path.join(outDir, "_jet_s2.json");
  const b2 = path.join(outDir, "_jet_s2.bin");
  const outPng = path.join(outDir, "jet_missile_preview.png");

  fs.writeFileSync(j1, JSON.stringify(s1.meta));
  fs.writeFileSync(b1, s1.bin);
  fs.writeFileSync(j2, JSON.stringify(s2.meta));
  fs.writeFileSync(b2, s2.bin);

  const pyCode = `
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw

j1, b1, j2, b2, out_png = sys.argv[1:6]

def load_scene(jp, bp):
    with open(jp) as f: meta = json.load(f)
    with open(bp, "rb") as f: raw = f.read()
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
    return meta, textures, pos, nrm, uvs, lines

def look_at(eye, target, up=(0.0, 1.0, 0.0)):
    eye = np.array(eye, dtype=np.float64)
    target = np.array(target, dtype=np.float64)
    up = np.array(up, dtype=np.float64)
    f = target - eye; f /= np.linalg.norm(f)
    r = np.cross(f, up); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    M = np.eye(4, dtype=np.float64)
    M[0, :3] = r; M[1, :3] = u; M[2, :3] = -f
    M[:3, 3] = -M[:3, :3] @ eye
    return M

def perspective(fov_deg, aspect, near, far):
    f = 1.0 / math.tan(math.radians(fov_deg) * 0.5)
    M = np.zeros((4, 4), dtype=np.float64)
    M[0, 0] = f / aspect; M[1, 1] = f
    M[2, 2] = (far + near) / (near - far)
    M[2, 3] = (2 * far * near) / (near - far)
    M[3, 2] = -1.0
    return M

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

def render_scene(scene_data, W, H, eye, target, fov, bg_mode="sky"):
    meta, textures, pos, nrm, uvs, lines = scene_data
    N_TRI = meta["triCount"]
    N_LINE = meta["lineCount"]
    eye_arr = np.array(eye, dtype=np.float32)
    sun_dir = np.array([-0.52, 0.74, -0.42], dtype=np.float32)
    sun_dir /= np.linalg.norm(sun_dir)

    view = look_at(eye, target)
    proj = perspective(fov, W / H, 0.15, 120.0)
    vp = proj @ view

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t_v = yy / H
    if bg_mode == "sky":
        sky_top = np.array([0.44, 0.62, 0.80], dtype=np.float32)
        sky_mid = np.array([0.76, 0.84, 0.90], dtype=np.float32)
        sky_bot = np.array([0.85, 0.83, 0.78], dtype=np.float32)
        img = np.where(
            t_v[..., None] < 0.65,
            sky_top[None, None, :] * (1 - (t_v / 0.65)[..., None]) + sky_mid[None, None, :] * (t_v / 0.65)[..., None],
            sky_mid[None, None, :] * (1 - ((t_v - 0.65) / 0.35)[..., None]) + sky_bot[None, None, :] * ((t_v - 0.65) / 0.35)[..., None],
        )
    else:
        bg_top = np.array([0.78, 0.82, 0.86], dtype=np.float32)
        bg_bot = np.array([0.90, 0.89, 0.86], dtype=np.float32)
        img = bg_top[None, None, :] * (1 - t_v[..., None]) + bg_bot[None, None, :] * t_v[..., None]

    zbuf = np.full((H, W), 1e9, dtype=np.float32)

    vx, vy, vz, vinvw, vw = project_pts(pos.reshape(-1, 3), vp, W, H)
    vx = vx.reshape(N_TRI, 3); vy = vy.reshape(N_TRI, 3); vz = vz.reshape(N_TRI, 3)
    vinvw = vinvw.reshape(N_TRI, 3); vw = vw.reshape(N_TRI, 3)

    def sample_tex(tid, u_arr, v_arr):
        arr, rx, ry, tw, th = textures[tid]
        uu = np.mod(u_arr * rx, 1.0)
        vv = 1.0 - np.mod(v_arr * ry, 1.0)
        px = np.clip(uu * (tw - 1), 0, tw - 1.001)
        py = np.clip(vv * (th - 1), 0, th - 1.001)
        x0 = px.astype(np.int32); y0 = py.astype(np.int32)
        fx = (px - x0)[..., None]; fy = (py - y0)[..., None]
        x1 = np.minimum(x0 + 1, tw - 1); y1 = np.minimum(y0 + 1, th - 1)
        return (arr[y0, x0] * (1 - fx) + arr[y0, x1] * fx) * (1 - fy) + (arr[y1, x0] * (1 - fx) + arr[y1, x1] * fx) * fy

    opaque = [m for m in meta["meshes"] if not m["transparent"]]
    trans = [m for m in meta["meshes"] if m["transparent"]]

    # Render opaque first, then transparent (sorted far-to-near approximately by camera distance)
    def cam_dist(m):
        o, c = m["triOffset"], m["triCount"]
        if c == 0: return 0.0
        ctr = np.mean(pos[o:o+c], axis=(0, 1))
        return float(np.linalg.norm(ctr - eye_arr))
    trans.sort(key=cam_dist, reverse=True)

    for is_trans_pass, batch in ((False, opaque), (True, trans)):
        for m in batch:
            o, c = m["triOffset"], m["triCount"]
            base_col = np.array(m["color"], dtype=np.float32)
            emis_col = np.array(m["emissive"], dtype=np.float32) * m["emissiveIntensity"]
            rough = m["roughness"]; metal = m["metalness"]
            map_id = m["mapId"]; bmp_id = m["bumpMapId"]; rgh_id = m["roughnessMapId"]
            unlit = m["unlit"]; alpha = m["opacity"]

            for i in range(o, o + c):
                if vw[i, 0] <= 0.1 or vw[i, 1] <= 0.1 or vw[i, 2] <= 0.1:
                    continue
                x0, x1, x2 = vx[i]; y0, y1, y2 = vy[i]
                area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
                if not m["doubleSide"] and area >= 0:
                    continue
                if abs(area) < 0.04:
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

                albedo = np.broadcast_to(base_col[None, :], (wpos.shape[0], 3)).copy()
                if map_id >= 0:
                    albedo *= sample_tex(map_id, wuv[:, 0], wuv[:, 1])[:, :3]

                if unlit:
                    col = albedo
                else:
                    rgh = np.full(wpos.shape[0], rough, dtype=np.float32)
                    if rgh_id >= 0:
                        rgh *= sample_tex(rgh_id, wuv[:, 0], wuv[:, 1])[:, 0]
                    bump_fac = 1.0
                    if bmp_id >= 0:
                        bv = sample_tex(bmp_id, wuv[:, 0], wuv[:, 1])[:, 0:1]
                        bump_fac = 0.88 + 0.24 * bv

                    ndotl = np.maximum(0.0, np.sum(wnrm * sun_dir[None, :], axis=1))
                    hemi = 0.5 + 0.5 * wnrm[:, 1]
                    amb = np.array([0.38, 0.40, 0.44], dtype=np.float32)[None, :] * (1 - hemi[:, None]) + np.array([0.62, 0.68, 0.76], dtype=np.float32)[None, :] * hemi[:, None]

                    vdir = eye_arr[None, :] - wpos
                    vdir /= np.maximum(1e-6, np.linalg.norm(vdir, axis=1, keepdims=True))
                    hdir = sun_dir[None, :] + vdir
                    hdir /= np.maximum(1e-6, np.linalg.norm(hdir, axis=1, keepdims=True))
                    ndoth = np.maximum(0.0, np.sum(wnrm * hdir, axis=1))
                    shininess = np.clip((1.0 - rgh) * 72.0 + 4.0, 4.0, 72.0)
                    spec_str = (1.0 - rgh) * (0.28 + 0.62 * metal)
                    spec = (ndoth ** shininess) * spec_str

                    sun_col = np.array([1.05, 1.00, 0.94], dtype=np.float32)[None, :]
                    col = albedo * bump_fac * (amb * 0.65 + sun_col * ndotl[:, None] * 0.85) + spec[:, None] * sun_col + emis_col[None, :]

                col = np.clip(col, 0.0, 1.0)
                if is_trans_pass:
                    dst = img[by0 + ys_v, bx0 + xs_v]
                    img[by0 + ys_v, bx0 + xs_v] = col * alpha + dst * (1.0 - alpha)
                else:
                    img[by0 + ys_v, bx0 + xs_v] = col
                    zbuf[by0 + ys_v, bx0 + xs_v] = z[ys_v, xs_v]

    # Ink outlines (rendered before or with depth test)
    lx, ly, lz, _, lw = project_pts(lines.reshape(-1, 3), vp, W, H)
    lx = lx.reshape(N_LINE, 2); ly = ly.reshape(N_LINE, 2); lz = lz.reshape(N_LINE, 2); lw = lw.reshape(N_LINE, 2)
    ink_col = np.array([0.07, 0.07, 0.08], dtype=np.float32)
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
        vis = pz <= zbuf[py, px] + 0.00004
        if np.any(vis):
            px, py = px[vis], py[vis]
            img[py, px] = img[py, px] * 0.30 + ink_col * 0.70

    out_u8 = np.clip(np.power(np.clip(img, 0.0, 1.0), 1.0 / 1.25) * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(out_u8, "RGB")

s1 = load_scene(j1, b1)
s2 = load_scene(j2, b2)

# Main 3/4 hero shot of banking Fighter Jet + dropping firing Missile
hero = render_scene(s1, 1280, 720, eye=(-15.8, 5.4, -12.0), target=(-0.2, 0.0, 0.0), fov=39.0, bg_mode="sky")

# Inset close-up of Air-to-Ground Missile seeker, warning bands & cruciform fins
inset = render_scene(s2, 410, 232, eye=(-2.45, 0.72, -2.95), target=(0.0, 0.0, 0.12), fov=36.0, bg_mode="studio")

hero.paste(inset, (1280 - 410 - 18, 18))
draw = ImageDraw.Draw(hero)
draw.rectangle([1280 - 410 - 19, 17, 1280 - 18, 18 + 232], outline=(30, 34, 40), width=2)
draw.text((22, 18), "STEALTH FIGHTER JET + DROPPING AGM MISSILE - 3/4 HERO", fill=(20, 24, 30))
draw.text((1280 - 410 - 10, 24), "MISSILE CLOSE-UP (AGM-78X)", fill=(25, 28, 34))

hero.save(out_png)
print(f"Saved {out_png} ({hero.size[0]}x{hero.size[1]})")
`;

  const res = spawnSync("python3", ["-c", pyCode, j1, b1, j2, b2, outPng], {
    stdio: "inherit",
  });

  for (const p of [j1, b1, j2, b2]) {
    try { fs.unlinkSync(p); } catch {}
  }

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

main();
