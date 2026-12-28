// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// VISUAL CLARITY & MISSILE ORIENTATION PATCH:
// - createForwardMissile(): rotates missile.ts ONCE (rotation.y = PI) so ogive nosecone leads strictly along +Z
//   (lookAt forward vector), hides built-in inner plumeGroup/smokeGroup, and attaches EXACTLY ONE tapering
//   gradient exhaust flame cone strictly behind the tail nozzle (-Z). ZERO backwards flight, ZERO double thrust!
// - Compact explosions & thin semi-transparent smoke trails (opacity <= 0.32) so all 8 S-400 kills stay clear in sky.
// - Proper thin dark metallic barbed-wire mesh + thin subtle light shafts + larger spy close-up + 0.03m dust specks.
// - Eliminates giant cream/beige opaque dust spheres on Russia convoy (dustIntensity = 0) + adds bright left-aimed headlights.
// - Soft additive searchlights (opacity <= 0.11) replacing harsh opaque grey sky stripes.

import * as THREE from "three";
import { createMissile, createSoldier } from "../../kit/military";
import { createRussiaEntryConvoy } from "../day8india/fx";
import {
  ASIF_IMPACT_POINT,
  ASIF_POST_POS,
  RUSSIA_FLANK_POS,
  S400_POS,
  SPY_BUNKER_POS,
  US_MISSILES_10,
} from "./crowdLayout";
import {
  ASIF_STRIKE_1,
  ASIF_STRIKE_2,
  ASIF_TAG_FALL_START,
  BEAT2_END,
  BEAT4_END,
  BEAT5_END,
  RUSSIA_ROLL_START,
  S400_FLASHBACK_START,
} from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function addInkMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), inkLine));
  parent.add(m);
  return m;
}

