// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// Procedural 2.5D Comic-Toon inked Three.js + Canvas rigs (#111111 / #0b0a0c ink outlines).
// CRITICAL VISUAL & ANTI-BUG GUARANTEES:
// - createForwardMissile(): inner.group.rotation.y = Math.PI -> nosecone strictly along +Z (lookAt forward),
//   built-in plumeGroup/smokeGroup hidden, EXACTLY ONE tapering exhaust flame strictly at -Z!
// - dustIntensity = 0 everywhere (zero giant opaque cream spheres or dust blobs).
// - Soft additive volumetric searchlights ONLY (opacity <= 0.11).
// - Crisp translucent smoke wisps (opacity <= 0.32), razor-sharp cyan laser preview beam (core + thin bloom).

import * as THREE from "three";
import { createMissile } from "../../kit/military";
import {
  AGNI5_SILO_POS,
  HYPERSONIC_MISSILES_5,
  IRAN_FLAG_POS,
  IRAN_RIDGE_POS,
  ISRAEL_FLAG_POS,
  KALI5000_POS,
  RUSSIA_IDLE_POS,
  US_RADAR_TRUCKS,
} from "./crowdLayout";
import {
  BEAT2_END,
  BEAT3_END,
  BEAT3_HALT_FRAME,
  BEAT4_ISRAEL_REVEAL,
  BEAT5_RISE_START,
  BEAT5_UNLOCK_FRAME,
  BEAT6_LASER_END,
  BEAT6_LASER_START,
  BEAT6_REVEAL_FRAME,
  evalHypersonicPos,
  getGumnamPos,
} from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

function makePlumeTex(kind: "fire" | "smoke" | "steam" | "glowCyan" | "glowEmerald"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
  if (kind === "fire") {
    g.addColorStop(0.0, "rgba(255, 252, 224, 0.98)");
    g.addColorStop(0.35, "rgba(255, 138, 36, 0.85)");
    g.addColorStop(0.72, "rgba(195, 42, 14, 0.3)");
    g.addColorStop(1.0, "rgba(40, 8, 4, 0.0)");
  } else if (kind === "smoke") {
    g.addColorStop(0.0, "rgba(58, 64, 74, 0.56)");
    g.addColorStop(0.55, "rgba(38, 42, 50, 0.28)");
    g.addColorStop(1.0, "rgba(18, 20, 26, 0.0)");
  } else if (kind === "steam") {
    g.addColorStop(0.0, "rgba(241, 245, 249, 0.48)");
    g.addColorStop(0.55, "rgba(203, 213, 225, 0.22)");
    g.addColorStop(1.0, "rgba(148, 163, 184, 0.0)");
  } else if (kind === "glowCyan") {
    g.addColorStop(0.0, "rgba(224, 247, 255, 0.95)");
    g.addColorStop(0.4, "rgba(56, 189, 248, 0.65)");
    g.addColorStop(1.0, "rgba(14, 165, 233, 0.0)");
  } else {
    g.addColorStop(0.0, "rgba(209, 250, 229, 0.92)");
    g.addColorStop(0.45, "rgba(16, 185, 129, 0.55)");
    g.addColorStop(1.0, "rgba(5, 150, 105, 0.0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ============================================================================
// 0. FORWARD-ORIENTED MISSILE (+Z NOSECONE, SINGLE -Z TAIL EXHAUST ONLY!)
// ============================================================================
export function createForwardMissile(
  serial: string,
  scale: number,
  flameInnerHex: string,
  flameOuterHex: string,
  darkMetallic = false,
  withPlasmaNose = false
): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = `ForwardMissile_${serial}`;

  const inner = createMissile({ serial, isFiring: false, inkOutlines: true, scale });
  inner.plumeGroup.visible = false;
  inner.smokeGroup.visible = false;
  inner.group.rotation.y = Math.PI; // -Z nosecone -> +Z forward! +Z tail nozzle -> -Z aft!
  if (darkMetallic) {
    inner.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        obj.material = obj.material.clone();
        obj.material.color.set("#1F2630");
        obj.material.metalness = 0.85;
        obj.material.roughness = 0.28;
      }
    });
  }
  wrapper.add(inner.group);

  // Bright plasma nose-glow strictly at +Z tip during hypersonic descent
  if (withPlasmaNose) {
    const pGeo = new THREE.ConeGeometry(0.28 * scale, 1.05 * scale, 12, 1, true);
    pGeo.rotateX(Math.PI / 2); // Tip points strictly +Z forward!
    pGeo.translate(0, 0, 1.48 * scale);
    const pMat = new THREE.MeshBasicMaterial({
      color: "#FDE68A",
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const noseGlow = new THREE.Mesh(pGeo, pMat);
    wrapper.add(noseGlow);
  }

  // Single sharp tapering exhaust flame strictly at tail nozzle (-Z), pointing backward (-Z)
  const nozzleZ = -1.72 * scale;
  const outerLen = 2.85 * scale;
  const outerGeo = new THREE.ConeGeometry(0.18 * scale, outerLen, 12, 1, true);
  outerGeo.rotateX(-Math.PI / 2); // Tip points strictly -Z (aft opposite travel vector!)
  outerGeo.translate(0, 0, -outerLen * 0.5);
  const outerMat = new THREE.MeshBasicMaterial({
    color: flameOuterHex,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const innerLen = 1.75 * scale;
  const innerGeo = new THREE.ConeGeometry(0.1 * scale, innerLen, 10);
  innerGeo.rotateX(-Math.PI / 2);
  innerGeo.translate(0, 0, -innerLen * 0.5);
  const innerMat = new THREE.MeshBasicMaterial({
    color: flameInnerHex,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const tailFlame = new THREE.Group();
  tailFlame.name = "SingleTailFlame";
  tailFlame.position.set(0, 0, nozzleZ);
  tailFlame.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
  wrapper.add(tailFlame);

  return wrapper;
}

// ============================================================================
// 1. CUSTOM WAVING FLAGS FOR IRAN & ISRAEL (reusing day8india cloth physics)
// ============================================================================
export interface CustomWavingFlagHandle {
  group: THREE.Group;
  polePivot: THREE.Group;
  updateWind: (phase: number) => void;
  dispose: () => void;
}

function makeIranFlagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  const sh = 320 / 3;
  ctx.fillStyle = "#239F40";
  ctx.fillRect(0, 0, 512, sh);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, sh, 512, sh);
  ctx.fillStyle = "#DA0000";
  ctx.fillRect(0, sh * 2, 512, sh);

  // Subtle decorative border stripe along band edges (stylized takbir rhythm)
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let x = 10; x < 504; x += 26) {
    ctx.fillRect(x, sh - 7, 14, 4);
    ctx.fillRect(x, sh * 2 + 3, 14, 4);
  }

  // Centered crisp red stylized emblem
  const cx = 256;
  const cy = 160;
  ctx.strokeStyle = "#DA0000";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 34, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 8, cy, 34, Math.PI * 0.65, Math.PI * 1.38);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 8, cy, 34, -Math.PI * 0.38, Math.PI * 0.35);
  ctx.stroke();
  ctx.fillStyle = "#DA0000";
  ctx.fillRect(cx - 3.5, cy - 36, 7, 68);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 312);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeIsraelFlagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 512, 320);

  // Two crisp horizontal blue stripes
  ctx.fillStyle = "#0038B8";
  ctx.fillRect(0, 34, 512, 46);
  ctx.fillRect(0, 240, 512, 46);

  // Centered Star of David (two overlapping equilateral triangles)
  const cx = 256;
  const cy = 160;
  const r = 56;
  ctx.strokeStyle = "#0038B8";
  ctx.lineWidth = 10;
  ctx.lineJoin = "miter";
  for (const offset of [-Math.PI / 2, Math.PI / 2]) {
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = offset + (k * Math.PI * 2) / 3;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 312);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCustomWavingFlag(
  country: "iran" | "israel",
  poleHeight: number,
  flagWidth = 6.2,
  flagHeight = 3.9
): CustomWavingFlagHandle {
  const group = new THREE.Group();
  group.name = `Day12Flag_${country}`;

  const polePivot = new THREE.Group();
  group.add(polePivot);

  const baseMat = new THREE.MeshStandardMaterial({ color: "#4E493F", roughness: 0.9, metalness: 0.1 });
  const poleMat = new THREE.MeshStandardMaterial({ color: "#383D42", roughness: 0.52, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.35, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.55, 10), baseMat);
  base.position.y = 0.275;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5;
  pole.castShadow = true;
  polePivot.add(pole);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.5, 8), goldMat);
  finial.position.y = poleHeight + 0.25;
  polePivot.add(finial);

  const flagTex = country === "iran" ? makeIranFlagTexture() : makeIsraelFlagTexture();
  const clothGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 18, 6);
  clothGeo.translate(flagWidth * 0.5, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.76,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.09, poleHeight - flagHeight * 0.5 - 0.16, 0);
  cloth.castShadow = true;
  polePivot.add(cloth);

  const updateWind = (phase: number) => {
    const pos = clothGeo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const t = clamp(px / flagWidth, 0, 1);
      pos.setZ(i, Math.sin(px * 1.4 - phase * 4.2 + py * 0.4) * 0.42 * t);
    }
    pos.needsUpdate = true;
    clothGeo.computeVertexNormals();
  };

  return {
    group,
    polePivot,
    updateWind,
    dispose: () => {
      flagTex.dispose();
      clothGeo.dispose();
      clothMat.dispose();
      baseMat.dispose();
      poleMat.dispose();
      goldMat.dispose();
    },
  };
}

