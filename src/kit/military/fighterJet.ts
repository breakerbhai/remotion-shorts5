// KIT · MILITARY · PROCEDURAL TWIN-ENGINE STEALTH / MULTI-ROLE FIGHTER JET
// Inspired by J-20 / Su-30 silhouettes: lofted chined fuselage, LatheGeometry radome + pitot,
// golden-tinted transparent bubble canopy over detailed cockpit/ejection-seat/HUD interior,
// beveled delta wings + LERX + canards + canted twin tails, stealth intakes, segmented titanium
// afterburner nozzles, slotted underwing pylons (`missileMounts[]`), 1024x1024 splinter camo,
// and dual-mode `renderFighterJet(ctx, options)` for Three.js and 2.5D CanvasRenderingContext2D.
import * as THREE from "three";

export const JET_PALETTE = {
  camoMid: "#4A525A",
  camoDark: "#363C42",
  camoLight: "#606870",
  camoAccent: "#252A2F",
  radomeDark: "#2A2E33",
  nozzleTitanium: "#2B2D30",
  intakeDark: "#101316",
  canopyGold: "#B89242",
  hudGreen: "#34D399",
  navRed: "#EF4444",
  navGreen: "#22C55E",
  afterburnerBlue: "#60A5FA",
  afterburnerOrange: "#FF6B1A",
  afterburnerCore: "#FFF3B0",
  ink: "#111111",
} as const;

export interface FighterJetCanvas2DOptions {
  x?: number;
  y?: number;
  scale?: number;
  bankAngle?: number;
}

export interface FighterJetOptions {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  throttle?: number; // 0..1
  afterburner?: number; // 0..1.5
  canardDeflection?: number;
  camoColors?: [string, string, string, string];
  unitCode?: string;
  inkOutlines?: boolean;
  inkColor?: string;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  canvas2D?: FighterJetCanvas2DOptions;
}

export interface FighterJetTextureBundle {
  airframeMap: THREE.CanvasTexture;
  airframeBump: THREE.CanvasTexture;
  airframeRoughness: THREE.CanvasTexture;
}

export interface FighterJetHandle {
  group: THREE.Group;
  airframe: THREE.Group;
  canards: THREE.Object3D[];
  missileMounts: THREE.Group[];
  afterburners: THREE.Group[];
  textures: FighterJetTextureBundle;
  setFlightState: (state: {
    throttle?: number;
    afterburner?: number;
    canardDeflection?: number;
    time?: number;
  }) => void;
}

