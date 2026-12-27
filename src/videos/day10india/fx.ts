// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") PROCEDURAL 3D PROPS & VFX
// Crisp #111111 ink-outlined comic-toon 3D style, zero CSS blur, optimized geometry for fast CI rendering:
// - Scene 1: Holographic 3D Border Radar Dome with 24 closing Pak/China jet blips + Red Alert Strobe Towers
// - Scene 2: Twin Rafale volumetric clouds + sonic boom rings + trails; BrahMos ignition + Enemy Tower Explosion
// - Scene 3: Enclosed Dark-Lit Underground Agni-5 Silo + spinning beacons + towering ballistic missile + Padlock
// - Scene 4: Majestic 3D waving Tiranga + instanced background battalion ranks

import * as THREE from "three";
import { createMissile, type MissileHandle } from "../../kit/military";
import { createBrahMosLaserPad, type BrahMosLaserHandle } from "../day9india/fx";
import {
  BRAHMOS_POS,
  ENEMY_IMPACT_POINT,
  ENEMY_LAUNCHPAD_POS,
  ENEMY_TOWER_POS,
  PARADE_BG_RANKS,
  RADAR_ENEMY_BLIPS,
  SILO_CENTER,
} from "./crowdLayout";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  BRAHMOS_LAUNCH_FRAME,
  RAFALE_START,
} from "./timeline";

export { createBrahMosLaserPad, type BrahMosLaserHandle };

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

