// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// Composes directly from kit/military + day8/9/10india modules. ZERO cheap primitives!
// - Multi-layered explosions: core flash + layered fireball puffs + dark smoke plume + sharp Tetrahedron shards + 42 spark streaks
// - 10 real createMissile() US ballistic missiles + 8 rapid S-400 mid-air interceptors
// - Damaged Indian Forward Command Post + Cracked falling COMMANDER ASIF RIDER dog-tag (Beat 2 & Beat 4 flashback)
// - Captured Indian Spy behind layered barbed wire under harsh sweeping red volumetric spotlight cone (Beat 5)
// - Russia Allied Flank reusing createRussiaEntryConvoy() + volumetric headlight beams + tactical strobes (Beat 7)

import * as THREE from "three";
import { createMissile, createSoldier, type MissileHandle } from "../../kit/military";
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
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  if (kind === "fire") {
    g.addColorStop(0.0, "rgba(255, 244, 185, 0.96)");
    g.addColorStop(0.42, "rgba(255, 118, 28, 0.8)");
    g.addColorStop(0.76, "rgba(185, 34, 12, 0.36)");
    g.addColorStop(1.0, "rgba(40, 8, 4, 0.0)");
  } else if (kind === "smoke") {
    g.addColorStop(0.0, "rgba(46, 51, 58, 0.92)");
    g.addColorStop(0.55, "rgba(26, 30, 36, 0.66)");
    g.addColorStop(1.0, "rgba(12, 15, 20, 0.0)");
  } else {
    g.addColorStop(0.0, "rgba(226, 232, 240, 0.72)");
    g.addColorStop(0.52, "rgba(186, 200, 220, 0.38)");
    g.addColorStop(1.0, "rgba(148, 163, 184, 0.0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeExhaustCone(radius: number, length: number, innerHex: string, outerHex: string): THREE.Group {
  const g = new THREE.Group();
  const oGeo = new THREE.ConeGeometry(radius, length, 12, 1, true);
  oGeo.rotateX(Math.PI / 2);
  oGeo.translate(0, 0, -length * 0.5);
  const oMat = new THREE.MeshBasicMaterial({ color: outerHex, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const iGeo = new THREE.ConeGeometry(radius * 0.52, length * 0.65, 10);
  iGeo.rotateX(Math.PI / 2);
  iGeo.translate(0, 0, -length * 0.32);
  const iMat = new THREE.MeshBasicMaterial({ color: innerHex, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  g.add(new THREE.Mesh(oGeo, oMat), new THREE.Mesh(iGeo, iMat));
  return g;
}

// ============================================================================
// 1. MULTI-LAYERED EXPLOSION CLUSTER (CORE + FIREBALL + DARK SMOKE + SHARDS + SPARKS)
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
  inkLine: THREE.LineBasicMaterial
): ExplosionRig {
  const group = new THREE.Group();
  group.position.set(...pos);

  const billGeo = new THREE.PlaneGeometry(3.2 * scaleMul, 3.2 * scaleMul);
  const coreMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fireMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide });
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });

  const core = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(billGeo, coreMat); group.add(m); return m; });
  const fire = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(billGeo, fireMat); group.add(m); return m; });
  const smoke = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(billGeo, smokeMat); group.add(m); return m; });

  const emberGeo = new THREE.OctahedronGeometry(0.14 * scaleMul, 0);
  emberGeo.scale(0.55, 2.1, 0.55);
  const eW = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const eY = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  const eO = new THREE.MeshBasicMaterial({ color: "#FF6B1A" });
  const embers = Array.from({ length: 42 }, (_, i) => {
    const m = new THREE.Mesh(emberGeo, i % 5 === 0 ? eW : i % 2 === 0 ? eY : eO);
    const th = seeded(i, 3) * Math.PI * 2;
    const ph = (seeded(i, 4) - 0.15) * Math.PI * 0.78;
    const dir = new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)).normalize();
    group.add(m);
    return { m, dir, speed: (0.58 + seeded(i, 5) * 0.78) * scaleMul };
  });

  // Sharp angular charred shrapnel shards (NO chunky rectangular cubes!)
  const sGeo = new THREE.TetrahedronGeometry(0.19 * scaleMul, 0);
  sGeo.scale(0.5, 1.55, 0.36);
  const sMat = new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.78, metalness: 0.65 });
  const shards = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(sGeo, sMat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(sGeo, 35), inkLine));
    const th = seeded(i, 9) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(th), 0.45 + seeded(i, 10) * 0.9, Math.sin(th)).normalize();
    group.add(m);
    return { m, dir, speed: (0.48 + seeded(i, 11) * 0.56) * scaleMul };
  });

  const ringGeo = new THREE.RingGeometry(0.75 * scaleMul, 1.0 * scaleMul, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: "#FDE68A", transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.5;
  group.add(ring);

  parent.add(group);
  return { group, core, fire, smoke, embers, shards, ring };
}

