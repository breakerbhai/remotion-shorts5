/**
 * Pure-code 360° preview renderer for `src/kit/karkhana` (`createKarkhana`).
 * Renders a 1280x720 4-panel contact sheet to `out/karkhana_360_preview.png`:
 *   1. Top-Left: Exterior night view (e-rickshaw, bikes, brick walls, open bay)
 *   2. Top-Right: Inside workshop looking toward front entrance & blue tarp
 *   3. Bottom-Left: Inside workshop looking toward back wall, sofas, sewing machine & loft
 *   4. Bottom-Right: Inside Manager's Office cabin (desk, chairs, catalogue wall, teal almirah)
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

interface CtxState {
  mat: [number, number, number, number, number, number];
  globalAlpha: number;
  fillStyle: string | MiniGradient;
  strokeStyle: string | MiniGradient;
  lineWidth: number;
}

class MiniContext2D {
  state: CtxState = {
    mat: [1, 0, 0, 1, 0, 0],
    globalAlpha: 1,
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
  };
  stack: CtxState[] = [];
  subpaths: Array<Array<[number, number]>> = [];
  cur: Array<[number, number]> = [];
  font = "16px sans-serif";
  textAlign = "left";
  textBaseline = "alphabetic";
  data: Uint8ClampedArray;

  constructor(public width: number, public height: number) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }
  get fillStyle() { return this.state.fillStyle; }
  set fillStyle(v: string | MiniGradient) { this.state.fillStyle = v; }
  get strokeStyle() { return this.state.strokeStyle; }
  set strokeStyle(v: string | MiniGradient) { this.state.strokeStyle = v; }
  get lineWidth() { return this.state.lineWidth; }
  set lineWidth(v: number) { this.state.lineWidth = v; }
  get globalAlpha() { return this.state.globalAlpha; }
  set globalAlpha(v: number) { this.state.globalAlpha = v; }

  save() {
    this.stack.push({ ...this.state, mat: [...this.state.mat] as CtxState["mat"] });
  }
  restore() {
    const prev = this.stack.pop();
    if (prev) this.state = prev;
  }
  createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
    return new MiniGradient("linear", x0, y0, x1, y1);
  }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
    return new MiniGradient("radial", x0, y0, r0, x1, y1, r1);
  }
  private tx(x: number, y: number): [number, number] {
    const [a, b, c, d, e, f] = this.state.mat;
    return [a * x + c * y + e, b * x + d * y + f];
  }
  private samplePaint(paint: string | MiniGradient, x: number, y: number): RGBA {
    const base = typeof paint === "string" ? parseColor(paint) : paint.sample(x, y);
    return [base[0], base[1], base[2], Math.round(base[3] * this.state.globalAlpha)];
  }
  private blendPixel(ix: number, iy: number, rgba: RGBA) {
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    const a = rgba[3] / 255;
    if (a <= 0) return;
    const idx = (iy * this.width + ix) * 4;
    const inv = 1 - a;
    this.data[idx] = Math.round(rgba[0] * a + this.data[idx] * inv);
    this.data[idx + 1] = Math.round(rgba[1] * a + this.data[idx + 1] * inv);
    this.data[idx + 2] = Math.round(rgba[2] * a + this.data[idx + 2] * inv);
    this.data[idx + 3] = Math.round(Math.min(255, rgba[3] + this.data[idx + 3] * inv));
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const p0 = this.tx(x, y);
    const p1 = this.tx(x + w, y + h);
    const x0 = Math.max(0, Math.floor(Math.min(p0[0], p1[0])));
    const x1 = Math.min(this.width - 1, Math.ceil(Math.max(p0[0], p1[0])));
    const y0 = Math.max(0, Math.floor(Math.min(p0[1], p1[1])));
    const y1 = Math.min(this.height - 1, Math.ceil(Math.max(p0[1], p1[1])));
    const solid = typeof this.state.fillStyle === "string" ? this.samplePaint(this.state.fillStyle, 0, 0) : null;
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        this.blendPixel(px, py, solid ?? this.samplePaint(this.state.fillStyle, px, py));
      }
    }
  }
  strokeRect(x: number, y: number, w: number, h: number) {
    this.beginPath();
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
    this.stroke();
  }
  beginPath() {
    this.subpaths = [];
    this.cur = [];
  }
  moveTo(x: number, y: number) {
    if (this.cur.length) this.subpaths.push(this.cur);
    this.cur = [this.tx(x, y)];
  }
  lineTo(x: number, y: number) {
    if (!this.cur.length) this.cur = [this.tx(x, y)];
    else this.cur.push(this.tx(x, y));
  }
  bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number) {
    const p0 = this.cur[this.cur.length - 1] ?? this.tx(0, 0);
    const p1 = this.tx(cp1x, cp1y);
    const p2 = this.tx(cp2x, cp2y);
    const p3 = this.tx(x, y);
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      const mt = 1 - t;
      this.cur.push([
        mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
        mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
  }
  closePath() {
    if (this.cur.length >= 2) this.cur.push(this.cur[0]);
    if (this.cur.length) {
      this.subpaths.push(this.cur);
      this.cur = [];
    }
  }
  fill() {
    if (this.cur.length) {
      this.subpaths.push(this.cur);
      this.cur = [];
    }
    for (const poly of this.subpaths) {
      if (poly.length < 3) continue;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of poly) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      const x0 = Math.max(0, Math.floor(minX));
      const x1 = Math.min(this.width - 1, Math.ceil(maxX));
      const y0 = Math.max(0, Math.floor(minY));
      const y1 = Math.min(this.height - 1, Math.ceil(maxY));
      for (let py = y0; py <= y1; py++) {
        const ys = py + 0.5;
        const xs: number[] = [];
        for (let i = 0; i < poly.length - 1; i++) {
          const [ax, ay] = poly[i];
          const [bx, by] = poly[i + 1];
          if ((ay <= ys && by > ys) || (by <= ys && ay > ys)) {
            xs.push(ax + ((ys - ay) / (by - ay)) * (bx - ax));
          }
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const sx0 = Math.max(x0, Math.ceil(xs[k] - 0.5));
          const sx1 = Math.min(x1, Math.floor(xs[k + 1] - 0.5));
          for (let px = sx0; px <= sx1; px++) {
            this.blendPixel(px, py, this.samplePaint(this.state.fillStyle, px, py));
          }
        }
      }
    }
  }
  stroke() {
    if (this.cur.length) {
      this.subpaths.push(this.cur);
      this.cur = [];
    }
    const r = Math.max(0.5, this.state.lineWidth * 0.5);
    const ri = Math.ceil(r);
    for (const poly of this.subpaths) {
      for (let i = 0; i < poly.length - 1; i++) {
        const [x0, y0] = poly[i];
        const [x1, y1] = poly[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const rgba = this.samplePaint(this.state.strokeStyle, cx, cy);
          const ix = Math.round(cx);
          const iy = Math.round(cy);
          for (let dy = -ri; dy <= ri; dy++) {
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy <= r * r + 0.35) this.blendPixel(ix + dx, iy + dy, rgba);
            }
          }
        }
      }
    }
  }
  fillText(text: string, x: number, y: number) {
    // Simple block-bar glyph hint on procedural labels (signboards/badges)
    const [px, py] = this.tx(x, y);
    const col = this.samplePaint(this.state.fillStyle, px, py);
    const w = Math.min(180, text.length * 10);
    for (let dx = 0; dx < w; dx += 4) {
      for (let dy = -12; dy <= 0; dy += 3) {
        if ((dx + dy + text.charCodeAt((dx / 4) % text.length)) % 5 !== 0) {
          this.blendPixel(Math.round(px + dx), Math.round(py + dy), col);
        }
      }
    }
  }
}

class MiniCanvas {
  ctx: MiniContext2D;
  constructor(public width = 256, public height = 256) {
    this.ctx = new MiniContext2D(width, height);
  }
  getContext(kind: string) {
    if (kind === "2d") {
      if (this.ctx.width !== this.width || this.ctx.height !== this.height) {
        this.ctx = new MiniContext2D(this.width, this.height);
      }
      return this.ctx;
    }
    return null;
  }
}

(globalThis as unknown as { document: unknown }).document = {
  createElement: (tag: string) => (tag === "canvas" ? new MiniCanvas() : {}),
};

async function main() {
  const { createKarkhana } = await import("../src/kit/karkhana");

  const karkhana = createKarkhana({
    includeExterior: true,
    includeOfficeInterior: true,
    lightingMode: "night",
    inkOutlines: true,
  });
  karkhana.group.updateMatrixWorld(true);

  const outDir = path.resolve("out");
  fs.mkdirSync(outDir, { recursive: true });

  const texList: Array<{ width: number; height: number; repeat: [number, number]; byteOffset: number; byteLength: number }> = [];
  const texBuffers: Buffer[] = [];
  const texMap = new Map<THREE.Texture, number>();
  let texByteCursor = 0;

  const registerTexture = (tex: THREE.Texture | null | undefined): number => {
    if (!tex) return -1;
    const existing = texMap.get(tex);
    if (existing !== undefined) return existing;
    const img = tex.image as unknown as { width?: number; height?: number; ctx?: MiniContext2D };
    if (!img?.ctx) return -1;
    const raw = Buffer.from(img.ctx.data.buffer, img.ctx.data.byteOffset, img.ctx.data.byteLength);
    const id = texList.length;
    texList.push({
      width: img.width ?? img.ctx.width,
      height: img.height ?? img.ctx.height,
      repeat: [tex.repeat.x, tex.repeat.y],
      byteOffset: texByteCursor,
      byteLength: raw.byteLength,
    });
    texBuffers.push(raw);
    texByteCursor += raw.byteLength;
    texMap.set(tex, id);
    return id;
  };

  interface MeshEntry {
    triOffset: number;
    triCount: number;
    color: [number, number, number];
    roughness: number;
    metalness: number;
    transparent: boolean;
    opacity: number;
    sideMode: number;
    unlit: boolean;
    mapId: number;
    bumpMapId: number;
  }

  const meshes: MeshEntry[] = [];
  const posChunks: number[] = [];
  const normChunks: number[] = [];
  const uvChunks: number[] = [];
  const lineChunks: number[] = [];
  const pointLights: Array<{ pos: [number, number, number]; color: [number, number, number]; intensity: number; distance: number }> = [];

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  const nC = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  karkhana.group.traverse((obj) => {
    if (obj instanceof THREE.PointLight) {
      const wp = new THREE.Vector3();
      obj.getWorldPosition(wp);
      pointLights.push({
        pos: [wp.x, wp.y, wp.z],
        color: [obj.color.r, obj.color.g, obj.color.b],
        intensity: obj.intensity,
        distance: obj.distance || 14,
      });
    } else if (obj instanceof THREE.Mesh) {
      const geom = obj.geometry;
      const posAttr = geom.getAttribute("position");
      if (!posAttr) return;
      const normAttr = geom.getAttribute("normal");
      const uvAttr = geom.getAttribute("uv");
      const indexAttr = geom.getIndex();
      const mat = (Array.isArray(obj.material) ? obj.material[0] : obj.material) as THREE.Material;
      const std = mat as THREE.MeshStandardMaterial;
      const basic = mat as THREE.MeshBasicMaterial;
      const isStd = Boolean(std.isMeshStandardMaterial);
      const colorCol = (isStd ? std.color : basic.color) ?? new THREE.Color("#ffffff");

      normalMat.getNormalMatrix(obj.matrixWorld);
      const triOffset = posChunks.length / 9;
      const count = indexAttr ? indexAttr.count : posAttr.count;

      for (let i = 0; i + 2 < count; i += 3) {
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

      meshes.push({
        triOffset,
        triCount: posChunks.length / 9 - triOffset,
        color: [colorCol.r, colorCol.g, colorCol.b],
        roughness: isStd ? (std.roughness ?? 0.85) : 1.0,
        metalness: isStd ? (std.metalness ?? 0.05) : 0.0,
        transparent: Boolean(mat.transparent),
        opacity: mat.opacity ?? 1.0,
        sideMode: mat.side === THREE.DoubleSide ? 2 : mat.side === THREE.BackSide ? 1 : 0,
        unlit: Boolean(basic.isMeshBasicMaterial),
        mapId: registerTexture(std?.map ?? basic?.map),
        bumpMapId: registerTexture(isStd ? std.bumpMap : null),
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
    pointLights,
    textures: texList,
    offsets: {
      posBytes: texByteCursor,
      normBytes: texByteCursor + posBuf.byteLength,
      uvBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength,
      lineBytes: texByteCursor + posBuf.byteLength + normBuf.byteLength + uvBuf.byteLength,
    },
  };

  const jsonPath = path.join(outDir, "_karkhana_scene.json");
  const binPath = path.join(outDir, "_karkhana_scene.bin");
  const outPng = path.join(outDir, "karkhana_360_preview.png");

  fs.writeFileSync(jsonPath, JSON.stringify(meta));
  fs.writeFileSync(binPath, Buffer.concat([...texBuffers, posBuf, normBuf, uvBuf, lineBuf]));

  const pyCode = `
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw

jp, bp, out_png = sys.argv[1:4]
with open(jp) as f: meta = json.load(f)
with open(bp, "rb") as f: raw = f.read()

N_TRI = meta["triCount"]
N_LINE = meta["lineCount"]
off = meta["offsets"]
plights = meta["pointLights"]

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

l_pos = np.array([p["pos"] for p in plights], dtype=np.float32)
l_col = np.array([p["color"] for p in plights], dtype=np.float32)
l_int = np.array([p["intensity"] for p in plights], dtype=np.float32)
l_dst = np.array([p["distance"] for p in plights], dtype=np.float32)

def render_panel(eye, target, fov, label):
    W, H = 640, 360
    vp = perspective(fov, W / H, 0.2, 200.0) @ look_at(eye, target)
    img = np.zeros((H, W, 3), dtype=np.float32)
    zbuf = np.full((H, W), 1e9, dtype=np.float32)

    vx, vy, vz, vinvw, vw = project_pts(pos.reshape(-1, 3), vp, W, H)
    vx = vx.reshape(N_TRI, 3); vy = vy.reshape(N_TRI, 3); vz = vz.reshape(N_TRI, 3)
    vinvw = vinvw.reshape(N_TRI, 3); vw = vw.reshape(N_TRI, 3)

    for is_trans_pass, batch in ((False, opaque), (True, trans)):
        for m in batch:
            o, c = m["triOffset"], m["triCount"]
            if c == 0: continue
            base_col = np.array(m["color"], dtype=np.float32)
            map_id = m["mapId"]; bmp_id = m["bumpMapId"]
            unlit = m["unlit"]; alpha = m["opacity"]; side_mode = m["sideMode"]

            vw_s = vw[o:o+c]
            vx_s = vx[o:o+c]; vy_s = vy[o:o+c]
            area_s = (vx_s[:, 1] - vx_s[:, 0]) * (vy_s[:, 2] - vy_s[:, 0]) - (vx_s[:, 2] - vx_s[:, 0]) * (vy_s[:, 1] - vy_s[:, 0])
            ok = (vw_s[:, 0] > 0.2) & (vw_s[:, 1] > 0.2) & (vw_s[:, 2] > 0.2) & (np.abs(area_s) > 0.05)
            ok &= (np.maximum(np.maximum(vx_s[:, 0], vx_s[:, 1]), vx_s[:, 2]) >= 0)
            ok &= (np.minimum(np.minimum(vx_s[:, 0], vx_s[:, 1]), vx_s[:, 2]) < W)
            ok &= (np.maximum(np.maximum(vy_s[:, 0], vy_s[:, 1]), vy_s[:, 2]) >= 0)
            ok &= (np.minimum(np.minimum(vy_s[:, 0], vy_s[:, 1]), vy_s[:, 2]) < H)
            if side_mode == 0:
                ok &= (area_s < 0)
            elif side_mode == 1:
                ok &= (area_s > 0)

            for i in (np.where(ok)[0] + o):
                x0, x1, x2 = vx[i]; y0, y1, y2 = vy[i]
                area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
                bx0 = max(0, int(math.floor(min(x0, x1, x2)))); bx1 = min(W - 1, int(math.ceil(max(x0, x1, x2))))
                by0 = max(0, int(math.floor(min(y0, y1, y2)))); by1 = min(H - 1, int(math.ceil(max(y0, y1, y2))))
                if bx1 < bx0 or by1 < by0: continue

                px = np.arange(bx0, bx1 + 1, dtype=np.float32)[None, :] + 0.5
                py = np.arange(by0, by1 + 1, dtype=np.float32)[:, None] + 0.5
                w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area
                w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area
                w2 = 1.0 - w0 - w1
                mask = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
                if not np.any(mask): continue

                iw = w0 * vinvw[i, 0] + w1 * vinvw[i, 1] + w2 * vinvw[i, 2]
                z = w0 * vz[i, 0] + w1 * vz[i, 1] + w2 * vz[i, 2]
                sub_z = zbuf[by0:by1+1, bx0:bx1+1]
                vis = mask & (z < sub_z)
                if not np.any(vis): continue

                ys_v, xs_v = np.where(vis)
                pw0 = (w0[ys_v, xs_v] * vinvw[i, 0]) / iw[ys_v, xs_v]
                pw1 = (w1[ys_v, xs_v] * vinvw[i, 1]) / iw[ys_v, xs_v]
                pw2 = 1.0 - pw0 - pw1

                wpos = pw0[:, None] * pos[i, 0] + pw1[:, None] * pos[i, 1] + pw2[:, None] * pos[i, 2]
                wnrm = pw0[:, None] * nrm[i, 0] + pw1[:, None] * nrm[i, 1] + pw2[:, None] * nrm[i, 2]
                wnrm /= np.maximum(1e-6, np.linalg.norm(wnrm, axis=1, keepdims=True))
                if side_mode == 2 and area > 0: wnrm = -wnrm
                wuv = pw0[:, None] * uvs[i, 0] + pw1[:, None] * uvs[i, 1] + pw2[:, None] * uvs[i, 2]

                albedo = np.broadcast_to(base_col[None, :], (wpos.shape[0], 3)).copy()
                if map_id >= 0:
                    albedo *= sample_tex(map_id, wuv[:, 0], wuv[:, 1])[:, :3]

                if unlit:
                    col = albedo
                else:
                    bump_fac = 1.0
                    if bmp_id >= 0:
                        bv = sample_tex(bmp_id, wuv[:, 0], wuv[:, 1])[:, 0:1]
                        bump_fac = 0.85 + 0.30 * bv

                    # Ambient night moonlight + multi-PointLight illumination (LED bulbs + office tube)
                    light_accum = np.full((wpos.shape[0], 3), 0.20, dtype=np.float32)
                    light_accum[:, 2] += 0.06
                    for li in range(len(plights)):
                        dv = l_pos[li][None, :] - wpos
                        d2 = np.sum(dv * dv, axis=1)
                        dist = np.sqrt(d2) + 1e-4
                        att = np.clip(1.0 - dist / l_dst[li], 0.0, 1.0) ** 1.6
                        ndotl = np.maximum(0.18, np.sum(wnrm * (dv / dist[:, None]), axis=1))
                        light_accum += l_col[li][None, :] * (l_int[li] * 0.24 * att[:, None] * ndotl[:, None])

                    col = albedo * bump_fac * light_accum

                col = np.clip(col, 0.0, 1.0)
                if is_trans_pass:
                    dst = img[by0 + ys_v, bx0 + xs_v]
                    img[by0 + ys_v, bx0 + xs_v] = col * alpha + dst * (1.0 - alpha)
                else:
                    img[by0 + ys_v, bx0 + xs_v] = col
                    zbuf[by0 + ys_v, bx0 + xs_v] = z[ys_v, xs_v]

    lx, ly, lz, _, lw = project_pts(lines.reshape(-1, 3), vp, W, H)
    lx = lx.reshape(N_LINE, 2); ly = ly.reshape(N_LINE, 2); lz = lz.reshape(N_LINE, 2); lw = lw.reshape(N_LINE, 2)
    ink_col = np.array([0.07, 0.07, 0.07], dtype=np.float32)
    for i in range(N_LINE):
        if lw[i, 0] <= 0.2 or lw[i, 1] <= 0.2: continue
        x0, y0, z0 = lx[i, 0], ly[i, 0], lz[i, 0]
        x1, y1, z1 = lx[i, 1], ly[i, 1], lz[i, 1]
        if (x0 < -10 and x1 < -10) or (x0 > W + 10 and x1 > W + 10) or (y0 < -10 and y1 < -10) or (y0 > H + 10 and y1 > H + 10):
            continue
        steps = max(2, min(220, int(math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * 1.1))))
        ts = np.linspace(0.0, 1.0, steps, dtype=np.float32)
        px = np.round(x0 + (x1 - x0) * ts).astype(np.int32)
        py = np.round(y0 + (y1 - y0) * ts).astype(np.int32)
        pz = z0 + (z1 - z0) * ts
        inb = (px >= 0) & (px < W) & (py >= 0) & (py < H)
        px, py, pz = px[inb], py[inb], pz[inb]
        vis = pz <= zbuf[py, px] + 0.00004
        if np.any(vis):
            px, py = px[vis], py[vis]
            img[py, px] = img[py, px] * 0.45 + ink_col * 0.55

    u8 = np.clip(np.power(np.clip(img, 0.0, 1.0), 1.0 / 1.28) * 255.0, 0, 255).astype(np.uint8)
    pil = Image.fromarray(u8, "RGB")
    drw = ImageDraw.Draw(pil)
    drw.rectangle([8, 8, 460, 32], fill=(17, 17, 17))
    drw.text((14, 14), label, fill=(255, 235, 160))
    return pil

p1 = render_panel((0.6, 2.4, 15.2), (0.2, 1.5, 4.8), 52, "1. EXTERIOR NIGHT YARD (BIG BULL + BIKES + OPEN BAY)")
p2 = render_panel((-0.5, 2.1, -2.0), (0.3, 1.45, 7.6), 58, "2. WORKSHOP -> FRONT ENTRANCE & BLUE TARP")
p3 = render_panel((0.4, 2.15, 4.5), (-0.6, 1.45, -4.4), 60, "3. WORKSHOP -> BACK WALL, SOFAS, LOFT & OFFICE")
p4 = render_panel((2.42, 1.62, -3.12), (4.1, 1.15, -5.35), 58, "4. MANAGER OFFICE CABIN INTERIOR")

sheet = Image.new("RGB", (1280, 720), (17, 17, 17))
sheet.paste(p1, (0, 0))
sheet.paste(p2, (640, 0))
sheet.paste(p3, (0, 360))
sheet.paste(p4, (640, 360))
sheet.save(out_png)
print(f"Saved {out_png} ({sheet.size[0]}x{sheet.size[1]})")
`;

  const res = spawnSync("python3", ["-c", pyCode, jsonPath, binPath, outPng], {
    stdio: "inherit",
  });

  try { fs.unlinkSync(jsonPath); } catch {}
  try { fs.unlinkSync(binPath); } catch {}

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

main();