// ============================================================================
// 2. SOFT ADDITIVE VOLUMETRIC SEARCHLIGHTS (opacity <= 0.11!)
// ============================================================================
export interface SoftSearchlightsHandle {
  group: THREE.Group;
  update: (frame: number, intensity: number) => void;
  dispose: () => void;
}

export function createSoftDay12Searchlights(): SoftSearchlightsHandle {
  const group = new THREE.Group();
  group.name = "SoftDay12Searchlights";
  const geo = new THREE.ConeGeometry(3.2, 42, 14, 1, true);
  geo.translate(0, 21, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: "#E0F2FE",
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pivots: Array<{ p: THREE.Group; ph: number; spd: number }> = [];
  for (const [x, z, ph, spd] of [
    [-27.5, -24.0, 0.4, 0.6],
    [-16.0, -24.0, 1.3, 0.78],
    [8.0, -24.0, 2.3, 0.72],
    [22.0, -26.0, 3.4, 0.68],
  ] as const) {
    const p = new THREE.Group();
    p.position.set(x, 0.4, z);
    const beam = new THREE.Mesh(geo, mat);
    beam.rotation.x = 0.2;
    p.add(beam);
    group.add(p);
    pivots.push({ p, ph, spd });
  }
  return {
    group,
    update: (frame, intensity) => {
      group.visible = intensity > 0.02;
      if (!group.visible) return;
      mat.opacity = clamp(0.11 * intensity, 0, 0.11); // Strictly <= 0.11!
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
// 3. BEAT 1: 5 HYPERSONIC MISSILES + US RADAR TRUCKS + STAGGERED IMPACTS
// ============================================================================
interface ExplosionRig {
  group: THREE.Group;
  core: THREE.Mesh[];
  smoke: THREE.Mesh[];
  sparks: Array<{ m: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  ring: THREE.Mesh;
}

function buildCompactExplosion(
  parent: THREE.Object3D,
  pos: [number, number, number],
  scaleMul: number,
  fireTex: THREE.CanvasTexture,
  smokeTex: THREE.CanvasTexture
): ExplosionRig {
  const group = new THREE.Group();
  group.position.set(...pos);

  const billGeo = new THREE.PlaneGeometry(2.2 * scaleMul, 2.2 * scaleMul);
  const coreMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });

  const core = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(billGeo, coreMat); group.add(m); return m; });
  const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(billGeo, smokeMat); group.add(m); return m; });

  const sparkGeo = new THREE.OctahedronGeometry(0.12 * scaleMul, 0);
  sparkGeo.scale(0.45, 2.3, 0.45);
  const sMatW = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const sMatO = new THREE.MeshBasicMaterial({ color: "#FB923C" });
  const sMatD = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85, metalness: 0.4 });
  const sparks = Array.from({ length: 24 }, (_, i) => {
    const m = new THREE.Mesh(sparkGeo, i % 5 === 0 ? sMatW : i % 3 === 0 ? sMatD : sMatO);
    const th = seeded(i, 7) * Math.PI * 2;
    const ph = (seeded(i, 8) - 0.1) * Math.PI * 0.72;
    const dir = new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.abs(Math.sin(ph)) + 0.18, Math.sin(th) * Math.cos(ph)).normalize();
    group.add(m);
    return { m, dir, speed: (0.45 + seeded(i, 9) * 0.58) * scaleMul };
  });

  const ringGeo = new THREE.RingGeometry(0.8 * scaleMul, 1.0 * scaleMul, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: "#FEF08A", transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.5;
  group.add(ring);

  parent.add(group);
  return { group, core, smoke, sparks, ring };
}

