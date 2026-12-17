// KIT · MILITARY · PROCEDURAL AIR-TO-GROUND GUIDED MISSILE
// Layered hard-surface geometry, ogive seeker optics, yellow/red tactical warning bands,
// beveled cruciform fins, animated rocket plume + trailing contrail, and dual-mode
// `renderMissile(ctx, options)` for both Three.js and 2.5D CanvasRenderingContext2D.
import * as THREE from "three";

export const MISSILE_PALETTE = {
  bodyLight: "#D2D7DB",
  bodyMid: "#AEB5BC",
  bodyDark: "#7C848D",
  seekerDark: "#1F2326",
  finSteel: "#2E3338",
  nozzleDark: "#22252A",
  bandYellow: "#EAB308",
  bandRed: "#DC2626",
  opticTint: "#4FC3F7",
  plumeCore: "#FFF7CC",
  plumeOuter: "#FF7A1A",
  smokeWhite: "#E8ECEF",
  ink: "#111111",
} as const;

export interface MissileCanvas2DOptions {
  x?: number;
  y?: number;
  scale?: number;
  angle?: number;
}

export interface MissileOptions {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  isFiring?: boolean;
  dropPhase?: number; // 0 = attached, 0..1 = separating/dropping
  plumeIntensity?: number; // 0..1+
  plumePhase?: number; // time/animation phase for plume & smoke pulse
  serial?: string;
  inkOutlines?: boolean;
  inkColor?: string;
  castShadow?: boolean;
  receiveShadow?: boolean;
  canvas2D?: MissileCanvas2DOptions;
}

export interface MissileTextureBundle {
  bodyMap: THREE.CanvasTexture;
  bodyBump: THREE.CanvasTexture;
  bodyRoughness: THREE.CanvasTexture;
}

export interface MissileHandle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  plumeGroup: THREE.Group;
  smokeGroup: THREE.Group;
  textures: MissileTextureBundle;
  setState: (state: {
    isFiring?: boolean;
    dropPhase?: number;
    plumeIntensity?: number;
    plumePhase?: number;
  }) => void;
}

export type MissileRenderTarget =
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

