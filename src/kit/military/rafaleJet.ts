// KIT · MILITARY · PROCEDURAL DASSAULT RAFALE FIGHTER JET (INDIAN AIR FORCE)
// Centered at (0,0,0) facing -Z: 3.2 length (-1.6 pitot nose to +1.6 exhaust), 2.4 wingspan (-1.2..+1.2).
// Features sculpted lofted fuselage + radome, beveled cropped delta wings (45° LE, forward-swept TE),
// close-coupled canards (±3°), tall vertical stabilizer with dorsal spine & tricolor IAF fin flash,
// twin cheek intakes, twin scorched-titanium petal nozzles + flickering additive afterburners,
// gold-tinted physical bubble canopy over pilot silhouette, wingtip MICA missiles, underwing drop tanks,
// 1024x1024 matte blue-grey (#5b646e) PBR composite textures, wingtip strobes, and toggleable tricolor smoke.
import * as THREE from "three";

export const RAFALE_PALETTE = {
  airframeBase: "#434B54",
  seamDark: "#30373F",
  seamLight: "#525B66",
  radome: "#242930",
  intakeThroat: "#0F1216",
  nozzleTitanium: "#25282E",
  afterburnerOuter: "#FF6A00",
  afterburnerMid: "#FFA834",
  afterburnerCore: "#FFF3B0",
  canopyGlass: "#1F272E",
  canopyGoldTint: "#453A1E",
  canopyFrame: "#30363D",
  missileBody: "#D6DBE0",
  missileTrim: "#252A30",
  iafSaffron: "#F97316",
  iafSaffronWing: "#EA580C",
  iafWhite: "#FFFFFF",
  iafGreen: "#138808",
  strobeRed: "#FF2222",
  strobeGreen: "#22FF66",
  rimCoolWhite: "#E2EEFF",
} as const;

