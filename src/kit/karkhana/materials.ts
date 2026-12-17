// Shared procedural textures, materials, and ink-outline helpers for src/kit/karkhana
import * as THREE from "three";

export const KARKHANA_PALETTE = {
  ink: "#111111",
  tinLight: "#7E8788",
  tinDark: "#5D6568",
  steelBeam: "#2B3136",
  paverBrown: "#8C6F52",
  paverTan: "#A68A6B",
  paverJoint: "#4A3B2C",
  yardDirt: "#4A4137",
  tarpBlue: "#1E66BD",
  cabinTeal: "#3E7E94",
  cabinPink: "#D69BB8",
  marbleLight: "#ECEFF1",
  marbleVein: "#9AA5AE",
  woodPine: "#C79A63",
  woodDark: "#4B3222",
  leatherBrown: "#5C331E",
  foamMint: "#84D3B2",
  foamWhite: "#F1F5F9",
  foamBlue: "#60A5FA",
  foamPurple: "#A78BFA",
  rickshawRed: "#C81E1E",
  brickRed: "#8A4232",
  nightSky: "#0A0F18",
} as const;

export function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

export function toTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function addKitMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null,
  pos: readonly [number, number, number] = [0, 0, 0],
  rot: readonly [number, number, number] = [0, 0, 0],
  scale: readonly [number, number, number] = [1, 1, 1],
  cast = true,
  recv = true,
  edgeThreshold = 28
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = cast;
  mesh.receiveShadow = recv;
  if (inkLine) {
    const edges = new THREE.EdgesGeometry(geo, edgeThreshold);
    const lines = new THREE.LineSegments(edges, inkLine);
    lines.raycast = () => {};
    mesh.add(lines);
  }
  parent.add(mesh);
  return mesh;
}

/** 1024x1024 Interlocking brown-tan zigzag concrete paver blocks with mortar & sawdust dust */
export function createZigzagPaverTextures(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const S = 1024;
  const [cCol, gCol] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);
  const rng = makeRng(4411);

  gCol.fillStyle = KARKHANA_PALETTE.paverJoint;
  gCol.fillRect(0, 0, S, S);
  gBmp.fillStyle = "#282828";
  gBmp.fillRect(0, 0, S, S);
  gRgh.fillStyle = "#E0E0E0";
  gRgh.fillRect(0, 0, S, S);

  const cols = 8;
  const rows = 16;
  const bw = S / cols;
  const bh = S / rows;

  const palette = ["#8E7155", "#A28567", "#7D634A", "#9B7E60", "#AD9172", "#755C45"];

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const zig = (r % 2 === 0 ? 1 : -1) * (bw * 0.22);
      const x0 = c * bw + (r % 2 === 0 ? 0 : bw * 0.5);
      const y0 = r * bh;
      const base = palette[Math.floor(rng() * palette.length)];
      const rghVal = Math.floor(175 + rng() * 65);

      const drawZigPoly = (ctx: CanvasRenderingContext2D, inset: number) => {
        ctx.beginPath();
        ctx.moveTo(x0 + inset, y0 + inset);
        ctx.lineTo(x0 + bw * 0.5, y0 + zig * 0.35 + inset);
        ctx.lineTo(x0 + bw - inset, y0 + inset);
        ctx.lineTo(x0 + bw - inset + zig * 0.28, y0 + bh * 0.5);
        ctx.lineTo(x0 + bw - inset, y0 + bh - inset);
        ctx.lineTo(x0 + bw * 0.5, y0 + bh + zig * 0.35 - inset);
        ctx.lineTo(x0 + inset, y0 + bh - inset);
        ctx.lineTo(x0 + inset + zig * 0.28, y0 + bh * 0.5);
        ctx.closePath();
        ctx.fill();
      };

      gCol.fillStyle = base;
      drawZigPoly(gCol, 3.5);
      gBmp.fillStyle = `rgb(${210 + Math.floor(rng() * 35)},${210 + Math.floor(rng() * 35)},${210 + Math.floor(rng() * 35)})`;
      drawZigPoly(gBmp, 4);
      gRgh.fillStyle = `rgb(${rghVal},${rghVal},${rghVal})`;
      drawZigPoly(gRgh, 3.5);
    }
  }

  // Sawdust & concrete grit speckles
  for (let i = 0; i < 4200; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const sz = 1 + rng() * 3.2;
    gCol.fillStyle = rng() > 0.35 ? "rgba(218, 188, 132, 0.22)" : "rgba(42, 34, 26, 0.25)";
    gCol.fillRect(x, y, sz, sz);
  }

  return {
    map: toTex(cCol, true, 4, 4),
    bump: toTex(cBmp, false, 4, 4),
    roughness: toTex(cRgh, false, 4, 4),
  };
}