function tickExplosion(ex: ExplosionRig, age: number, maxAge: number, camPos: [number, number, number]): void {
  ex.group.visible = age >= 0 && age < maxAge;
  if (!ex.group.visible) return;
  const u = clamp(age / 42, 0, 1);

  const cFade = clamp(1 - age / 16, 0, 1);
  ex.core.forEach((m, i) => {
    m.visible = cFade > 0.04;
    if (!m.visible) return;
    const a = (i / ex.core.length) * Math.PI * 2;
    m.position.set(Math.cos(a) * u, Math.sin(a) * u * 0.75, 0);
    m.scale.setScalar((0.8 + u * 2.1) * cFade + 0.35);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const fFade = clamp(1 - age / 38, 0, 1);
  ex.fire.forEach((m, i) => {
    m.visible = fFade > 0.04;
    if (!m.visible) return;
    const a = (i / ex.fire.length) * Math.PI * 2 + 0.4;
    m.position.set(Math.cos(a) * u * 2.5, u * 1.9 + (i % 3) * 0.42, Math.sin(a) * u * 2.5);
    m.scale.setScalar((0.85 + Math.sin(clamp(age / 24, 0, 1) * Math.PI) * 1.4) * fFade + 0.25);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const sU = clamp(age / maxAge, 0, 1);
  ex.smoke.forEach((m, i) => {
    const a = (i / ex.smoke.length) * Math.PI * 2 + i * 0.25;
    const r = 0.55 + Math.min(1, age / 30) * 3.6 + sU * 2.0;
    m.position.set(Math.cos(a) * r, 0.4 + sU * 9.0 + (i % 4) * 0.9, Math.sin(a) * r);
    m.scale.setScalar((1.05 + Math.min(1, age / 18) * 1.85 + sU * 1.1) * (1 - Math.max(0, sU - 0.68) / 0.32));
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  ex.ring.visible = age < 30;
  if (ex.ring.visible) {
    const ru = age / 30;
    ex.ring.scale.setScalar(1.0 + ru * 7.6);
    (ex.ring.material as THREE.MeshBasicMaterial).opacity = 0.72 * (1 - ru);
  }

  ex.embers.forEach((e) => {
    e.m.visible = age < 56;
    if (!e.m.visible) return;
    e.m.position.set(e.dir.x * e.speed * age, e.dir.y * e.speed * age - 0.008 * age * age, e.dir.z * e.speed * age);
    e.m.lookAt(e.m.position.x + e.dir.x, e.m.position.y + e.dir.y - 0.016 * age, e.m.position.z + e.dir.z);
    e.m.scale.setScalar(Math.max(0.05, 1.3 * (1 - age / 56)));
  });

  ex.shards.forEach((s) => {
    s.m.visible = age < 82;
    if (!s.m.visible) return;
    s.m.position.set(s.dir.x * s.speed * age, s.dir.y * s.speed * age - 0.012 * age * age, s.dir.z * s.speed * age);
    s.m.rotation.set(age * 0.28, age * 0.34, age * 0.22);
    s.m.scale.setScalar(Math.max(0.05, 0.9 * (1 - age / 82)));
  });
}

// ============================================================================
// 2. ASIF RIDER'S FORWARD COMMAND POST + CRACKED FALLING MARTYRDOM DOG-TAG
// ============================================================================
function createCrackedAsifDogTagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 304;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 304);

  // Outer crimson martyrdom halo stroke (ZERO CSS blur)
  ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.roundRect(18, 22, 988, 260, 34);
  ctx.stroke();

  // Gunmetal cracked dog-tag plate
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

  // Subtle scorch marks
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.beginPath(); ctx.arc(210, 88, 72, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(820, 210, 84, 0, Math.PI * 2); ctx.fill();

  // Role badge
  ctx.fillStyle = "#DC2626";
  ctx.beginPath(); ctx.roundRect(352, 48, 320, 50, 14); ctx.fill();
  ctx.strokeStyle = "#111111"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 32px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMANDER", 512, 74);

  // Huge bold ASIF RIDER name
  ctx.strokeStyle = "#111111"; ctx.lineWidth = 14; ctx.lineJoin = "round";
  ctx.font = "900 94px Arial Black, Impact, sans-serif";
  ctx.strokeText("ASIF RIDER", 512, 178);
  ctx.fillStyle = "#FEF08A";
  ctx.fillText("ASIF RIDER", 512, 178);

  // Dramatic jagged diagonal crack across the dog-tag!
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(610, 22);
  ctx.lineTo(576, 98);
  ctx.lineTo(604, 152);
  ctx.lineTo(558, 212);
  ctx.lineTo(574, 276);
  ctx.stroke();
  ctx.strokeStyle = "#F97316";
  ctx.lineWidth = 4;
  ctx.stroke();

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

  // Sandbag bunker foundation + rear wall
  addInkMesh(group, new THREE.BoxGeometry(5.6, 1.5, 4.0), concMat, inkLine, [0, 0.75, 0]);
  for (let row = 0; row < 2; row++) {
    for (let i = -2; i <= 2; i++) {
      addInkMesh(group, new THREE.BoxGeometry(1.1, 0.42, 0.65), bagMat, inkLine, [i * 1.12, 0.25 + row * 0.42, 2.25]);
    }
  }

  // Comm mast (tilts/snaps post-impact!)
  const mastPivot = new THREE.Group();
  mastPivot.position.set(-1.6, 1.5, -0.6);
  addInkMesh(mastPivot, new THREE.CylinderGeometry(0.08, 0.14, 4.8, 8), steelMat, inkLine, [0, 2.4, 0]);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lampMat);
  lamp.position.set(0, 4.9, 0);
  mastPivot.add(lamp);
  group.add(mastPivot);

  // Cracked hero dog-tag: hovers above post before strike, tilts & falls slowly at f=230..320!
  const tagTex = createCrackedAsifDogTagTexture();
  const tagMat = new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthTest: false });
  const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 1.14), tagMat);
  tagMesh.renderOrder = 26;
  group.add(tagMesh);

  // Persistent smoldering fire flicker puffs post-strike (for Beat 2 & Beat 4 flashback!)
  const fireTex = makePlumeTex("fire");
  const smokeTex = makePlumeTex("smoke");
  const pGeo = new THREE.PlaneGeometry(2.8, 2.8);
  const fMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const sMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
  const smolderFire = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(pGeo, fMat); group.add(m); return m; });
  const smolderSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(pGeo, sMat); group.add(m); return m; });

  return {
    group,
    update: (frame, camPos) => {
      const damaged = frame >= ASIF_STRIKE_1;
      const dmgU = clamp((frame - ASIF_STRIKE_1) / 30, 0, 1);
      mastPivot.rotation.z = dmgU * 1.18;
      lampMat.color.set(damaged ? "#EF4444" : "#FF9933");

      // Show cracked dog-tag during Beat 2 & Beat 4 flashback
      const showTag = frame >= 120 && frame < BEAT2_END + 5;
      tagMesh.visible = showTag;
      if (showTag) {
        const fallU = clamp((frame - ASIF_TAG_FALL_START) / (BEAT2_END - ASIF_TAG_FALL_START - 6), 0, 1);
        const easeFall = fallU * fallU;
        tagMesh.position.set(Math.sin(fallU * Math.PI * 1.4) * 0.35, 3.85 - easeFall * 2.55, 0.8);
        tagMesh.lookAt(camPos[0], camPos[1], camPos[2]);
        tagMesh.rotateZ(-fallU * 0.42);
      }

      // Smoldering smoke & secondary fire flickers post-impact (and in Beat 4 flashback f=690..775!)
      const showSmolder = damaged && (frame < 560 || (frame >= S400_FLASHBACK_START - 8 && frame < BEAT4_END + 8));
      smolderFire.forEach((m, i) => {
        m.visible = showSmolder;
        if (!showSmolder) return;
        const flick = 0.65 + 0.35 * Math.sin(frame * 0.65 + i * 2.1);
        m.position.set((i - 1) * 1.3, 1.85 + flick * 0.35, 0.2);
        m.scale.setScalar(0.55 + flick * 0.45);
        m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
      smolderSmoke.forEach((m, i) => {
        m.visible = showSmolder;
        if (!showSmolder) return;
        const cyc = ((frame * 0.015 + i / 6) % 1);
        m.position.set(Math.sin(i * 1.8 + cyc * 3) * 0.9, 1.9 + cyc * 5.2, Math.cos(i * 1.4) * 0.6);
        m.scale.setScalar(0.75 + cyc * 1.35);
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
// 3. 10 AMERICAN BALLISTIC MISSILES + 8 RAPID S-400 INTERCEPTORS + EMBERS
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
  const trailGeo = new THREE.PlaneGeometry(1.5, 1.5);
  const darkTrailMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });
  const s400TrailMat = new THREE.MeshBasicMaterial({ map: vaporTex, transparent: true, opacity: 0.74, depthWrite: false, side: THREE.DoubleSide });

  const slots = US_MISSILES_10.map((s) => {
    const usM: MissileHandle = createMissile({ serial: `US-${s.id + 1}`, isFiring: true, inkOutlines: true, scale: 1.5 });
    usM.group.add(makeExhaustCone(0.45, 3.6, "#FFF7C2", "#FF6B1A"));
    group.add(usM.group);

    const usTrail = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(trailGeo, darkTrailMat); group.add(m); return m; });

    let s400M: MissileHandle | null = null;
    let s400Trail: THREE.Mesh[] = [];
    let midAirBoom: ExplosionRig | null = null;
    if (s.interceptedByS400) {
      s400M = createMissile({ serial: `S400-${s.id + 1}`, isFiring: true, inkOutlines: true, scale: 1.3 });
      s400M.group.add(makeExhaustCone(0.36, 3.0, "#F0F9FF", "#38BDF8"));
      group.add(s400M.group);
      s400Trail = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(trailGeo, s400TrailMat); group.add(m); return m; });
      midAirBoom = buildExplosion(group, s.endPos, 1.45, fireTex, smokeTex, inkLine);
    }
    return { s, usM, usTrail, s400M, s400Trail, midAirBoom };
  });

  // Massive double explosion right on Asif Rider's Command Post (f=156 & 164)
  const postBoom1 = buildExplosion(group, ASIF_IMPACT_POINT, 2.0, fireTex, smokeTex, inkLine);
  const postBoom2 = buildExplosion(group, [ASIF_IMPACT_POINT[0] + 1.1, ASIF_IMPACT_POINT[1] + 0.5, ASIF_IMPACT_POINT[2]], 1.85, fireTex, smokeTex, inkLine);

  // Floating solemn glowing embers across martyrdom & finale beats
  const emberGeo = new THREE.OctahedronGeometry(0.11, 0);
  const emberMat = new THREE.MeshBasicMaterial({ color: "#FF9F43" });
  const floatingEmbers = Array.from({ length: 32 }, (_, i) => {
    const m = new THREE.Mesh(emberGeo, emberMat);
    group.add(m);
    return { m, ox: (seeded(i, 1) - 0.5) * 14, oy: seeded(i, 2) * 5, oz: (seeded(i, 3) - 0.5) * 12, spd: 0.012 + seeded(i, 4) * 0.02, ph: seeded(i, 5) * Math.PI * 2 };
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
        item.usM.group.visible = alive;
        const dur = Math.max(1, s.impactFrame - s.launchFrame);

        if (alive) {
          const u = clamp((frame - s.launchFrame) / dur, 0, 1);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, u, cur);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, Math.min(1, u + 0.03), ahead);
          item.usM.group.position.copy(cur);
          item.usM.group.lookAt(ahead);
        }

        item.usTrail.forEach((tr, ti) => {
          const ft = frame - ti * 2.2;
          const show = alive && ft >= s.launchFrame;
          tr.visible = show;
          if (!show) return;
          const u = clamp((ft - s.launchFrame) / dur, 0, 1);
          evalArc(s.startPos, s.endPos, s.interceptedByS400 ? 11.5 : 14.5, u, cur);
          tr.position.copy(cur);
          tr.scale.setScalar(0.55 + (ti / 10) * 1.4);
          tr.lookAt(camPos[0], camPos[1], camPos[2]);
        });

        if (s.interceptedByS400 && item.s400M && item.midAirBoom && s.s400LaunchFrame !== undefined && s.s400KillFrame !== undefined) {
          const launchF = s.s400LaunchFrame;
          const killF = s.s400KillFrame;
          const sAlive = frame >= launchF && frame < killF;
          item.s400M.group.visible = sAlive;
          const sDur = Math.max(1, killF - launchF);
          if (sAlive) {
            const u = clamp((frame - launchF) / sDur, 0, 1);
            evalArc(s400Origin, s.endPos, 6.5, u, cur);
            evalArc(s400Origin, s.endPos, 6.5, Math.min(1, u + 0.04), ahead);
            item.s400M.group.position.copy(cur);
            item.s400M.group.lookAt(ahead);
          }
          item.s400Trail.forEach((tr, ti) => {
            const ft = frame - ti * 1.8;
            const show = ft >= launchF && frame < killF + 22;
            tr.visible = show;
            if (!show) return;
            const u = clamp((Math.min(ft, killF) - launchF) / sDur, 0, 1);
            evalArc(s400Origin, s.endPos, 6.5, u, cur);
            tr.position.copy(cur);
            tr.scale.setScalar(0.5 + (ti / 9) * 1.15);
            tr.lookAt(camPos[0], camPos[1], camPos[2]);
          });
          tickExplosion(item.midAirBoom, frame - killF, 110, camPos);
        }
      }

      tickExplosion(postBoom1, frame - ASIF_STRIKE_1, 185, camPos);
      tickExplosion(postBoom2, frame - ASIF_STRIKE_2, 185, camPos);

      const showEmbers = (frame >= ASIF_STRIKE_1 && frame < BEAT2_END + 20) || (frame >= S400_FLASHBACK_START - 8 && frame < BEAT4_END) || frame >= 1646;
      floatingEmbers.forEach((e) => {
        e.m.visible = showEmbers;
        if (!showEmbers) return;
        const centerZ = frame >= 1646 ? 2.0 : ASIF_POST_POS.z + 2.5;
        e.m.position.set(
          e.ox + Math.sin(frame * 0.04 + e.ph) * 0.8,
          ((e.oy + frame * e.spd) % 6.2) + 0.4,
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
// 4. BEAT 5: CAPTURED INDIAN SPY BEHIND BARBED WIRE + RED VOLUMETRIC SPOTLIGHT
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
  const wallMat = new THREE.MeshStandardMaterial({ color: "#181B20", roughness: 0.94, metalness: 0.1 });
  const wireMat = new THREE.MeshStandardMaterial({ color: "#71717A", roughness: 0.45, metalness: 0.78 });
  const spotMat = new THREE.MeshBasicMaterial({
    color: "#DC2626",
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Dark enemy concrete bunker walls enclosing the spy corner
  addInkMesh(group, new THREE.BoxGeometry(14, 7.5, 1.0), wallMat, inkLine, [0, 3.75, -2.5]);
  addInkMesh(group, new THREE.BoxGeometry(1.0, 7.5, 8.5), wallMat, inkLine, [-6.5, 3.75, 1.2]);
  addInkMesh(group, new THREE.BoxGeometry(1.0, 7.5, 8.5), wallMat, inkLine, [6.5, 3.75, 1.2]);

  // Captured Indian Spy figure (reuses real createSoldier rig darkened for dramatic silhouette!)
  const spy = createSoldier({
    faction: "india",
    loadout: "none",
    pose: "idle",
    facing: "front",
    brow: "angry",
    mouth: "closed",
    scale: 0.94,
    position: [0, 0.0, 0.2],
  });
  (spy.mesh.material as THREE.MeshBasicMaterial).color.set("#6B7280");
  group.add(spy.group);

  // Tightly layered barbed-wire fence bars in foreground
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8);
  for (const px of [-4.2, -1.4, 1.4, 4.2]) {
    addInkMesh(group, postGeo, wireMat, inkLine, [px, 2.2, 2.2]);
  }
  const railGeo = new THREE.CylinderGeometry(0.032, 0.032, 9.6, 6);
  railGeo.rotateZ(Math.PI / 2);
  for (const wy of [0.65, 1.25, 1.85, 2.45, 3.05, 3.65]) {
    addInkMesh(group, railGeo, wireMat, inkLine, [0, wy, 2.2]);
  }

  // Sweeping harsh red volumetric spotlight cone
  const coneGeo = new THREE.ConeGeometry(2.8, 7.8, 18, 1, true);
  coneGeo.translate(0, -3.9, 0);
  const spotPivot = new THREE.Group();
  spotPivot.position.set(0, 6.8, 0.6);
  spotPivot.add(new THREE.Mesh(coneGeo, spotMat));
  group.add(spotPivot);

  // Faint rain/dust motes drifting in the red spotlight beam
  const moteGeo = new THREE.PlaneGeometry(0.08, 0.34);
  const moteMat = new THREE.MeshBasicMaterial({ color: "#FCA5A5", transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide });
  const motes = Array.from({ length: 28 }, (_, i) => {
    const m = new THREE.Mesh(moteGeo, moteMat);
    group.add(m);
    return { m, ox: (seeded(i, 11) - 0.5) * 6, oz: seeded(i, 12) * 3.5, oy: seeded(i, 13) * 6 };
  });

  return {
    group,
    update: (frame, camPos) => {
      const visible = frame >= 760 && frame < BEAT5_END + 10;
      group.visible = visible;
      if (!visible) return;
      spotPivot.rotation.z = Math.sin(frame * 0.05) * 0.24;
      spotMat.opacity = 0.24 + 0.1 * Math.sin(frame * 0.35);
      motes.forEach((mt, i) => {
        mt.m.position.set(mt.ox, 6.2 - ((mt.oy + frame * 0.18 + i * 0.2) % 6.0), mt.oz);
        mt.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      inkLine.dispose(); wallMat.dispose(); wireMat.dispose(); spotMat.dispose(); coneGeo.dispose(); postGeo.dispose(); railGeo.dispose(); moteGeo.dispose(); moteMat.dispose();
    },
  };
}

// ============================================================================
// 5. BEAT 7: RUSSIAN ALLIED FLANK + BRIGHT HEADLIGHTS & TACTICAL STROBES
// ============================================================================
export interface RussiaFlankHandle {
  group: THREE.Group;
  update: (frame: number) => void;
  dispose: () => void;
}

export function createRussiaAlliedFlank(): RussiaFlankHandle {
  const group = new THREE.Group();
  group.name = "RussiaAlliedFlank";

  const convoy = createRussiaEntryConvoy();
  convoy.group.position.set(RUSSIA_FLANK_POS.x - 10.5, 0, RUSSIA_FLANK_POS.z);
  group.add(convoy.group);

  // Twin volumetric headlight beams cutting through kicked-up dust
  const beamGeo = new THREE.ConeGeometry(1.9, 13.0, 14, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, -6.5);
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#E0F2FE",
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const b1 = new THREE.Mesh(beamGeo, beamMat);
  b1.position.set(RUSSIA_FLANK_POS.x - 2.0, 1.35, RUSSIA_FLANK_POS.z + 1.5);
  const b2 = new THREE.Mesh(beamGeo, beamMat);
  b2.position.set(RUSSIA_FLANK_POS.x + 2.0, 1.35, RUSSIA_FLANK_POS.z + 1.5);
  group.add(b1, b2);

  // Subtle green tactical beacon glow on Russian flank
  const gMat = new THREE.MeshBasicMaterial({ color: "#22C55E" });
  const gDot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), gMat);
  gDot.position.set(RUSSIA_FLANK_POS.x + 4.2, 4.2, RUSSIA_FLANK_POS.z - 3.0);
  group.add(gDot);

  return {
    group,
    update: (frame) => {
      const visible = frame >= RUSSIA_ROLL_START - 20;
      group.visible = visible;
      if (!visible) return;
      const slide = clamp((frame - RUSSIA_ROLL_START) / 72, 0, 1);
      const easeSlide = 1 - Math.pow(1 - slide, 3);
      convoy.update(frame, true, easeSlide, frame < RUSSIA_ROLL_START + 120 ? 1.0 : 0.35);
      beamMat.opacity = 0.16 + 0.08 * Math.sin(frame * 0.25);
      gDot.scale.setScalar(0.85 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.4)));
    },
    dispose: () => {
      convoy.dispose();
      beamGeo.dispose(); beamMat.dispose(); gMat.dispose();
    },
  };
}