function toTex(canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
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
 * Generates procedural 512x512 missile airframe texture:
 * brushed military steel-grey skin, panel seams, rivets, yellow/red tactical warning bands,
 * stencil markings, and aft exhaust soot.
 */
export function createMissileTextureBundle(options: MissileOptions = {}): MissileTextureBundle {
  const S = 512;
  const serial = options.serial ?? "AGM-78X";
  const rng = makeRng(4099);

  const [cAlb, gAlb] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  // Base metallic military missile paint (albedo light-mid grey; roughness ~0.46 brushed satin)
  const bg = gAlb.createLinearGradient(0, 0, S, 0);
  bg.addColorStop(0, "#BCC3C9");
  bg.addColorStop(0.5, MISSILE_PALETTE.bodyLight);
  bg.addColorStop(1, "#B2B9C0");
  gAlb.fillStyle = bg;
  gAlb.fillRect(0, 0, S, S);

  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  gRgh.fillStyle = "rgb(138,138,138)";
  gRgh.fillRect(0, 0, S, S);

  // Subtle metallic micro-brush streaks along missile axis (V = Y on unwrapped cylinder)
  for (let i = 0; i < 650; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const len = 18 + rng() * 64;
    gAlb.fillStyle = rng() > 0.5 ? "rgba(240,244,248,0.12)" : "rgba(70,76,82,0.10)";
    gAlb.fillRect(x, y, 1.5, len);
    gBmp.fillStyle = rng() > 0.5 ? "rgb(144,144,144)" : "rgb(112,112,112)";
    gBmp.fillRect(x, y, 1.5, len);
  }

  // Note: Three.js CylinderGeometry V=1 is top/front (-Z after -PI/2 X rotation), V=0 is rear (+Z).
  // With canvas flipY=true, canvas Y=0 maps to V=1 (front) and Y=S maps to V=0 (rear).
  const ringYs = [64, 152, 240, 344, 432];
  for (const ry of ringYs) {
    gAlb.fillStyle = "rgba(24, 28, 32, 0.72)";
    gAlb.fillRect(0, ry, S, 3);
    gBmp.fillStyle = "rgb(64,64,64)";
    gBmp.fillRect(0, ry, S, 4);

    // Circumferential fastener rivets
    for (let rx = 8; rx < S; rx += 24) {
      gAlb.fillStyle = "rgba(40, 44, 48, 0.65)";
      gAlb.beginPath();
      gAlb.arc(rx, ry - 7, 2.2, 0, Math.PI * 2);
      gAlb.fill();
      gBmp.fillStyle = "rgb(210,210,210)";
      gBmp.beginPath();
      gBmp.arc(rx, ry - 7, 2.2, 0, Math.PI * 2);
      gBmp.fill();
    }
  }

  // Longitudinal seam lines
  for (const lx of [64, 192, 320, 448]) {
    gAlb.fillStyle = "rgba(32, 36, 40, 0.48)";
    gAlb.fillRect(lx, 0, 2, S);
    gBmp.fillStyle = "rgb(78,78,78)";
    gBmp.fillRect(lx, 0, 3, S);
  }

  // Tactical Warning Bands: Yellow (#EAB308) Warhead Band + Red (#DC2626) Rocket Motor Band
  const paintBand = (y: number, h: number, color: string) => {
    gAlb.fillStyle = "#181A1C";
    gAlb.fillRect(0, y - 2, S, h + 4);
    gAlb.fillStyle = color;
    gAlb.fillRect(0, y, S, h);
    gRgh.fillStyle = "rgb(175,175,175)";
    gRgh.fillRect(0, y, S, h);
  };
  paintBand(88, 26, MISSILE_PALETTE.bandYellow);
  paintBand(286, 22, MISSILE_PALETTE.bandRed);

  // Stencil Markings & Alignment Ticks (printed on left & right flanks around circumference)
  for (const sx of [96, 352]) {
    gAlb.fillStyle = "rgba(25, 28, 32, 0.85)";
    gAlb.font = "bold 18px monospace";
    gAlb.textBaseline = "middle";
    gAlb.fillText(serial, sx, 192);
    gAlb.font = "bold 13px monospace";
    gAlb.fillText("NO STEP", sx + 4, 218);

    // Alignment crosshair bars
    gAlb.fillRect(sx - 18, 132, 12, 3);
    gAlb.fillRect(sx - 13.5, 127.5, 3, 12);
  }

  // Aft Exhaust Soot Gradient
  const soot = gAlb.createLinearGradient(0, S - 95, 0, S);
  soot.addColorStop(0, "rgba(24, 24, 22, 0)");
  soot.addColorStop(1, "rgba(20, 20, 18, 0.65)");
  gAlb.fillStyle = soot;
  gAlb.fillRect(0, S - 95, S, 95);

  const sootR = gRgh.createLinearGradient(0, S - 95, 0, S);
  sootR.addColorStop(0, "rgba(230,230,230,0)");
  sootR.addColorStop(1, "rgba(235,235,235,0.85)");
  gRgh.fillStyle = sootR;
  gRgh.fillRect(0, S - 95, S, 95);

  return {
    bodyMap: toTex(cAlb, true),
    bodyBump: toTex(cBmp, false),
    bodyRoughness: toTex(cRgh, false),
  };
}

function addMissileMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  edgeThreshold = 28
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
 * Ogive Seeker Nose Cone along -Z (z = -1.10 to -1.66).
 */
function buildOgiveNoseGeometry(radius: number, length: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = base, 1 = nose tip opening
    // Tangent-ogive curvature
    const r = Math.max(0.036, radius * Math.pow(1 - t * 0.86, 0.72));
    const y = t * length;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateX(-Math.PI / 2); // +Y lathe -> -Z forward
  return geo;
}

/**
 * Beveled swept aerodynamic missile fin (canard or rear tail fin).
 */
function buildFinGeometry(
  rootChord: number,
  tipChord: number,
  span: number,
  sweepBack: number,
  thickness: number
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(rootChord, 0);
  s.lineTo(sweepBack + tipChord, span);
  s.lineTo(sweepBack, span);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.45,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  // Center fin thickness on Z, then orient so +shapeX -> +Z (chord aft) and +shapeY -> +Y (radial span)
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/**
 * Convergent-divergent rocket exhaust bell along +Z.
 */
function buildNozzleBellGeometry(bodyRadius: number): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(bodyRadius * 0.96, 0.0),
    new THREE.Vector2(bodyRadius * 0.82, 0.06),
    new THREE.Vector2(bodyRadius * 0.62, 0.13),
    new THREE.Vector2(bodyRadius * 0.78, 0.24),
    new THREE.Vector2(bodyRadius * 0.68, 0.24),
    new THREE.Vector2(bodyRadius * 0.50, 0.14),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.rotateX(Math.PI / 2); // +Y lathe -> +Z aft
  return geo;
}

/**
 * Constructs a layered procedural 3D Air-to-Ground Guided Missile (`THREE.Group`).
 */
export function createAirToGroundMissile(options: MissileOptions = {}): MissileHandle {
  const tex = createMissileTextureBundle(options);
  const ink = options.inkOutlines !== false;
  const cast = options.castShadow !== false;
  const recv = options.receiveShadow !== false;

  const root = new THREE.Group();
  root.name = "AirToGroundMissile";

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const inkLine = ink
    ? new THREE.LineBasicMaterial({
        color: options.inkColor ?? MISSILE_PALETTE.ink,
        transparent: true,
        opacity: 0.78,
      })
    : null;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: tex.bodyMap,
    bumpMap: tex.bodyBump,
    bumpScale: 0.018,
    roughnessMap: tex.bodyRoughness,
    roughness: 0.52,
    metalness: 0.45,
  });

  const seekerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(MISSILE_PALETTE.seekerDark),
    roughness: 0.42,
    metalness: 0.62,
  });

  const finMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(MISSILE_PALETTE.finSteel),
    roughness: 0.58,
    metalness: 0.58,
  });

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(MISSILE_PALETTE.nozzleDark),
    roughness: 0.46,
    metalness: 0.82,
  });

  const opticDomeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#68B5D8"),
    roughness: 0.08,
    metalness: 0.15,
    transmission: 0.55,
    transparent: true,
    opacity: 0.72,
    ior: 1.52,
    clearcoat: 1.0,
  });

  const opticLensMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#0F2D42"),
    emissive: new THREE.Color("#2563EB"),
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.9,
  });

  const R = 0.145;

  // 1. Main Cylindrical Aluminum-Steel Fuselage (z = -1.10 to +1.48)
  const mainBodyGeo = new THREE.CylinderGeometry(R, R, 2.58, 24, 1);
  mainBodyGeo.rotateX(-Math.PI / 2);
  addMissileMesh(bodyGroup, mainBodyGeo, bodyMat, inkLine, [0, 0, 0.19], [0, 0, 0], cast, recv, 42);

  // Top Dorsal Umbilical Conduit + Twin Sway-Brace Attachment Lugs
  addMissileMesh(
    bodyGroup,
    new THREE.BoxGeometry(0.044, 0.036, 1.48),
    finMat,
    inkLine,
    [0, R + 0.012, 0.16],
    [0, 0, 0],
    cast,
    recv
  );
  for (const lz of [-0.34, 0.42]) {
    addMissileMesh(
      bodyGroup,
      new THREE.TorusGeometry(0.022, 0.007, 6, 12, Math.PI),
      nozzleMat,
      inkLine,
      [0, R + 0.025, lz],
      [0, Math.PI / 2, 0],
      cast,
      recv,
      50
    );
  }

  // 2. Ogive Seeker Nose Cone + Machined Collar + Optical Seeker Dome
  addMissileMesh(
    bodyGroup,
    new THREE.CylinderGeometry(R + 0.004, R + 0.004, 0.045, 24),
    nozzleMat,
    inkLine,
    [0, 0, -1.10],
    [Math.PI / 2, 0, 0],
    cast,
    recv,
    40
  );
  addMissileMesh(
    bodyGroup,
    buildOgiveNoseGeometry(R, 0.56),
    seekerMat,
    inkLine,
    [0, 0, -1.12],
    [0, 0, 0],
    cast,
    recv,
    38
  );
  // Inner seeker gimbal lens + clear hemispherical optical window
  addMissileMesh(
    bodyGroup,
    new THREE.CylinderGeometry(0.028, 0.032, 0.03, 14),
    opticLensMat,
    null,
    [0, 0, -1.66],
    [Math.PI / 2, 0, 0],
    false,
    false
  );
  addMissileMesh(
    bodyGroup,
    new THREE.SphereGeometry(0.042, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    opticDomeMat,
    null,
    [0, 0, -1.665],
    [-Math.PI / 2, 0, 0],
    false,
    false
  );

  // 3. 4 Forward Canard Control Fins (X-cruciform at 45° offsets)
  const canardGeo = buildFinGeometry(0.24, 0.10, 0.145, 0.13, 0.012);
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI * 0.25 + i * (Math.PI * 0.5);
    const finAnchor = new THREE.Group();
    finAnchor.rotation.z = ang;
    addMissileMesh(finAnchor, canardGeo, finMat, inkLine, [0, R - 0.01, -0.96], [0, 0, 0], cast, recv, 24);
    bodyGroup.add(finAnchor);
  }

  // 4. 4 Larger Swept Rear Cruciform Tail Fins + Root Actuator Fairings
  const tailFinGeo = buildFinGeometry(0.48, 0.22, 0.275, 0.24, 0.015);
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI * 0.25 + i * (Math.PI * 0.5);
    const finAnchor = new THREE.Group();
    finAnchor.rotation.z = ang;
    addMissileMesh(finAnchor, tailFinGeo, finMat, inkLine, [0, R - 0.012, 0.96], [0, 0, 0], cast, recv, 24);
    addMissileMesh(
      finAnchor,
      new THREE.BoxGeometry(0.036, 0.036, 0.52),
      nozzleMat,
      inkLine,
      [0, R + 0.004, 1.20],
      [0, 0, 0],
      cast,
      recv,
      30
    );
    bodyGroup.add(finAnchor);
  }

  // 5. Rear Exhaust Nozzle Bell & Recessed Throat
  addMissileMesh(bodyGroup, buildNozzleBellGeometry(R), nozzleMat, inkLine, [0, 0, 1.48], [0, 0, 0], cast, recv, 34);

  // 6. Animated Rocket Plume + Trailing Contrail Smoke Ribbon
  const plumeGroup = new THREE.Group();
  plumeGroup.position.set(0, 0, 1.72);
  root.add(plumeGroup);

  const coreMat = new THREE.MeshBasicMaterial({
    color: MISSILE_PALETTE.plumeCore,
    transparent: true,
    opacity: 0.95,
  });
  const outerMat = new THREE.MeshBasicMaterial({
    color: MISSILE_PALETTE.plumeOuter,
    transparent: true,
    opacity: 0.62,
  });

  const coreConeGeo = new THREE.ConeGeometry(0.068, 0.72, 14);
  coreConeGeo.rotateX(Math.PI / 2);
  const coreMesh = new THREE.Mesh(coreConeGeo, coreMat);
  coreMesh.position.set(0, 0, 0.34);
  plumeGroup.add(coreMesh);

  const outerConeGeo = new THREE.ConeGeometry(0.115, 1.28, 16);
  outerConeGeo.rotateX(Math.PI / 2);
  const outerMesh = new THREE.Mesh(outerConeGeo, outerMat);
  outerMesh.position.set(0, 0, 0.62);
  plumeGroup.add(outerMesh);

  // Shock diamond rings inside exhaust plume
  for (let d = 0; d < 3; d++) {
    const ring = new THREE.Mesh(
      new THREE.SphereGeometry(0.055 - d * 0.012, 10, 8),
      coreMat
    );
    ring.scale.set(1, 1, 1.8);
    ring.position.set(0, 0, 0.18 + d * 0.24);
    plumeGroup.add(ring);
  }

  const smokeGroup = new THREE.Group();
  smokeGroup.position.set(0, 0, 2.25);
  root.add(smokeGroup);

  const smokePuffs: THREE.Mesh[] = [];
  const smokeGeo = new THREE.SphereGeometry(0.12, 10, 8);
  for (let s = 0; s < 14; s++) {
    const t = s / 13;
    const smMat = new THREE.MeshBasicMaterial({
      color: s < 3 ? "#FFE7C2" : MISSILE_PALETTE.smokeWhite,
      transparent: true,
      opacity: clamp(0.55 * (1 - t * 0.85), 0.08, 0.6),
    });
    const puff = new THREE.Mesh(smokeGeo, smMat);
    const rad = 0.85 + t * 2.1;
    puff.scale.set(rad, rad * 0.9, rad * 1.4);
    puff.position.set(
      Math.sin(s * 1.9) * 0.06 * t,
      Math.cos(s * 1.3) * 0.04 * t + t * 0.12,
      s * 0.38
    );
    smokeGroup.add(puff);
    smokePuffs.push(puff);
  }

  const setState: MissileHandle["setState"] = (st) => {
    const firing = st.isFiring ?? (st.dropPhase !== undefined ? st.dropPhase > 0.12 : false);
    const intensity = clamp(st.plumeIntensity ?? (firing ? 1.0 : 0.0), 0, 1.8);
    const phase = st.plumePhase ?? 0;

    plumeGroup.visible = firing && intensity > 0.02;
    smokeGroup.visible = firing && intensity > 0.02;
    if (plumeGroup.visible) {
      const pulse = 0.92 + Math.sin(phase * 28.0) * 0.08;
      plumeGroup.scale.set(intensity * 0.95, intensity * 0.95, intensity * pulse);
      for (let i = 0; i < smokePuffs.length; i++) {
        const p = smokePuffs[i];
        const t = i / (smokePuffs.length - 1);
        const drift = Math.sin(phase * 6.0 + i * 0.9) * 0.04 * t;
        p.position.x = Math.sin(i * 1.9) * 0.06 * t + drift;
      }
    }
  };

  setState({
    isFiring: options.isFiring ?? false,
    dropPhase: options.dropPhase ?? 0,
    plumeIntensity: options.plumeIntensity ?? (options.isFiring ? 1 : 0),
    plumePhase: options.plumePhase ?? 0,
  });

  if (options.position) root.position.set(...options.position);
  if (options.rotation) root.rotation.set(...options.rotation);
  if (options.scale !== undefined) root.scale.setScalar(options.scale);

  return {
    group: root,
    bodyGroup,
    plumeGroup,
    smokeGroup,
    textures: tex,
    setState,
  };
}