function makePlumeTex(kind: "fire" | "smoke" | "vapor"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
  if (kind === "fire") {
    g.addColorStop(0.0, "rgba(255, 248, 205, 0.96)");
    g.addColorStop(0.38, "rgba(255, 130, 32, 0.82)");
    g.addColorStop(0.72, "rgba(195, 42, 14, 0.32)");
    g.addColorStop(1.0, "rgba(40, 8, 4, 0.0)");
  } else if (kind === "smoke") {
    g.addColorStop(0.0, "rgba(56, 62, 70, 0.58)");
    g.addColorStop(0.55, "rgba(38, 42, 48, 0.32)");
    g.addColorStop(1.0, "rgba(18, 20, 24, 0.0)");
  } else {
    g.addColorStop(0.0, "rgba(226, 232, 240, 0.52)");
    g.addColorStop(0.52, "rgba(186, 200, 220, 0.24)");
    g.addColorStop(1.0, "rgba(148, 163, 184, 0.0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ============================================================================
// 0. FORWARD-ORIENTED MISSILE WRAPPER (+Z NOSECONE, SINGLE -Z TAIL THRUST ONLY!)
//    missile.ts places ogive seeker nosecone at -Z (-1.66) and tail nozzle at +Z (+1.48..1.72).
//    Rotating inner.group.rotation.y = Math.PI aligns nosecone -> +Z (lookAt forward vector),
//    and hides built-in plumeGroup/smokeGroup so ONLY one single tail exhaust cone renders!
// ============================================================================
function createForwardMissile(
  serial: string,
  scale: number,
  flameInnerHex: string,
  flameOuterHex: string
): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = `ForwardMissile_${serial}`;

  const inner = createMissile({ serial, isFiring: false, inkOutlines: true, scale });
  inner.plumeGroup.visible = false;
  inner.smokeGroup.visible = false;
  inner.group.rotation.y = Math.PI; // -Z nosecone -> +Z forward! +Z tail nozzle -> -Z aft!
  wrapper.add(inner.group);

  // Single tapering gradient exhaust flame strictly at tail nozzle (-Z), pointing backward (-Z)
  const nozzleZ = -1.72 * scale;
  const outerLen = 2.6 * scale;
  const outerGeo = new THREE.ConeGeometry(0.18 * scale, outerLen, 12, 1, true);
  outerGeo.rotateX(-Math.PI / 2); // Tip points strictly -Z (aft opposite travel vector!)
  outerGeo.translate(0, 0, -outerLen * 0.5);
  const outerMat = new THREE.MeshBasicMaterial({
    color: flameOuterHex,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const innerLen = 1.65 * scale;
  const innerGeo = new THREE.ConeGeometry(0.1 * scale, innerLen, 10);
  innerGeo.rotateX(-Math.PI / 2);
  innerGeo.translate(0, 0, -innerLen * 0.5);
  const innerMat = new THREE.MeshBasicMaterial({
    color: flameInnerHex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const tailFlame = new THREE.Group();
  tailFlame.position.set(0, 0, nozzleZ);
  tailFlame.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
  wrapper.add(tailFlame);

  return wrapper;
}

// ============================================================================
// 1. SOFT ADDITIVE SEARCHLIGHTS (opacity <= 0.11 — NO harsh grey sky stripes!)
// ============================================================================
export interface SoftSearchlightsHandle {
  group: THREE.Group;
  update: (frame: number, intensity: number) => void;
  dispose: () => void;
}

export function createSoftDay11Searchlights(): SoftSearchlightsHandle {
  const group = new THREE.Group();
  group.name = "SoftDay11Searchlights";
  const geo = new THREE.ConeGeometry(3.2, 40, 14, 1, true);
  geo.translate(0, 20, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: "#E0F2FE",
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pivots: Array<{ p: THREE.Group; ph: number; spd: number }> = [];
  for (const [x, z, ph, spd] of [[-18, -22, 0.2, 0.7], [-6, -24, 1.4, 0.85], [6, -24, 2.5, 0.75], [18, -22, 3.6, 0.8]] as const) {
    const p = new THREE.Group();
    p.position.set(x, 0.5, z);
    const beam = new THREE.Mesh(geo, mat);
    beam.rotation.x = 0.22;
    p.add(beam);
    group.add(p);
    pivots.push({ p, ph, spd });
  }
  return {
    group,
    update: (frame, intensity) => {
      group.visible = intensity > 0.02;
      if (!group.visible) return;
      mat.opacity = clamp(0.11 * intensity, 0, 0.12);
      const t = frame / 30;
      pivots.forEach(({ p, ph, spd }) => {
        p.rotation.y = Math.sin(t * spd + ph) * 0.42;
        p.rotation.z = Math.cos(t * spd * 0.65 + ph) * 0.16;
      });
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}

// ============================================================================
// 2. CRISP, SKY-CLEAR MULTI-LAYERED EXPLOSIONS (NO OPAQUE BLACK BLOBS!)
// ============================================================================
interface ExplosionRig {
  group: THREE.Group;
  core: THREE.Mesh[];
  fire: THREE.Mesh[];
  smoke: THREE.Mesh[];
  embers: Array<{ m: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  shards: Array<{ m: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  ring: THREE.Mesh;
}

function buildExplosion(
  parent: THREE.Object3D,
  pos: [number, number, number],
  scaleMul: number,
  fireTex: THREE.CanvasTexture,
  smokeTex: THREE.CanvasTexture,
  inkLine: THREE.LineBasicMaterial,
  smokeOpacity = 0.3
): ExplosionRig {
  const group = new THREE.Group();
  group.position.set(...pos);

  const billGeo = new THREE.PlaneGeometry(2.1 * scaleMul, 2.1 * scaleMul);
  const coreMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fireMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: smokeOpacity, depthWrite: false, side: THREE.DoubleSide });

  const core = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(billGeo, coreMat); group.add(m); return m; });
  const fire = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(billGeo, fireMat); group.add(m); return m; });
  const smoke = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(billGeo, smokeMat); group.add(m); return m; });

  const emberGeo = new THREE.OctahedronGeometry(0.11 * scaleMul, 0);
  emberGeo.scale(0.5, 2.2, 0.5);
  const eW = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const eY = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  const eO = new THREE.MeshBasicMaterial({ color: "#FF6B1A" });
  const embers = Array.from({ length: 30 }, (_, i) => {
    const m = new THREE.Mesh(emberGeo, i % 4 === 0 ? eW : i % 2 === 0 ? eY : eO);
    const th = seeded(i, 3) * Math.PI * 2;
    const ph = (seeded(i, 4) - 0.15) * Math.PI * 0.78;
    const dir = new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)).normalize();
    group.add(m);
    return { m, dir, speed: (0.48 + seeded(i, 5) * 0.65) * scaleMul };
  });

  const sGeo = new THREE.TetrahedronGeometry(0.14 * scaleMul, 0);
  sGeo.scale(0.5, 1.5, 0.35);
  const sMat = new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.78, metalness: 0.65 });
  const shards = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(sGeo, sMat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(sGeo, 35), inkLine));
    const th = seeded(i, 9) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(th), 0.4 + seeded(i, 10) * 0.85, Math.sin(th)).normalize();
    group.add(m);
    return { m, dir, speed: (0.38 + seeded(i, 11) * 0.46) * scaleMul };
  });

  const ringGeo = new THREE.RingGeometry(0.75 * scaleMul, 0.96 * scaleMul, 28);
  const ringMat = new THREE.MeshBasicMaterial({ color: "#FEF08A", transparent: true, opacity: 0.58, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.5;
  group.add(ring);

  parent.add(group);
  return { group, core, fire, smoke, embers, shards, ring };
}

function tickExplosion(ex: ExplosionRig, age: number, maxAge: number, camPos: [number, number, number]): void {
  ex.group.visible = age >= 0 && age < maxAge;
  if (!ex.group.visible) return;
  const u = clamp(age / 32, 0, 1);

  const cFade = clamp(1 - age / 14, 0, 1);
  ex.core.forEach((m, i) => {
    m.visible = cFade > 0.04;
    if (!m.visible) return;
    const a = (i / ex.core.length) * Math.PI * 2;
    m.position.set(Math.cos(a) * u * 0.7, Math.sin(a) * u * 0.55, 0);
    m.scale.setScalar((0.65 + u * 1.35) * cFade + 0.25);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const fFade = clamp(1 - age / 30, 0, 1);
  ex.fire.forEach((m, i) => {
    m.visible = fFade > 0.04;
    if (!m.visible) return;
    const a = (i / ex.fire.length) * Math.PI * 2 + 0.4;
    m.position.set(Math.cos(a) * u * 1.7, u * 1.4 + (i % 2) * 0.35, Math.sin(a) * u * 1.7);
    m.scale.setScalar((0.7 + Math.sin(clamp(age / 20, 0, 1) * Math.PI) * 1.0) * fFade + 0.2);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const sU = clamp(age / maxAge, 0, 1);
  ex.smoke.forEach((m, i) => {
    const a = (i / ex.smoke.length) * Math.PI * 2 + i * 0.3;
    const r = 0.45 + Math.min(1, age / 24) * 2.1 + sU * 1.2;
    m.position.set(Math.cos(a) * r, 0.35 + sU * 5.2 + (i % 3) * 0.55, Math.sin(a) * r);
    m.scale.setScalar((0.72 + Math.min(1, age / 16) * 0.9 + sU * 0.55) * (1 - Math.max(0, sU - 0.55) / 0.45));
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  ex.ring.visible = age < 22;
  if (ex.ring.visible) {
    const ru = age / 22;
    ex.ring.scale.setScalar(0.9 + ru * 4.8);
    (ex.ring.material as THREE.MeshBasicMaterial).opacity = 0.52 * (1 - ru);
  }

  ex.embers.forEach((e) => {
    e.m.visible = age < 48;
    if (!e.m.visible) return;
    e.m.position.set(e.dir.x * e.speed * age, e.dir.y * e.speed * age - 0.008 * age * age, e.dir.z * e.speed * age);
    e.m.lookAt(e.m.position.x + e.dir.x, e.m.position.y + e.dir.y - 0.016 * age, e.m.position.z + e.dir.z);
    e.m.scale.setScalar(Math.max(0.05, 1.2 * (1 - age / 48)));
  });

  ex.shards.forEach((s) => {
    s.m.visible = age < 68;
    if (!s.m.visible) return;
    s.m.position.set(s.dir.x * s.speed * age, s.dir.y * s.speed * age - 0.012 * age * age, s.dir.z * s.speed * age);
    s.m.rotation.set(age * 0.28, age * 0.34, age * 0.22);
    s.m.scale.setScalar(Math.max(0.05, 0.85 * (1 - age / 68)));
  });
}

// ============================================================================
// 3. ASIF RIDER'S FORWARD COMMAND POST + CRACKED FALLING DOG-TAG
// ============================================================================
function createCrackedAsifDogTagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 304;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 304);

  ctx.strokeStyle = "rgba(239, 68, 68, 0.58)";
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.roundRect(18, 22, 988, 260, 34);
  ctx.stroke();

  const g = ctx.createLinearGradient(0, 24, 0, 274);
  g.addColorStop(0.0, "#3F3F46");
  g.addColorStop(0.5, "#18181B");
  g.addColorStop(1.0, "#09090B");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(24, 24, 976, 250, 28);
  ctx.fill();
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath(); ctx.arc(210, 88, 68, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(820, 210, 76, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#DC2626";
  ctx.beginPath(); ctx.roundRect(352, 48, 320, 50, 14); ctx.fill();
  ctx.strokeStyle = "#111111"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 32px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMANDER", 512, 74);

  ctx.strokeStyle = "#111111"; ctx.lineWidth = 14; ctx.lineJoin = "round";
  ctx.font = "900 94px Arial Black, Impact, sans-serif";
  ctx.strokeText("ASIF RIDER", 512, 178);
  ctx.fillStyle = "#FEF08A";
  ctx.fillText("ASIF RIDER", 512, 178);

  ctx.strokeStyle = "#111111"; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(610, 22); ctx.lineTo(576, 98); ctx.lineTo(604, 152); ctx.lineTo(558, 212); ctx.lineTo(574, 276);
  ctx.stroke();
  ctx.strokeStyle = "#F97316"; ctx.lineWidth = 4; ctx.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface AsifCommandPostHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createAsifCommandPost(): AsifCommandPostHandle {
  const group = new THREE.Group();
  group.name = "AsifRiderForwardCommandPost";
  group.position.set(ASIF_POST_POS.x, ASIF_POST_POS.y, ASIF_POST_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const concMat = new THREE.MeshStandardMaterial({ color: "#4B5563", roughness: 0.9, metalness: 0.1 });
  const bagMat = new THREE.MeshStandardMaterial({ color: "#8E7F61", roughness: 0.95 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.6, metalness: 0.7 });
  const lampMat = new THREE.MeshBasicMaterial({ color: "#FF9933" });

  // Sandbag command post bunker
  addInkMesh(group, new THREE.BoxGeometry(5.2, 1.35, 3.6), concMat, inkLine, [0, 0.675, 0]);
  for (let row = 0; row < 2; row++) {
    for (let i = -2; i <= 2; i++) {
      addInkMesh(group, new THREE.BoxGeometry(1.02, 0.38, 0.6), bagMat, inkLine, [i * 1.05, 0.22 + row * 0.38, 2.0]);
    }
  }

  const mastPivot = new THREE.Group();
  mastPivot.position.set(-1.5, 1.35, -0.5);
  addInkMesh(mastPivot, new THREE.CylinderGeometry(0.08, 0.13, 4.6, 8), steelMat, inkLine, [0, 2.3, 0]);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), lampMat);
  lamp.position.set(0, 4.7, 0);
  mastPivot.add(lamp);
  group.add(mastPivot);

  // Compact crisp cracked hero dog-tag hovering above the smoky post
  const tagTex = createCrackedAsifDogTagTexture();
  const tagMat = new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthTest: false });
  const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.92), tagMat);
  tagMesh.renderOrder = 26;
  group.add(tagMesh);

  // Subtle localized rising fire + thin smoke right ON command post
  const fireTex = makePlumeTex("fire");
  const smokeTex = makePlumeTex("smoke");
  const pGeo = new THREE.PlaneGeometry(2.1, 2.1);
  const fMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const sMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const smolderFire = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(pGeo, fMat); group.add(m); return m; });
  const smolderSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(pGeo, sMat); group.add(m); return m; });

  return {
    group,
    update: (frame, camPos) => {
      const damaged = frame >= ASIF_STRIKE_1;
      const dmgU = clamp((frame - ASIF_STRIKE_1) / 28, 0, 1);
      mastPivot.rotation.z = dmgU * 1.15;
      lampMat.color.set(damaged ? "#EF4444" : "#FF9933");

      const showTag = frame >= 130 && frame < BEAT2_END + 4;
      tagMesh.visible = showTag;
      if (showTag) {
        const fallU = clamp((frame - ASIF_TAG_FALL_START) / (BEAT2_END - ASIF_TAG_FALL_START - 6), 0, 1);
        const easeFall = fallU * fallU;
        tagMesh.position.set(Math.sin(fallU * Math.PI * 1.3) * 0.25, 4.35 - easeFall * 1.7, 0.55);
        tagMesh.lookAt(camPos[0], camPos[1], camPos[2]);
        tagMesh.rotateZ(-fallU * 0.36);
      }

      const showSmolder = damaged && (frame < 500 || (frame >= S400_FLASHBACK_START - 8 && frame < BEAT4_END + 8));
      smolderFire.forEach((m, i) => {
        m.visible = showSmolder;
        if (!showSmolder) return;
        const flick = 0.65 + 0.35 * Math.sin(frame * 0.7 + i * 2.1);
        m.position.set((i - 1.5) * 0.9, 1.55 + flick * 0.45, 0.15);
        m.scale.setScalar(0.5 + flick * 0.45);
        m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
      smolderSmoke.forEach((m, i) => {
        m.visible = showSmolder;
        if (!showSmolder) return;
        const cyc = (frame * 0.018 + i / 6) % 1;
        m.position.set(Math.sin(i * 1.8 + cyc * 3) * 0.75, 1.7 + cyc * 4.4, Math.cos(i * 1.4) * 0.45);
        m.scale.setScalar(0.6 + cyc * 0.95);
        m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      inkLine.dispose(); concMat.dispose(); bagMat.dispose(); steelMat.dispose(); lampMat.dispose();
      tagTex.dispose(); tagMat.dispose(); fireTex.dispose(); smokeTex.dispose(); pGeo.dispose(); fMat.dispose(); sMat.dispose();
    },
  };
}

// ============================================================================
// 4. 10 FORWARD-ORIENTED US BALLISTIC MISSILES + 8 FORWARD S-400 INTERCEPTORS
// ============================================================================
export interface UsStrikeAndS400Handle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createUsStrikeAndS400Fx(): UsStrikeAndS400Handle {
  const group = new THREE.Group();
  group.name = "Us10MissileStrikeAndS400Intercepts";

  const fireTex = makePlumeTex("fire");
  const smokeTex = makePlumeTex("smoke");
  const vaporTex = makePlumeTex("vapor");
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const trailGeo = new THREE.PlaneGeometry(0.95, 0.95);
  // Thin semi-transparent fading smoke trails (opacity <= 0.34) for crystal-clear sky!
  const darkTrailMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const s400TrailMat = new THREE.MeshBasicMaterial({ map: vaporTex, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });

  const slots = US_MISSILES_10.map((s) => {
    const usM = createForwardMissile(`US-${s.id + 1}`, 1.45, "#FFF7C2", "#FF6B1A");
    group.add(usM);

    const usTrail = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(trailGeo, darkTrailMat); group.add(m); return m; });

    let s400M: THREE.Group | null = null;
    let s400Trail: THREE.Mesh[] = [];
    let midAirBoom: ExplosionRig | null = null;
    if (s.interceptedByS400) {
      s400M = createForwardMissile(`S400-${s.id + 1}`, 1.25, "#F0F9FF", "#38BDF8");
      group.add(s400M);
      s400Trail = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(trailGeo, s400TrailMat); group.add(m); return m; });
      midAirBoom = buildExplosion(group, s.endPos, 1.05, fireTex, smokeTex, inkLine, 0.24);
    }
    return { s, usM, usTrail, s400M, s400Trail, midAirBoom };
  });

  // Bright crisp fireball explosions right ON Asif Rider's Command Post (f=156 & 164)
  const postBoom1 = buildExplosion(group, ASIF_IMPACT_POINT, 1.45, fireTex, smokeTex, inkLine, 0.34);
  const postBoom2 = buildExplosion(group, [ASIF_IMPACT_POINT[0] + 0.9, ASIF_IMPACT_POINT[1] + 0.4, ASIF_IMPACT_POINT[2]], 1.35, fireTex, smokeTex, inkLine, 0.32);

  // Floating subtle glowing embers
  const emberGeo = new THREE.OctahedronGeometry(0.08, 0);
  const emberMat = new THREE.MeshBasicMaterial({ color: "#FF9F43" });
  const floatingEmbers = Array.from({ length: 28 }, (_, i) => {
    const m = new THREE.Mesh(emberGeo, emberMat);
    group.add(m);
    return { m, ox: (seeded(i, 1) - 0.5) * 14, oy: seeded(i, 2) * 5, oz: (seeded(i, 3) - 0.5) * 12, spd: 0.015 + seeded(i, 4) * 0.02, ph: seeded(i, 5) * Math.PI * 2 };
  });

  const evalArc = (p0: [number, number, number], p2: [number, number, number], apexAdd: number, u: number, out: THREE.Vector3) => {
    const inv = 1 - u;
    const p1x = (p0[0] + p2[0]) * 0.5;
    const p1y = Math.max(p0[1], p2[1]) + apexAdd;
    const p1z = (p0[2] + p2[2]) * 0.5;
    out.set(
      inv * inv * p0[0] + 2 * inv * u * p1x + u * u * p2[0],
      inv * inv * p0[1] + 2 * inv * u * p1y + u * u * p2[1],
      inv * inv * p0[2] + 2 * inv * u * p1z + u * u * p2[2]
    );
  };

  const cur = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const s400Origin: [number, number, number] = [S400_POS.x, 5.0, S400_POS.z];

  return {
    group,
    update: (frame, camPos) => {
      for (const item of slots) {
        const { s } = item;
        const alive = frame >= s.launchFrame && frame < s.impactFrame;
        item.usM.visible = alive;
        const dur = Math.max(1, s.impactFrame - s.launchFrame);

        if (alive) {
          const u = clamp((frame - s.launchFrame) / dur, 0, 1);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, u, cur);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, Math.min(1, u + 0.03), ahead);
          item.usM.position.copy(cur);
          item.usM.lookAt(ahead); // +Z nosecone strictly leads velocity tangent!
        }

        item.usTrail.forEach((tr, ti) => {
          const ft = frame - ti * 2.1;
          const show = alive && ft >= s.launchFrame;
          tr.visible = show;
          if (!show) return;
          const u = clamp((ft - s.launchFrame) / dur, 0, 1);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, u, cur);
          tr.position.copy(cur);
          tr.scale.setScalar(0.45 + (ti / 12) * 0.9);
          tr.lookAt(camPos[0], camPos[1], camPos[2]);
        });

        if (s.interceptedByS400 && item.s400M && item.midAirBoom && s.s400LaunchFrame !== undefined && s.s400KillFrame !== undefined) {
          const launchF = s.s400LaunchFrame;
          const killF = s.s400KillFrame;
          const sAlive = frame >= launchF && frame < killF;
          item.s400M.visible = sAlive;
          const sDur = Math.max(1, killF - launchF);
          if (sAlive) {
            const u = clamp((frame - launchF) / sDur, 0, 1);
            evalArc(s400Origin, s.endPos, 6.5, u, cur);
            evalArc(s400Origin, s.endPos, 6.5, Math.min(1, u + 0.04), ahead);
            item.s400M.position.copy(cur);
            item.s400M.lookAt(ahead); // +Z nosecone strictly leads velocity tangent!
          }
          item.s400Trail.forEach((tr, ti) => {
            const ft = frame - ti * 1.6;
            const show = ft >= launchF && frame < killF + 18;
            tr.visible = show;
            if (!show) return;
            const u = clamp((Math.min(ft, killF) - launchF) / sDur, 0, 1);
            evalArc(s400Origin, s.endPos, 6.5, u, cur);
            tr.position.copy(cur);
            tr.scale.setScalar(0.38 + (ti / 10) * 0.72);
            tr.lookAt(camPos[0], camPos[1], camPos[2]);
          });
          tickExplosion(item.midAirBoom, frame - killF, 72, camPos);
        }
      }

      tickExplosion(postBoom1, frame - ASIF_STRIKE_1, 130, camPos);
      tickExplosion(postBoom2, frame - ASIF_STRIKE_2, 130, camPos);

      const showEmbers = (frame >= ASIF_STRIKE_1 && frame < BEAT2_END + 20) || (frame >= S400_FLASHBACK_START - 8 && frame < BEAT4_END) || frame >= 1646;
      floatingEmbers.forEach((e) => {
        e.m.visible = showEmbers;
        if (!showEmbers) return;
        const centerZ = frame >= 1646 ? 2.0 : ASIF_POST_POS.z + 2.5;
        e.m.position.set(
          e.ox + Math.sin(frame * 0.04 + e.ph) * 0.8,
          ((e.oy + frame * e.spd) % 6.0) + 0.4,
          centerZ + e.oz
        );
      });
    },
    dispose: () => {
      fireTex.dispose(); smokeTex.dispose(); vaporTex.dispose(); inkLine.dispose();
      trailGeo.dispose(); darkTrailMat.dispose(); s400TrailMat.dispose(); emberGeo.dispose(); emberMat.dispose();
    },
  };
}