function tickCompactExplosion(ex: ExplosionRig, age: number, maxAge: number, camPos: [number, number, number], persistentSmoke: boolean): void {
  const show = age >= 0 && (persistentSmoke || age < maxAge);
  ex.group.visible = show;
  if (!show) return;

  const cFade = clamp(1 - age / 14, 0, 1);
  ex.core.forEach((m, i) => {
    m.visible = cFade > 0.04;
    if (!m.visible) return;
    m.position.set(Math.cos(i * 2.1) * age * 0.06, Math.sin(i * 1.7) * age * 0.05 + 0.4, 0);
    m.scale.setScalar((0.8 + age * 0.16) * cFade + 0.2);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  ex.smoke.forEach((m, i) => {
    const cyc = persistentSmoke ? ((age * 0.012 + i / ex.smoke.length) % 1) : clamp(age / maxAge, 0, 1);
    const r = 0.45 + cyc * 1.8;
    m.position.set(Math.cos(i * 1.6 + cyc * 2.4) * r, 0.5 + cyc * 6.8 + (i % 2) * 0.5, Math.sin(i * 1.4) * r);
    m.scale.setScalar((0.65 + cyc * 1.0) * (persistentSmoke ? Math.sin(cyc * Math.PI) * 0.85 + 0.25 : 1 - Math.max(0, cyc - 0.55) / 0.45));
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  ex.ring.visible = age < 22;
  if (ex.ring.visible) {
    const ru = age / 22;
    ex.ring.scale.setScalar(0.9 + ru * 5.6);
    (ex.ring.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - ru);
  }

  ex.sparks.forEach((s) => {
    s.m.visible = age < 40;
    if (!s.m.visible) return;
    s.m.position.set(s.dir.x * s.speed * age, s.dir.y * s.speed * age - 0.011 * age * age, s.dir.z * s.speed * age);
    s.m.lookAt(s.m.position.x + s.dir.x, s.m.position.y + s.dir.y - 0.022 * age, s.m.position.z + s.dir.z);
    s.m.scale.setScalar(Math.max(0.05, 1.15 * (1 - age / 40)));
  });
}

export interface HypersonicStrikeHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createHypersonicStrikeFx(): HypersonicStrikeHandle {
  const group = new THREE.Group();
  group.name = "Day12HypersonicStrikeUSFlank";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const fireTex = makePlumeTex("fire");
  const smokeTex = makePlumeTex("smoke");
  const trailGeo = new THREE.PlaneGeometry(0.9, 0.9);
  const trailMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });

  // US Radar Trucks parked behind sandbags on US flank
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#6E6856", roughness: 0.85, metalness: 0.22 });
  const dishMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.45, metalness: 0.65 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.92 });
  const radarDishes: THREE.Group[] = [];
  for (const rt of US_RADAR_TRUCKS) {
    const truck = new THREE.Group();
    truck.position.set(rt.x, rt.y, rt.z);
    truck.rotation.y = rt.rotY;
    addInkMesh(truck, new THREE.BoxGeometry(2.1, 1.25, 4.4), bodyMat, inkLine, [0, 1.05, 0]);
    const wg = new THREE.CylinderGeometry(0.45, 0.45, 0.34, 12);
    wg.rotateZ(Math.PI / 2);
    for (const wx of [-1.12, 1.12]) {
      for (const wz of [-1.45, 0.0, 1.45]) addInkMesh(truck, wg, wheelMat, inkLine, [wx, 0.45, wz]);
    }
    const dishPivot = new THREE.Group();
    dishPivot.position.set(0, 1.75, -0.8);
    addInkMesh(dishPivot, new THREE.CylinderGeometry(0.14, 0.18, 0.9, 8), bodyMat, inkLine, [0, 0.45, 0]);
    addInkMesh(dishPivot, new THREE.BoxGeometry(2.0, 0.9, 0.16), dishMat, inkLine, [0, 1.1, 0], [-0.25, 0, 0]);
    truck.add(dishPivot);
    radarDishes.push(dishPivot);
    group.add(truck);
  }

  // 5 Forward-oriented sleek dark-metallic hypersonic missiles (+Z nosecone, plasma glow, single -Z flame)
  const slots = HYPERSONIC_MISSILES_5.map((s) => {
    const missile = createForwardMissile(`HYP-${s.id + 1}`, 1.38, "#FFFDE7", "#FF6B1A", true, true);
    group.add(missile);
    const trail = Array.from({ length: 12 }, () => {
      const m = new THREE.Mesh(trailGeo, trailMat);
      group.add(m);
      return m;
    });
    const boom = buildCompactExplosion(group, s.endPos, 1.32, fireTex, smokeTex);
    return { s, missile, trail, boom };
  });

  const cur = new THREE.Vector3();
  const ahead = new THREE.Vector3();

  return {
    group,
    update: (frame, camPos) => {
      radarDishes.forEach((d, i) => {
        d.rotation.y = frame < HYPERSONIC_MISSILES_5[0].impactFrame ? frame * 0.06 + i : 0.4 + i;
      });
      const keepSmoking = frame >= 84;
      for (const item of slots) {
        const { s } = item;
        const alive = frame >= s.launchFrame && frame < s.impactFrame;
        item.missile.visible = alive;
        const dur = Math.max(1, s.impactFrame - s.launchFrame);
        if (alive) {
          const u = clamp((frame - s.launchFrame) / dur, 0, 1);
          const pNow = evalHypersonicPos(s.startPos, s.endPos, u);
          const pNext = evalHypersonicPos(s.startPos, s.endPos, Math.min(1, u + 0.035));
          cur.set(...pNow);
          ahead.set(...pNext);
          item.missile.position.copy(cur);
          item.missile.lookAt(ahead); // +Z nosecone strictly leads velocity vector!
        }

        item.trail.forEach((tr, ti) => {
          const ft = frame - ti * 1.6;
          const show = ft >= s.launchFrame && frame < s.impactFrame + 32;
          tr.visible = show;
          if (!show) return;
          const u = clamp((Math.min(ft, s.impactFrame) - s.launchFrame) / dur, 0, 1);
          const p = evalHypersonicPos(s.startPos, s.endPos, u);
          tr.position.set(...p);
          tr.scale.setScalar(0.35 + (ti / 12) * 0.72);
          tr.lookAt(camPos[0], camPos[1], camPos[2]);
        });

        tickCompactExplosion(item.boom, frame - s.impactFrame, 120, camPos, keepSmoking && frame >= s.impactFrame);
      }
    },
    dispose: () => {
      inkLine.dispose(); fireTex.dispose(); smokeTex.dispose(); trailGeo.dispose(); trailMat.dispose();
      bodyMat.dispose(); dishMat.dispose(); wheelMat.dispose();
    },
  };
}