export interface RafaleJetOptions {
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  afterburner?: number; // 0..1.5 (default 0.65)
  tricolorSmoke?: boolean; // default false
  attachRimLight?: boolean; // default true
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export interface RafaleTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface RafaleFlightState {
  afterburner?: number;
  tricolorSmoke?: boolean;
  canardDeflection?: number;
  bank?: number;
  pitch?: number;
}

export interface RafaleJetController {
  update: (timeSeconds: number, state?: RafaleFlightState) => void;
  setFlightPose: (bankRotZ: number, pitchRotX: number) => void;
  textures: RafaleTextureBundle;
  dispose: () => void;
}

const LENGTH = 3.2;
const HALF_LEN = LENGTH * 0.5; // 1.6
const SPAN = 2.4;
const HALF_SPAN = SPAN * 0.5; // 1.2

function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function makeTex(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Leading edge Z for |x| in [0.22 .. 1.20]: ~45° swept delta wing. */
function wingLeZ(absX: number): number {
  const x0 = 0.22;
  const t = THREE.MathUtils.clamp((absX - x0) / (HALF_SPAN - x0), 0, 1);
  return THREE.MathUtils.lerp(-0.48, 0.46, t);
}

/** Trailing edge Z for |x| in [0.22 .. 1.20]: slightly forward-swept toward wing root. */
function wingTeZ(absX: number): number {
  const x0 = 0.22;
  const t = THREE.MathUtils.clamp((absX - x0) / (HALF_SPAN - x0), 0, 1);
  return THREE.MathUtils.lerp(0.74, 0.84, t);
}

/** Draws a crisp Indian Air Force tricolor roundel (Saffron / White / Green) at (cx, cy). */
function drawIafRoundel(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, saffronHex: string = RAFALE_PALETTE.iafSaffron): void {
  const rings: Array<[number, string]> = [
    [radius, saffronHex],
    [radius * 0.68, RAFALE_PALETTE.iafWhite],
    [radius * 0.34, RAFALE_PALETTE.iafGreen],
  ];
  for (const [r, col] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Generates 1024x1024 planform-aligned IAF Rafale PBR maps:
 * - map: #5b646e low-vis air-superiority blue-grey, #464e57/#6a737d panel seams,
 *   airflow streaks (+Z), and painted upper-wing IAF tricolor roundels.
 * - bumpMap: recessed panel seams + micro-rivet dot rows along wing roots & tail fin.
 * - roughnessMap: matte composite variation around seams and airflow edges.
 */
export function createRafaleTextureBundle(): RafaleTextureBundle {
  const S = 1024;
  const rng = makeRng(19470815);

  const [cAlb, gAlb] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  const toPxX = (x: number) => ((x + HALF_SPAN) / SPAN) * S;
  const toPxY = (z: number) => ((z + HALF_LEN) / LENGTH) * S;

  // Base IAF air-superiority blue-grey (#5b646e)
  gAlb.fillStyle = RAFALE_PALETTE.airframeBase;
  gAlb.fillRect(0, 0, S, S);
  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  gRgh.fillStyle = "rgb(236,236,236)";
  gRgh.fillRect(0, 0, S, S);

  // Subtle composite tonal variation patches
  for (let i = 0; i < 120; i++) {
    const px = rng() * S;
    const py = rng() * S;
    const pw = 22 + rng() * 76;
    const ph = 20 + rng() * 88;
    gAlb.fillStyle = rng() > 0.5 ? RAFALE_PALETTE.seamLight : RAFALE_PALETTE.seamDark;
    gAlb.globalAlpha = 0.08 + rng() * 0.08;
    gAlb.fillRect(px, py, pw, ph);

    gRgh.fillStyle = rng() > 0.5 ? "rgb(220,220,220)" : "rgb(248,248,248)";
    gRgh.globalAlpha = 0.22;
    gRgh.fillRect(px, py, pw, ph);
  }
  gAlb.globalAlpha = 1;
  gRgh.globalAlpha = 1;

  const drawSeamLine = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    col: string,
    lw: number,
    withRivets = true
  ) => {
    const p0x = toPxX(x0);
    const p0y = toPxY(z0);
    const p1x = toPxX(x1);
    const p1y = toPxY(z1);

    gAlb.strokeStyle = col;
    gAlb.lineWidth = lw;
    gAlb.beginPath();
    gAlb.moveTo(p0x, p0y);
    gAlb.lineTo(p1x, p1y);
    gAlb.stroke();

    gBmp.strokeStyle = "rgb(74,74,74)";
    gBmp.lineWidth = lw + 0.8;
    gBmp.beginPath();
    gBmp.moveTo(p0x, p0y);
    gBmp.lineTo(p1x, p1y);
    gBmp.stroke();

    gRgh.strokeStyle = "rgb(252,252,252)";
    gRgh.lineWidth = lw + 1.2;
    gRgh.beginPath();
    gRgh.moveTo(p0x, p0y);
    gRgh.lineTo(p1x, p1y);
    gRgh.stroke();

    if (withRivets) {
      gBmp.fillStyle = "rgb(202,202,202)";
      const dist = Math.hypot(p1x - p0x, p1y - p0y);
      const nx = dist > 0 ? -(p1y - p0y) / dist : 0;
      const ny = dist > 0 ? (p1x - p0x) / dist : 0;
      for (let d = 5; d < dist - 5; d += 5) {
        const u = d / dist;
        const rx = p0x + (p1x - p0x) * u;
        const ry = p0y + (p1y - p0y) * u;
        for (const side of [-1, 1]) {
          gBmp.fillRect(rx + nx * side * 3 - 0.7, ry + ny * side * 3 - 0.7, 1.4, 1.4);
        }
      }
    }
  };

  // Fuselage transverse bulkhead seams & dorsal hatches
  for (const fz of [-1.05, -0.75, -0.35, 0.05, 0.45, 0.85, 1.2]) {
    drawSeamLine(-0.24, fz, 0.24, fz, RAFALE_PALETTE.seamDark, 2.0, true);
  }
  // Longitudinal wing-root seams & micro-rivet rows along wing roots and tail fin base
  for (const side of [-1, 1]) {
    drawSeamLine(side * 0.22, -0.5, side * 0.22, 0.9, RAFALE_PALETTE.seamDark, 2.4, true);
    drawSeamLine(side * 0.52, -0.18, side * 0.52, 0.77, RAFALE_PALETTE.seamLight, 1.8, true);
    drawSeamLine(side * 0.86, 0.14, side * 0.86, 0.8, RAFALE_PALETTE.seamDark, 1.8, true);
    // Chordwise elevon & leading-edge slat seams
    drawSeamLine(side * 0.22, 0.62, side * 1.18, 0.72, RAFALE_PALETTE.seamDark, 2.2, false);
    drawSeamLine(side * 0.24, -0.38, side * 1.18, 0.52, RAFALE_PALETTE.seamLight, 2.0, true);
  }
  // Tail fin root seam + micro-rivets along spine
  drawSeamLine(-0.04, 0.55, -0.04, 1.42, RAFALE_PALETTE.seamDark, 2.0, true);
  drawSeamLine(0.04, 0.55, 0.04, 1.42, RAFALE_PALETTE.seamDark, 2.0, true);

  // Faint airflow streaks moving backward (+Z)
  for (let i = 0; i < 200; i++) {
    const px = rng() * S;
    const py = rng() * S;
    gAlb.fillStyle = rng() > 0.45 ? "rgba(38, 43, 49, 0.15)" : "rgba(130, 140, 152, 0.12)";
    gAlb.fillRect(px, py, 1.6, 18 + rng() * 52);
  }

  // Painted IAF tricolor roundels on upper delta wings (x = ±0.66, z = +0.44)
  for (const side of [-1, 1]) {
    drawIafRoundel(gAlb, toPxX(side * 0.66), toPxY(0.44), 40, RAFALE_PALETTE.iafSaffronWing);
  }

  return {
    map: makeTex(cAlb, true),
    bumpMap: makeTex(cBmp, false),
    roughnessMap: makeTex(cRgh, false),
  };
}

/** Builds a clean roundel Texture for side fuselage decals and vertical tail fin flash. */
function createIafInsigniaTextures(): { roundelTex: THREE.CanvasTexture; finFlashTex: THREE.CanvasTexture } {
  const [cR, gR] = makeCanvas(128, 128);
  drawIafRoundel(gR, 64, 64, 60);
  const roundelTex = makeTex(cR, true);

  const [cF, gF] = makeCanvas(128, 128);
  const w = 128 / 3;
  gF.fillStyle = RAFALE_PALETTE.iafSaffron;
  gF.fillRect(0, 0, w + 1, 128);
  gF.fillStyle = RAFALE_PALETTE.iafWhite;
  gF.fillRect(w, 0, w + 1, 128);
  gF.fillStyle = RAFALE_PALETTE.iafGreen;
  gF.fillRect(w * 2, 0, w + 1, 128);
  const finFlashTex = makeTex(cF, true);

  return { roundelTex, finFlashTex };
}

/** Lofted streamlined fuselage from z = -1.18 (behind radome) to z = +1.42 (nozzle fairing). */
function buildFuselageGeometry(): THREE.BufferGeometry {
  // Stations: [z, halfWidth, topY, bellyY]
  const stations: Array<[number, number, number, number]> = [
    [-1.18, 0.12, 0.08, -0.06],
    [-0.92, 0.18, 0.14, -0.10],
    [-0.58, 0.22, 0.17, -0.12],
    [-0.18, 0.25, 0.18, -0.13],
    [0.35, 0.26, 0.16, -0.13],
    [0.92, 0.25, 0.14, -0.11],
    [1.40, 0.23, 0.11, -0.08],
  ];

  const nRing = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < stations.length; s++) {
    const [z, hw, topY, belY] = stations[s];
    for (let k = 0; k < nRing; k++) {
      const ang = (k / nRing) * Math.PI * 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const px = sin * hw;
      const py = cos >= 0 ? cos * topY : cos * Math.abs(belY);
      positions.push(px, py, z);
      uvs.push((px + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    const r0 = s * nRing;
    const r1 = (s + 1) * nRing;
    for (let k = 0; k < nRing; k++) {
      const kn = (k + 1) % nRing;
      indices.push(r0 + k, r1 + k, r0 + kn);
      indices.push(r0 + kn, r1 + k, r1 + kn);
    }
  }

  // Cap rear bulkhead
  const lastRow = (stations.length - 1) * nRing;
  const rearIdx = positions.length / 3;
  positions.push(0, 0.02, 1.40);
  uvs.push(0.5, 1 - (1.40 + HALF_LEN) / LENGTH);
  for (let k = 0; k < nRing; k++) {
    indices.push(rearIdx, lastRow + ((k + 1) % nRing), lastRow + k);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Lathed pointed radome nose cone (z = -1.50 to -1.16) matching elliptical fuselage nose cleanly. */
function buildRadomeGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const segs = 14;
  // Ordered bottom-to-top (y=0 base up to y=0.35 tip) so LatheGeometry normals face OUTWARD!
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = base at fuselage (-1.16), 1 = nose tip (-1.51)
    const r = 0.126 * Math.pow(1 - t, 0.72);
    const y = t * 0.35;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateX(-Math.PI / 2); // +Y tip points directly toward -Z forward
  geo.scale(1.0, 0.62, 1.0); // match elliptical fuselage cross-section (hw=0.12, h=0.075)
  geo.translate(0, 0.01, -1.16);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + HALF_SPAN) / SPAN, 1 - (pos.getZ(i) + HALF_LEN) / LENGTH);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Builds a beveled cropped delta wing (`side = -1` left or `+1` right) with razor-thin wingtip taper. */
function buildCroppedDeltaWing(side: -1 | 1): THREE.BufferGeometry {
  const xRoot = 0.21;
  const xTip = 1.165; // +0.025 bevel reaches exact 1.19 / 1.20 tip rail
  const shape = new THREE.Shape();
  // Shape coords: x -> x, y -> -z after rotateX(-PI/2)
  shape.moveTo(side * xRoot, -wingLeZ(xRoot));
  if (side > 0) {
    shape.lineTo(xTip, -wingLeZ(1.2));
    shape.lineTo(xTip, -wingTeZ(1.2));
    shape.lineTo(xRoot, -wingTeZ(xRoot));
  } else {
    shape.lineTo(-xTip, -wingLeZ(1.2));
    shape.lineTo(-xTip, -wingTeZ(1.2));
    shape.lineTo(-xRoot, -wingTeZ(xRoot));
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.024,
    bevelSegments: 3,
  });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const rawY = pos.getY(i);
    const z = pos.getZ(i);
    const ax = THREE.MathUtils.clamp(Math.abs(x), xRoot, HALF_SPAN);
    const spanT = (ax - xRoot) / (HALF_SPAN - xRoot);
    // Taper wing thickness cleanly from root (0.045) to razor-thin wingtip (0.009)
    const taper = THREE.MathUtils.lerp(1.0, 0.22, spanT);
    const yNorm = THREE.MathUtils.clamp((rawY - 0.018) / 0.04, -1, 1);
    pos.setY(i, yNorm * 0.044 * taper);
    uv.setXY(i, (x + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Builds swept triangular close-coupled canard. */
function buildCanardGeometry(side: -1 | 1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.14);
  shape.lineTo(side * 0.26, -0.08);
  shape.lineTo(side * 0.24, -0.15);
  shape.lineTo(0, -0.08);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, 0.5 + pos.getX(i) * 0.3, 0.35);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Builds the tall swept vertical stabilizer + smooth dorsal spine fairing. */
function buildTailFinGeometry(): THREE.BufferGeometry {
  // Shape in (z_forward, y_up) rotated to YZ plane
  const shape = new THREE.Shape();
  shape.moveTo(-0.48, 0.0); // dorsal spine blend start
  shape.lineTo(0.28, 0.52); // swept leading edge to tip
  shape.lineTo(0.46, 0.52); // cropped fin tip
  shape.lineTo(0.38, 0.0); // trailing edge base
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  // Rotate so shape.x -> +Z, shape.y -> +Y, depth -> centered along X
  geo.translate(0, 0, -0.011);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const taper = THREE.MathUtils.lerp(1.0, 0.38, THREE.MathUtils.clamp(py / 0.52, 0, 1));
    pos.setX(i, pos.getX(i) * taper);
    uv.setXY(i, 0.5, 1 - (pos.getZ(i) + 1.05 + HALF_LEN) / LENGTH);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Builds a MICA-style wingtip air-to-air missile. */
function buildWingtipMissile(bodyMat: THREE.Material, trimMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 12), bodyMat);
  body.rotation.x = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 12), trimMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -0.265;

  // Cruciform rear & mid fins
  const finGeo = new THREE.BoxGeometry(0.088, 0.004, 0.055);
  const finRearH = new THREE.Mesh(finGeo, trimMat);
  finRearH.position.z = 0.17;
  const finRearV = new THREE.Mesh(finGeo, trimMat);
  finRearV.position.z = 0.17;
  finRearV.rotation.z = Math.PI / 2;

  const strakeGeo = new THREE.BoxGeometry(0.068, 0.004, 0.14);
  const strakeH = new THREE.Mesh(strakeGeo, bodyMat);
  strakeH.position.z = -0.02;
  const strakeV = new THREE.Mesh(strakeGeo, bodyMat);
  strakeV.position.z = -0.02;
  strakeV.rotation.z = Math.PI / 2;

  g.add(body, nose, finRearH, finRearV, strakeH, strakeV);
  return g;
}

/** Builds a tapered supersonic underwing external fuel drop tank. */
function buildFuelTank(mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [];
  const segs = 14;
  // Ordered bottom-to-top (-0.36 to +0.36) so LatheGeometry normals face OUTWARD!
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const r = 0.065 * Math.sin(Math.pow(t, 0.65) * Math.PI);
    const y = (t - 0.5) * 0.72;
    pts.push(new THREE.Vector2(r, y));
  }
  const tankGeo = new THREE.LatheGeometry(pts, 16);
  tankGeo.rotateX(-Math.PI / 2);
  const tank = new THREE.Mesh(tankGeo, mat);
  const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.34), mat);
  pylon.position.set(0, 0.075, 0);
  g.add(tank, pylon);
  return g;
}

/**
 * Builds a sleek sculpted dorsal spine fairing that blends smoothly from behind the canopy
 * (`z = -0.32`) into the upper fuselage and tapers directly into the vertical stabilizer base (`z = +0.86`).
 */
function buildDorsalSpineGeometry(): THREE.BufferGeometry {
  const stations: Array<[number, number, number]> = [
    [-0.32, 0.088, 0.175], // blends flush behind canopy rear bow
    [-0.12, 0.084, 0.215],
    [0.16, 0.074, 0.215],
    [0.44, 0.056, 0.205],
    [0.68, 0.034, 0.195], // merges cleanly into tail fin root
    [0.92, 0.014, 0.165],
  ];

  const nx = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = nx + 1;

  for (let s = 0; s < stations.length; s++) {
    const [z, hw, peakY] = stations[s];
    for (let xi = 0; xi <= nx; xi++) {
      const ux = (xi / nx) * 2 - 1; // -1 .. +1
      const px = ux * hw;
      // Smooth bell-shaped spine ridge curving down to fuselage top (~0.13)
      const baseFuseY = 0.13;
      const ridge = Math.pow(Math.cos((ux * Math.PI) / 2), 1.35);
      const py = baseFuseY + (peakY - baseFuseY) * ridge;
      positions.push(px, py, z);
      uvs.push((px + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    for (let xi = 0; xi < nx; xi++) {
      const a = s * cols + xi;
      const b = s * cols + (xi + 1);
      const c = (s + 1) * cols + (xi + 1);
      const d = (s + 1) * cols + xi;
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Creates a soft axial flame-fade texture for additive afterburner cones (bright at base v=0, fades to 0 at tip v=1). */
function createAfterburnerFlameTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 128);
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0.0, "rgba(255,255,255,1.0)");
  g.addColorStop(0.28, "rgba(255,240,210,0.72)");
  g.addColorStop(0.62, "rgba(255,190,120,0.28)");
  g.addColorStop(1.0, "rgba(255,120,40,0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  return makeTex(c, true);
}

/** Creates a soft horizontal gradient texture for translucent additive smoke/plume trails. */
function createSmokeRibbonTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, "rgba(255,255,255,0.88)");
  g.addColorStop(0.35, "rgba(255,255,255,0.48)");
  g.addColorStop(0.8, "rgba(255,255,255,0.12)");
  g.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);

  const mask = ctx.createLinearGradient(0, 0, 64, 0);
  mask.addColorStop(0.0, "rgba(0,0,0,1)");
  mask.addColorStop(0.25, "rgba(0,0,0,0)");
  mask.addColorStop(0.75, "rgba(0,0,0,0)");
  mask.addColorStop(1.0, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 64, 256);
  ctx.globalCompositeOperation = "source-over";
  return makeTex(c, true);
}

/** Helper to attach a cool-white rim directional light so the Rafale silhouette pops in dark/sunset skies. */
export function attachRafaleRimLight(
  target: THREE.Object3D,
  options: { color?: string; intensity?: number; position?: [number, number, number] } = {}
): THREE.DirectionalLight {
  const light = new THREE.DirectionalLight(
    options.color ?? RAFALE_PALETTE.rimCoolWhite,
    options.intensity ?? 1.65
  );
  light.name = "RafaleCoolRimLight";
  light.position.set(...(options.position ?? [0, 4.2, 5.2]));
  light.target.position.set(0, 0, 0);
  target.add(light, light.target);
  return light;
}

/**
 * Reusable Procedural Dassault Rafale (Indian Air Force) `THREE.Group`.
 * Centered at (0,0,0) facing -Z, length 3.2 (-1.6..+1.6), wingspan 2.4 (-1.2..+1.2).
 */
export function createRafaleJet(options: RafaleJetOptions = {}): THREE.Group {
  const root = new THREE.Group();
  root.name = "RafaleIAF";

  const textures = createRafaleTextureBundle();
  const insignia = createIafInsigniaTextures();
  const smokeTex = createSmokeRibbonTexture();
  const flameTex = createAfterburnerFlameTexture();

  const disposables: Array<{ dispose: () => void }> = [
    textures.map,
    textures.bumpMap,
    textures.roughnessMap,
    insignia.roundelTex,
    insignia.finFlashTex,
    smokeTex,
    flameTex,
  ];

  // Matte blue-grey composite PBR material (tactical low-vis IAF #434B54, zero plastic look)
  const airframeMat = new THREE.MeshStandardMaterial({
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: 0.012,
    roughnessMap: textures.roughnessMap,
    roughness: 0.68,
    metalness: 0.38,
    envMapIntensity: 1.05,
  });

  const radomeMat = new THREE.MeshStandardMaterial({
    color: RAFALE_PALETTE.radome,
    roughness: 0.66,
    metalness: 0.35,
  });

  const intakeThroatMat = new THREE.MeshBasicMaterial({ color: RAFALE_PALETTE.intakeThroat });

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: RAFALE_PALETTE.nozzleTitanium,
    metalness: 0.88,
    roughness: 0.38,
  });

  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: RAFALE_PALETTE.canopyGlass,
    metalness: 0.85,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.6,
    transparent: true,
    opacity: 0.82,
    sheen: 0.55,
    sheenColor: new THREE.Color(RAFALE_PALETTE.canopyGoldTint),
  });

  const canopyFrameMat = new THREE.MeshStandardMaterial({
    color: RAFALE_PALETTE.canopyFrame,
    roughness: 0.72,
    metalness: 0.45,
  });

  const missileBodyMat = new THREE.MeshStandardMaterial({
    color: RAFALE_PALETTE.missileBody,
    roughness: 0.52,
    metalness: 0.25,
  });
  const missileTrimMat = new THREE.MeshStandardMaterial({
    color: RAFALE_PALETTE.missileTrim,
    roughness: 0.68,
    metalness: 0.4,
  });

  const decalRoundelMat = new THREE.MeshBasicMaterial({
    map: insignia.roundelTex,
    transparent: true,
    side: THREE.DoubleSide,
  });
  const finFlashMat = new THREE.MeshBasicMaterial({
    map: insignia.finFlashTex,
    side: THREE.DoubleSide,
  });

  disposables.push(
    airframeMat,
    radomeMat,
    intakeThroatMat,
    nozzleMat,
    canopyGlassMat,
    canopyFrameMat,
    missileBodyMat,
    missileTrimMat,
    decalRoundelMat,
    finFlashMat
  );

  const airframe = new THREE.Group();
  airframe.name = "RafaleAirframe";
  const flightFx = new THREE.Group();
  flightFx.name = "RafaleFlightFX";
  root.add(airframe, flightFx);

  // 1. Fuselage, radome nose cone & pitot tip (-1.60 .. +1.40)
  const fuseGeo = buildFuselageGeometry();
  const radomeGeo = buildRadomeGeometry();
  const pitotGeo = new THREE.CylinderGeometry(0.004, 0.008, 0.14, 8);
  pitotGeo.rotateX(Math.PI / 2);
  disposables.push(fuseGeo, radomeGeo, pitotGeo);

  const fuseMesh = new THREE.Mesh(fuseGeo, airframeMat);
  fuseMesh.castShadow = options.castShadow ?? true;
  fuseMesh.receiveShadow = options.receiveShadow ?? true;

  const radomeMesh = new THREE.Mesh(radomeGeo, radomeMat);
  const pitotMesh = new THREE.Mesh(pitotGeo, nozzleMat);
  pitotMesh.position.set(0, 0.01, -1.53); // reaches exact z = -1.60!
  airframe.add(fuseMesh, radomeMesh, pitotMesh);

  // 2. Cropped delta wings (-1.2 .. +1.2)
  const wingLGeo = buildCroppedDeltaWing(-1);
  const wingRGeo = buildCroppedDeltaWing(1);
  disposables.push(wingLGeo, wingRGeo);
  const wingL = new THREE.Mesh(wingLGeo, airframeMat);
  const wingR = new THREE.Mesh(wingRGeo, airframeMat);
  wingL.castShadow = wingR.castShadow = options.castShadow ?? true;
  wingL.receiveShadow = wingR.receiveShadow = options.receiveShadow ?? true;
  airframe.add(wingL, wingR);

  // 3. Close-coupled canards (x = ±0.34, y = 0.08, z = -0.58) angled ±3°
  const canardPivots: THREE.Group[] = [];
  const canardAnhedral = THREE.MathUtils.degToRad(3);
  for (const side of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.08, -0.58);
    pivot.rotation.z = -side * canardAnhedral;
    const cGeo = buildCanardGeometry(side);
    disposables.push(cGeo);
    const cMesh = new THREE.Mesh(cGeo, airframeMat);
    cMesh.position.x = side * 0.02;
    pivot.add(cMesh);
    airframe.add(pivot);
    canardPivots.push(pivot);
  }

  // 4. Tall vertical stabilizer + dorsal spine fairing + IAF tricolor fin flash
  const finGeo = buildTailFinGeometry();
  disposables.push(finGeo);
  const tailFin = new THREE.Mesh(finGeo, airframeMat);
  tailFin.position.set(0, 0.14, 1.05);
  tailFin.castShadow = options.castShadow ?? true;
  airframe.add(tailFin);

  // Tapered dorsal spine fairing blending smoothly from canopy into vertical stabilizer base
  const spineGeo = buildDorsalSpineGeometry();
  disposables.push(spineGeo);
  const dorsalSpine = new THREE.Mesh(spineGeo, airframeMat);
  airframe.add(dorsalSpine);

  // Vertical IAF tricolor fin flash on both sides of the tail stabilizer
  const flashGeo = new THREE.PlaneGeometry(0.18, 0.13);
  disposables.push(flashGeo);
  for (const side of [-1, 1]) {
    const flash = new THREE.Mesh(flashGeo, finFlashMat);
    flash.position.set(side * 0.015, 0.42, 1.32);
    flash.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    airframe.add(flash);
  }

  // Side fuselage IAF tricolor roundel decals
  const sideRoundelGeo = new THREE.CircleGeometry(0.072, 24);
  disposables.push(sideRoundelGeo);
  for (const side of [-1, 1]) {
    const rDecal = new THREE.Mesh(sideRoundelGeo, decalRoundelMat);
    rDecal.position.set(side * 0.258, 0.03, 0.22);
    rDecal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    airframe.add(rDecal);
  }

  // 5. Twin semi-recessed cheek air intakes (x = ±0.26, y = -0.02, z = -0.45)
  for (const side of [-1, 1]) {
    const intake = new THREE.Group();
    intake.position.set(side * 0.24, -0.02, -0.45);
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.48), airframeMat);
    cowl.position.set(0, 0, 0.2);
    const throat = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.088, 0.09), intakeThroatMat);
    throat.position.set(0, 0, -0.01);
    intake.add(cowl, throat);
    airframe.add(intake);
  }

  // 6. Teardrop bubble canopy (0, 0.22, -0.55) + pilot helmet silhouette
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(0, 0.17, -0.55);

  const glassGeo = new THREE.SphereGeometry(0.14, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  glassGeo.scale(0.86, 0.85, 2.35);
  disposables.push(glassGeo);
  const canopyGlass = new THREE.Mesh(glassGeo, canopyGlassMat);
  canopyGlass.position.y = -0.015;

  // Canopy bow frames hugging the ellipsoid glass surface cleanly
  const rimGeo = new THREE.TorusGeometry(0.135, 0.009, 8, 24);
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.scale(0.86, 1.0, 2.34);
  const bowGeo = new THREE.TorusGeometry(0.128, 0.007, 6, 16, Math.PI);
  bowGeo.scale(0.88, 0.84, 1.0);
  disposables.push(rimGeo, bowGeo);

  const canopyRim = new THREE.Mesh(rimGeo, canopyFrameMat);
  canopyRim.position.y = -0.015;
  const frontBow = new THREE.Mesh(bowGeo, canopyFrameMat);
  frontBow.position.set(0, -0.01, -0.14);
  const rearBow = new THREE.Mesh(bowGeo, canopyFrameMat);
  rearBow.position.set(0, -0.008, 0.1);

  // Pilot silhouette & ejection seat headrest inside cockpit
  const seatMat = new THREE.MeshStandardMaterial({ color: "#1B1E23", roughness: 0.8 });
  const visorMat = new THREE.MeshStandardMaterial({ color: "#3D3522", metalness: 0.85, roughness: 0.18 });
  disposables.push(seatMat, visorMat);

  const seatHeadrest = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.1, 0.04), seatMat);
  seatHeadrest.position.set(0, 0.02, 0.06);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), seatMat);
  helmet.position.set(0, 0.035, -0.02);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), visorMat);
  visor.position.set(0, 0.036, -0.032);

  canopyGroup.add(canopyGlass, canopyRim, frontBow, rearBow, seatHeadrest, helmet, visor);
  airframe.add(canopyGroup);

  // 7. Twin exhaust petal nozzles (x = ±0.16, y = 0.02, z = +1.48 -> end at +1.60) + soft 3-layer afterburners
  const abOuterMat = new THREE.MeshBasicMaterial({
    map: flameTex,
    color: RAFALE_PALETTE.afterburnerOuter,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const abMidMat = new THREE.MeshBasicMaterial({
    map: flameTex,
    color: RAFALE_PALETTE.afterburnerMid,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const abCoreMat = new THREE.MeshBasicMaterial({
    map: flameTex,
    color: RAFALE_PALETTE.afterburnerCore,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposables.push(abOuterMat, abMidMat, abCoreMat);

  const afterburnerGroup = new THREE.Group();
  const abCones: Array<{ outer: THREE.Mesh; mid: THREE.Mesh; core: THREE.Mesh }> = [];

  for (const side of [-1, 1]) {
    const cx = side * 0.135;
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.set(cx, 0.015, 1.48);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.22, 16, 1, true), nozzleMat);
    ring.rotation.x = Math.PI / 2;
    nozzleGroup.add(ring);

    const innerDark = new THREE.Mesh(new THREE.CircleGeometry(0.074, 16), intakeThroatMat);
    innerDark.position.z = 0.08;
    nozzleGroup.add(innerDark);

    // 12 variable-geometry exhaust petals ending right at z = +1.60
    const petalGeo = new THREE.BoxGeometry(0.024, 0.012, 0.12);
    for (let p = 0; p < 12; p++) {
      const ang = (p / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, nozzleMat);
      petal.position.set(Math.cos(ang) * 0.078, Math.sin(ang) * 0.078, 0.06);
      petal.rotation.z = ang + Math.PI / 2;
      petal.rotation.x = 0.08;
      nozzleGroup.add(petal);
    }
    airframe.add(nozzleGroup);

    // 3-layer soft additive afterburner plume cones with axial tip fade
    const outerGeo = new THREE.ConeGeometry(0.072, 0.56, 16, 1, true);
    outerGeo.rotateX(Math.PI / 2);
    outerGeo.translate(0, 0, 0.28);
    const midGeo = new THREE.ConeGeometry(0.052, 0.44, 14, 1, true);
    midGeo.rotateX(Math.PI / 2);
    midGeo.translate(0, 0, 0.22);
    const coreGeo = new THREE.ConeGeometry(0.032, 0.3, 12, 1, true);
    coreGeo.rotateX(Math.PI / 2);
    coreGeo.translate(0, 0, 0.15);
    disposables.push(outerGeo, midGeo, coreGeo);

    const outer = new THREE.Mesh(outerGeo, abOuterMat);
    outer.position.set(cx, 0.015, 1.56);
    const mid = new THREE.Mesh(midGeo, abMidMat);
    mid.position.set(cx, 0.015, 1.56);
    const core = new THREE.Mesh(coreGeo, abCoreMat);
    core.position.set(cx, 0.015, 1.56);
    afterburnerGroup.add(outer, mid, core);
    abCones.push({ outer, mid, core });
  }
  flightFx.add(afterburnerGroup);

  // 8. Wingtip rails + MICA air-to-air missiles + navigation strobes
  const strobeRedMat = new THREE.MeshBasicMaterial({ color: RAFALE_PALETTE.strobeRed });
  const strobeGreenMat = new THREE.MeshBasicMaterial({ color: RAFALE_PALETTE.strobeGreen });
  const strobeGeo = new THREE.SphereGeometry(0.018, 8, 8);
  disposables.push(strobeRedMat, strobeGreenMat, strobeGeo);

  const strobes: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; base: string }> = [];
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.44), airframeMat);
    rail.position.set(side * 1.165, 0.0, 0.62);
    airframe.add(rail);

    const missile = buildWingtipMissile(missileBodyMat, missileTrimMat);
    missile.position.set(side * 1.156, 0.0, 0.55);
    airframe.add(missile);

    const sMat = side < 0 ? strobeRedMat : strobeGreenMat;
    const strobe = new THREE.Mesh(strobeGeo, sMat);
    strobe.position.set(side * 1.18, 0.018, 0.44);
    airframe.add(strobe);
    strobes.push({
      mesh: strobe,
      mat: sMat,
      base: side < 0 ? RAFALE_PALETTE.strobeRed : RAFALE_PALETTE.strobeGreen,
    });
  }

  // 9. Two underwing external fuel drop tanks (x = ±0.52, y = -0.14, z = +0.35)
  for (const side of [-1, 1]) {
    const tank = buildFuelTank(airframeMat);
    tank.position.set(side * 0.52, -0.14, 0.35);
    airframe.add(tank);
  }

  // 10. Optional toggleable tricolor smoke ribbons (Saffron / White / Green)
  const smokeGroup = new THREE.Group();
  smokeGroup.visible = options.tricolorSmoke ?? false;
  const smokeColors = [
    { x: -1.18, y: 0.0, z: 0.84, col: RAFALE_PALETTE.iafSaffron },
    { x: 0.0, y: 0.015, z: 1.62, col: RAFALE_PALETTE.iafWhite },
    { x: 1.18, y: 0.0, z: 0.84, col: RAFALE_PALETTE.iafGreen },
  ];
  const smokeGeo = new THREE.PlaneGeometry(0.18, 2.8, 1, 8);
  smokeGeo.rotateX(-Math.PI / 2);
  smokeGeo.translate(0, 0, 1.4);
  disposables.push(smokeGeo);

  const smokeMats: THREE.MeshBasicMaterial[] = [];
  for (const sc of smokeColors) {
    const sm = new THREE.MeshBasicMaterial({
      map: smokeTex,
      color: sc.col,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    smokeMats.push(sm);
    disposables.push(sm);
    const ribbon = new THREE.Mesh(smokeGeo, sm);
    ribbon.position.set(sc.x, sc.y, sc.z);
    smokeGroup.add(ribbon);
  }
  flightFx.add(smokeGroup);

  // 11. Cool-white rim directional light helper hook
  if (options.attachRimLight ?? true) {
    attachRafaleRimLight(root);
  }

  if (options.scale !== undefined) root.scale.setScalar(options.scale);
  if (options.position) root.position.set(...options.position);
  if (options.rotation) root.rotation.set(...options.rotation);

  const applyAfterburner = (t: number, abLevel: number) => {
    const level = THREE.MathUtils.clamp(abLevel, 0, 1.5);
    afterburnerGroup.visible = level > 0.02;
    if (!afterburnerGroup.visible) return;
    const flicker = 0.92 + Math.sin(t * 42) * 0.08 + Math.cos(t * 27) * 0.05;
    abOuterMat.opacity = Math.min(0.6, 0.42 * level);
    abMidMat.opacity = Math.min(0.65, 0.52 * level);
    abCoreMat.opacity = Math.min(0.88, 0.78 * level);
    for (const c of abCones) {
      c.outer.scale.set(0.95 + level * 0.12, 0.95 + level * 0.12, level * flicker);
      c.mid.scale.set(0.95 + level * 0.1, 0.95 + level * 0.1, level * flicker);
      c.core.scale.set(0.95 + level * 0.08, 0.95 + level * 0.08, level * flicker);
    }
  };
  applyAfterburner(0, options.afterburner ?? 0.65);

  const controller: RafaleJetController = {
    update: (timeSeconds: number, state?: RafaleFlightState) => {
      const ab = state?.afterburner ?? options.afterburner ?? 0.65;
      applyAfterburner(timeSeconds, ab);

      if (state?.tricolorSmoke !== undefined) {
        smokeGroup.visible = state.tricolorSmoke;
      }
      if (smokeGroup.visible) {
        const pulseOp = 0.34 + Math.sin(timeSeconds * 4.5) * 0.05;
        for (const sm of smokeMats) sm.opacity = pulseOp;
      }

      if (state?.canardDeflection !== undefined) {
        for (const p of canardPivots) p.rotation.x = state.canardDeflection;
      }

      // Wingtip strobes pulse cleanly every 1.2s
      const cyc = ((timeSeconds % 1.2) + 1.2) % 1.2;
      const pulse = cyc < 0.08 ? 1.0 : cyc >= 0.16 && cyc < 0.24 ? 0.85 : 0.2;
      for (const s of strobes) {
        s.mesh.scale.setScalar(0.75 + pulse * 0.5);
        s.mat.color.set(s.base).multiplyScalar(0.4 + pulse * 0.8);
      }

      if (state?.bank !== undefined) airframe.rotation.z = state.bank;
      if (state?.pitch !== undefined) airframe.rotation.x = state.pitch;
      flightFx.rotation.copy(airframe.rotation);
    },
    setFlightPose: (bankRotZ: number, pitchRotX: number) => {
      airframe.rotation.z = bankRotZ;
      airframe.rotation.x = pitchRotX;
      flightFx.rotation.copy(airframe.rotation);
    },
    textures,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };

  root.userData.rafaleController = controller;
  return root;
}

/** Convenience helper to update/animate a `createRafaleJet()` group inside a frame loop. */
export function updateRafaleJet(
  jet: THREE.Group,
  timeSeconds: number,
  state?: RafaleFlightState
): void {
  const ctrl = jet.userData.rafaleController as RafaleJetController | undefined;
  ctrl?.update(timeSeconds, state);
}