function createTinyFlagSpriteTexture(country: "pakistan" | "china"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 112;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 160, 112);

  // Dark rounded tactical pill backing
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(4, 4, 152, 74, 14);
  ctx.fill();

  // Mini flag inside
  if (country === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(12, 12, 34, 58);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(46, 12, 102, 58);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(96, 41, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(103, 37, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(110, 34, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(12, 12, 136, 58);
    ctx.fillStyle = "#FFDE00";
    ctx.beginPath();
    ctx.arc(38, 34, 11, 0, Math.PI * 2);
    ctx.fill();
    for (const [dx, dy] of [[60, 22], [68, 32], [66, 45], [57, 52]] as const) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Red hostile downward chevron arrow pointing to radar blip
  ctx.fillStyle = "#FF2E2E";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 78);
  ctx.lineTo(96, 78);
  ctx.lineTo(80, 106);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. SCENE 1: HOLOGRAPHIC 3D BORDER RADAR DOME + 24 ENEMY JET BLIPS + STROBES
// ============================================================================
export interface HolographicRadarHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createHolographicRadarDome(): HolographicRadarHandle {
  const group = new THREE.Group();
  group.name = "HolographicRadarDome";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.9 });
  const baseMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.72, metalness: 0.45 });
  const rimMat = new THREE.MeshBasicMaterial({ color: "#FF9933" });

  // Armored command bunker plinth
  addInkMesh(group, new THREE.CylinderGeometry(5.5, 6.2, 1.35, 24), baseMat, inkLine, [0, 0.675, 0]);
  const accentBand = new THREE.Mesh(new THREE.TorusGeometry(5.52, 0.09, 8, 40), rimMat);
  accentBand.rotation.x = Math.PI / 2;
  accentBand.position.y = 1.36;
  group.add(accentBand);

  // Holographic base disc & concentric range rings
  const discGeo = new THREE.CircleGeometry(5.2, 36);
  discGeo.rotateX(-Math.PI / 2);
  const discMat = new THREE.MeshBasicMaterial({
    color: "#0369A1",
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.position.y = 1.42;
  group.add(disc);

  const ringMat = new THREE.MeshBasicMaterial({ color: "#38BDF8", transparent: true, opacity: 0.8 });
  for (const r of [1.4, 2.7, 4.0, 5.1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 6, 40), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.45;
    group.add(ring);
  }

  // Translucent tactical hemisphere dome with crisp wireframe grid
  const domeGeo = new THREE.SphereGeometry(5.15, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const domeMat = new THREE.MeshBasicMaterial({
    color: "#DC2626",
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.y = 1.42;
  group.add(dome);

  const wireMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    wireframe: true,
    transparent: true,
    opacity: 0.48,
  });
  const domeWire = new THREE.Mesh(domeGeo, wireMat);
  domeWire.position.y = 1.42;
  group.add(domeWire);

  // Rotating bright sweep wedge
  const sweepGeo = new THREE.CircleGeometry(5.1, 16, 0, Math.PI * 0.22);
  sweepGeo.rotateX(-Math.PI / 2);
  const sweepMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sweep = new THREE.Mesh(sweepGeo, sweepMat);
  sweep.position.y = 1.49;
  group.add(sweep);

  // Central Indian Command Post spire (glowing cyan-green beacon)
  const postMat = new THREE.MeshBasicMaterial({ color: "#22C55E" });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.5, 10), postMat);
  post.position.y = 2.15;
  group.add(post);

  // 24 Incoming Glowing Red Enemy Jet Blips (12 Pak + 12 China markers)
  const blipGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const blipMat = new THREE.MeshBasicMaterial({ color: "#FF2E2E" });
  const jetNoseGeo = new THREE.ConeGeometry(0.16, 0.52, 6);
  jetNoseGeo.rotateX(Math.PI / 2);
  const pakTex = createTinyFlagSpriteTexture("pakistan");
  const chiTex = createTinyFlagSpriteTexture("china");
  const pakMat = new THREE.MeshBasicMaterial({ map: pakTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
  const chiMat = new THREE.MeshBasicMaterial({ map: chiTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
  const flagPlaneGeo = new THREE.PlaneGeometry(0.95, 0.66);

  const blips: Array<{
    root: THREE.Group;
    marker: THREE.Mesh;
    dot: THREE.Mesh;
    slot: (typeof RADAR_ENEMY_BLIPS)[number];
  }> = [];

  for (let i = 0; i < RADAR_ENEMY_BLIPS.length; i++) {
    const slot = RADAR_ENEMY_BLIPS[i];
    const root = new THREE.Group();
    const dot = new THREE.Mesh(blipGeo, blipMat);
    const nose = new THREE.Mesh(jetNoseGeo, blipMat);
    nose.position.set(0, 0, 0.25);
    root.add(dot, nose);

    // Show clean flag markers on 8 evenly spaced lead jets so dome reads vividly without clutter
    const marker = new THREE.Mesh(flagPlaneGeo, slot.country === "pakistan" ? pakMat : chiMat);
    marker.position.set(0, 0.62, 0);
    marker.visible = i % 3 === 0;
    root.add(marker);

    group.add(root);
    blips.push({ root, marker, dot, slot });
  }

  return {
    group,
    update: (frame, camPos) => {
      const t = frame / 30;
      sweep.rotation.y = -t * 2.8;

      // Intense Frame-0 red alert strobe pulse
      const strobe = 0.5 + 0.5 * Math.sin(frame * 0.42);
      domeMat.opacity = 0.12 + strobe * 0.14;
      wireMat.opacity = 0.35 + strobe * 0.35;

      // Blips visibly rush inward toward India's command post across Scene 1 (0..304)
      const rushU = clamp(frame / 300, 0, 1);
      for (const b of blips) {
        const curR = Math.max(0.75, b.slot.startRadius * (1 - rushU * 0.62 * b.slot.speed));
        const ang = b.slot.startAngle + Math.sin(t * 1.1 + b.slot.id) * 0.04;
        const bx = Math.cos(ang) * curR;
        const bz = Math.sin(ang) * curR;
        const by = 1.65 + b.slot.altitude * (1 - rushU * 0.35);
        b.root.position.set(bx, by, bz);
        b.root.lookAt(0, 1.9, 0);
        b.dot.scale.setScalar(0.85 + Math.sin(frame * 0.55 + b.slot.id) * 0.3);
        if (b.marker.visible) {
          b.marker.lookAt(camPos[0], by + 0.6, camPos[2]);
        }
      }
    },
    dispose: () => {
      discGeo.dispose();
      discMat.dispose();
      domeGeo.dispose();
      domeMat.dispose();
      wireMat.dispose();
      sweepGeo.dispose();
      sweepMat.dispose();
      blipGeo.dispose();
      blipMat.dispose();
      jetNoseGeo.dispose();
      pakTex.dispose();
      chiTex.dispose();
      pakMat.dispose();
      chiMat.dispose();
      flagPlaneGeo.dispose();
      inkLine.dispose();
      baseMat.dispose();
      rimMat.dispose();
      ringMat.dispose();
      postMat.dispose();
    },
  };
}

export interface StrobeTowersHandle {
  group: THREE.Group;
  update: (frame: number) => void;
  dispose: () => void;
}

export function createRedAlertStrobeTowers(): StrobeTowersHandle {
  const group = new THREE.Group();
  group.name = "RedAlertStrobeTowers";
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6, metalness: 0.72 });
  const lampMat = new THREE.MeshBasicMaterial({ color: "#FF2A2A" });
  const coneMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const coords: Array<[number, number]> = [
    [-7.4, -4.4],
    [7.4, -4.4],
    [-7.4, 3.8],
    [7.4, 3.8],
  ];
  const pivots: THREE.Group[] = [];
  const lamps: THREE.Mesh[] = [];
  const coneGeo = new THREE.ConeGeometry(1.6, 11.0, 12, 1, true);
  coneGeo.rotateZ(Math.PI / 2);
  coneGeo.translate(5.5, 0, 0);

  for (const [x, z] of coords) {
    addInkMesh(group, new THREE.CylinderGeometry(0.14, 0.22, 6.4, 8), steelMat, inkLine, [x, 3.2, z]);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), lampMat);
    lamp.position.set(x, 6.5, z);
    group.add(lamp);
    lamps.push(lamp);

    const pivot = new THREE.Group();
    pivot.position.set(x, 6.5, z);
    pivot.add(new THREE.Mesh(coneGeo, coneMat));
    group.add(pivot);
    pivots.push(pivot);
  }

  return {
    group,
    update: (frame) => {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.48);
      coneMat.opacity = 0.14 + pulse * 0.24;
      lamps.forEach((l) => l.scale.setScalar(0.85 + pulse * 0.55));
      pivots.forEach((p, i) => {
        p.rotation.y = frame * 0.14 * (i % 2 === 0 ? 1 : -1) + i * 1.4;
      });
    },
    dispose: () => {
      coneGeo.dispose();
      steelMat.dispose();
      lampMat.dispose();
      coneMat.dispose();
      inkLine.dispose();
    },
  };
}