export type FighterJetRenderTarget =
  | THREE.Object3D
  | { scene: THREE.Object3D }
  | { parent: THREE.Object3D }
  | CanvasRenderingContext2D;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTex(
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

function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates 1024x1024 matte stealth splinter air-superiority camo, panel lines,
 * rivet grids, tactical stencil numbers, and aft exhaust soot weathering.
 */
export function createFighterJetTextureBundle(
  options: FighterJetOptions = {}
): FighterJetTextureBundle {
  const S = 1024;
  const cols = options.camoColors ?? [
    JET_PALETTE.camoMid,
    JET_PALETTE.camoDark,
    JET_PALETTE.camoLight,
    JET_PALETTE.camoAccent,
  ];
  const rng = makeRng(9973);

  const [cAlb, gAlb] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  // Base steel-grey matte coat (roughness ~0.82)
  gAlb.fillStyle = cols[0];
  gAlb.fillRect(0, 0, S, S);
  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  gRgh.fillStyle = "rgb(209,209,209)";
  gRgh.fillRect(0, 0, S, S);

  // Sharp angular splinter air-superiority camouflage polygons
  for (let i = 0; i < 42; i++) {
    const cx = rng() * S;
    const cy = rng() * S;
    const w = 90 + rng() * 230;
    const h = 55 + rng() * 140;
    const ang = ((Math.floor(rng() * 6) - 3) * Math.PI) / 12;
    const col = i % 3 === 0 ? cols[1] : i % 3 === 1 ? cols[2] : cols[3];

    gAlb.save();
    gAlb.translate(cx, cy);
    gAlb.rotate(ang);
    gAlb.fillStyle = col;
    gAlb.globalAlpha = i % 3 === 2 ? 0.34 : 0.72;
    gAlb.beginPath();
    gAlb.moveTo(-w * 0.5, -h * 0.35);
    gAlb.lineTo(w * 0.2, -h * 0.5);
    gAlb.lineTo(w * 0.55, h * 0.15);
    gAlb.lineTo(-w * 0.15, h * 0.5);
    gAlb.closePath();
    gAlb.fill();
    gAlb.restore();
  }

  // Aircraft skin panel grid lines & recessed rivets
  const stepX = 128;
  const stepY = 128;
  for (let x = 0; x < S; x += stepX) {
    for (let y = 0; y < S; y += stepY) {
      gAlb.strokeStyle = "rgba(18, 20, 24, 0.58)";
      gAlb.lineWidth = 2.4;
      gAlb.strokeRect(x + 1, y + 1, stepX - 2, stepY - 2);

      gBmp.strokeStyle = "rgb(72,72,72)";
      gBmp.lineWidth = 3;
      gBmp.strokeRect(x + 1, y + 1, stepX - 2, stepY - 2);

      // Inspection access hatch in every 3rd panel
      if (((x / stepX + y / stepY) | 0) % 3 === 0) {
        gAlb.strokeStyle = "rgba(25, 28, 32, 0.45)";
        gAlb.lineWidth = 1.6;
        gAlb.strokeRect(x + 22, y + 24, 34, 24);
        gBmp.strokeStyle = "rgb(88,88,88)";
        gBmp.strokeRect(x + 22, y + 24, 34, 24);
      }

      // Rivet rows along panel edges
      for (let rx = x + 12; rx < x + stepX - 8; rx += 18) {
        for (const ry of [y + 8, y + stepY - 8]) {
          gAlb.fillStyle = "rgba(118, 126, 134, 0.45)";
          gAlb.beginPath();
          gAlb.arc(rx, ry, 1.8, 0, Math.PI * 2);
          gAlb.fill();
          gBmp.fillStyle = "rgb(198,198,198)";
          gBmp.beginPath();
          gBmp.arc(rx, ry, 1.8, 0, Math.PI * 2);
          gBmp.fill();
        }
      }
    }
  }

  // Subtle airflow streaks & panel grime
  for (let i = 0; i < 240; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const len = 24 + rng() * 90;
    gAlb.fillStyle = rng() > 0.5 ? "rgba(20, 22, 26, 0.14)" : "rgba(130, 140, 150, 0.10)";
    gAlb.fillRect(x, y, 2.2, len);
  }

  // Tail exhaust soot band along lower-V edge (y near S)
  const soot = gAlb.createLinearGradient(0, S - 150, 0, S);
  soot.addColorStop(0, "rgba(16, 18, 20, 0)");
  soot.addColorStop(1, "rgba(16, 18, 20, 0.42)");
  gAlb.fillStyle = soot;
  gAlb.fillRect(0, S - 150, S, 150);

  return {
    airframeMap: toTex(cAlb, true, 2, 2),
    airframeBump: toTex(cBmp, false, 2, 2),
    airframeRoughness: toTex(cRgh, false, 2, 2),
  };
}

function addJetMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  edgeThreshold = 26
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  if (inkLine) {
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeThreshold), inkLine));
  }
  parent.add(m);
  return m;
}

/**
 * Multi-station lofted stealth fuselage cross-sections (chined belly, sloped upper shoulders,
 * raised cockpit spine, and twin-engine rear fuselage fairing).
 */