/** 512x512 Corrugated galvanized metal wall/roof texture */
export function createCorrugatedTinTextures(repeatX = 4, repeatY = 2): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const S = 512;
  const [cCol, gCol] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const rng = makeRng(8821);

  const ribs = 24;
  const rw = S / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = gCol.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, "#5D6568");
    grad.addColorStop(0.35, "#879192");
    grad.addColorStop(0.65, "#747D7E");
    grad.addColorStop(1, "#535B5E");
    gCol.fillStyle = grad;
    gCol.fillRect(x, 0, rw + 1, S);

    const bGrad = gBmp.createLinearGradient(x, 0, x + rw, 0);
    bGrad.addColorStop(0, "#404040");
    bGrad.addColorStop(0.5, "#F0F0F0");
    bGrad.addColorStop(1, "#404040");
    gBmp.fillStyle = bGrad;
    gBmp.fillRect(x, 0, rw + 1, S);
  }

  // Subtle rust streaks & galvanized zinc mottling
  for (let i = 0; i < 65; i++) {
    const rx = rng() * S;
    const ry = rng() * S;
    gCol.fillStyle = rng() > 0.4 ? "rgba(115, 72, 46, 0.16)" : "rgba(215, 224, 226, 0.12)";
    gCol.fillRect(rx, ry, 2 + rng() * 14, 10 + rng() * 65);
  }

  return {
    map: toTex(cCol, true, repeatX, repeatY),
    bump: toTex(cBmp, false, repeatX, repeatY),
  };
}

/** Procedural wood plank texture for unfinished frames, benches & desks */
export function createWoodTexture(baseHex: string = KARKHANA_PALETTE.woodPine, grainHex = "#8E6334"): THREE.CanvasTexture {
  const S = 256;
  const [c, g] = makeCanvas(S, S);
  const rng = makeRng(2107);
  g.fillStyle = baseHex;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = grainHex;
  for (let i = 0; i < 42; i++) {
    g.globalAlpha = 0.14 + rng() * 0.2;
    g.lineWidth = 1 + rng() * 2.5;
    const y = rng() * S;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(S * 0.33, y + (rng() - 0.5) * 14, S * 0.66, y + (rng() - 0.5) * 14, S, y + (rng() - 0.5) * 8);
    g.stroke();
  }
  g.globalAlpha = 1;
  return toTex(c, true, 1, 1);
}

/** White/grey veined marble floor tiles for Manager's Office */
export function createMarbleTileTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const rng = makeRng(9931);
  g.fillStyle = KARKHANA_PALETTE.marbleLight;
  g.fillRect(0, 0, S, S);

  // Subtle grey marble veins
  g.strokeStyle = KARKHANA_PALETTE.marbleVein;
  for (let v = 0; v < 26; v++) {
    g.globalAlpha = 0.16 + rng() * 0.22;
    g.lineWidth = 1 + rng() * 2.5;
    let x = rng() * S;
    let y = rng() * S;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng() - 0.5) * 90;
      y += (rng() - 0.5) * 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;

  // Tile grout grid (4x4)
  g.strokeStyle = "#B0BAC2";
  g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    const p = (i * S) / 4;
    g.beginPath();
    g.moveTo(p, 0);
    g.lineTo(p, S);
    g.stroke();
    g.beginPath();
    g.moveTo(0, p);
    g.lineTo(S, p);
    g.stroke();
  }
  return toTex(c, true, 2, 2);
}

/** Weathered red brick wall texture for adjacent neighborhood houses */
export function createBrickTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const rng = makeRng(5519);
  g.fillStyle = "#6E655B"; // mortar
  g.fillRect(0, 0, S, S);

  const rows = 12;
  const cols = 6;
  const bh = S / rows;
  const bw = S / cols;
  const reds = ["#8E4332", "#7C3829", "#9B4D3B", "#6D3327", "#A45944"];
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      g.fillStyle = reds[Math.floor(rng() * reds.length)];
      g.fillRect(col * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  // Damp weathering stains
  for (let i = 0; i < 40; i++) {
    g.fillStyle = "rgba(35, 28, 24, 0.16)";
    g.fillRect(rng() * S, rng() * S, 8 + rng() * 34, 14 + rng() * 55);
  }
  return toTex(c, true, 3, 2);
}

/** Dusty concrete & dirt yard texture */
export function createYardGroundTexture(): THREE.CanvasTexture {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const rng = makeRng(7123);
  g.fillStyle = KARKHANA_PALETTE.yardDirt;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 3500; i++) {
    g.fillStyle = rng() > 0.5 ? "rgba(96, 84, 68, 0.28)" : "rgba(34, 29, 24, 0.26)";
    g.fillRect(rng() * S, rng() * S, 2 + rng() * 6, 2 + rng() * 6);
  }
  return toTex(c, true, 6, 6);
}