// ============================================================================
// 2. SCENE 2a: RAFALE VOLUMETRIC CLOUDS + SONIC BOOM RINGS + VAPOR TRAILS
// ============================================================================
export interface RafaleSkyFxHandle {
  group: THREE.Group;
  update: (
    frame: number,
    j1Pos: [number, number, number],
    j2Pos: [number, number, number],
    visible: boolean
  ) => void;
  dispose: () => void;
}

export function createRafaleSkyFx(): RafaleSkyFxHandle {
  const group = new THREE.Group();
  group.name = "RafaleSkyFX";

  const cloudGeo = new THREE.IcosahedronGeometry(1.0, 1);
  const cloudMat = new THREE.MeshToonMaterial({ color: "#CBD5E1" });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.35 });

  // Stylized low-poly cloud banks flanking the Rafale sky corridor
  for (let i = 0; i < 18; i++) {
    const cluster = new THREE.Group();
    const side = i % 2 === 0 ? -1 : 1;
    cluster.position.set(
      side * (7.2 + seeded(i, 1) * 7.0),
      22.5 + seeded(i, 2) * 11.5,
      8.0 - i * 3.1
    );
    for (let p = 0; p < 3; p++) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((p - 1) * 1.5, seeded(i * 3 + p, 4) * 0.7, seeded(i * 3 + p, 5) * 0.9);
      m.scale.set(1.8 + seeded(p, 6) * 0.9, 0.95 + seeded(p, 7) * 0.4, 1.5);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(cloudGeo, 38), inkLine));
      cluster.add(m);
    }
    group.add(cluster);
  }

  // Twin Sonic Boom Torus Shockwave Rings
  const ringGeo = new THREE.TorusGeometry(1.0, 0.09, 10, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#E0F2FE",
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const boom1 = new THREE.Mesh(ringGeo, ringMat);
  const boom2 = new THREE.Mesh(ringGeo, ringMat);
  group.add(boom1, boom2);

  // Twin Afterburner Flame + Smoke Vapor Trails
  const puffGeo = new THREE.IcosahedronGeometry(0.28, 1);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#FB923C" });
  const smokeMat = new THREE.MeshBasicMaterial({ color: "#E0F2FE", transparent: true, opacity: 0.65 });
  const trail1: THREE.Mesh[] = [];
  const trail2: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const m1 = new THREE.Mesh(puffGeo, i < 4 ? flameMat : smokeMat);
    const m2 = new THREE.Mesh(puffGeo, i < 4 ? flameMat : smokeMat);
    group.add(m1, m2);
    trail1.push(m1);
    trail2.push(m2);
  }

  return {
    group,
    update: (frame, j1Pos, j2Pos, visible) => {
      group.visible = visible;
      if (!visible) return;
      const age = (frame - RAFALE_START) % 42;
      const ru = age / 42;
      boom1.position.set(j1Pos[0], j1Pos[1], j1Pos[2] + 1.8);
      boom1.scale.setScalar(1.2 + ru * 3.8);
      boom2.position.set(j2Pos[0], j2Pos[1], j2Pos[2] + 1.8);
      boom2.scale.setScalar(1.0 + ((ru + 0.35) % 1) * 3.5);
      ringMat.opacity = 0.78 * (1 - ru * 0.65);

      for (let i = 0; i < 12; i++) {
        const back = 2.6 + i * 1.15;
        const sc = Math.max(0.2, 1.15 - i * 0.08);
        trail1[i].position.set(j1Pos[0], j1Pos[1] + Math.sin(frame * 0.5 + i) * 0.05, j1Pos[2] + back);
        trail1[i].scale.setScalar(sc);
        trail2[i].position.set(j2Pos[0], j2Pos[1] + Math.cos(frame * 0.5 + i) * 0.05, j2Pos[2] + back);
        trail2[i].scale.setScalar(sc);
      }
    },
    dispose: () => {
      cloudGeo.dispose();
      cloudMat.dispose();
      inkLine.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      puffGeo.dispose();
      flameMat.dispose();
      smokeMat.dispose();
    },
  };
}