// ============================================================================
// 4. BEAT 2: COLD IDLE RUSSIAN MISSILE LAUNCHERS (ZERO SMOKE, ZERO EXHAUST!)
// ============================================================================
export function createRussiaIdleLaunchers(): THREE.Group {
  const group = new THREE.Group();
  group.name = "RussiaIdleLaunchers";
  group.position.set(RUSSIA_IDLE_POS.x, RUSSIA_IDLE_POS.y, RUSSIA_IDLE_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const hullMat = new THREE.MeshStandardMaterial({ color: "#435340", roughness: 0.8, metalness: 0.28 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: "#344032", roughness: 0.72, metalness: 0.48 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#16181A", roughness: 0.92 });
  const capMat = new THREE.MeshStandardMaterial({ color: "#991B1B", roughness: 0.6 });

  for (const offset of [
    [-2.4, 0.0, 0.28],
    [2.6, -2.0, 0.22],
  ] as const) {
    const truck = new THREE.Group();
    truck.position.set(offset[0], 0, offset[1]);
    truck.rotation.y = offset[2];
    addInkMesh(truck, new THREE.BoxGeometry(2.4, 0.9, 6.2), hullMat, inkLine, [0, 0.95, 0]);
    addInkMesh(truck, new THREE.BoxGeometry(2.3, 1.35, 1.9), hullMat, inkLine, [0, 1.85, -2.0]);
    const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.36, 12);
    wg.rotateZ(Math.PI / 2);
    for (const wx of [-1.25, 1.25]) {
      for (const wz of [-2.1, -0.7, 0.7, 2.1]) addInkMesh(truck, wg, wheelMat, inkLine, [wx, 0.5, wz]);
    }
    // Sealed cold tubes sitting flat in resting horizontal position — clearly idle!
    for (const tx of [-0.62, 0.62]) {
      const tube = addInkMesh(truck, new THREE.CylinderGeometry(0.42, 0.42, 4.9, 12), tubeMat, inkLine, [tx, 1.82, 0.65], [Math.PI / 2 - 0.04, 0, 0]);
      addInkMesh(tube, new THREE.CylinderGeometry(0.4, 0.4, 0.14, 12), capMat, inkLine, [0, 2.45, 0]); // Sealed front cap!
    }
    group.add(truck);
  }
  return group;
}

// ============================================================================
// 5. BEAT 3: GUMNAM BHAI (BEZIER COMIC-TOON SPY + EMERALD INTEL TABLET + BADGE)
// ============================================================================
function drawGumnamTexture(hasTabletRaised: boolean, phase: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 384);

  const legSwing = Math.sin(phase) * 28;
  const armSwing = Math.cos(phase) * 22;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Legs (dark tactical boots)
  ctx.strokeStyle = "#0b0a0c";
  ctx.lineWidth = 28;
  ctx.beginPath(); ctx.moveTo(116, 255); ctx.lineTo(108 - legSwing, 345); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(140, 255); ctx.lineTo(148 + legSwing, 345); ctx.stroke();
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(116, 255); ctx.lineTo(108 - legSwing, 345); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(140, 255); ctx.lineTo(148 + legSwing, 345); ctx.stroke();

  // Flowing dark tactical trench coat (Bezier curved comic silhouette)
  ctx.fillStyle = "#141821";
  ctx.strokeStyle = "#0b0a0c";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(86, 128);
  ctx.quadraticCurveTo(128, 114, 170, 128);
  ctx.bezierCurveTo(186, 185, 198, 255, 182 - Math.abs(legSwing) * 0.25, 290);
  ctx.quadraticCurveTo(128, 278, 72 + Math.abs(legSwing) * 0.25, 290);
  ctx.bezierCurveTo(60, 250, 72, 182, 86, 128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Coat lapel & tactical strap
  ctx.fillStyle = "#273043";
  ctx.beginPath();
  ctx.moveTo(112, 128); ctx.lineTo(128, 184); ctx.lineTo(144, 128); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(92, 140); ctx.lineTo(164, 240); ctx.stroke();

  // Head + raised collar + dark hood/cap + glowing tactical visor
  ctx.fillStyle = "#C68C63";
  ctx.strokeStyle = "#0b0a0c";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(128, 86, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Dark tactical cap/hood
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(128, 80, 35, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(128, 66, 93, 82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // High collar covering lower face
  ctx.fillStyle = "#1E293B";
  ctx.beginPath();
  ctx.moveTo(94, 96); ctx.quadraticCurveTo(128, 114, 162, 96);
  ctx.lineTo(166, 134); ctx.quadraticCurveTo(128, 142, 90, 134);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Crisp glowing emerald spy visor/goggles
  ctx.fillStyle = "#059669";
  ctx.strokeStyle = "#0b0a0c";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(102, 74, 52, 17, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#A7F3D0";
  ctx.fillRect(108, 78, 18, 5);
  ctx.fillRect(132, 78, 16, 5);

  // Arms
  ctx.strokeStyle = "#0b0a0c";
  ctx.lineWidth = 22;
  if (hasTabletRaised) {
    ctx.beginPath(); ctx.moveTo(94, 146); ctx.lineTo(66, 198); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(162, 146); ctx.lineTo(188, 112); ctx.stroke();
    ctx.strokeStyle = "#1F2937";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(94, 146); ctx.lineTo(66, 198); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(162, 146); ctx.lineTo(188, 112); ctx.stroke();

    // Glowing emerald Intel Tablet held high!
    ctx.fillStyle = "#064E3B";
    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(164, 58, 56, 68, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#6EE7B7";
    ctx.fillRect(174, 72, 36, 6);
    ctx.fillRect(174, 86, 26, 5);
    ctx.fillRect(174, 98, 32, 5);
  } else {
    ctx.beginPath(); ctx.moveTo(94, 146); ctx.lineTo(68 + armSwing, 206); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(162, 146); ctx.lineTo(190 - armSwing, 198); ctx.stroke();
    ctx.strokeStyle = "#1F2937";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(94, 146); ctx.lineTo(68 + armSwing, 206); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(162, 146); ctx.lineTo(190 - armSwing, 198); ctx.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGumnamBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 176;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 768, 176);

  ctx.fillStyle = "rgba(6, 18, 16, 0.88)";
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(14, 18, 740, 140, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#34D399";
  ctx.font = "900 32px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GUMNAM BHAI", 384, 62);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 40px Arial Black, Impact, sans-serif";
  ctx.fillText("INTEL RECEIVED ✓", 384, 118);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface GumnamBhaiHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createGumnamBhaiRig(): GumnamBhaiHandle {
  const group = new THREE.Group();
  group.name = "GumnamBhaiSpyRig";

  // Pre-bake 4 sprint poses + 1 raised-tablet pose for crisp zero-alloc frame playback
  const sprintTextures = [0, 1, 2, 3].map((k) => drawGumnamTexture(false, (k / 4) * Math.PI * 2));
  const haltTex = drawGumnamTexture(true, 0);

  const bodyMat = new THREE.MeshBasicMaterial({ map: sprintTextures[0], transparent: true, alphaTest: 0.08, side: THREE.DoubleSide });
  const bodyMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.85), bodyMat);
  bodyMesh.position.y = 1.42;
  group.add(bodyMesh);

  const glowTex = makePlumeTex("glowEmerald");
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const tabletGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), glowMat);
  tabletGlow.position.set(0.55, 2.25, 0.12);
  group.add(tabletGlow);

  const badgeTex = makeGumnamBadgeTexture();
  const badgeMat = new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, opacity: 1, depthTest: false, side: THREE.DoubleSide });
  const badgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.73), badgeMat);
  badgeMesh.position.set(0, 3.35, 0.18);
  badgeMesh.renderOrder = 30;
  group.add(badgeMesh);

  return {
    group,
    update: (frame, camPos) => {
      const active = frame >= BEAT2_END - 10 && frame < BEAT3_END + 10;
      group.visible = active;
      if (!active) return;

      const [gx, gy, gz] = getGumnamPos(frame);
      group.position.set(gx, gy, gz);
      group.lookAt(camPos[0], gy, camPos[2]);

      const halted = frame >= BEAT3_HALT_FRAME;
      if (halted) {
        bodyMat.map = haltTex;
        bodyMesh.position.y = 1.42 + Math.sin(frame * 0.08) * 0.025;
      } else {
        const idx = Math.floor(frame * 0.45) % 4;
        bodyMat.map = sprintTextures[idx];
        bodyMesh.position.y = 1.42 + Math.abs(Math.sin(frame * 0.45)) * 0.12;
      }
      bodyMat.needsUpdate = true;

      tabletGlow.visible = halted;
      glowMat.opacity = 0.55 + Math.sin(frame * 0.25) * 0.2;

      const showBadge = frame >= BEAT3_HALT_FRAME - 6 && frame < BEAT3_END;
      badgeMesh.visible = showBadge;
      if (showBadge) {
        const fadeOut = frame > BEAT3_END - 22 ? clamp((BEAT3_END - frame) / 22, 0, 1) : 1;
        badgeMat.opacity = fadeOut;
        badgeMesh.position.y = 3.4 + Math.sin(frame * 0.1) * 0.05;
      }
    },
    dispose: () => {
      sprintTextures.forEach((t) => t.dispose());
      haltTex.dispose(); bodyMat.dispose(); glowTex.dispose(); glowMat.dispose(); badgeTex.dispose(); badgeMat.dispose();
    },
  };
}