function buildLoftedFuselageGeometry(): THREE.BufferGeometry {
  // Stations: [z, halfWidth, topY, shoulderY, chineY, bellyY, spineWidthFrac]
  const stations: Array<[number, number, number, number, number, number, number]> = [
    [-7.55, 0.44, 0.24, 0.16, -0.02, -0.22, 0.45], // radome seam
    [-6.20, 0.68, 0.36, 0.24, -0.02, -0.30, 0.46], // forward avionics bay
    [-4.80, 0.84, 0.44, 0.30, -0.02, -0.36, 0.44], // cockpit front sill
    [-3.10, 0.92, 0.46, 0.32, -0.02, -0.40, 0.46], // cockpit rear sill
    [-1.40, 1.08, 0.62, 0.38, -0.04, -0.42, 0.48], // dorsal spine hump
    [1.20, 1.18, 0.60, 0.36, -0.04, -0.42, 0.52],  // mid-body spine
    [4.40, 1.16, 0.52, 0.32, -0.04, -0.38, 0.56],  // twin-engine bay transition
    [7.55, 1.04, 0.38, 0.24, -0.02, -0.26, 0.62],  // rear nozzle deck
  ];

  // 12-point perimeter per station (clockwise looking from front -Z)
  const ringPts = (st: (typeof stations)[number]): Array<[number, number]> => {
    const [, hw, topY, shY, chY, belY, spFrac] = st;
    const sw = hw * spFrac;
    const bw = hw * 0.64;
    return [
      [0, topY],
      [sw * 0.72, topY * 0.92 + shY * 0.08],
      [hw * 0.78, shY],
      [hw, chY],
      [hw * 0.86, chY * 0.5 + belY * 0.5],
      [bw, belY],
      [0, belY * 1.04],
      [-bw, belY],
      [-hw * 0.86, chY * 0.5 + belY * 0.5],
      [-hw, chY],
      [-hw * 0.78, shY],
      [-sw * 0.72, topY * 0.92 + shY * 0.08],
    ];
  };

  const nRing = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < stations.length; s++) {
    const z = stations[s][0];
    const v = s / (stations.length - 1);
    const pts = ringPts(stations[s]);
    for (let k = 0; k < nRing; k++) {
      const [px, py] = pts[k];
      positions.push(px, py, z);
      uvs.push(k / nRing, v);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    const r0 = s * nRing;
    const r1 = (s + 1) * nRing;
    for (let k = 0; k < nRing; k++) {
      const kn = (k + 1) % nRing;
      const a = r0 + k;
      const b = r0 + kn;
      const c = r1 + kn;
      const d = r1 + k;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Cap front & rear stations
  const frontCenterIdx = positions.length / 3;
  positions.push(0, 0.02, stations[0][0]);
  uvs.push(0.5, 0);
  for (let k = 0; k < nRing; k++) {
    indices.push(frontCenterIdx, k, (k + 1) % nRing);
  }

  const lastRow = (stations.length - 1) * nRing;
  const rearCenterIdx = positions.length / 3;
  positions.push(0, 0.06, stations[stations.length - 1][0]);
  uvs.push(0.5, 1);
  for (let k = 0; k < nRing; k++) {
    indices.push(rearCenterIdx, lastRow + ((k + 1) % nRing), lastRow + k);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sharp pointed radome nose cone (`z = -7.55` to `-9.55`).
 */
function buildRadomeGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 16;
  const length = 2.05;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 0.42 * Math.pow(1 - t, 0.78);
    pts.push(new THREE.Vector2(Math.max(0.004, r), t * length));
  }
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.rotateX(-Math.PI / 2);
  geo.scale(1.04, 0.64, 1.0); // sleak flattened stealth nose profile
  return geo;
}

/**
 * Teardrop bubble canopy glass lofted over cockpit (`z = -5.25` to `-2.35`).
 */
function buildCanopyGlassGeometry(): THREE.BufferGeometry {
  // [z, halfWidth, archHeight, baseY]
  const prof: Array<[number, number, number, number]> = [
    [-5.30, 0.14, 0.05, 0.41],
    [-4.85, 0.36, 0.30, 0.43],
    [-4.20, 0.44, 0.46, 0.44],
    [-3.45, 0.42, 0.44, 0.45],
    [-2.75, 0.32, 0.28, 0.46],
    [-2.20, 0.12, 0.08, 0.48],
  ];
  const arcSegs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < prof.length; s++) {
    const [z, hw, ah, by] = prof[s];
    const v = s / (prof.length - 1);
    for (let k = 0; k <= arcSegs; k++) {
      const u = k / arcSegs;
      const a = Math.PI * (1 - u); // left -> top -> right
      const px = Math.cos(a) * hw;
      const py = by + Math.sin(a) * ah;
      positions.push(px, py, z);
      uvs.push(u, v);
    }
  }

  const stride = arcSegs + 1;
  for (let s = 0; s < prof.length - 1; s++) {
    for (let k = 0; k < arcSegs; k++) {
      const a = s * stride + k;
      const b = s * stride + k + 1;
      const c = (s + 1) * stride + k + 1;
      const d = (s + 1) * stride + k;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Beveled swept airfoil wing/canard/stabilizer geometry built from explicit polygon stations.
 */
function buildBeveledWingGeometry(
  ptsXZ: Array<[number, number]>,
  thickness: number
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  ptsXZ.forEach(([x, z], idx) => {
    // Draw in (x, -z) so after rotateX(-PI/2): +shapeX -> +X, +shapeY -> -Z
    if (idx === 0) s.moveTo(x, -z);
    else s.lineTo(x, -z);
  });
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.55,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Angular stealth air intake cowl (open duct box with swept lip).
 */
function buildStealthIntakeCowl(side: -1 | 1): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.30);
  s.lineTo(0.68, -0.26);
  s.lineTo(0.56, 0.24);
  s.lineTo(0, 0.26);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 4.4,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  if (side < 0) geo.scale(-1, 1, 1);
  // Flip triangle winding if scaled by -1
  if (side < 0) {
    const idx = geo.getIndex();
    if (idx) {
      const arr = idx.array as Uint16Array | Uint32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const tmp = arr[i + 1];
        arr[i + 1] = arr[i + 2];
        arr[i + 2] = tmp;
      }
      idx.needsUpdate = true;
    } else {
      const pos = geo.getAttribute("position");
      for (let i = 0; i < pos.count; i += 3) {
        for (let k = 0; k < 3; k++) {
          const a = pos.array[(i + 1) * 3 + k];
          (pos.array as Float32Array)[(i + 1) * 3 + k] = pos.array[(i + 2) * 3 + k];
          (pos.array as Float32Array)[(i + 2) * 3 + k] = a;
        }
      }
      pos.needsUpdate = true;
    }
    geo.computeVertexNormals();
  }
  return geo;
}

/**
 * Constructs a layered procedural 3D Twin-Engine Fighter Jet (`THREE.Group`).
 */
export function createFighterJet(options: FighterJetOptions = {}): FighterJetHandle {
  const tex = createFighterJetTextureBundle(options);
  const ink = options.inkOutlines !== false;
  const cast = options.castShadow !== false;
  const recv = options.receiveShadow !== false;
  const baseRough = clamp(options.roughness ?? 0.81, 0.72, 0.92);

  const root = new THREE.Group();
  root.name = "StealthFighterJet";

  const airframe = new THREE.Group();
  root.add(airframe);

  const inkLine = ink
    ? new THREE.LineBasicMaterial({
        color: options.inkColor ?? JET_PALETTE.ink,
        transparent: true,
        opacity: 0.76,
      })
    : null;

  // Keep color = #FFFFFF when airframeMap is bound so splinter camo isn't double-darkened
  const airframeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: tex.airframeMap,
    bumpMap: tex.airframeBump,
    bumpScale: 0.022,
    roughnessMap: tex.airframeRoughness,
    roughness: baseRough,
    metalness: 0.28,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(JET_PALETTE.camoAccent),
    bumpMap: tex.airframeBump,
    bumpScale: 0.015,
    roughness: 0.78,
    metalness: 0.38,
  });

  const radomeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(JET_PALETTE.radomeDark),
    roughness: 0.72,
    metalness: 0.22,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(JET_PALETTE.nozzleTitanium),
    roughness: 0.34,
    metalness: 0.85,
  });

  const pitotSteelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#9AA3AC"),
    roughness: 0.25,
    metalness: 0.92,
  });

  const intakeDarkMat = new THREE.MeshBasicMaterial({
    color: JET_PALETTE.intakeDark,
  });

  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(JET_PALETTE.canopyGold),
    roughness: 0.08,
    metalness: 0.25,
    transmission: 0.45,
    transparent: true,
    opacity: 0.58,
    ior: 1.52,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });

  const hudMat = new THREE.MeshBasicMaterial({
    color: JET_PALETTE.hudGreen,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });

  const navRedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(JET_PALETTE.navRed),
    emissive: new THREE.Color(JET_PALETTE.navRed),
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const navGreenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(JET_PALETTE.navGreen),
    emissive: new THREE.Color(JET_PALETTE.navGreen),
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  // --- 1. BLENDED FUSELAGE, RADOME NOSE CONE & PITOT PROBE ---
  addJetMesh(airframe, buildLoftedFuselageGeometry(), airframeMat, inkLine, [0, 0, 0], [0, 0, 0], cast, recv, 28);
  addJetMesh(airframe, buildRadomeGeometry(), radomeMat, inkLine, [0, 0.02, -7.52], [0, 0, 0], cast, recv, 36);
  // Radome collar ring & needle pitot tube
  addJetMesh(
    airframe,
    new THREE.CylinderGeometry(0.026, 0.042, 0.16, 10),
    pitotSteelMat,
    inkLine,
    [0, 0.02, -9.56],
    [Math.PI / 2, 0, 0],
    cast,
    recv
  );
  addJetMesh(
    airframe,
    new THREE.CylinderGeometry(0.008, 0.018, 0.72, 8),
    pitotSteelMat,
    inkLine,
    [0, 0.02, -9.96],
    [Math.PI / 2, 0, 0],
    cast,
    recv
  );

  // Dorsal spine fairing & twin engine nacelles
  addJetMesh(
    airframe,
    new THREE.CylinderGeometry(0.24, 0.42, 6.4, 10),
    airframeMat,
    inkLine,
    [0, 0.46, 1.5],
    [Math.PI / 2, 0, 0],
    cast,
    recv,
    34
  );
  for (const side of [-1, 1] as const) {
    addJetMesh(
      airframe,
      new THREE.CylinderGeometry(0.48, 0.54, 6.5, 14),
      airframeMat,
      inkLine,
      [side * 0.74, -0.02, 4.25],
      [Math.PI / 2, 0, 0],
      cast,
      recv,
      36
    );
  }

  // --- 2. COCKPIT INTERIOR + GOLDEN-TINTED BUBBLE CANOPY ---
  const cockpit = new THREE.Group();
  airframe.add(cockpit);
  // Recessed cockpit tub & side consoles
  addJetMesh(cockpit, new THREE.BoxGeometry(0.68, 0.22, 2.35), intakeDarkMat, null, [0, 0.36, -3.95], [0, 0, 0], false, recv);
  // Ejection seat backrest + headrest + yellow ejection pull loop
  addJetMesh(cockpit, new THREE.BoxGeometry(0.36, 0.46, 0.14), darkTrimMat, inkLine, [0, 0.55, -3.45], [-0.22, 0, 0], false, false);
  addJetMesh(cockpit, new THREE.BoxGeometry(0.24, 0.20, 0.14), darkTrimMat, inkLine, [0, 0.74, -3.38], [-0.15, 0, 0], false, false);
  addJetMesh(
    cockpit,
    new THREE.TorusGeometry(0.045, 0.012, 6, 12),
    new THREE.MeshBasicMaterial({ color: "#EAB308" }),
    null,
    [0, 0.85, -3.42],
    [0.4, 0, 0],
    false,
    false
  );
  // HUD glare shield & glowing green combiner glass
  addJetMesh(cockpit, new THREE.BoxGeometry(0.34, 0.10, 0.26), darkTrimMat, null, [0, 0.49, -4.68], [0, 0, 0], false, false);
  addJetMesh(cockpit, new THREE.PlaneGeometry(0.22, 0.18), hudMat, null, [0, 0.62, -4.64], [-0.48, 0, 0], false, false);

  // Tinted bubble canopy glass & structural mid-bow frame
  addJetMesh(cockpit, buildCanopyGlassGeometry(), canopyGlassMat, null, [0, 0, 0], [0, 0, 0], false, false);
  addJetMesh(
    cockpit,
    new THREE.TorusGeometry(0.38, 0.024, 8, 16, Math.PI),
    darkTrimMat,
    inkLine,
    [0, 0.43, -4.45],
    [0.18, 0, 0],
    cast,
    recv
  );

  // --- 3. SWEPT DELTA MAIN WINGS, LERX, CANARDS & TWIN CANTED VERTICAL TAILS ---
  const canards: THREE.Object3D[] = [];
  const missileMounts: THREE.Group[] = [];

  for (const side of [-1, 1] as const) {
    // Swept Delta Main Wing
    const wingGeo = buildBeveledWingGeometry(
      [
        [side * 1.05, -1.10],
        [side * 6.10, 3.35],
        [side * 6.10, 5.25],
        [side * 1.15, 5.55],
      ],
      0.095
    );
    addJetMesh(airframe, wingGeo, airframeMat, inkLine, [0, 0.02, 0], [0, 0, 0], cast, recv, 22);

    // Leading-Edge Root Extension (LERX) blending wing into forward intake/fuselage
    const lerxGeo = buildBeveledWingGeometry(
      [
        [side * 0.88, -4.35],
        [side * 1.72, -2.35],
        [side * 1.85, -0.85],
        [side * 1.00, -0.85],
      ],
      0.08
    );
    addJetMesh(airframe, lerxGeo, airframeMat, inkLine, [0, 0.14, 0], [0, 0, 0], cast, recv, 24);

    // Trailing-edge flap/aileron seam strip + wingtip nav pod
    addJetMesh(
      airframe,
      new THREE.BoxGeometry(2.55, 0.055, 0.42),
      darkTrimMat,
      inkLine,
      [side * 3.85, 0.025, 5.18],
      [0, side * -0.06, 0],
      cast,
      recv
    );
    addJetMesh(
      airframe,
      new THREE.CylinderGeometry(0.055, 0.065, 2.25, 10),
      darkTrimMat,
      inkLine,
      [side * 6.14, 0.02, 4.30],
      [Math.PI / 2, 0, 0],
      cast,
      recv
    );
    addJetMesh(
      airframe,
      new THREE.SphereGeometry(0.055, 10, 8),
      side < 0 ? navRedMat : navGreenMat,
      null,
      [side * 6.15, 0.02, 3.16],
      [0, 0, 0],
      false,
      false
    );

    // Forward All-Moving Canard
    const canardPivot = new THREE.Group();
    canardPivot.position.set(side * 0.92, 0.22, -4.15);
    const canardGeo = buildBeveledWingGeometry(
      [
        [0, -0.35],
        [side * 1.62, 0.55],
        [side * 1.54, 1.18],
        [0, 0.92],
      ],
      0.065
    );
    addJetMesh(canardPivot, canardGeo, airframeMat, inkLine, [0, 0, 0], [0, 0, side * 0.08], cast, recv, 22);
    airframe.add(canardPivot);
    canards.push(canardPivot);

    // Twin Outward-Canted Vertical Tail Stabilizer + Rudder Trim
    const vTail = new THREE.Group();
    vTail.position.set(side * 1.24, 0.34, 6.25);
    vTail.rotation.z = side * -0.32; // canted outward ~18 deg
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-1.85, 0);
    tailShape.lineTo(0.25, 2.25);
    tailShape.lineTo(1.15, 2.25);
    tailShape.lineTo(1.55, 0);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    tailGeo.translate(0, 0, -0.0375);
    tailGeo.rotateY(-Math.PI / 2);
    addJetMesh(vTail, tailGeo, airframeMat, inkLine, [0, 0, 0], [0, 0, 0], cast, recv, 22);
    // Top ECM pod cap on vertical tail
    addJetMesh(
      vTail,
      new THREE.CylinderGeometry(0.045, 0.052, 0.92, 8),
      darkTrimMat,
      inkLine,
      [0, 2.26, 0.70],
      [Math.PI / 2, 0, 0],
      cast,
      recv
    );
    airframe.add(vTail);

    // Rear Horizontal Stabilator / Tail Strake
    const hStabGeo = buildBeveledWingGeometry(
      [
        [side * 1.16, 6.10],
        [side * 3.15, 7.25],
        [side * 3.05, 8.20],
        [side * 1.18, 7.80],
      ],
      0.065
    );
    addJetMesh(airframe, hStabGeo, airframeMat, inkLine, [0, 0.04, 0], [0, 0, 0], cast, recv, 22);

    // --- 4. ANGULAR STEALTH AIR INTAKES & TWIN SEGMENTED EXHAUST NOZZLES ---
    const intakeCowl = buildStealthIntakeCowl(side);
    addJetMesh(
      airframe,
      intakeCowl,
      airframeMat,
      inkLine,
      [side * 0.88, -0.06, -3.55],
      [0, side * -0.04, 0],
      cast,
      recv,
      26
    );
    // Recessed dark interior intake duct mouth
    addJetMesh(
      airframe,
      new THREE.BoxGeometry(0.54, 0.44, 0.18),
      intakeDarkMat,
      null,
      [side * 1.22, -0.08, -3.50],
      [0, side * -0.04, 0],
      false,
      false
    );

    // Underwing Slotted Weapon Pylons (2 per wing -> 4 missileMounts total)
    for (const [px, pz] of [
      [side * 2.45, 2.20],
      [side * 3.85, 3.30],
    ] as const) {
      addJetMesh(
        airframe,
        new THREE.BoxGeometry(0.09, 0.30, 1.55),
        darkTrimMat,
        inkLine,
        [px, -0.17, pz],
        [0, 0, 0],
        cast,
        recv
      );
      const mount = new THREE.Group();
      mount.position.set(px, -0.47, pz);
      airframe.add(mount);
      missileMounts.push(mount);
    }
  }

  // --- 5. TWIN TITANIUM EXHAUST NOZZLES & AFTERBURNERS ---
  const afterburners: THREE.Group[] = [];
  for (const side of [-1, 1] as const) {
    const noz = new THREE.Group();
    noz.position.set(side * 0.74, -0.02, 7.55);
    airframe.add(noz);

    // Nozzle base shroud ring
    addJetMesh(
      noz,
      new THREE.CylinderGeometry(0.47, 0.49, 0.38, 18),
      titaniumMat,
      inkLine,
      [0, 0, 0.16],
      [Math.PI / 2, 0, 0],
      cast,
      recv,
      36
    );

    // 14 Segmented Overlapping Titanium Nozzle Petals
    const petalCount = 14;
    for (let p = 0; p < petalCount; p++) {
      const pa = (p / petalCount) * Math.PI * 2;
      const pHolder = new THREE.Group();
      pHolder.rotation.z = pa;
      addJetMesh(
        pHolder,
        new THREE.BoxGeometry(0.16, 0.045, 0.68),
        titaniumMat,
        inkLine,
        [0, 0.40, 0.56],
        [-0.14, 0, 0],
        cast,
        recv,
        28
      );
      noz.add(pHolder);
    }

    // Dark recessed turbine cavity
    addJetMesh(
      noz,
      new THREE.CircleGeometry(0.35, 16),
      intakeDarkMat,
      null,
      [0, 0, 0.32],
      [0, 0, 0],
      false,
      false
    );

    // Afterburner Inner Glow + Multi-Cone Flame
    const abGroup = new THREE.Group();
    abGroup.position.set(0, 0, 0.55);
    noz.add(abGroup);

    const blueDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 16),
      new THREE.MeshBasicMaterial({
        color: JET_PALETTE.afterburnerBlue,
        transparent: true,
        opacity: 0.85,
      })
    );
    abGroup.add(blueDisc);

    const coreConeGeo = new THREE.ConeGeometry(0.24, 1.85, 16);
    coreConeGeo.rotateX(Math.PI / 2);
    const coreCone = new THREE.Mesh(
      coreConeGeo,
      new THREE.MeshBasicMaterial({
        color: JET_PALETTE.afterburnerCore,
        transparent: true,
        opacity: 0.9,
      })
    );
    coreCone.position.set(0, 0, 0.92);
    abGroup.add(coreCone);

    const outerConeGeo = new THREE.ConeGeometry(0.34, 2.85, 16);
    outerConeGeo.rotateX(Math.PI / 2);
    const outerCone = new THREE.Mesh(
      outerConeGeo,
      new THREE.MeshBasicMaterial({
        color: JET_PALETTE.afterburnerOrange,
        transparent: true,
        opacity: 0.55,
      })
    );
    outerCone.position.set(0, 0, 1.42);
    abGroup.add(outerCone);

    afterburners.push(abGroup);
  }

  const setFlightState: FighterJetHandle["setFlightState"] = (st) => {
    const ab = clamp(st.afterburner ?? st.throttle ?? 0.85, 0, 1.6);
    const time = st.time ?? 0;
    const defl = st.canardDeflection ?? 0;
    for (const c of canards) {
      c.rotation.x = defl;
    }
    for (let i = 0; i < afterburners.length; i++) {
      const g = afterburners[i];
      g.visible = ab > 0.04;
      if (g.visible) {
        const flicker = 0.93 + Math.sin(time * 32 + i * 1.4) * 0.07;
        g.scale.set(0.85 + ab * 0.18, 0.85 + ab * 0.18, ab * flicker);
      }
    }
  };

  setFlightState({
    throttle: options.throttle ?? 0.9,
    afterburner: options.afterburner ?? 0.9,
    canardDeflection: options.canardDeflection ?? -0.06,
  });

  if (options.position) root.position.set(...options.position);
  if (options.rotation) root.rotation.set(...options.rotation);
  if (options.scale !== undefined) root.scale.setScalar(options.scale);

  return {
    group: root,
    airframe,
    canards,
    missileMounts,
    afterburners,
    textures: tex,
    setFlightState,
  };
}

