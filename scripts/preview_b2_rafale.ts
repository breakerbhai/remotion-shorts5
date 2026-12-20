/**
 * Pure-TS Canvas2D Shim + NumPy/Pillow PBR Software Rasterizer for B-2 Spirit & Dassault Rafale (IAF).
 * Safe on mobile hardware (zero headless Chromium / zero Remotion render).
 * Outputs 6 x 1080x1080 PNG snapshots into `previews/`:
 *   - previews/b2_hero_34.png
 *   - previews/b2_top.png
 *   - previews/b2_rear_exhaust.png
 *   - previews/rafale_hero_34.png
 *   - previews/rafale_top.png
 *   - previews/rafale_rear_afterburner.png
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import * as THREE from "three";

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
  }
  sample(x: number, y: number): RGBA {
    if (this.stops.length === 0) return [0, 0, 0, 255];
    const sorted = [...this.stops].sort((a, b) => a.offset - b.offset);
    let t = 0;
    if (this.kind === "linear") {
      const dx = this.p2 - this.p0;
      const dy = this.p3 - this.p1;
      const len2 = dx * dx + dy * dy;
      t = len2 > 1e-6 ? ((x - this.p0) * dx + (y - this.p1) * dy) / len2 : 0;
    } else {
      const dist = Math.hypot(x - this.p3, y - this.p4);
      const span = Math.max(1e-6, this.p5 - this.p2);
      t = (dist - this.p2) / span;
    }
    t = Math.max(0, Math.min(1, t));
    if (t <= sorted[0].offset) return sorted[0].color;
    const last = sorted[sorted.length - 1];
    if (t >= last.offset) return last.color;
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (t >= a.offset && t <= b.offset) {
        const u = (t - a.offset) / Math.max(1e-6, b.offset - a.offset);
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

interface CtxState {
  mat: [number, number, number, number, number, number];
  globalAlpha: number;
  globalCompositeOperation: string;
  fillStyle: string | MiniGradient;
  strokeStyle: string | MiniGradient;
  lineWidth: number;
  lineJoin: string;
}

class MiniContext2D {
  state: CtxState = {
    mat: [1, 0, 0, 1, 0, 0],
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    lineJoin: "miter",
  };
  stack: CtxState[] = [];
  subpaths: Array<Array<[number, number]>> = [];
  cur: Array<[number, number]> = [];
  constructor(public canvas: MiniCanvas) {}

  get globalAlpha() { return this.state.globalAlpha; }
  set globalAlpha(v: number) { this.state.globalAlpha = v; }
  get globalCompositeOperation() { return this.state.globalCompositeOperation; }
  set globalCompositeOperation(v: string) { this.state.globalCompositeOperation = v; }
  get fillStyle() { return this.state.fillStyle; }
  set fillStyle(v: string | MiniGradient) { this.state.fillStyle = v; }
  get strokeStyle() { return this.state.strokeStyle; }
  set strokeStyle(v: string | MiniGradient) { this.state.strokeStyle = v; }
  get lineWidth() { return this.state.lineWidth; }
  set lineWidth(v: number) { this.state.lineWidth = v; }
  get lineJoin() { return this.state.lineJoin; }
  set lineJoin(v: string) { this.state.lineJoin = v; }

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
    if (this.state.globalCompositeOperation === "destination-out") {
      d[idx + 3] = Math.max(0, Math.round(d[idx + 3] * (1 - a)));
      return;
    }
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

import { createB2Bomber, updateB2Bomber } from "../src/kit/military/b2Bomber";
import { createRafaleJet, updateRafaleJet } from "../src/kit/military/rafaleJet";

interface ExportMesh {
  triOffset: number;
  triCount: number;
  color: [number, number, number];
  emissive: [number, number, number];
  emissiveIntensity: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  sheenColor: [number, number, number];
  transparent: boolean;
  additive: boolean;
  opacity: number;
  doubleSide: boolean;
  unlit: boolean;
  mapId: number;
  bumpMapId: number;
  roughnessMapId: number;
}

interface ExportTexture {
  id: number;
  width: number;
  height: number;
  repeat: [number, number];
  clampEdge: boolean;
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
      clampEdge: t.wrapS === THREE.ClampToEdgeWrapping,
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
    if (!(obj instanceof THREE.Mesh)) return;
    const geo = obj.geometry;
    const posAttr = geo.getAttribute("position");
    if (!posAttr) return;
    const normAttr = geo.getAttribute("normal");
    const uvAttr = geo.getAttribute("uv");
    const indexAttr = geo.getIndex();
    normalMat.getNormalMatrix(obj.matrixWorld);

    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const std = mat as THREE.MeshStandardMaterial;
    const phys = mat as THREE.MeshPhysicalMaterial;
    const basic = mat as THREE.MeshBasicMaterial;
    const isStd = Boolean(std && std.isMeshStandardMaterial);
    const isPhys = Boolean(phys && phys.isMeshPhysicalMaterial);

    const colorCol = std?.color ?? basic?.color ?? new THREE.Color(1, 1, 1);
    const emissiveCol = isStd && std.emissive ? std.emissive : new THREE.Color(0, 0, 0);
    const sheenCol = isPhys && phys.sheenColor ? phys.sheenColor : new THREE.Color(0, 0, 0);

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
    meshes.push({
      triOffset,
      triCount,
      color: [colorCol.r, colorCol.g, colorCol.b],
      emissive: [emissiveCol.r, emissiveCol.g, emissiveCol.b],
      emissiveIntensity: isStd || isPhys ? (std.emissiveIntensity ?? 1) : 0,
      roughness: isStd || isPhys ? (std.roughness ?? 0.8) : 1.0,
      metalness: isStd || isPhys ? (std.metalness ?? 0.25) : 0.0,
      clearcoat: isPhys ? (phys.clearcoat ?? 0) : 0,
      sheenColor: [sheenCol.r, sheenCol.g, sheenCol.b],
      transparent: Boolean(mat.transparent),
      additive: mat.blending === THREE.AdditiveBlending,
      opacity: mat.opacity ?? 1.0,
      doubleSide: mat.side === THREE.DoubleSide,
      unlit: Boolean(basic.isMeshBasicMaterial),
      mapId: registerTexture(std?.map ?? basic?.map),
      bumpMapId: registerTexture(isStd ? std.bumpMap : null),
      roughnessMapId: registerTexture(isStd ? std.roughnessMap : null),
    });
  });

  const posBuf = Buffer.from(new Float32Array(posChunks).buffer);
  const normBuf = Buffer.from(new Float32Array(normChunks).buffer);
  const uvBuf = Buffer.from(new Float32Array(uvChunks).buffer);

  return {
    meta: {
      triCount: posChunks.length / 9,
      meshes,
      textures: texList,
      offsets: {
        posBytes: texByteCursor,
        normBytes: texByteCursor + posBuf.byteLength,
        uvBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength,
      },
    },
    bin: Buffer.concat([...texBuffers, posBuf, normBuf, uvBuf]),
  };
}

function main() {
  const prevDir = path.resolve(process.cwd(), "previews");
  fs.mkdirSync(prevDir, { recursive: true });

  // 1. B-2 Spirit Stealth Bomber (flying = true, subtle bank on hero shot)
  const b2Hero = createB2Bomber({ flying: true, showContrails: true });
  updateB2Bomber(b2Hero, 0.04, { flying: true, bank: -0.14, pitch: 0.04 });

  const b2Flat = createB2Bomber({ flying: true, showContrails: false });
  updateB2Bomber(b2Flat, 0.04, { flying: true, bank: 0, pitch: 0 });

  // 2. Dassault Rafale IAF (hero/top clean, rear with afterburner + tricolorSmoke)
  const rafClean = createRafaleJet({ afterburner: 0.55, tricolorSmoke: false });
  updateRafaleJet(rafClean, 0.04, { afterburner: 0.55, tricolorSmoke: false, bank: 0.14, pitch: 0.04 });

  const rafTop = createRafaleJet({ afterburner: 0.4, tricolorSmoke: false });
  updateRafaleJet(rafTop, 0.04, { afterburner: 0.4, tricolorSmoke: false, bank: 0, pitch: 0 });

  const rafBurner = createRafaleJet({ afterburner: 1.15, tricolorSmoke: true });
  updateRafaleJet(rafBurner, 0.04, { afterburner: 1.15, tricolorSmoke: true, bank: -0.12, pitch: 0.05 });

  const scenes = [
    { name: "b2_hero", data: serializeScene(b2Hero) },
    { name: "b2_flat", data: serializeScene(b2Flat) },
    { name: "raf_clean", data: serializeScene(rafClean) },
    { name: "raf_top", data: serializeScene(rafTop) },
    { name: "raf_burner", data: serializeScene(rafBurner) },
  ];

  const tmpFiles: string[] = [];
  const sceneMap: Record<string, [string, string]> = {};
  for (const s of scenes) {
    const jp = path.join(prevDir, `_tmp_${s.name}.json`);
    const bp = path.join(prevDir, `_tmp_${s.name}.bin`);
    fs.writeFileSync(jp, JSON.stringify(s.data.meta));
    fs.writeFileSync(bp, s.data.bin);
    tmpFiles.push(jp, bp);
    sceneMap[s.name] = [jp, bp];
  }

  const pyCode = `
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw

cfg = json.loads(sys.argv[1])
prev_dir = sys.argv[2]

def load_scene(jp, bp):
    with open(jp) as f: meta = json.load(f)
    with open(bp, "rb") as f: raw = f.read()
    N_TRI = meta["triCount"]
    off = meta["offsets"]
    textures = []
    for t in meta["textures"]:
        arr = np.frombuffer(raw, dtype=np.uint8, count=t["byteLength"], offset=t["byteOffset"]).reshape(t["height"], t["width"], 4)
        textures.append((arr.astype(np.float32) / 255.0, t["repeat"][0], t["repeat"][1], t["width"], t["height"], t["clampEdge"]))
    pos = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 9, offset=off["posBytes"]).reshape(N_TRI, 3, 3)
    nrm = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 9, offset=off["normBytes"]).reshape(N_TRI, 3, 3)
    uvs = np.frombuffer(raw, dtype=np.float32, count=N_TRI * 6, offset=off["uvBytes"]).reshape(N_TRI, 3, 2)
    return meta, textures, pos, nrm, uvs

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

def render_shot(scene_data, W, H, eye, target, fov, up=(0.0, 1.0, 0.0), rim_hex=(0.66, 0.78, 1.0), title=""):
    meta, textures, pos, nrm, uvs = scene_data
    N_TRI = meta["triCount"]
    eye_arr = np.array(eye, dtype=np.float32)

    # Strong studio key + cool rim directional light from behind/above
    key_dir = np.array([-0.55, 0.85, -0.45], dtype=np.float32); key_dir /= np.linalg.norm(key_dir)
    rim_dir = np.array([0.18, 0.68, 0.72], dtype=np.float32); rim_dir /= np.linalg.norm(rim_dir)
    rim_col = np.array(rim_hex, dtype=np.float32)

    view = look_at(eye, target, up)
    proj = perspective(fov, W / H, 0.1, 80.0)
    vp = proj @ view

    # Neutral dark slate radar-sky backdrop (#121820) with subtle atmospheric radial glow
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = (xx / W - 0.5) * 2.0
    dy = (yy / H - 0.5) * 2.0
    rad = np.sqrt(dx * dx + dy * dy)
    base_bg = np.array([18.0/255.0, 24.0/255.0, 32.0/255.0], dtype=np.float32)
    glow_bg = np.array([34.0/255.0, 46.0/255.0, 62.0/255.0], dtype=np.float32)
    gmask = np.clip(1.0 - rad * 0.78, 0.0, 1.0)[..., None]
    img = base_bg[None, None, :] * (1.0 - gmask * 0.55) + glow_bg[None, None, :] * (gmask * 0.55)

    zbuf = np.full((H, W), 1e9, dtype=np.float32)

    vx, vy, vz, vinvw, vw = project_pts(pos.reshape(-1, 3), vp, W, H)
    vx = vx.reshape(N_TRI, 3); vy = vy.reshape(N_TRI, 3); vz = vz.reshape(N_TRI, 3)
    vinvw = vinvw.reshape(N_TRI, 3); vw = vw.reshape(N_TRI, 3)

    def sample_tex(tid, u_arr, v_arr):
        arr, rx, ry, tw, th, clamp_edge = textures[tid]
        if clamp_edge:
            uu = np.clip(u_arr * rx, 0.0, 1.0)
            vv = 1.0 - np.clip(v_arr * ry, 0.0, 1.0)
        else:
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
            clearcoat = m["clearcoat"]
            sheen_col = np.array(m["sheenColor"], dtype=np.float32)
            map_id = m["mapId"]; bmp_id = m["bumpMapId"]; rgh_id = m["roughnessMapId"]
            unlit = m["unlit"]; alpha_mat = m["opacity"]; additive = m["additive"]

            for i in range(o, o + c):
                if vw[i, 0] <= 0.05 or vw[i, 1] <= 0.05 or vw[i, 2] <= 0.05:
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
                tex_alpha = np.ones(wpos.shape[0], dtype=np.float32)
                if map_id >= 0:
                    samp = sample_tex(map_id, wuv[:, 0], wuv[:, 1])
                    albedo *= samp[:, :3]
                    tex_alpha = samp[:, 3]

                eff_alpha = tex_alpha * alpha_mat
                if not is_trans_pass and map_id >= 0:
                    pass

                if unlit:
                    col = albedo
                else:
                    rgh = np.full(wpos.shape[0], rough, dtype=np.float32)
                    if rgh_id >= 0:
                        rgh *= sample_tex(rgh_id, wuv[:, 0], wuv[:, 1])[:, 0]
                    bump_fac = 1.0
                    if bmp_id >= 0:
                        bv = sample_tex(bmp_id, wuv[:, 0], wuv[:, 1])[:, 0:1]
                        bump_fac = 0.85 + 0.30 * bv

                    vdir = eye_arr[None, :] - wpos
                    vdir /= np.maximum(1e-6, np.linalg.norm(vdir, axis=1, keepdims=True))
                    ndotv = np.maximum(0.0, np.sum(wnrm * vdir, axis=1))

                    # Key + Rim directional + Hemisphere ambient
                    ndotl_key = np.maximum(0.0, np.sum(wnrm * key_dir[None, :], axis=1))
                    ndotl_rim = np.maximum(0.0, np.sum(wnrm * rim_dir[None, :], axis=1))
                    hemi = 0.5 + 0.5 * wnrm[:, 1]
                    amb = (
                        np.array([0.24, 0.28, 0.34], dtype=np.float32)[None, :] * (1 - hemi[:, None])
                        + np.array([0.48, 0.55, 0.66], dtype=np.float32)[None, :] * hemi[:, None]
                    )

                    # Key specular + Rim directional specular + Grazing Fresnel rim
                    h_key = key_dir[None, :] + vdir
                    h_key /= np.maximum(1e-6, np.linalg.norm(h_key, axis=1, keepdims=True))
                    h_rim = rim_dir[None, :] + vdir
                    h_rim /= np.maximum(1e-6, np.linalg.norm(h_rim, axis=1, keepdims=True))

                    shininess = np.clip((1.0 - rgh) * 84.0 + 6.0, 6.0, 84.0)
                    spec_str = (1.0 - rgh) * (0.20 + 0.52 * metal) + clearcoat * 0.45
                    spec_key = (np.maximum(0.0, np.sum(wnrm * h_key, axis=1)) ** shininess) * spec_str
                    spec_rim = (np.maximum(0.0, np.sum(wnrm * h_rim, axis=1)) ** (shininess * 0.6)) * (spec_str * 1.25)
                    fresnel = ((1.0 - ndotv) ** 3.2) * (0.16 + 0.28 * (1.0 - rgh) + 0.42 * clearcoat)

                    diff_light = amb * 0.58 + np.array([1.0, 0.96, 0.92], dtype=np.float32)[None, :] * ndotl_key[:, None] * 0.80 + rim_col[None, :] * ndotl_rim[:, None] * 0.85
                    spec_light = spec_key[:, None] * np.array([1.0, 0.97, 0.94], dtype=np.float32)[None, :] + (spec_rim[:, None] + fresnel[:, None]) * rim_col[None, :]
                    sheen_add = sheen_col[None, :] * ((1.0 - ndotv) ** 1.4)[:, None] * 1.3
                    col = albedo * bump_fac * diff_light + spec_light + sheen_add + emis_col[None, :]

                col = np.clip(col, 0.0, 1.0)
                if is_trans_pass:
                    dst = img[by0 + ys_v, bx0 + xs_v]
                    if additive:
                        img[by0 + ys_v, bx0 + xs_v] = np.clip(dst + col * eff_alpha[:, None], 0.0, 1.0)
                    else:
                        img[by0 + ys_v, bx0 + xs_v] = col * eff_alpha[:, None] + dst * (1.0 - eff_alpha[:, None])
                else:
                    img[by0 + ys_v, bx0 + xs_v] = col
                    zbuf[by0 + ys_v, bx0 + xs_v] = z[ys_v, xs_v]

    out_u8 = np.clip(np.power(np.clip(img, 0.0, 1.0), 1.0 / 1.18) * 255.0, 0, 255).astype(np.uint8)
    pil = Image.fromarray(out_u8, "RGB")
    if title:
        draw = ImageDraw.Draw(pil)
        draw.text((24, 22), title, fill=(168, 200, 255))
    return pil

loaded = {k: load_scene(v[0], v[1]) for k, v in cfg.items()}

shots = [
    ("b2_hero_34.png", loaded["b2_hero"], (-4.35, 2.25, -4.15), (0.0, 0.04, 0.05), 42.0, (0.0, 1.0, 0.0), (0.66, 0.78, 1.0), "B-2 SPIRIT · FRONT-LEFT 3/4 HERO"),
    ("b2_top.png", loaded["b2_flat"], (0.0, 7.2, 0.001), (0.0, 0.0, 0.0), 44.0, (0.0, 0.0, -1.0), (0.66, 0.78, 1.0), "B-2 SPIRIT · TOP PLANFORM (5.2 x 2.1)"),
    ("b2_rear_exhaust.png", loaded["b2_flat"], (3.45, 1.85, 3.95), (0.0, 0.06, 0.12), 42.0, (0.0, 1.0, 0.0), (0.66, 0.78, 1.0), "B-2 SPIRIT · REAR EXHAUST TRENCHES"),
    ("rafale_hero_34.png", loaded["raf_clean"], (2.95, 1.25, -3.15), (0.0, 0.05, 0.0), 40.0, (0.0, 1.0, 0.0), (0.88, 0.93, 1.0), "DASSAULT RAFALE (IAF) · FRONT-RIGHT 3/4 HERO"),
    ("rafale_top.png", loaded["raf_top"], (0.0, 4.8, 0.001), (0.0, 0.0, 0.0), 42.0, (0.0, 0.0, -1.0), (0.88, 0.93, 1.0), "DASSAULT RAFALE (IAF) · TOP PLANFORM (ROUNDELS)"),
    ("rafale_rear_afterburner.png", loaded["raf_burner"], (-2.75, 1.35, 3.45), (0.0, 0.05, 0.55), 42.0, (0.0, 1.0, 0.0), (0.88, 0.93, 1.0), "DASSAULT RAFALE (IAF) · AFTERBURNER + TRICOLOR SMOKE"),
]

for fname, sc, eye, tgt, fov, up, rim, title in shots:
    out_path = f"{prev_dir}/{fname}"
    im = render_shot(sc, 1080, 1080, eye, tgt, fov, up, rim, title)
    im.save(out_path)
    print(f"Saved {out_path} (1080x1080)")
`;

  const res = spawnSync("python3", ["-c", pyCode, JSON.stringify(sceneMap), prevDir], {
    stdio: "inherit",
  });

  for (const p of tmpFiles) {
    try { fs.unlinkSync(p); } catch {}
  }

  for (const s of [b2Hero, b2Flat, rafClean, rafTop, rafBurner]) {
    s.userData.b2Controller?.dispose?.();
    s.userData.rafaleController?.dispose?.();
  }

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

main();
