// KIT · MILITARY · PROCEDURAL B-2 SPIRIT STEALTH BOMBER
// Game-grade flying-wing geometry: 5.2 wingspan, 2.1 length, 33° leading-edge sweep,
// sharp sawtooth W-trailing edge, sculpted blended-wing-body airfoil, recessed S-duct nacelles
// with diamond intakes & titanium exhaust trenches, 4-pane gold-tinted radar-reflective canopy,
// 1024x1024 procedural RAM composite PBR maps (albedo/bump/roughness), strobes, weapon-bay seams,
// translucent contrail ribbons, and cool #a8c8ff rim lighting.
import * as THREE from "three";

export const B2_PALETTE = {
  ramBase: "#1B1F25",
  ramLight: "#272C34",
  ramDark: "#13161A",
  intakeLip: "#0E1014",
  intakeThroat: "#060709",
  exhaustTile: "#23262C",
  exhaustGlow: "#FF4500",
  canopyGlass: "#1C2226",
  canopyGoldSheen: "#3D3522",
  canopyFrame: "#181B20",
  strobeRed: "#FF2222",
  strobeGreen: "#22FF66",
  rimLight: "#A8C8FF",
} as const;

export interface B2BomberOptions {
  /** Uniform scale multiplier (default 1.0 -> 5.2u wingspan x 2.1u length). */
  scale?: number;
  /** Initial position [x, y, z]. */
  position?: [number, number, number];
  /** Initial Euler rotation [rotX, rotY, rotZ] in radians. */
  rotation?: [number, number, number];
  /** Whether bomber is actively in flight (enables exhaust glow & contrails; default true). */
  flying?: boolean;
  /** Attach a cool #a8c8ff directional rim light (intensity 1.8) inside the group (default true). */
  attachRimLight?: boolean;
  /** Show translucent high-altitude contrail ribbons from rear exhaust troughs (default true). */
  showContrails?: boolean;
  /** Cast/receive shadows on airframe meshes (default true). */
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export interface B2TextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface B2BomberController {
  update: (timeSeconds: number, state?: { flying?: boolean; bank?: number; pitch?: number }) => void;
  setFlightPose: (bankRotZ: number, pitchRotX: number) => void;
  textures: B2TextureBundle;
  dispose: () => void;
}

// Exact airframe proportions centered at (0,0,0) facing -Z
const SPAN = 5.2;
const HALF_SPAN = SPAN * 0.5; // 2.6
const LENGTH = 2.1;
const HALF_LEN = LENGTH * 0.5; // 1.05
const SWEEP_DEG = 33;
const TAN_SWEEP = Math.tan(THREE.MathUtils.degToRad(SWEEP_DEG)); // ~0.649408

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

/** Leading-edge Z coordinate for |x| in [0, 2.6]: straight 33° sweep from (0, -1.05). */
function leadingEdgeZ(absX: number): number {
  return -HALF_LEN + absX * TAN_SWEEP;
}

/**
 * Sawtooth trailing-edge Z coordinate for |x| in [0, 2.6]:
 * 4 pointed outboard/inboard teeth across the wingspan + longest central beaver-tail at z = +1.05.
 * Every segment runs parallel to the ±33° leading-edge sweep.
 */
function trailingEdgeZ(absX: number): number {
  // Breakpoints along half-span [0 .. 2.6], slopes alternating ±TAN_SWEEP
  const pts: Array<[number, number]> = [
    [0.0, 1.05],   // Central beaver-tail tip (longest)
    [0.45, 0.758], // Inner valley (-33°)
    [0.72, 0.933], // Inner tooth peak (+33°)
    [1.22, 0.608], // Mid valley (-33°)
    [1.54, 0.816], // Outer tooth peak (+33°)
    [2.1, 0.452],  // Wingtip valley (-33°)
    [2.6, 0.777],  // Clipped wingtip aft corner (+33°)
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    if (absX <= x1 + 1e-6) {
      const t = THREE.MathUtils.clamp((absX - x0) / (x1 - x0), 0, 1);
      return z0 + (z1 - z0) * t;
    }
  }
  return 0.777;
}

/**
 * Generates 1024x1024 planform-aligned RAM composite PBR textures:
 * - map: #2c3138 dark gunmetal grey, sawtooth panel seams (#3a4048 / #20242a), airflow streaks & scuffs
 * - bumpMap: recessed panel seams + micro-rivet dot rows (1-2px spacing) on borders
 * - roughnessMap: matte composite variation (0.62..0.82) around seams & worn leading edges
 */
export function createB2TextureBundle(): B2TextureBundle {
  const S = 1024;
  const rng = makeRng(20260502);

  const [cAlb, gAlb] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  const toPxX = (x: number) => ((x + HALF_SPAN) / SPAN) * S;
  const toPxY = (z: number) => ((z + HALF_LEN) / LENGTH) * S;

  // 1. Base RAM dark gunmetal grey (#2c3138) + subtle tonal variation
  gAlb.fillStyle = B2_PALETTE.ramBase;
  gAlb.fillRect(0, 0, S, S);
  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  // Roughness base ~0.68 -> 174/255 (modulated by material roughness=0.68)
  gRgh.fillStyle = "rgb(232,232,232)";
  gRgh.fillRect(0, 0, S, S);

  // Subtle composite weave & mottled radar-absorbent coating patches
  for (let i = 0; i < 160; i++) {
    const px = rng() * S;
    const py = rng() * S;
    const pw = 24 + rng() * 90;
    const ph = 18 + rng() * 64;
    gAlb.save();
    gAlb.translate(px, py);
    gAlb.rotate((rng() > 0.5 ? 1 : -1) * THREE.MathUtils.degToRad(SWEEP_DEG));
    gAlb.fillStyle = rng() > 0.5 ? B2_PALETTE.ramLight : B2_PALETTE.ramDark;
    gAlb.globalAlpha = 0.11 + rng() * 0.12;
    gAlb.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
    gAlb.restore();

    gRgh.fillStyle = rng() > 0.5 ? "rgb(212,212,212)" : "rgb(246,246,246)";
    gRgh.globalAlpha = 0.28;
    gRgh.fillRect(px - pw * 0.4, py - ph * 0.4, pw * 0.8, ph * 0.8);
  }
  gAlb.globalAlpha = 1;
  gRgh.globalAlpha = 1;

  // Helper to stroke a line & dot micro-rivets along panel borders (bumpMap only for rivets!)
  const drawSawtoothSeam = (
    ptsWorld: Array<[number, number]>,
    color: string,
    lineW: number,
    withRivets = true
  ) => {
    const drawPath = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ptsWorld.forEach(([wx, wz], idx) => {
        const px = toPxX(wx);
        const py = toPxY(wz);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
    };

    gAlb.strokeStyle = color;
    gAlb.lineWidth = lineW;
    drawPath(gAlb);
    gAlb.stroke();

    gBmp.strokeStyle = "rgb(72,72,72)";
    gBmp.lineWidth = lineW + 0.8;
    drawPath(gBmp);
    gBmp.stroke();

    gRgh.strokeStyle = "rgb(250,250,250)";
    gRgh.lineWidth = lineW + 1.5;
    drawPath(gRgh);
    gRgh.stroke();

    if (withRivets) {
      // Micro-rivets along panel seam on bumpMap only (1-2px spacing)
      gBmp.fillStyle = "rgb(196,196,196)";
      for (let i = 0; i < ptsWorld.length - 1; i++) {
        const x0 = toPxX(ptsWorld[i][0]);
        const y0 = toPxY(ptsWorld[i][1]);
        const x1 = toPxX(ptsWorld[i + 1][0]);
        const y1 = toPxY(ptsWorld[i + 1][1]);
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const nx = dist > 0 ? -(y1 - y0) / dist : 0;
        const ny = dist > 0 ? (x1 - x0) / dist : 0;
        const step = 4; // ~1.8px-2.5px clear gap between micro-rivet heads
        for (let d = 4; d < dist - 4; d += step) {
          const u = d / dist;
          const rx = x0 + (x1 - x0) * u;
          const ry = y0 + (y1 - y0) * u;
          for (const side of [-1, 1]) {
            gBmp.fillRect(rx + nx * side * 3 - 0.6, ry + ny * side * 3 - 0.6, 1.2, 1.2);
          }
        }
      }
    }
  };

  // 2. Crisp 33° sawtooth RAM tape lines & geometric access-panel seams across wings & center body
  const seamBands = [0.16, 0.34, 0.56, 0.78];
  for (let b = 0; b < seamBands.length; b++) {
    const frac = seamBands[b];
    const pts: Array<[number, number]> = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const wx = -HALF_SPAN + (SPAN * i) / steps;
      const ax = Math.abs(wx);
      const le = leadingEdgeZ(ax);
      const te = trailingEdgeZ(ax);
      const zig = (i % 2 === 0 ? -0.028 : 0.028) * (1 - ax / HALF_SPAN * 0.35);
      const wz = le + (te - le) * frac + zig;
      pts.push([wx, wz]);
    }
    drawSawtoothSeam(pts, b % 2 === 0 ? B2_PALETTE.ramLight : B2_PALETTE.ramDark, 2.2, true);
  }

  // Spanwise diamond access hatches & longitudinal RAM tape ribs
  for (const side of [-1, 1]) {
    for (const xOff of [0.28, 0.58, 0.94, 1.38, 1.88]) {
      const wx = side * xOff;
      const le = leadingEdgeZ(xOff) + 0.06;
      const te = trailingEdgeZ(xOff) - 0.05;
      if (te > le + 0.14) {
        drawSawtoothSeam(
          [
            [wx, le],
            [wx + side * 0.04, (le + te) * 0.5],
            [wx, te],
          ],
          B2_PALETTE.ramDark,
          1.8,
          true
        );
      }
    }
  }

  // Sawtooth RAM leading-edge tape border & diamond inspection panels
  const leBorder: Array<[number, number]> = [];
  for (let i = 0; i <= 24; i++) {
    const wx = -HALF_SPAN + (SPAN * i) / 24;
    const ax = Math.abs(wx);
    leBorder.push([wx, leadingEdgeZ(ax) + 0.08 + (i % 2 === 0 ? 0.018 : -0.018)]);
  }
  drawSawtoothSeam(leBorder, B2_PALETTE.ramLight, 3.0, true);

  // Diamond avionics/maintenance hatches on center spine
  for (const hz of [-0.82, -0.35, 0.12, 0.56]) {
    drawSawtoothSeam(
      [
        [0, hz - 0.08],
        [0.14, hz],
        [0, hz + 0.08],
        [-0.14, hz],
        [0, hz - 0.08],
      ],
      B2_PALETTE.ramLight,
      1.8,
      true
    );
  }

  // 3. Subtle airflow oil/soot streaks moving backward (+Z) behind nacelles (x = ±0.58)
  for (const nx of [-0.58, 0.58]) {
    const cx = toPxX(nx);
    const yStart = toPxY(0.45);
    const yEnd = toPxY(0.98);
    const grad = gAlb.createLinearGradient(cx, yStart, cx, yEnd);
    grad.addColorStop(0, "rgba(12, 14, 18, 0.42)");
    grad.addColorStop(0.55, "rgba(18, 20, 24, 0.22)");
    grad.addColorStop(1, "rgba(18, 20, 24, 0)");
    gAlb.fillStyle = grad;
    gAlb.fillRect(cx - 32, yStart, 64, yEnd - yStart);

    for (let s = 0; s < 26; s++) {
      const sx = cx + (rng() - 0.5) * 62;
      const sy = yStart + rng() * 40;
      const slen = 45 + rng() * 140;
      gAlb.fillStyle = "rgba(14, 16, 20, 0.24)";
      gAlb.fillRect(sx, sy, 1.4 + rng() * 2.2, slen);
    }
  }

  // General high-speed airflow streaks & leading-edge wear scuffs
  for (let i = 0; i < 180; i++) {
    const wx = (rng() - 0.5) * SPAN;
    const ax = Math.abs(wx);
    const le = leadingEdgeZ(ax);
    const te = trailingEdgeZ(ax);
    const wz = le + rng() * Math.max(0.05, te - le);
    const px = toPxX(wx);
    const py = toPxY(wz);
    gAlb.fillStyle = rng() > 0.4 ? "rgba(18, 21, 26, 0.16)" : "rgba(86, 94, 106, 0.14)";
    gAlb.fillRect(px, py, 1.5, 16 + rng() * 48);

    // Leading-edge wear scuffs
    if (i < 55) {
      const scY = toPxY(le + rng() * 0.09);
      gAlb.fillStyle = "rgba(92, 100, 112, 0.22)";
      gAlb.fillRect(px - 3, scY, 6 + rng() * 10, 2.2);
      gRgh.fillStyle = "rgb(188,188,188)";
      gRgh.fillRect(px - 3, scY, 6 + rng() * 10, 2.2);
    }
  }

  return {
    map: makeTex(cAlb, true),
    bumpMap: makeTex(cBmp, false),
    roughnessMap: makeTex(cRgh, false),
  };
}

function airfoilHeights(x: number, z: number): { upper: number; lower: number } {
  const ax = Math.min(HALF_SPAN, Math.abs(x));
  const le = leadingEdgeZ(ax);
  const te = trailingEdgeZ(ax);
  const chord = Math.max(0.12, te - le);
  const cNorm = THREE.MathUtils.clamp((z - le) / chord, 0, 1);

  // Classic supercritical flying-wing airfoil envelope: peak around 32% chord, razor-thin at LE/TE
  const airfoil = Math.sin(Math.pow(cNorm, 0.72) * Math.PI);
  // Spanwise taper: thick blended center body (y ≈ +0.26) -> thinner outer wings -> razor tip
  const spanBlend = Math.exp(-Math.pow(ax / 0.72, 2));
  const wingThickness = Math.max(0.08, 1 - Math.pow(ax / HALF_SPAN, 1.35));

  const upper = (0.095 * wingThickness + 0.165 * spanBlend) * airfoil + 0.008;
  const lower = -(0.048 * wingThickness + 0.036 * spanBlend) * airfoil - 0.006;
  return { upper, lower };
}

/**
 * Builds a dense lofted upper & lower flying-wing airfoil surface mesh across exact spanwise
 * sawtooth breakpoints so the center spine curves smoothly up to y ≈ +0.26 while tapering
 * razor-thin toward leading edges, sawtooth trailing edges, and clipped wingtips.
 */
function buildLoftedAirfoilSkin(): THREE.BufferGeometry {
  // Include all exact sawtooth breakpoints on both wings + intermediate span stations
  const baseStops = [0, 0.12, 0.28, 0.45, 0.58, 0.72, 0.95, 1.22, 1.38, 1.54, 1.82, 2.1, 2.35, 2.595];
  const xStations: number[] = [];
  for (let i = baseStops.length - 1; i >= 1; i--) xStations.push(-baseStops[i]);
  for (const s of baseStops) xStations.push(s);

  const nc = 16; // chordwise subdivisions
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const addSurface = (isUpper: boolean) => {
    const baseOffset = positions.length / 3;
    const cols = nc + 1;

    for (let xi = 0; xi < xStations.length; xi++) {
      const x = xStations[xi];
      const ax = Math.abs(x);
      const le = leadingEdgeZ(ax);
      const te = trailingEdgeZ(ax);

      for (let ci = 0; ci <= nc; ci++) {
        const cNorm = ci / nc;
        const z = le + (te - le) * cNorm;
        const { upper, lower } = airfoilHeights(x, z);
        const y = isUpper ? upper : lower;
        positions.push(x, y, z);
        uvs.push((x + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
      }
    }

    for (let xi = 0; xi < xStations.length - 1; xi++) {
      for (let ci = 0; ci < nc; ci++) {
        const a = baseOffset + xi * cols + ci;
        const b = baseOffset + (xi + 1) * cols + ci;
        const c = baseOffset + (xi + 1) * cols + (ci + 1);
        const d = baseOffset + xi * cols + (ci + 1);
        if (isUpper) {
          indices.push(a, d, b, b, d, c);
        } else {
          indices.push(a, b, d, b, c, d);
        }
      }
    }
  };

  addSurface(true);
  addSurface(false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the B-2 beveled ExtrudeGeometry perimeter shell (`depth: 0.14`, `bevelEnabled: true`,
 * `bevelThickness: 0.08`, `bevelSize: 0.06`, `bevelSegments: 4`) tapered cleanly at edges.
 */
function buildFlyingWingBevelRim(): THREE.BufferGeometry {
  const BEVEL = 0.06;
  const miterZ = BEVEL / Math.sin(THREE.MathUtils.degToRad(90 - SWEEP_DEG)); // exact miter offset at 33° apex
  const insetX = (x: number) => {
    const s = Math.sign(x);
    const ax = Math.max(0, Math.abs(x) - BEVEL);
    return s * ax;
  };
  const insetLE = (ax: number) => leadingEdgeZ(ax) + miterZ * 0.86;
  const insetTE = (ax: number) => trailingEdgeZ(ax) - miterZ * 0.82;

  const shape = new THREE.Shape();
  shape.moveTo(0, HALF_LEN - miterZ);
  shape.lineTo(HALF_SPAN - BEVEL, -insetLE(HALF_SPAN));
  shape.lineTo(HALF_SPAN - BEVEL, -insetTE(HALF_SPAN));

  const rightTE: Array<[number, number]> = [
    [2.1, insetTE(2.1)],
    [1.54, insetTE(1.54)],
    [1.22, insetTE(1.22)],
    [0.72, insetTE(0.72)],
    [0.45, insetTE(0.45)],
    [0.0, HALF_LEN - miterZ],
  ];
  for (const [rx, rz] of rightTE) shape.lineTo(insetX(rx), -rz);

  const leftTE: Array<[number, number]> = [
    [-0.45, insetTE(0.45)],
    [-0.72, insetTE(0.72)],
    [-1.22, insetTE(1.22)],
    [-1.54, insetTE(1.54)],
    [-2.1, insetTE(2.1)],
    [-HALF_SPAN, insetTE(HALF_SPAN)],
  ];
  for (const [lx, lz] of leftTE) shape.lineTo(insetX(lx), -lz);

  shape.lineTo(-(HALF_SPAN - BEVEL), -insetLE(HALF_SPAN));
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 8,
  });

  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const rawY = pos.getY(i);
    const z = pos.getZ(i);
    const yNorm = THREE.MathUtils.clamp((rawY - 0.07) / 0.15, -1, 1);
    const { upper, lower } = airfoilHeights(x, z);
    pos.setY(i, yNorm >= 0 ? upper * yNorm : -lower * yNorm);
    uv.setXY(i, (x + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sleek, organically blended dorsal S-duct nacelle fairing that tapers
 * smoothly into the flying-wing upper skin along both its lateral skirts and aft slope.
 */
function buildBlendedNacelleFairing(side: -1 | 1, cx: number): THREE.BufferGeometry {
  const nz = 18;
  const nx = 14;
  const zStart = -0.37;
  const zEnd = 0.46;
  const halfW = 0.24;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let zi = 0; zi <= nz; zi++) {
    const vz = zi / nz; // 0 = front intake lip, 1 = aft exhaust trough
    const z = zStart + (zEnd - zStart) * vz;
    // Smooth longitudinal envelope: rises cleanly behind intake, tapers gently into rear exhaust deck
    const envZ = Math.pow(Math.sin(Math.pow(vz, 0.78) * Math.PI), 0.72) * (1 - vz * 0.22);
    const localHalfW = halfW * (0.78 + 0.22 * Math.sin(vz * Math.PI));

    for (let xi = 0; xi <= nx; xi++) {
      const ux = (xi / nx) * 2 - 1; // -1 .. +1
      const dx = ux * localHalfW;
      const wx = cx + dx;
      const wingY = airfoilHeights(wx, z).upper;
      // Raised-cosine skirt tapers seamlessly to 0 at dx = ±localHalfW
      const skirt = Math.pow(Math.cos((ux * Math.PI) / 2), 1.65);
      // Slight S-duct inboard curve near middle
      const crestH = 0.072 * envZ * skirt;
      const wy = wingY + crestH - 0.004;
      positions.push(dx, wy, z);
      uvs.push((wx + HALF_SPAN) / SPAN, 1 - (z + HALF_LEN) / LENGTH);
    }
  }

  const cols = nx + 1;
  for (let zi = 0; zi < nz; zi++) {
    for (let xi = 0; xi < nx; xi++) {
      const a = zi * cols + xi;
      const b = zi * cols + (xi + 1);
      const c = (zi + 1) * cols + (xi + 1);
      const d = (zi + 1) * cols + xi;
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  void side;
  return geo;
}

/** Builds a sculpted dorsal S-duct engine nacelle fairing + diamond sawtooth intake + recessed titanium exhaust trough. */
function buildEngineNacelle(
  side: -1 | 1,
  airframeMat: THREE.Material,
  intakeLipMat: THREE.Material,
  throatMat: THREE.Material,
  tileMat: THREE.Material,
  glowMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const cx = side * 0.58;

  // 1. Organically blended dorsal S-duct fairing tapering cleanly into wing spine
  const humpGeo = buildBlendedNacelleFairing(side, cx);
  const hump = new THREE.Mesh(humpGeo, airframeMat);
  hump.position.set(cx, 0, 0);
  hump.castShadow = true;
  hump.receiveShadow = true;
  g.add(hump);

  // 2. Sharp diamond/sawtooth front air intake lip flush at front of nacelle (x = ±0.58, y = 0.16, z = -0.37)
  const lipShape = new THREE.Shape();
  lipShape.moveTo(-0.155, -0.014);
  lipShape.lineTo(-0.075, 0.056);
  lipShape.lineTo(0.0, 0.03); // central W-splitter peak
  lipShape.lineTo(0.075, 0.056);
  lipShape.lineTo(0.155, -0.014);
  lipShape.lineTo(0.085, -0.03);
  lipShape.lineTo(-0.085, -0.03);
  lipShape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.118, -0.01);
  hole.lineTo(-0.07, 0.038);
  hole.lineTo(0.0, 0.016);
  hole.lineTo(0.07, 0.038);
  hole.lineTo(0.118, -0.01);
  hole.lineTo(0.065, -0.022);
  hole.lineTo(-0.065, -0.022);
  hole.closePath();
  lipShape.holes.push(hole);

  const lipGeo = new THREE.ExtrudeGeometry(lipShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  const intakeLip = new THREE.Mesh(lipGeo, intakeLipMat);
  intakeLip.position.set(cx, 0.152, -0.39);
  intakeLip.rotation.x = 0.12;
  intakeLip.rotation.y = side * -0.14;
  g.add(intakeLip);

  // Dark S-duct recessed interior cavity + splitter vane
  const throat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.058, 0.13), throatMat);
  throat.position.set(cx, 0.15, -0.32);
  g.add(throat);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.054, 0.1), intakeLipMat);
  splitter.position.set(cx, 0.152, -0.36);
  g.add(splitter);

  // 3. Recessed Exhaust Trough on upper rear slope (x = ±0.58, y = 0.11, z = +0.58)
  const troughGroup = new THREE.Group();
  troughGroup.position.set(cx, 0.11, 0.58);
  troughGroup.rotation.x = 0.12; // follows downward trailing slope

  // Side & rear raised composite shroud walls forming the recessed trough
  const shroudL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.048, 0.34), airframeMat);
  shroudL.position.set(-0.155, 0.018, 0.02);
  const shroudR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.048, 0.34), airframeMat);
  shroudR.position.set(0.155, 0.018, 0.02);
  troughGroup.add(shroudL, shroudR);

  // Heat-resistant dark titanium/ceramic tiled trough floor (#2a2d34, metalness 0.82, roughness 0.45)
  const tileDeck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.34), tileMat);
  tileDeck.position.set(0, -0.004, 0.02);
  troughGroup.add(tileDeck);

  // Individual ceramic heat-shield tile ribs for crisp surface detail
  for (let t = -2; t <= 2; t++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.008, 0.012), intakeLipMat);
    rib.position.set(0, 0.009, 0.02 + t * 0.062);
    troughGroup.add(rib);
  }

  // Recessed nozzle slot + subtle dim orange-amber thermal glow (#ff4500, emissiveIntensity 0.18)
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 0.06), throatMat);
  slot.position.set(0, 0.012, -0.13);
  const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.02, 0.055), glowMat);
  glowStrip.position.set(0, 0.01, -0.11);
  troughGroup.add(slot, glowStrip);

  g.add(troughGroup);
  return g;
}