/**
 * 2.5D Comic-Toon Canvas2D renderer for the Fighter Jet.
 */
function renderFighterJet2D(ctx: CanvasRenderingContext2D, options: FighterJetOptions = {}): void {
  const c2 = options.canvas2D ?? {};
  const cx = c2.x ?? (ctx.canvas ? ctx.canvas.width * 0.5 : 640);
  const cy = c2.y ?? (ctx.canvas ? ctx.canvas.height * 0.5 : 360);
  const sc = (c2.scale ?? 1) * (options.scale ?? 1);
  const bank = c2.bankAngle ?? -0.18;
  const ink = options.inkColor ?? JET_PALETTE.ink;
  const ab = clamp(options.afterburner ?? options.throttle ?? 0.9, 0, 1.5);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank);
  ctx.scale(sc, sc);

  // Afterburner plumes
  if (ab > 0.05) {
    for (const py of [-14, 14]) {
      const grad = ctx.createLinearGradient(220, py, 360, py);
      grad.addColorStop(0, "rgba(255, 243, 176, 0.95)");
      grad.addColorStop(0.45, "rgba(255, 107, 26, 0.72)");
      grad.addColorStop(1, "rgba(255, 107, 26, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(220, py - 11);
      ctx.lineTo(220 + 130 * ab, py);
      ctx.lineTo(220, py + 11);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Swept delta wing
  ctx.fillStyle = JET_PALETTE.camoMid;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, -14);
  ctx.lineTo(95, -135);
  ctx.lineTo(155, -130);
  ctx.lineTo(165, 130);
  ctx.lineTo(95, 135);
  ctx.lineTo(-40, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fuselage + radome nose
  ctx.fillStyle = JET_PALETTE.camoDark;
  ctx.beginPath();
  ctx.moveTo(-245, 0);
  ctx.lineTo(-140, -24);
  ctx.lineTo(205, -26);
  ctx.lineTo(220, 26);
  ctx.lineTo(-140, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden-tinted bubble canopy
  ctx.fillStyle = JET_PALETTE.canopyGold;
  ctx.beginPath();
  ctx.ellipse(-95, -12, 46, 14, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function isCanvas2D(ctx: FighterJetRenderTarget): ctx is CanvasRenderingContext2D {
  return (
    typeof ctx === "object" &&
    ctx !== null &&
    typeof (ctx as CanvasRenderingContext2D).fillRect === "function" &&
    typeof (ctx as CanvasRenderingContext2D).beginPath === "function"
  );
}

export function renderFighterJet(ctx: CanvasRenderingContext2D, options?: FighterJetOptions): void;
export function renderFighterJet(
  ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D },
  options?: FighterJetOptions
): FighterJetHandle;
export function renderFighterJet(
  ctx: FighterJetRenderTarget,
  options: FighterJetOptions = {}
): FighterJetHandle | void {
  if (isCanvas2D(ctx)) {
    renderFighterJet2D(ctx, options);
    return;
  }
  const handle = createFighterJet(options);
  if (ctx instanceof THREE.Object3D) {
    ctx.add(handle.group);
  } else if ("scene" in ctx && ctx.scene instanceof THREE.Object3D) {
    ctx.scene.add(handle.group);
  } else if ("parent" in ctx && ctx.parent instanceof THREE.Object3D) {
    ctx.parent.add(handle.group);
  }
  return handle;
}