// ============================================================================
// 5. BEAT 5: CAPTURED INDIAN SPY BEHIND THIN BARBED-WIRE MESH + SUBTLE LIGHT SHAFTS
// ============================================================================
export interface SpyCapturedHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createSpyCapturedCorner(): SpyCapturedHandle {
  const group = new THREE.Group();
  group.name = "CapturedIndianSpyCompound";
  group.position.set(SPY_BUNKER_POS.x, SPY_BUNKER_POS.y, SPY_BUNKER_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#0b0a0c" });
  const wallMat = new THREE.MeshStandardMaterial({ color: "#14171D", roughness: 0.95, metalness: 0.1 });
  const wireMat = new THREE.MeshStandardMaterial({ color: "#3F4652", roughness: 0.42, metalness: 0.85 });
  const shaftMat = new THREE.MeshBasicMaterial({
    color: "#DC2626",
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Moody dark concrete bunker enclosing the spy corner
  addInkMesh(group, new THREE.BoxGeometry(14, 7.5, 1.0), wallMat, inkLine, [0, 3.75, -2.2]);
  addInkMesh(group, new THREE.BoxGeometry(1.0, 7.5, 8.5), wallMat, inkLine, [-5.6, 3.75, 1.2]);
  addInkMesh(group, new THREE.BoxGeometry(1.0, 7.5, 8.5), wallMat, inkLine, [5.6, 3.75, 1.2]);

  // Larger, clearer close-up of captured Indian Spy silhouette
  const spy = createSoldier({
    faction: "india",
    loadout: "none",
    pose: "idle",
    facing: "front",
    brow: "angry",
    mouth: "closed",
    scale: 1.42,
    position: [0, 0.0, 0.0],
  });
  (spy.mesh.material as THREE.MeshBasicMaterial).color.set("#8A94A6");
  group.add(spy.group);

  // Proper thin dark metallic barbed-wire crisscrossing mesh (NO thick horizontal bars!)
  const vPostGeo = new THREE.CylinderGeometry(0.038, 0.045, 4.4, 8);
  for (const px of [-3.2, -1.6, 0.0, 1.6, 3.2]) {
    const p = new THREE.Mesh(vPostGeo, wireMat);
    p.position.set(px, 2.2, 1.85);
    group.add(p);
  }
  const hWireGeo = new THREE.CylinderGeometry(0.015, 0.015, 7.6, 6);
  hWireGeo.rotateZ(Math.PI / 2);
  for (let wy = 0.45; wy <= 3.95; wy += 0.38) {
    const w = new THREE.Mesh(hWireGeo, wireMat);
    w.position.set(0, wy, 1.85);
    group.add(w);
  }
  // Thin diagonal crisscrossing fence wires + tiny barbs
  const dWireGeo = new THREE.CylinderGeometry(0.011, 0.011, 5.2, 5);
  for (const dx of [-2.4, -0.8, 0.8, 2.4]) {
    const d1 = new THREE.Mesh(dWireGeo, wireMat); d1.position.set(dx, 2.1, 1.86); d1.rotation.z = 0.48; group.add(d1);
    const d2 = new THREE.Mesh(dWireGeo, wireMat); d2.position.set(dx, 2.1, 1.86); d2.rotation.z = -0.48; group.add(d2);
  }

  // Subtle thin red volumetric light shafts (NO giant flat red triangle!)
  const shaftGeo = new THREE.CylinderGeometry(0.18, 0.95, 7.2, 12, 1, true);
  shaftGeo.translate(0, -3.6, 0);
  const spotA = new THREE.Mesh(shaftGeo, shaftMat);
  spotA.position.set(-1.3, 6.4, 0.8);
  spotA.rotation.z = -0.22;
  const spotB = new THREE.Mesh(shaftGeo, shaftMat);
  spotB.position.set(1.3, 6.4, 0.8);
  spotB.rotation.z = 0.22;
  group.add(spotA, spotB);

  // Tiny subtle floating dust specks (NO blocky white rain rectangles!)
  const speckGeo = new THREE.OctahedronGeometry(0.028, 0);
  const speckMat = new THREE.MeshBasicMaterial({ color: "#FCA5A5", transparent: true, opacity: 0.45 });
  const specks = Array.from({ length: 24 }, (_, i) => {
    const m = new THREE.Mesh(speckGeo, speckMat);
    group.add(m);
    return { m, ox: (seeded(i, 11) - 0.5) * 4.5, oz: seeded(i, 12) * 2.5, oy: seeded(i, 13) * 4.5 };
  });

  return {
    group,
    update: (frame) => {
      const visible = frame >= 760 && frame < BEAT5_END + 10;
      group.visible = visible;
      if (!visible) return;
      spotA.rotation.z = -0.22 + Math.sin(frame * 0.04) * 0.08;
      spotB.rotation.z = 0.22 - Math.sin(frame * 0.04) * 0.08;
      specks.forEach((sp, i) => {
        sp.m.position.set(sp.ox + Math.sin(frame * 0.03 + i) * 0.12, 4.6 - ((sp.oy + frame * 0.04) % 4.4), sp.oz);
      });
    },
    dispose: () => {
      inkLine.dispose(); wallMat.dispose(); wireMat.dispose(); shaftMat.dispose(); vPostGeo.dispose(); hWireGeo.dispose(); dWireGeo.dispose(); shaftGeo.dispose(); speckGeo.dispose(); speckMat.dispose();
    },
  };
}

// ============================================================================
// 6. BEAT 7: CLEAR RUSSIAN ALLIED FLANK (ZERO OPAQUE CREAM DUST SPHERES!)
// ============================================================================
export interface RussiaFlankHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createRussiaAlliedFlank(): RussiaFlankHandle {
  const group = new THREE.Group();
  group.name = "RussiaAlliedFlank";

  const convoy = createRussiaEntryConvoy();
  convoy.group.position.set(RUSSIA_FLANK_POS.x - 10.5, 0, RUSSIA_FLANK_POS.z);
  group.add(convoy.group);

  // Bright white headlight beams pointing LEFT across the border gap!
  const beamGeo = new THREE.ConeGeometry(1.5, 13.5, 14, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, -6.75);
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#F0F9FF",
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const b1 = new THREE.Mesh(beamGeo, beamMat);
  b1.position.set(RUSSIA_FLANK_POS.x - 1.5, 1.35, RUSSIA_FLANK_POS.z + 1.0);
  b1.rotation.y = 0.62; // Points decisively left toward LOC & enemy coalition!
  const b2 = new THREE.Mesh(beamGeo, beamMat);
  b2.position.set(RUSSIA_FLANK_POS.x + 1.5, 1.35, RUSSIA_FLANK_POS.z - 2.2);
  b2.rotation.y = 0.62;
  group.add(b1, b2);

  // Very light, low, transparent ground dust strictly under rear treads (opacity <= 0.22!)
  const dustTex = makePlumeTex("vapor");
  const dustGeo = new THREE.PlaneGeometry(1.8, 1.2);
  const dustMat = new THREE.MeshBasicMaterial({ map: dustTex, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const groundDust = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Mesh(dustGeo, dustMat);
    group.add(m);
    return { m, ox: RUSSIA_FLANK_POS.x + 1.2 + i * 1.1, oz: RUSSIA_FLANK_POS.z + (i % 2 === 0 ? 0.8 : -1.2) };
  });

  return {
    group,
    update: (frame, camPos) => {
      const visible = frame >= RUSSIA_ROLL_START - 20;
      group.visible = visible;
      if (!visible) return;
      const slide = clamp((frame - RUSSIA_ROLL_START) / 68, 0, 1);
      const easeSlide = 1 - Math.pow(1 - slide, 3);
      // dustIntensity = 0 COMPLETELY suppresses day8india's giant cream/beige opaque dust spheres!
      convoy.update(frame, true, easeSlide, 0);
      beamMat.opacity = 0.18 + 0.08 * Math.sin(frame * 0.25);

      const rollFade = frame < RUSSIA_ROLL_START + 100 ? 0.22 : 0.08;
      dustMat.opacity = rollFade;
      groundDust.forEach((d, i) => {
        const cyc = (frame * 0.02 + i / 6) % 1;
        d.m.position.set(d.ox + cyc * 1.4, 0.35 + cyc * 0.45, d.oz);
        d.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      convoy.dispose();
      beamGeo.dispose(); beamMat.dispose(); dustTex.dispose(); dustGeo.dispose(); dustMat.dispose();
    },
  };
}