// ============================================================================
// 3. SCENE 2b: BRAHMOS MISSILE LAUNCH + ENEMY RADAR TOWER & EXPLOSION
// ============================================================================
export interface BrahMosStrikeFxHandle {
  group: THREE.Group;
  update: (
    frame: number,
    missilePos: [number, number, number],
    missileAhead: [number, number, number],
    inFlight: boolean
  ) => void;
  dispose: () => void;
}

export function createBrahMosStrikeFx(): BrahMosStrikeFxHandle {
  const group = new THREE.Group();
  group.name = "BrahMosStrikeAndTowerExplosion";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#3F3F46", roughness: 0.65, metalness: 0.55 });
  const enemyRedMat = new THREE.MeshBasicMaterial({ color: "#DC2626" });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.8 });

  // Enemy Forward Radar Tower (topples violently at BRAHMOS_IMPACT_FRAME!)
  const towerPivot = new THREE.Group();
  towerPivot.position.set(ENEMY_TOWER_POS.x, ENEMY_TOWER_POS.y, ENEMY_TOWER_POS.z);
  addInkMesh(towerPivot, new THREE.BoxGeometry(3.8, 1.4, 3.8), darkBaseMat, inkLine, [0, 0.7, 0]);
  addInkMesh(towerPivot, new THREE.CylinderGeometry(0.45, 1.35, 9.2, 6), steelMat, inkLine, [0, 5.8, 0]);
  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 10.6, 0);
  addInkMesh(dishPivot, new THREE.BoxGeometry(4.2, 1.8, 0.45), enemyRedMat, inkLine, [0, 0.4, 0]);
  addInkMesh(dishPivot, new THREE.CylinderGeometry(0.28, 0.28, 1.5, 8), steelMat, inkLine, [0, -0.4, 0]);
  towerPivot.add(dishPivot);
  group.add(towerPivot);

  // Enemy Launch Pad beside Radar Tower
  const padGroup = new THREE.Group();
  padGroup.position.set(ENEMY_LAUNCHPAD_POS.x, ENEMY_LAUNCHPAD_POS.y, ENEMY_LAUNCHPAD_POS.z);
  addInkMesh(padGroup, new THREE.BoxGeometry(4.8, 0.9, 4.8), darkBaseMat, inkLine, [0, 0.45, 0]);
  addInkMesh(padGroup, new THREE.BoxGeometry(1.4, 3.6, 1.4), steelMat, inkLine, [-1.1, 2.2, -0.6], [0.22, 0, 0]);
  addInkMesh(padGroup, new THREE.BoxGeometry(1.4, 3.6, 1.4), enemyRedMat, inkLine, [1.1, 2.2, 0.6], [0.22, 0, 0]);
  group.add(padGroup);

  // Flying BrahMos Missile + fiery orange-yellow exhaust cone
  const missile: MissileHandle = createMissile({
    serial: "BRAHMOS-X",
    isFiring: true,
    inkOutlines: true,
    scale: 1.85,
  });
  const flameConeGeo = new THREE.ConeGeometry(0.75, 4.6, 10);
  flameConeGeo.rotateX(Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#FF5500" });
  const coreMat = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  const flameOuter = new THREE.Mesh(flameConeGeo, flameMat);
  flameOuter.position.set(0, 0, -2.5);
  const flameInner = new THREE.Mesh(flameConeGeo, coreMat);
  flameInner.scale.setScalar(0.55);
  flameInner.position.set(0, 0, -1.9);
  missile.group.add(flameOuter, flameInner);
  group.add(missile.group);

  // Launch pad shockwave ring & smoke puffs
  const shockGeo = new THREE.TorusGeometry(1.0, 0.14, 10, 32);
  const shockMat = new THREE.MeshBasicMaterial({ color: "#FB923C", transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const launchShock = new THREE.Mesh(shockGeo, shockMat);
  launchShock.rotation.x = Math.PI / 2;
  launchShock.position.set(BRAHMOS_POS.x, 0.45, BRAHMOS_POS.z);
  group.add(launchShock);

  const puffGeo = new THREE.IcosahedronGeometry(0.52, 1);
  const smokeMat = new THREE.MeshToonMaterial({ color: "#64748B" });
  const trailPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const sm = new THREE.Mesh(puffGeo, i % 2 === 0 ? smokeMat : flameMat);
    group.add(sm);
    trailPuffs.push(sm);
  }

  // Massive Multi-Layer Fireball Explosion at ENEMY_IMPACT_POINT
  const blastGroup = new THREE.Group();
  blastGroup.position.set(...ENEMY_IMPACT_POINT);
  const coreBall = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), coreMat);
  const outerBall = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), flameMat);
  const blastRingA = new THREE.Mesh(shockGeo, shockMat);
  blastRingA.rotation.x = Math.PI * 0.45;
  const blastRingB = new THREE.Mesh(shockGeo, coreMat);
  blastRingB.rotation.set(0.35, 0.5, 0.2);
  blastGroup.add(coreBall, outerBall, blastRingA, blastRingB);

  const debrisGeo = new THREE.BoxGeometry(0.65, 1.8, 0.45);
  const debrisList: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; speed: number }> = [];
  for (let i = 0; i < 18; i++) {
    const dm = new THREE.Mesh(debrisGeo, i % 3 === 0 ? flameMat : steelMat);
    dm.add(new THREE.LineSegments(new THREE.EdgesGeometry(debrisGeo, 30), inkLine));
    const th = seeded(i, 10) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(th), 0.45 + seeded(i, 11) * 0.85, Math.sin(th)).normalize();
    blastGroup.add(dm);
    debrisList.push({ mesh: dm, dir, speed: 0.35 + seeded(i, 12) * 0.45 });
  }

  const smokeList: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const sm = new THREE.Mesh(puffGeo, smokeMat);
    sm.add(new THREE.LineSegments(new THREE.EdgesGeometry(puffGeo, 36), inkLine));
    blastGroup.add(sm);
    smokeList.push(sm);
  }
  group.add(blastGroup);

  return {
    group,
    update: (frame, missilePos, missileAhead, inFlight) => {
      dishPivot.rotation.y = frame * 0.08;

      // Launch Shockwave (f=448..486)
      const launchAge = frame - BRAHMOS_LAUNCH_FRAME;
      launchShock.visible = launchAge >= 0 && launchAge < 38;
      if (launchShock.visible) {
        const u = launchAge / 38;
        launchShock.scale.setScalar(1.2 + u * 8.5);
        shockMat.opacity = 0.9 * (1 - u);
      }

      // Flying BrahMos Missile + fiery trail
      missile.group.visible = inFlight;
      if (inFlight) {
        missile.group.position.set(...missilePos);
        missile.group.lookAt(...missileAhead);
        const flick = 0.9 + 0.25 * Math.sin(frame * 1.9);
        flameOuter.scale.setScalar(flick);
      }

      for (let i = 0; i < trailPuffs.length; i++) {
        const puff = trailPuffs[i];
        const age = launchAge - i * 3.5;
        if (inFlight && age > 0 && i < 12) {
          puff.visible = true;
          const backT = clamp(i / 14, 0, 1);
          puff.position.set(
            missilePos[0] + (BRAHMOS_POS.x - missilePos[0]) * backT * 0.65,
            Math.max(0.8, missilePos[1] - backT * 3.2 + Math.sin(i + frame * 0.2) * 0.4),
            missilePos[2] + (BRAHMOS_POS.z - missilePos[2]) * backT * 0.65
          );
          puff.scale.setScalar(0.85 + backT * 1.45);
        } else {
          puff.visible = false;
        }
      }

      // Impact Explosion & Enemy Tower Topple (f >= 565)
      const hitAge = frame - BRAHMOS_IMPACT_FRAME;
      const toppleU = clamp(hitAge / 55, 0, 1);
      towerPivot.rotation.z = toppleU * toppleU * 1.28;
      padGroup.position.y = ENEMY_LAUNCHPAD_POS.y - toppleU * 0.6;
      padGroup.rotation.x = toppleU * 0.28;

      blastGroup.visible = hitAge >= 0 && hitAge < 165;
      if (!blastGroup.visible) return;

      const fireU = clamp(hitAge / 52, 0, 1);
      coreBall.visible = hitAge < 38;
      outerBall.visible = hitAge < 65;
      if (coreBall.visible) {
        coreBall.scale.setScalar(1.2 + Math.sin((hitAge / 38) * Math.PI) * 5.2);
      }
      if (outerBall.visible) {
        outerBall.scale.setScalar(1.8 + Math.sin((hitAge / 65) * Math.PI) * 7.2);
      }
      blastRingA.visible = hitAge < 48;
      blastRingB.visible = hitAge < 42;
      blastRingA.scale.setScalar(1.0 + fireU * 11.5);
      blastRingB.scale.setScalar(0.8 + fireU * 9.5);

      for (const d of debrisList) {
        d.mesh.position.set(
          d.dir.x * d.speed * hitAge,
          d.dir.y * d.speed * hitAge - 0.008 * hitAge * hitAge,
          d.dir.z * d.speed * hitAge
        );
        d.mesh.rotation.set(hitAge * 0.14, hitAge * 0.19, hitAge * 0.1);
        d.mesh.scale.setScalar(Math.max(0.05, 1.15 * (1 - hitAge / 110)));
      }

      for (let s = 0; s < smokeList.length; s++) {
        const sm = smokeList[s];
        const ang = (s / smokeList.length) * Math.PI * 2;
        const r = 1.2 + clamp(hitAge / 42, 0, 1) * 6.5;
        sm.position.set(Math.cos(ang) * r, 0.8 + (hitAge / 165) * 9.5 + (s % 3) * 1.2, Math.sin(ang) * r);
        sm.scale.setScalar((1.6 + (s % 3) * 0.7) * (1 - Math.max(0, hitAge - 110) / 55));
      }
    },
    dispose: () => {
      inkLine.dispose();
      steelMat.dispose();
      enemyRedMat.dispose();
      darkBaseMat.dispose();
      flameConeGeo.dispose();
      flameMat.dispose();
      coreMat.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      puffGeo.dispose();
      smokeMat.dispose();
      debrisGeo.dispose();
    },
  };
}