/**
 * 2.5D Comic-Toon Canvas2D renderer for the Air-to-Ground Missile.
 */
function renderMissile2D(ctx: CanvasRenderingContext2D, options: MissileOptions = {}): void {
  const c2 = options.canvas2D ?? {};
  const cx = c2.x ?? (ctx.canvas ? ctx.canvas.width * 0.5 : 400);
  const cy = c2.y ?? (ctx.canvas ? ctx.canvas.height * 0.5 : 300);
  const sc = (c2.scale ?? 1) * (options.scale ?? 1);
  const ang = c2.angle ?? 0;
  const ink = options.inkColor ?? MISSILE_PALETTE.ink;
  const firing = options.isFiring ?? (options.dropPhase !== undefined ? options.dropPhase > 0.12 : true);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.scale(sc, sc);

  // Rocket plume & contrail behind nozzle (+X right)
  if (firing) {
    const plumeG = ctx.createLinearGradient(165, 0, 340, 0);
    plumeG.addColorStop(0, "rgba(255, 245, 190, 0.96)");
    plumeG.addColorStop(0.45, "rgba(255, 122, 26, 0.78)");
    plumeG.addColorStop(1, "rgba(255, 122, 26, 0)");
    ctx.fillStyle = plumeG;
    ctx.beginPath();
    ctx.moveTo(165, -14);
    ctx.lineTo(335, -3);
    ctx.lineTo(335, 3);
    ctx.lineTo(165, 14);
    ctx.closePath();
    ctx.fill();
  }

  // Main cylindrical fuselage
  const bodyGrad = ctx.createLinearGradient(0, -18, 0, 18);
  bodyGrad.addColorStop(0, "#E2E6EA");
  bodyGrad.addColorStop(0.55, MISSILE_PALETTE.bodyMid);
  bodyGrad.addColorStop(1, "#6C737B");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.rect(-105, -16, 255, 32);
  ctx.fill();
  ctx.stroke();

  // Yellow & Red tactical warning bands
  ctx.fillStyle = MISSILE_PALETTE.bandYellow;
  ctx.fillRect(-85, -15, 18, 30);
  ctx.fillStyle = MISSILE_PALETTE.bandRed;
  ctx.fillRect(36, -15, 16, 30);

  // Ogive dark seeker nose + glass tip (-X left)
  ctx.fillStyle = MISSILE_PALETTE.seekerDark;
  ctx.beginPath();
  ctx.moveTo(-105, -16);
  ctx.bezierCurveTo(-136, -15, -158, -7, -172, 0);
  ctx.bezierCurveTo(-158, 7, -136, 15, -105, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = MISSILE_PALETTE.opticTint;
  ctx.beginPath();
  ctx.arc(-166, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Forward canards & rear cruciform fins
  for (const dir of [-1, 1]) {
    ctx.fillStyle = MISSILE_PALETTE.finSteel;
    ctx.beginPath();
    ctx.moveTo(-88, dir * 15);
    ctx.lineTo(-68, dir * 32);
    ctx.lineTo(-56, dir * 32);
    ctx.lineTo(-62, dir * 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(92, dir * 15);
    ctx.lineTo(118, dir * 44);
    ctx.lineTo(146, dir * 44);
    ctx.lineTo(146, dir * 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Rear nozzle
  ctx.fillStyle = MISSILE_PALETTE.nozzleDark;
  ctx.beginPath();
  ctx.moveTo(150, -14);
  ctx.lineTo(168, -11);
  ctx.lineTo(168, 11);
  ctx.lineTo(150, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function isCanvas2D(ctx: MissileRenderTarget): ctx is CanvasRenderingContext2D {
  return (
    typeof ctx === "object" &&
    ctx !== null &&
    typeof (ctx as CanvasRenderingContext2D).fillRect === "function" &&
    typeof (ctx as CanvasRenderingContext2D).beginPath === "function"
  );
}

export function renderMissile(ctx: CanvasRenderingContext2D, options?: MissileOptions): void;
export function renderMissile(
  ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D },
  options?: MissileOptions
): MissileHandle;
export function renderMissile(ctx: MissileRenderTarget, options: MissileOptions = {}): MissileHandle | void {
  if (isCanvas2D(ctx)) {
    renderMissile2D(ctx, options);
    return;
  }
  const handle = createAirToGroundMissile(options);
  if (ctx instanceof THREE.Object3D) {
    ctx.add(handle.group);
  } else if ("scene" in ctx && ctx.scene instanceof THREE.Object3D) {
    ctx.scene.add(handle.group);
  } else if ("parent" in ctx && ctx.parent instanceof THREE.Object3D) {
    ctx.parent.add(handle.group);
  }
  return handle;
}