// ============================================================================
// 6. BEAT 4: IRAN FLANK (FLAG + 5 FRESHLY SMOKED LAUNCH PADS) & ISRAEL FLAG
// ============================================================================
export interface IranFlankHandle {
  group: THREE.Group;
  update: (frame: number, timeSec: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createIranFlankReveal(): IranFlankHandle {
  const group = new THREE.Group();
  group.name = "IranAlliedFlankAnd5SmokedPads";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const padMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.9, metalness: 0.2 });
  const scorchMat = new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.98 });
  const smokeTex = makePlumeTex("smoke");
  const wispGeo = new THREE.PlaneGeometry(1.8, 1.8);
  const wispMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });

  const iranFlag = createCustomWavingFlag("iran", 11.4, 6.4, 4.0);
  iranFlag.group.position.set(IRAN_FLAG_POS.x, IRAN_FLAG_POS.y, IRAN_FLAG_POS.z);
  group.add(iranFlag.group);

  // Soft additive reveal spotlight on Iran ridge (opacity <= 0.11)
  const spotGeo = new THREE.ConeGeometry(4.2, 24, 14, 1, true);
  spotGeo.translate(0, 12, 0);
  const spotMat = new THREE.MeshBasicMaterial({
    color: "#DCFCE7",
    transparent: true,
    opacity: 0.09,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const spotMesh = new THREE.Mesh(spotGeo, spotMat);
  spotMesh.position.set(IRAN_RIDGE_POS.x, IRAN_RIDGE_POS.y + 0.2, IRAN_RIDGE_POS.z);
  group.add(spotMesh);

  // 5 freshly smoked launch pads clearly linking Iran to the 5 hypersonic missiles!
  const wisps: Array<{ m: THREE.Mesh; px: number; pz: number; ph: number }> = [];
  for (let i = 0; i < 5; i++) {
    const px = IRAN_RIDGE_POS.x - 6.0 + i * 3.0;
    const pz = IRAN_RIDGE_POS.z + 3.2;
    addInkMesh(group, new THREE.BoxGeometry(2.2, 0.32, 2.2), padMat, inkLine, [px, IRAN_RIDGE_POS.y + 0.16, pz]);
    addInkMesh(group, new THREE.CylinderGeometry(0.68, 0.78, 0.18, 12), scorchMat, inkLine, [px, IRAN_RIDGE_POS.y + 0.36, pz]);
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(wispGeo, wispMat);
      group.add(m);
      wisps.push({ m, px, pz, ph: i * 0.37 + k * 0.5 });
    }
  }

  return {
    group,
    update: (frame, timeSec, camPos) => {
      const visible = frame >= BEAT3_END - 20;
      group.visible = visible;
      if (!visible) return;
      iranFlag.updateWind(timeSec + 0.35);
      wisps.forEach((w) => {
        const cyc = (frame * 0.014 + w.ph) % 1;
        w.m.position.set(w.px + Math.sin(cyc * 5 + w.ph) * 0.35, IRAN_RIDGE_POS.y + 0.65 + cyc * 4.2, w.pz);
        w.m.scale.setScalar(0.55 + cyc * 0.85);
        w.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      iranFlag.dispose(); inkLine.dispose(); padMat.dispose(); scorchMat.dispose(); smokeTex.dispose(); wispGeo.dispose(); wispMat.dispose(); spotGeo.dispose(); spotMat.dispose();
    },
  };
}

export interface IsraelFlagRevealHandle {
  group: THREE.Group;
  update: (frame: number, timeSec: number) => void;
  dispose: () => void;
}

export function createIsraelFlagReveal(): IsraelFlagRevealHandle {
  const flag = createCustomWavingFlag("israel", 11.4, 6.4, 4.0);
  flag.group.position.set(ISRAEL_FLAG_POS.x, ISRAEL_FLAG_POS.y, ISRAEL_FLAG_POS.z);

  return {
    group: flag.group,
    update: (frame, timeSec) => {
      const show = frame >= BEAT4_ISRAEL_REVEAL - 8;
      flag.group.visible = show;
      if (!show) return;
      const u = clamp((frame - BEAT4_ISRAEL_REVEAL) / 22, 0, 1);
      // Springy snap upright from flat to vertical!
      const snap = 1 - Math.pow(1 - u, 3) * Math.cos(u * Math.PI * 2.2);
      flag.polePivot.rotation.x = (1 - snap) * -Math.PI * 0.48;
      flag.updateWind(timeSec + 1.1);
    },
    dispose: () => flag.dispose(),
  };
}

// ============================================================================
// 7. BEAT 5: AGNI-5 SILO UNLOCK (SLIDING DOORS, SHATTERING RING, STEAM VENTS)
// ============================================================================
export interface Agni5SiloHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createAgni5SiloUnlock(): Agni5SiloHandle {
  const group = new THREE.Group();
  group.name = "Agni5SiloUnlock";
  group.position.set(AGNI5_SILO_POS.x, AGNI5_SILO_POS.y, AGNI5_SILO_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const concMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.9, metalness: 0.14 });
  const doorMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.72, metalness: 0.52 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.65 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: "#090D16", roughness: 0.96 });

  // Reinforced concrete blast collar + deep silo shaft interior
  addInkMesh(group, new THREE.BoxGeometry(8.6, 0.55, 8.6), concMat, inkLine, [0, 0.275, 0]);
  addInkMesh(group, new THREE.CylinderGeometry(2.6, 2.75, 0.56, 24), shaftMat, inkLine, [0, 0.32, 0]);
  // Yellow hazard corner bollards
  for (const bx of [-3.7, 3.7]) {
    for (const bz of [-3.7, 3.7]) addInkMesh(group, new THREE.CylinderGeometry(0.18, 0.22, 1.35, 10), hazardMat, inkLine, [bx, 0.95, bz]);
  }

  // Two heavy sliding concrete blast doors
  const doorL = addInkMesh(group, new THREE.BoxGeometry(2.8, 0.42, 5.6), doorMat, inkLine, [-1.42, 0.68, 0]);
  const doorR = addInkMesh(group, new THREE.BoxGeometry(2.8, 0.42, 5.6), doorMat, inkLine, [1.42, 0.68, 0]);

  // Glowing red circular lock-ring hovering above silo + 24 red glass shatter shards
  const ringGeo = new THREE.TorusGeometry(2.85, 0.16, 12, 48);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: "#EF4444", transparent: true, opacity: 0.92 });
  const lockRing = new THREE.Mesh(ringGeo, ringMat);
  lockRing.position.y = 2.6;
  group.add(lockRing);

  const shardGeo = new THREE.TetrahedronGeometry(0.32, 0);
  shardGeo.scale(1.2, 0.45, 0.7);
  const shardMat = new THREE.MeshBasicMaterial({ color: "#F87171", transparent: true, opacity: 0.88 });
  const shards = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const m = new THREE.Mesh(shardGeo, shardMat);
    m.position.set(Math.cos(a) * 2.85, 2.6, Math.sin(a) * 2.85);
    group.add(m);
    return { m, a, spd: 0.16 + seeded(i, 4) * 0.22, lift: 0.1 + seeded(i, 5) * 0.18 };
  });

  // Amber door-crack sparks
  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: "#FBBF24" });
  const crackSparks = Array.from({ length: 18 }, (_, i) => {
    const m = new THREE.Mesh(sparkGeo, sparkMat);
    group.add(m);
    return { m, oz: (seeded(i, 12) - 0.5) * 4.8, vx: (seeded(i, 13) - 0.5) * 0.18, vy: 0.1 + seeded(i, 14) * 0.22 };
  });

  // Massive multi-stage AGNI-5 Ballistic Missile (vertical, painted white/gold/Tiranga bands + ink edges)
  const agni = new THREE.Group();
  agni.name = "Agni5HeroMissile";
  const bodyWhite = new THREE.MeshStandardMaterial({ color: "#F1F5F9", roughness: 0.36, metalness: 0.45 });
  const bodyDark = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.42, metalness: 0.68 });
  const saffronBand = new THREE.MeshStandardMaterial({ color: "#FF9933", roughness: 0.5 });
  const greenBand = new THREE.MeshStandardMaterial({ color: "#138808", roughness: 0.5 });
  addInkMesh(agni, new THREE.CylinderGeometry(0.95, 1.02, 5.2, 18), bodyWhite, inkLine, [0, 2.6, 0]);
  addInkMesh(agni, new THREE.CylinderGeometry(0.88, 0.94, 0.75, 18), saffronBand, inkLine, [0, 5.55, 0]);
  addInkMesh(agni, new THREE.CylinderGeometry(0.86, 0.88, 0.55, 18), bodyWhite, inkLine, [0, 6.2, 0]);
  addInkMesh(agni, new THREE.CylinderGeometry(0.83, 0.86, 0.7, 18), greenBand, inkLine, [0, 6.8, 0]);
  addInkMesh(agni, new THREE.CylinderGeometry(0.76, 0.83, 2.8, 18), bodyDark, inkLine, [0, 8.55, 0]);
  addInkMesh(agni, new THREE.ConeGeometry(0.76, 2.5, 18), bodyDark, inkLine, [0, 11.2, 0]);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    addInkMesh(agni, new THREE.BoxGeometry(0.14, 1.8, 1.15), bodyDark, inkLine, [Math.cos(a) * 1.15, 1.0, Math.sin(a) * 1.15], [0, -a + Math.PI / 2, 0]);
  }
  agni.position.y = -11.5;
  group.add(agni);

  // Clean translucent pressurized white steam vents puffing from base during Agni-5 rise
  const steamTex = makePlumeTex("steam");
  const steamGeo = new THREE.PlaneGeometry(2.2, 2.2);
  const steamMat = new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const steamPuffs = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(steamGeo, steamMat);
    group.add(m);
    return { m, a: (i / 12) * Math.PI * 2, ph: i / 12 };
  });

  return {
    group,
    update: (frame, camPos) => {
      const unlocked = frame >= BEAT5_UNLOCK_FRAME;
      const doorU = clamp((frame - BEAT5_UNLOCK_FRAME) / 48, 0, 1);
      const slide = doorU * doorU * (3 - 2 * doorU) * 2.65;
      doorL.position.x = -1.42 - slide;
      doorR.position.x = 1.42 + slide;

      // Red lock ring hovers intact before unlock, shatters cleanly on BEAT5_UNLOCK_FRAME
      lockRing.visible = !unlocked;
      lockRing.rotation.z = frame * 0.03;
      lockRing.position.y = 2.6 + Math.sin(frame * 0.12) * 0.14;
      shards.forEach((s) => {
        const age = frame - BEAT5_UNLOCK_FRAME;
        s.m.visible = age >= 0 && age < 60;
        if (!s.m.visible) return;
        const dx = Math.cos(s.a) * (2.85 + s.spd * age);
        const dz = Math.sin(s.a) * (2.85 + s.spd * age);
        s.m.position.set(dx, 2.6 + s.lift * age - 0.008 * age * age, dz);
        s.m.rotation.set(age * 0.25, age * 0.31, age * 0.19);
        s.m.scale.setScalar(Math.max(0.05, 1 - age / 60));
      });

      const sparkAge = frame - BEAT5_UNLOCK_FRAME;
      crackSparks.forEach((sp) => {
        sp.m.visible = sparkAge >= 0 && sparkAge < 42;
        if (!sp.m.visible) return;
        sp.m.position.set(sp.vx * sparkAge, 0.95 + sp.vy * sparkAge - 0.007 * sparkAge * sparkAge, sp.oz);
        sp.m.scale.setScalar(Math.max(0.05, 1 - sparkAge / 42));
      });

      // Massive AGNI-5 rises straight vertically out of silo
      const riseU = clamp((frame - BEAT5_RISE_START) / 118, 0, 1);
      const easeRise = 1 - Math.pow(1 - riseU, 3);
      agni.position.y = lerp(-12.2, 0.55, easeRise);
      agni.visible = frame >= BEAT5_UNLOCK_FRAME;

      const showSteam = frame >= BEAT5_RISE_START - 6 && frame < BEAT5_RISE_START + 170;
      steamPuffs.forEach((p) => {
        p.m.visible = showSteam;
        if (!showSteam) return;
        const cyc = (frame * 0.032 + p.ph) % 1;
        const rad = 1.6 + cyc * 3.4;
        p.m.position.set(Math.cos(p.a) * rad, 0.8 + cyc * 2.2, Math.sin(p.a) * rad);
        p.m.scale.setScalar(0.55 + cyc * 1.15);
        p.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      inkLine.dispose(); concMat.dispose(); doorMat.dispose(); hazardMat.dispose(); shaftMat.dispose();
      ringGeo.dispose(); ringMat.dispose(); shardGeo.dispose(); shardMat.dispose(); sparkGeo.dispose(); sparkMat.dispose();
      bodyWhite.dispose(); bodyDark.dispose(); saffronBand.dispose(); greenBand.dispose(); steamTex.dispose(); steamGeo.dispose(); steamMat.dispose();
    },
  };
}

// ============================================================================
// 8. BEAT 6: KALI-5000 DIRECTED-ENERGY LASER TURRET + RAZOR-SHARP CYAN BEAM
// ============================================================================
function makeKaliLabelTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 176;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 176);

  ctx.fillStyle = "rgba(12, 16, 26, 0.9)";
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(14, 18, 996, 140, 20); ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#F87171";
  ctx.font = "900 38px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KALI-5000 — LOCKED", 512, 64);

  ctx.fillStyle = "#38BDF8";
  ctx.font = "900 34px Arial Black, Impact, sans-serif";
  ctx.fillText("TARGET: 40,000 FOLLOWERS", 512, 118);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Kali5000Handle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createKali5000Turret(): Kali5000Handle {
  const group = new THREE.Group();
  group.name = "Kali5000DirectedEnergyTurret";
  group.position.set(KALI5000_POS.x, KALI5000_POS.y, KALI5000_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#0b0a0c" });
  const pedMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85, metalness: 0.35 });
  const armorMat = new THREE.MeshStandardMaterial({ color: "#141820", roughness: 0.42, metalness: 0.78 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: "#22D3EE" });
  const coreGlowTex = makePlumeTex("glowCyan");
  const coreGlowMat = new THREE.MeshBasicMaterial({ map: coreGlowTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

  // Heavy reinforced octagonal pedestal
  addInkMesh(group, new THREE.CylinderGeometry(2.45, 3.0, 1.35, 8), pedMat, inkLine, [0, 0.675, 0]);
  addInkMesh(group, new THREE.CylinderGeometry(1.75, 2.05, 0.55, 12), armorMat, inkLine, [0, 1.55, 0]);

  // Armored turret head pivoting smoothly toward diagonal sky direction
  const turretHead = new THREE.Group();
  turretHead.position.set(0, 2.4, 0);
  turretHead.rotation.y = -0.35;
  addInkMesh(turretHead, new THREE.BoxGeometry(2.85, 1.55, 3.2), armorMat, inkLine, [0, 0.3, 0]);
  addInkMesh(turretHead, new THREE.BoxGeometry(3.25, 0.65, 2.4), armorMat, inkLine, [0, 0.4, -0.35]);

  // Angled barrel assembly housing pulsing cyan energy core
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.45, 1.25);
  barrelPivot.rotation.x = -0.44; // Aimed boldly diagonally upward across twilight sky!
  addInkMesh(barrelPivot, new THREE.CylinderGeometry(0.62, 0.74, 3.6, 12), armorMat, inkLine, [0, 0, 1.8], [Math.PI / 2, 0, 0]);
  // Pulsing cyan emitter core inside recessed barrel mouth
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), cyanMat);
  core.position.set(0, 0, 3.45);
  barrelPivot.add(core);
  const emitterHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), coreGlowMat);
  emitterHalo.position.set(0, 0, 3.55);
  barrelPivot.add(emitterHalo);

  // SINGLE RAZOR-SHARP CYAN LASER PREVIEW BEAM (ultra-thin bright core + thin additive outer bloom)
  const beamLen = 78;
  const innerBeamGeo = new THREE.CylinderGeometry(0.055, 0.055, beamLen, 8);
  innerBeamGeo.rotateX(Math.PI / 2);
  innerBeamGeo.translate(0, 0, 3.55 + beamLen * 0.5);
  const innerBeamMat = new THREE.MeshBasicMaterial({ color: "#ECFEFF", transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending });
  const innerBeam = new THREE.Mesh(innerBeamGeo, innerBeamMat);

  const outerBeamGeo = new THREE.CylinderGeometry(0.22, 0.28, beamLen, 10, 1, true);
  outerBeamGeo.rotateX(Math.PI / 2);
  outerBeamGeo.translate(0, 0, 3.55 + beamLen * 0.5);
  const outerBeamMat = new THREE.MeshBasicMaterial({ color: "#22D3EE", transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const outerBeam = new THREE.Mesh(outerBeamGeo, outerBeamMat);
  barrelPivot.add(innerBeam, outerBeam);

  // Electric charging arcs around emitter
  const arcGeo = new THREE.TorusGeometry(0.85, 0.035, 6, 20, Math.PI * 0.8);
  const arcMat = new THREE.MeshBasicMaterial({ color: "#67E8F9", transparent: true, opacity: 0.9 });
  const arcs = Array.from({ length: 3 }, (_, i) => {
    const m = new THREE.Mesh(arcGeo, arcMat);
    m.position.set(0, 0, 3.45);
    m.rotation.z = (i * Math.PI * 2) / 3;
    barrelPivot.add(m);
    return m;
  });

  turretHead.add(barrelPivot);
  group.add(turretHead);

  // Spinning holographic RED LOCK ring encircling the turret
  const lockRingGeo = new THREE.TorusGeometry(3.85, 0.09, 10, 56);
  lockRingGeo.rotateX(Math.PI / 2);
  const lockRingMat = new THREE.MeshBasicMaterial({ color: "#EF4444", transparent: true, opacity: 0.88 });
  const lockRing = new THREE.Mesh(lockRingGeo, lockRingMat);
  lockRing.position.y = 2.95;
  group.add(lockRing);

  const labelTex = makeKaliLabelTexture();
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthTest: false, side: THREE.DoubleSide });
  const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.86), labelMat);
  labelMesh.position.set(0, 6.2, 0);
  labelMesh.renderOrder = 28;
  group.add(labelMesh);

  return {
    group,
    update: (frame, camPos) => {
      const pulse = 0.85 + Math.sin(frame * 0.28) * 0.22;
      core.scale.setScalar(pulse);
      emitterHalo.scale.setScalar(0.85 + pulse * 0.45);
      lockRing.rotation.z = frame * 0.025;
      lockRing.position.y = 2.95 + Math.sin(frame * 0.08) * 0.14;

      // Show crisp holographic label during Beat 6 (never blocking missiles/soldiers in earlier beats)
      labelMesh.visible = frame >= BEAT6_REVEAL_FRAME - 40 && frame < 1945;
      if (labelMesh.visible) {
        labelMesh.lookAt(camPos[0], camPos[1], camPos[2]);
      }

      // Charging arcs pulse as turret charges before laser fire
      const charging = frame >= BEAT6_REVEAL_FRAME && frame < BEAT6_LASER_END;
      arcs.forEach((a, i) => {
        a.visible = charging;
        if (!charging) return;
        a.rotation.z = frame * 0.3 + i * 2.1;
        a.rotation.x = Math.sin(frame * 0.4 + i) * 0.5;
        a.scale.setScalar(0.75 + 0.4 * Math.sin(frame * 0.5 + i));
      });

      // Single razor-sharp cyan laser preview beam slices sky diagonally!
      const firing = frame >= BEAT6_LASER_START && frame <= BEAT6_LASER_END;
      innerBeam.visible = firing;
      outerBeam.visible = firing;
      if (firing) {
        const flicker = 0.86 + Math.sin(frame * 1.9) * 0.14;
        innerBeamMat.opacity = 0.96 * flicker;
        outerBeamMat.opacity = 0.4 * flicker;
      }
    },
    dispose: () => {
      inkLine.dispose(); pedMat.dispose(); armorMat.dispose(); cyanMat.dispose(); coreGlowTex.dispose(); coreGlowMat.dispose();
      innerBeamGeo.dispose(); innerBeamMat.dispose(); outerBeamGeo.dispose(); outerBeamMat.dispose();
      arcGeo.dispose(); arcMat.dispose(); lockRingGeo.dispose(); lockRingMat.dispose(); labelTex.dispose(); labelMat.dispose();
    },
  };
}