// ============================================================================
// 4. SCENE 3: DARK-LIT HIGH-SECURITY UNDERGROUND AGNI-5 SILO + PADLOCK
// ============================================================================
function createGoldenPadlockTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);

  // Solid warm glow ring (ZERO CSS blur)
  ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();

  // Padlock Shackle
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 54;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(256, 178, 76, Math.PI, 0, false);
  ctx.stroke();

  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(256, 178, 76, Math.PI, 0, false);
  ctx.stroke();

  // Padlock Body
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(130, 198, 252, 202, 28);
  ctx.fill();

  const goldGrad = ctx.createLinearGradient(142, 208, 370, 390);
  goldGrad.addColorStop(0.0, "#FEF08A");
  goldGrad.addColorStop(0.5, "#F59E0B");
  goldGrad.addColorStop(1.0, "#B45309");
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(144, 212, 224, 174, 20);
  ctx.fill();

  // Keyhole
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(256, 282, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(242, 292, 28, 52);

  // Label Ribbon "LOCKED — 25K"
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(56, 404, 400, 74, 16);
  ctx.fill();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 44px 'Arial Black', Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LOCKED — 25K", 256, 443);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface Agni5SiloHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createAgni5UndergroundSilo(): Agni5SiloHandle {
  const group = new THREE.Group();
  group.name = "Agni5UndergroundSilo";
  group.position.set(SILO_CENTER.x, SILO_CENTER.y, SILO_CENTER.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#0b0a0c" });
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.85,
    metalness: 0.28,
    side: THREE.BackSide,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.55, metalness: 0.72 });
  const floorMat = new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.75, metalness: 0.4 });
  const hazardMat = new THREE.MeshBasicMaterial({ color: "#FACC15" });
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2E2E" });

  // Cylindrical Ribbed Blast Shaft (radius 18m, height 28m)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 28, 32, 1, true), wallMat);
  shaft.position.y = 14;
  group.add(shaft);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(18.5, 32), floorMat);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  // Horizontal steel catwalk rings + saffron/white/green launch perimeter rings
  for (const ry of [0.25, 4.5, 9.5, 14.5, 19.5]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(17.5, 0.35, 8, 36), steelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    group.add(ring);
  }
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 8, 36), hazardMat);
  padRing.rotation.x = Math.PI / 2;
  padRing.position.y = 0.08;
  group.add(padRing);

  // 4 Overhead Heavy Blast Door Halves parting open slightly
  const doorLeft = addInkMesh(group, new THREE.BoxGeometry(18, 1.4, 34), steelMat, inkLine, [-11.5, 27.5, 0]);
  const doorRight = addInkMesh(group, new THREE.BoxGeometry(18, 1.4, 34), steelMat, inkLine, [11.5, 27.5, 0]);

  // Towering 3D AGNI-5 Ballistic Missile centered in the silo (height ~14.4m)
  const missileGroup = new THREE.Group();
  const whiteBand = new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.4, metalness: 0.35 });
  const darkBody = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.45, metalness: 0.55 });
  const saffronBand = new THREE.MeshBasicMaterial({ color: "#FF9933" });
  const greenBand = new THREE.MeshBasicMaterial({ color: "#138808" });

  addInkMesh(missileGroup, new THREE.CylinderGeometry(1.18, 1.25, 4.2, 20), darkBody, inkLine, [0, 2.3, 0]);
  addInkMesh(missileGroup, new THREE.CylinderGeometry(1.12, 1.18, 0.55, 20), greenBand, inkLine, [0, 4.65, 0]);
  addInkMesh(missileGroup, new THREE.CylinderGeometry(1.1, 1.12, 0.55, 20), whiteBand, inkLine, [0, 5.2, 0]);
  addInkMesh(missileGroup, new THREE.CylinderGeometry(1.06, 1.1, 0.55, 20), saffronBand, inkLine, [0, 5.75, 0]);
  addInkMesh(missileGroup, new THREE.CylinderGeometry(1.0, 1.06, 3.8, 20), whiteBand, inkLine, [0, 7.9, 0]);
  addInkMesh(missileGroup, new THREE.CylinderGeometry(0.86, 1.0, 2.2, 20), darkBody, inkLine, [0, 10.9, 0]);
  addInkMesh(missileGroup, new THREE.ConeGeometry(0.86, 2.8, 20), darkBody, inkLine, [0, 13.4, 0]);

  // 4 Cruciform Stabilizer Fins
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const fin = addInkMesh(missileGroup, new THREE.BoxGeometry(0.28, 2.6, 1.9), darkBody, inkLine, [
      Math.cos(a) * 1.55,
      1.6,
      Math.sin(a) * 1.55,
    ]);
    fin.rotation.y = -a + Math.PI / 2;
  }
  group.add(missileGroup);

  // 4 Spinning Red Warning Beacons mounted on gantry pillars
  const beacons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.cos(a) * 7.8;
    const bz = Math.sin(a) * 7.8;
    addInkMesh(group, new THREE.CylinderGeometry(0.18, 0.25, 13.5, 8), steelMat, inkLine, [bx, 6.75, bz]);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), beaconMat);
    b.position.set(bx, 13.7, bz);
    group.add(b);
    beacons.push(b);
  }

  // Floating Golden Padlock Icon Billboard (`LOCKED — 25K`)
  const lockTex = createGoldenPadlockTexture();
  const lockMat = new THREE.MeshBasicMaterial({
    map: lockTex,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
    depthTest: false,
  });
  const lockMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), lockMat);
  lockMesh.renderOrder = 25;
  group.add(lockMesh);

  return {
    group,
    update: (frame, camPos) => {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.42);
      beacons.forEach((b, i) => {
        b.scale.setScalar(0.8 + ((pulse + i * 0.25) % 1) * 0.65);
      });

      // Blast doors creep apart slightly building suspense!
      const doorOpen = clamp((frame - 740) / 180, 0, 1) * 3.2;
      doorLeft.position.x = -11.5 - doorOpen;
      doorRight.position.x = 11.5 + doorOpen;

      // Golden padlock powers up & snaps bold right on "AGNI-5!" (f=936)
      const isRevealed = frame >= AGNI5_BASSDROP_FRAME - 4;
      const dx = camPos[0] - SILO_CENTER.x;
      const dz = camPos[2] - SILO_CENTER.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      lockMesh.position.set((dx / len) * 3.2, 8.2 + Math.sin(frame * 0.14) * 0.18, (dz / len) * 3.2);
      lockMesh.lookAt(camPos[0], camPos[1], camPos[2]);
      const scalePop = isRevealed ? 1.15 + Math.sin(frame * 0.35) * 0.06 : 0.72 + pulse * 0.08;
      lockMesh.scale.setScalar(scalePop);
    },
    dispose: () => {
      inkLine.dispose();
      wallMat.dispose();
      steelMat.dispose();
      floorMat.dispose();
      hazardMat.dispose();
      beaconMat.dispose();
      whiteBand.dispose();
      darkBody.dispose();
      saffronBand.dispose();
      greenBand.dispose();
      lockTex.dispose();
      lockMat.dispose();
    },
  };
}