/** Builds the 4-pane angled gold-tinted radar-reflective cockpit canopy flush at (0, 0.24, -0.58). */
function buildStealthCanopy(
  glassMat: THREE.Material,
  frameMat: THREE.Material,
  goldAccentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(0, 0.21, -0.58);

  // Sculpted dorsal cockpit fairing spine blending into wing surface
  const fairingGeo = new THREE.SphereGeometry(0.16, 18, 12);
  fairingGeo.scale(1.18, 0.44, 1.95);
  const fairing = new THREE.Mesh(fairingGeo, frameMat);
  fairing.position.set(0, -0.025, 0.06);
  g.add(fairing);

  // 4 flush angled radar-stealth panes sloping cleanly forward-downward toward nose
  // [posX, posY, posZ, rotX (+ leans top backward), rotY, rotZ, width, height]
  const panes: Array<[number, number, number, number, number, number, number, number]> = [
    [-0.056, 0.022, -0.055, 0.88, 0.36, -0.22, 0.115, 0.135], // Front-left windshield
    [0.056, 0.022, -0.055, 0.88, -0.36, 0.22, 0.115, 0.135], // Front-right windshield
    [-0.118, 0.008, 0.045, 0.62, 1.05, -0.26, 0.12, 0.095], // Side-left pane
    [0.118, 0.008, 0.045, 0.62, -1.05, 0.26, 0.12, 0.095], // Side-right pane
  ];

  for (const [px, py, pz, rx, ry, rz, w, h] of panes) {
    const paneHolder = new THREE.Group();
    paneHolder.position.set(px, py, pz);
    paneHolder.rotation.set(rx, ry, rz);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.01), glassMat);
    const goldBack = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.88), goldAccentMat);
    goldBack.position.z = -0.006;

    // Razor-thin matte frame dividers around each pane
    const borderTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.008, 0.014), frameMat);
    borderTop.position.y = h * 0.5;
    const borderBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.008, 0.014), frameMat);
    borderBot.position.y = -h * 0.5;
    const borderSideL = new THREE.Mesh(new THREE.BoxGeometry(0.008, h, 0.014), frameMat);
    borderSideL.position.x = -w * 0.5;
    const borderSideR = new THREE.Mesh(new THREE.BoxGeometry(0.008, h, 0.014), frameMat);
    borderSideR.position.x = w * 0.5;

    paneHolder.add(glass, goldBack, borderTop, borderBot, borderSideL, borderSideR);
    g.add(paneHolder);
  }

  // Flush central windshield nose pillar divider
  const centerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.135, 0.014), frameMat);
  centerStrut.position.set(0, 0.025, -0.062);
  centerStrut.rotation.x = 0.88;
  g.add(centerStrut);

  return g;
}