// ============================================================================
// 5. SCENE 4: GIANT WAVING 3D TIRANGA + INSTANCED BACKGROUND BATTALIONS
// ============================================================================
export interface ParadeCrowdHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createParadeBackgroundBattalion(): ParadeCrowdHandle {
  const group = new THREE.Group();
  group.name = "ParadeBackgroundBattalion";

  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  for (let s = 0; s < 5; s++) {
    const cx = 52 + s * 102;
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.roundRect(cx - 22, 92, 44, 102, 10);
    ctx.fill();
    ctx.fillStyle = "#5A6B41";
    ctx.beginPath();
    ctx.roundRect(cx - 17, 97, 34, 92, 8);
    ctx.fill();
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(cx - 10, 108, 20, 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cx - 10, 112, 20, 4);
    ctx.fillStyle = "#138808";
    ctx.fillRect(cx - 10, 116, 20, 4);
    ctx.fillStyle = "#111111";
    ctx.fillRect(cx - 15, 192, 12, 42);
    ctx.fillRect(cx + 3, 192, 12, 42);
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(cx, 62, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#C88A5B";
    ctx.beginPath();
    ctx.arc(cx, 62, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2F3E1E";
    ctx.beginPath();
    ctx.ellipse(cx + 2, 44, 21, 10, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(4.6, 2.25);
  geo.translate(0, 1.125, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.85,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, PARADE_BG_RANKS.length);
  mesh.frustumCulled = false;
  group.add(mesh);

  const dummy = new THREE.Object3D();
  return {
    group,
    update: (camPos) => {
      for (let i = 0; i < PARADE_BG_RANKS.length; i++) {
        const s = PARADE_BG_RANKS[i];
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      geo.dispose();
      tex.dispose();
      mat.dispose();
    },
  };
}