/** Creates a soft horizontal gradient texture for translucent exhaust contrail ribbons. */
function createContrailTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, "rgba(255,255,255,0.85)");
  g.addColorStop(0.25, "rgba(235,244,255,0.52)");
  g.addColorStop(0.7, "rgba(210,228,255,0.18)");
  g.addColorStop(1.0, "rgba(200,220,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);

  // Soft edge feathering across width
  const sideMask = ctx.createLinearGradient(0, 0, 64, 0);
  sideMask.addColorStop(0, "rgba(0,0,0,1)");
  sideMask.addColorStop(0.22, "rgba(0,0,0,0)");
  sideMask.addColorStop(0.78, "rgba(0,0,0,0)");
  sideMask.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = sideMask;
  ctx.fillRect(0, 0, 64, 256);
  ctx.globalCompositeOperation = "source-over";

  return makeTex(c, true);
}

/**
 * Reusable Procedural B-2 Spirit Stealth Bomber (`THREE.Group`).
 * Centered at (0,0,0) facing -Z, wingspan 5.2 units, length 2.1 units.
 * Exposes `group.userData.b2Controller` (`update(t)`, `setFlightPose(rotZ, rotX)`, `dispose()`).
 */
export function createB2Bomber(options: B2BomberOptions = {}): THREE.Group {
  const root = new THREE.Group();
  root.name = "B2StealthBomber";

  const textures = createB2TextureBundle();
  const contrailTex = createContrailTexture();

  const disposables: Array<{ dispose: () => void }> = [
    textures.map,
    textures.bumpMap,
    textures.roughnessMap,
    contrailTex,
  ];

  // 1. Anti-plastic matte metallic RAM composite material (stealth charcoal composite)
  const airframeMat = new THREE.MeshStandardMaterial({
    map: textures.map,
    bumpMap: textures.bumpMap,
    bumpScale: 0.015,
    roughnessMap: textures.roughnessMap,
    roughness: 0.78,
    metalness: 0.54,
    envMapIntensity: 1.05,
  });

  const intakeLipMat = new THREE.MeshStandardMaterial({
    color: B2_PALETTE.intakeLip,
    roughness: 0.9,
    metalness: 0.25,
  });
  const throatMat = new THREE.MeshBasicMaterial({ color: B2_PALETTE.intakeThroat });

  const tileMat = new THREE.MeshStandardMaterial({
    color: B2_PALETTE.exhaustTile,
    metalness: 0.82,
    roughness: 0.45,
  });
  const exhaustGlowMat = new THREE.MeshStandardMaterial({
    color: "#3A1A0E",
    emissive: new THREE.Color(B2_PALETTE.exhaustGlow),
    emissiveIntensity: options.flying === false ? 0.0 : 0.18,
    roughness: 0.5,
  });

  // 2. Gold-tinted radar-reflective physical canopy material
  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: B2_PALETTE.canopyGlass,
    metalness: 0.9,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.5,
    sheen: 0.5,
    sheenColor: new THREE.Color(B2_PALETTE.canopyGoldSheen),
  });
  const canopyFrameMat = new THREE.MeshStandardMaterial({
    color: B2_PALETTE.canopyFrame,
    roughness: 0.78,
    metalness: 0.45,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: B2_PALETTE.canopyGoldSheen,
    metalness: 0.88,
    roughness: 0.22,
  });

  disposables.push(
    airframeMat,
    intakeLipMat,
    throatMat,
    tileMat,
    exhaustGlowMat,
    canopyGlassMat,
    canopyFrameMat,
    goldAccentMat
  );

  // Airframe body sub-group (allows banking rotZ & pitch rotX cleanly)
  const airframe = new THREE.Group();
  airframe.name = "B2Airframe";
  root.add(airframe);

  // 3. Flying-wing hull (beveled perimeter rim + sculpted lofted airfoil skin)
  const wingRimGeo = buildFlyingWingBevelRim();
  const wingSkinGeo = buildLoftedAirfoilSkin();
  disposables.push(wingRimGeo, wingSkinGeo);

  const wingRimMesh = new THREE.Mesh(wingRimGeo, airframeMat);
  wingRimMesh.castShadow = options.castShadow ?? true;
  wingRimMesh.receiveShadow = options.receiveShadow ?? true;

  const wingSkinMesh = new THREE.Mesh(wingSkinGeo, airframeMat);
  wingSkinMesh.castShadow = options.castShadow ?? true;
  wingSkinMesh.receiveShadow = options.receiveShadow ?? true;

  airframe.add(wingSkinMesh, wingRimMesh);

  // 4. Recessed dorsal engine nacelles & exhaust troughs (left & right)
  const nacelleL = buildEngineNacelle(-1, airframeMat, intakeLipMat, throatMat, tileMat, exhaustGlowMat);
  const nacelleR = buildEngineNacelle(1, airframeMat, intakeLipMat, throatMat, tileMat, exhaustGlowMat);
  airframe.add(nacelleL, nacelleR);

  // 5. 4-pane angled stealth canopy
  const canopy = buildStealthCanopy(canopyGlassMat, canopyFrameMat, goldAccentMat);
  airframe.add(canopy);

  // 6. Belly weapon-bay double rectangular seam outline on underside (y = -0.02)
  const seamMat = new THREE.MeshStandardMaterial({
    color: B2_PALETTE.ramDark,
    roughness: 0.82,
    metalness: 0.4,
  });
  disposables.push(seamMat);

  const weaponBayGroup = new THREE.Group();
  weaponBayGroup.position.set(0, -0.02, 0.12);
  for (const side of [-1, 1]) {
    const bx = side * 0.22;
    const bayBorderW = 0.32;
    const bayBorderL = 0.56;
    const t = 0.011;
    const h = 0.048;
    const longL = new THREE.Mesh(new THREE.BoxGeometry(t, h, bayBorderL), seamMat);
    longL.position.set(bx - bayBorderW * 0.5, 0, 0);
    const longR = new THREE.Mesh(new THREE.BoxGeometry(t, h, bayBorderL), seamMat);
    longR.position.set(bx + bayBorderW * 0.5, 0, 0);
    const endF = new THREE.Mesh(new THREE.BoxGeometry(bayBorderW, h, t), seamMat);
    endF.position.set(bx, 0, -bayBorderL * 0.5);
    const endB = new THREE.Mesh(new THREE.BoxGeometry(bayBorderW, h, t), seamMat);
    endB.position.set(bx, 0, bayBorderL * 0.5);
    weaponBayGroup.add(longL, longR, endF, endB);
  }
  airframe.add(weaponBayGroup);

  // 7. Recessed wingtip navigation strobe lights (#ff2222 left, #22ff66 right), pulsing every 1.2s
  const strobeRedMat = new THREE.MeshBasicMaterial({ color: B2_PALETTE.strobeRed });
  const strobeGreenMat = new THREE.MeshBasicMaterial({ color: B2_PALETTE.strobeGreen });
  const strobeGeo = new THREE.BoxGeometry(0.032, 0.016, 0.048);
  disposables.push(strobeRedMat, strobeGreenMat, strobeGeo);

  const strobeLeft = new THREE.Mesh(strobeGeo, strobeRedMat);
  strobeLeft.position.set(-2.57, 0.008, 0.71);
  const strobeRight = new THREE.Mesh(strobeGeo, strobeGreenMat);
  strobeRight.position.set(2.57, 0.008, 0.71);
  airframe.add(strobeLeft, strobeRight);

  // 8. Thin translucent contrail ribbons trailing from the two rear exhaust troughs
  const contrailMat = new THREE.MeshBasicMaterial({
    map: contrailTex,
    color: "#E8F2FF",
    transparent: true,
    opacity: options.flying === false ? 0 : 0.25,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const contrailGeo = new THREE.PlaneGeometry(0.24, 3.4, 1, 10);
  contrailGeo.rotateX(-Math.PI / 2);
  contrailGeo.translate(0, 0, 1.7);
  disposables.push(contrailMat, contrailGeo);

  const contrailsGroup = new THREE.Group();
  contrailsGroup.visible = options.showContrails ?? true;
  for (const side of [-1, 1]) {
    const ribbon = new THREE.Mesh(contrailGeo, contrailMat);
    ribbon.position.set(side * 0.58, 0.105, 0.64);
    contrailsGroup.add(ribbon);
  }
  airframe.add(contrailsGroup);

  // 9. Strong cool rim directional light (#a8c8ff, intensity 1.8) from behind/above
  if (options.attachRimLight ?? true) {
    const rimLight = new THREE.DirectionalLight(B2_PALETTE.rimLight, 1.8);
    rimLight.name = "B2CoolRimLight";
    rimLight.position.set(0, 4.5, 5.5);
    rimLight.target.position.set(0, 0, 0);
    root.add(rimLight, rimLight.target);
  }

  // Apply initial transform options
  if (options.scale !== undefined) root.scale.setScalar(options.scale);
  if (options.position) root.position.set(...options.position);
  if (options.rotation) root.rotation.set(...options.rotation);

  const controller: B2BomberController = {
    update: (timeSeconds: number, state?: { flying?: boolean; bank?: number; pitch?: number }) => {
      const isFlying = state?.flying ?? (options.flying !== false);
      // 1.2s strobe pulse cycle (crisp double-flash pulse)
      const cycle = ((timeSeconds % 1.2) + 1.2) % 1.2;
      const pulse =
        cycle < 0.08
          ? 1.0
          : cycle >= 0.16 && cycle < 0.24
            ? 0.9
            : 0.15;
      strobeLeft.scale.setScalar(0.65 + pulse * 0.55);
      strobeRight.scale.setScalar(0.65 + pulse * 0.55);
      strobeRedMat.color.set(B2_PALETTE.strobeRed).multiplyScalar(0.35 + pulse * 0.85);
      strobeGreenMat.color.set(B2_PALETTE.strobeGreen).multiplyScalar(0.35 + pulse * 0.85);

      // Exhaust thermal glow + contrail ribbon shimmer when flying
      exhaustGlowMat.emissiveIntensity = isFlying ? 0.18 + Math.sin(timeSeconds * 8.0) * 0.02 : 0.0;
      contrailMat.opacity = isFlying ? 0.23 + Math.sin(timeSeconds * 3.5) * 0.03 : 0.0;

      if (state?.bank !== undefined) airframe.rotation.z = state.bank;
      if (state?.pitch !== undefined) airframe.rotation.x = state.pitch;
    },
    setFlightPose: (bankRotZ: number, pitchRotX: number) => {
      airframe.rotation.z = bankRotZ;
      airframe.rotation.x = pitchRotX;
    },
    textures,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };

  root.userData.b2Controller = controller;
  return root;
}

/** Convenience helper to animate/update a `createB2Bomber()` group inside a frame loop. */
export function updateB2Bomber(
  bomber: THREE.Group,
  timeSeconds: number,
  state?: { flying?: boolean; bank?: number; pitch?: number }
): void {
  const ctrl = bomber.userData.b2Controller as B2BomberController | undefined;
  ctrl?.update(timeSeconds, state);
}
