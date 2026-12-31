// DAY 13 MEGA BATTLE — REAL 3D MILITARY KIT WRAPPERS + REALISTIC AGNI-5 & KALI-5000
// Replaces ALL placeholder box/cylinder soldiers, tanks, jets, bombers & missiles with REAL kit modules:
// - src/kit/military/soldier.ts (createSoldier, renderSoldier2D -> full helmet/camo/arms/rifle rigs)
// - src/kit/military/tank.ts (createIndianTank -> Arjun & camo-painted PLA/USA/PAK MBTs)
// - src/kit/military/fighterJet.ts (createFighterJet -> twin-engine stealth fighter jets)
// - src/kit/military/rafaleJet.ts (createRafaleJet -> IAF Rafale escort / strike jets)
// - src/kit/military/b2Bomber.ts (createB2Bomber -> US B-2 Spirit stealth bombers)
// - src/kit/military/missile.ts via day12india createForwardMissile (+Z nosecone, single -Z flame)
// - src/videos/day10india/fx.ts + day7india/fx.ts (S-400, heavy launchers, tents, watchtower, trucks, radars, sandbags, barricades)

import * as THREE from "three";
import {
  createB2Bomber,
  createFighterJet,
  createRafaleJet,
  createSoldier,
  renderSoldier2D,
  type FighterJetHandle,
  type SoldierFaction,
  type SoldierHandle,
  type SoldierLoadout,
  type SoldierPose,
} from "../../kit/military";
import { createForwardMissile } from "../day12india/fx";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ============================================================================
// 1. REALISTIC AGNI-5 BALLISTIC MISSILE (16.4m, slender profile r <= 0.72, metalness >= 0.78)
// ============================================================================
function makeAgni5StencilTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#5a626b";
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = "rgba(18, 22, 26, 0.35)";
  ctx.lineWidth = 4;
  for (let y = 128; y < 1024; y += 220) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }
  ctx.strokeRect(18, 18, 988, 988);

  const bandH = Math.round(1024 * 0.18);
  const bandY = 120;
  ctx.fillStyle = "#D47A22";
  ctx.fillRect(0, bandY, 1024, bandH / 3);
  ctx.fillStyle = "#E5E9EF";
  ctx.fillRect(0, bandY + bandH / 3, 1024, bandH / 3);
  ctx.fillStyle = "#1E7238";
  ctx.fillRect(0, bandY + (bandH * 2) / 3, 1024, bandH / 3);

  ctx.fillStyle = "#0F1215";
  ctx.font = "bold 76px 'Arial Narrow', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const cx of [256, 768]) {
    ["A", "G", "N", "I", "-", "V"].forEach((ch, idx) => {
      ctx.fillText(ch, cx, 420 + idx * 84);
    });
  }

  ctx.fillStyle = "rgba(15, 18, 21, 0.72)";
  ctx.fillRect(216, 940, 80, 12);
  ctx.fillRect(728, 940, 80, 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export interface RealisticAgni5Handle {
  group: THREE.Group;
  plume: THREE.Group;
  stencilTexture: THREE.CanvasTexture;
  metalnessMax: number;
  maxRadius: number;
  totalHeight: number;
  updateFlame: (frame: number, thrust: number) => void;
  dispose: () => void;
}

export function createRealisticAgni5(): RealisticAgni5Handle {
  const group = new THREE.Group();
  group.name = "RealisticAgni5_ICBM";

  const matStage1 = new THREE.MeshStandardMaterial({ color: "#444c44", metalness: 0.78, roughness: 0.38 });
  const matRing = new THREE.MeshStandardMaterial({ color: "#14171a", metalness: 0.4, roughness: 0.56 });
  const matStage2 = new THREE.MeshStandardMaterial({ color: "#545d66", metalness: 0.82, roughness: 0.32 });
  const stencilTexture = makeAgni5StencilTexture();
  const matStage3 = new THREE.MeshStandardMaterial({ map: stencilTexture, metalness: 0.78, roughness: 0.32 });
  const matNose = new THREE.MeshStandardMaterial({ color: "#21262d", metalness: 0.65, roughness: 0.28 });
  const matNozzle = new THREE.MeshStandardMaterial({ color: "#1d2227", metalness: 0.88, roughness: 0.28 });

  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 6.0, 32), matStage1);
  s1.position.y = 3.0; s1.castShadow = true; s1.receiveShadow = true;
  group.add(s1);

  const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.4, 32), matRing);
  r1.position.y = 6.2; r1.castShadow = true;
  group.add(r1);

  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 4.5, 32), matStage2);
  s2.position.y = 8.65; s2.castShadow = true; s2.receiveShadow = true;
  group.add(s2);

  const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.35, 32), matRing);
  r2.position.y = 11.075; r2.castShadow = true;
  group.add(r2);

  const s3 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 2.75, 32), matStage3);
  s3.position.y = 12.625; s3.castShadow = true; s3.receiveShadow = true;
  group.add(s3);

  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    pts.push(new THREE.Vector2(0.44 * Math.pow(1 - t, 0.72) + 0.02 * t, t * 2.4));
  }
  const noseGeo = new THREE.LatheGeometry(pts, 32);
  const nose = new THREE.Mesh(noseGeo, matNose);
  nose.position.y = 14.0; nose.castShadow = true;
  group.add(nose);

  const nozGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.55, 16, 1, true);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const nz = new THREE.Mesh(nozGeo, matNozzle);
    nz.position.set(Math.cos(a) * 0.38, -0.18, Math.sin(a) * 0.38);
    nz.rotation.z = -Math.cos(a) * 0.14;
    nz.rotation.x = Math.sin(a) * 0.14;
    group.add(nz);
  }

  const finGeo = new THREE.BoxGeometry(0.06, 1.35, 0.62);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, matNozzle);
    fin.position.set(Math.cos(a) * 0.96, 1.15, Math.sin(a) * 0.96);
    fin.rotation.y = -a + Math.PI / 2;
    group.add(fin);
  }

  const plume = new THREE.Group();
  const outerGeo = new THREE.ConeGeometry(0.95, 10.5, 16, 1, true);
  outerGeo.rotateX(Math.PI);
  outerGeo.translate(0, -5.25, 0);
  const outerMat = new THREE.MeshBasicMaterial({ color: "#FF7A18", transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const innerGeo = new THREE.ConeGeometry(0.55, 6.8, 12);
  innerGeo.rotateX(Math.PI);
  innerGeo.translate(0, -3.4, 0);
  const innerMat = new THREE.MeshBasicMaterial({ color: "#FFF8DC", transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending });
  plume.position.y = -0.3;
  plume.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
  group.add(plume);

  return {
    group,
    plume,
    stencilTexture,
    metalnessMax: 0.82,
    maxRadius: 0.72,
    totalHeight: 16.4,
    updateFlame: (frame, thrust) => {
      plume.visible = thrust > 0.02;
      if (!plume.visible) return;
      const osc = 1.0 + 0.14 * Math.sin(frame * 1.9);
      plume.scale.set(0.85 + thrust * 0.25, thrust * osc, 0.85 + thrust * 0.25);
    },
    dispose: () => {
      matStage1.dispose(); matRing.dispose(); matStage2.dispose(); matStage3.dispose();
      matNose.dispose(); matNozzle.dispose(); stencilTexture.dispose(); noseGeo.dispose(); nozGeo.dispose(); finGeo.dispose();
      outerGeo.dispose(); outerMat.dispose(); innerGeo.dispose(); innerMat.dispose();
    },
  };
}

// ============================================================================
// 2. REAL MISSILE MODEL WRAPPER (kit/military/missile.ts via createForwardMissile)
//    Strict +Z nosecone, single -Z oscillating exhaust flame!
// ============================================================================
export interface RealisticMissileHandle {
  wrapper: THREE.Group;
  tailFlame: THREE.Object3D | null;
  updateOsc: (frame: number, id: number, scaleMult?: number) => void;
}

export function createRealisticForwardMissile(serial: string, scale: number, isInterceptor = false): RealisticMissileHandle {
  const wrapper = createForwardMissile(
    serial,
    scale,
    isInterceptor ? "#F0F9FF" : "#FFF8E1",
    isInterceptor ? "#38BDF8" : "#FF6D1F",
    false,
    !isInterceptor
  );
  const tailFlame = wrapper.getObjectByName("SingleTailFlame") ?? null;
  return {
    wrapper,
    tailFlame,
    updateOsc: (frame, id, scaleMult = 1.0) => {
      if (tailFlame) {
        const osc = 1.0 + 0.14 * Math.sin(frame * 1.9 + id);
        tailFlame.scale.set(1, 1, osc * scaleMult);
      }
    },
  };
}

// ============================================================================
// 3. REAL DETAILED AIRCRAFT WRAPPERS (+Z forward lookAt vector!)
//    All kit/military aircraft face -Z natively -> inner.rotation.y = Math.PI
// ============================================================================
export function createForwardFighterJet(
  unitCode: string,
  scale: number,
  camoColors?: [string, string, string, string]
): { wrapper: THREE.Group; handle: FighterJetHandle } {
  const wrapper = new THREE.Group();
  wrapper.name = `ForwardFighterJet_${unitCode}`;
  const handle = createFighterJet({
    scale,
    unitCode,
    camoColors,
    afterburner: 1.15,
    throttle: 1.0,
    inkOutlines: false,
  });
  handle.group.rotation.y = Math.PI; // -Z nose -> +Z forward!
  wrapper.add(handle.group);
  return { wrapper, handle };
}

export function createForwardRafaleJet(scale: number, tailNumber = "RB-001"): { wrapper: THREE.Group; jet: THREE.Group } {
  const wrapper = new THREE.Group();
  wrapper.name = `ForwardRafale_${tailNumber}`;
  const jet = createRafaleJet({ scale, afterburner: 1.0, tricolorSmoke: true, attachRimLight: true });
  jet.rotation.y = Math.PI; // -Z nose -> +Z forward!
  wrapper.add(jet);
  return { wrapper, jet };
}

export function createForwardB2Bomber(scale: number): { wrapper: THREE.Group; bomber: THREE.Group } {
  const wrapper = new THREE.Group();
  wrapper.name = "ForwardB2StealthBomber";
  const bomber = createB2Bomber({ scale, flying: true });
  bomber.rotation.y = Math.PI; // -Z nose -> +Z forward!
  wrapper.add(bomber);
  return { wrapper, bomber };
}

// ============================================================================
// 4. REAL DETAILED SOLDIER RIGS (src/kit/military/soldier.ts — helmet, camo, arms, rifles)
// ============================================================================
function makeSoldierTexture(
  faction: SoldierFaction,
  loadout: SoldierLoadout,
  pose: SoldierPose,
  facing: "front" | "back"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  renderSoldier2D(ctx, {
    faction,
    loadout,
    pose,
    facing,
    brow: faction === "india" || faction === "russia" || faction === "iran" ? "proud" : "angry",
    mouth: "closed",
    blink: 0,
    canvas2D: { x: 128, y: 296, scale: 0.56 },
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export interface SoldierCrowdPlacement {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  faction: "india" | "russia" | "enemy";
}

export function createDetailedSoldierCrowd(placements: SoldierCrowdPlacement[]): {
  group: THREE.Group;
  updateBillboards: (camPos: [number, number, number]) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = "DetailedSoldierCrowd_Kit";

  const indiaTex = makeSoldierTexture("india", "rifle", "ready", "back");
  const russiaTex = makeSoldierTexture("russia", "rifle", "ready", "front");
  const enemyTex = makeSoldierTexture("pakistan", "rifle", "ready", "front");
  const geo = new THREE.PlaneGeometry(1.55, 2.05);
  geo.translate(0, 1.02, 0);

  const indiaPts = placements.filter((p) => p.faction === "india");
  const russiaPts = placements.filter((p) => p.faction === "russia");
  const enemyPts = placements.filter((p) => p.faction === "enemy");

  const makeLayer = (tex: THREE.CanvasTexture, pts: SoldierCrowdPlacement[]) => {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, pts.length));
    im.frustumCulled = false;
    group.add(im);
    return { mat, im, pts };
  };

  const layers = [
    makeLayer(indiaTex, indiaPts),
    makeLayer(russiaTex, russiaPts),
    makeLayer(enemyTex, enemyPts),
  ];

  const dummy = new THREE.Object3D();
  const updateBillboards = (camPos: [number, number, number]) => {
    for (const layer of layers) {
      for (let i = 0; i < layer.pts.length; i++) {
        const p = layer.pts[i];
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, Math.atan2(camPos[0] - p.x, camPos[2] - p.z), 0);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        layer.im.setMatrixAt(i, dummy.matrix);
      }
      layer.im.instanceMatrix.needsUpdate = true;
    }
  };
  updateBillboards([0, 6, -70]);

  return {
    group,
    updateBillboards,
    dispose: () => {
      geo.dispose();
      indiaTex.dispose();
      russiaTex.dispose();
      enemyTex.dispose();
      layers.forEach((l) => l.mat.dispose());
    },
  };
}

// Hero Gumnam Bhai using real detailed soldier.ts rig + crisp rim lights (NO floating green box!)
export function createDetailedGumnamBhai(): {
  group: THREE.Group;
  soldier: SoldierHandle;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = "HeroGumnamBhai_KitSoldier";

  const soldier = createSoldier({
    faction: "india",
    loadout: "none",
    pose: "point",
    facing: "front",
    brow: "proud",
    mouth: "closed",
    scale: 1.24,
    position: [0, 0, 0],
    blinkSeed: 5,
  });
  group.add(soldier.group);

  // Subtle emerald rim glow & warm key rim (ZERO floating green cube/box!)
  const emeraldRim = new THREE.PointLight("#10b981", 3.6, 8.5, 1.4);
  emeraldRim.position.set(1.2, 2.0, -1.2);
  const heroRim = new THREE.PointLight("#ffe4b5", 4.2, 9.0, 1.4);
  heroRim.position.set(-1.4, 2.4, 1.8);
  group.add(emeraldRim, heroRim);

  return {
    group,
    soldier,
    update: (frame, camPos) => {
      group.rotation.y = Math.atan2(camPos[0] - group.position.x, camPos[2] - group.position.z);
      soldier.update({
        faction: "india",
        loadout: "none",
        pose: "point",
        facing: "front",
        brow: "proud",
        mouth: "closed",
        frame,
        fps: 30,
        blinkSeed: 5,
      });
      emeraldRim.intensity = 3.0 + Math.sin(frame * 0.14) * 0.7;
    },
    dispose: () => {},
  };
}

// Lead Indian Commander hero standing dead-center in front of squad (Shot 7)
export function createHeroCommander(): {
  group: THREE.Group;
  soldier: SoldierHandle;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = "LeadIndianCommander_Hero";

  const soldier = createSoldier({
    faction: "india",
    loadout: "rifle",
    pose: "salute",
    facing: "front",
    brow: "proud",
    mouth: "closed",
    scale: 1.26,
    position: [0, 0, 0],
    blinkSeed: 11,
  });
  group.add(soldier.group);

  const rim = new THREE.PointLight("#ffd699", 4.5, 9.5, 1.35);
  rim.position.set(0.0, 2.5, -1.8);
  const key = new THREE.PointLight("#cfe6ff", 3.2, 8.5, 1.4);
  key.position.set(1.6, 2.2, 2.0);
  group.add(rim, key);

  return {
    group,
    soldier,
    update: (frame, camPos) => {
      group.rotation.y = Math.atan2(camPos[0] - group.position.x, camPos[2] - group.position.z);
      soldier.update({
        faction: "india",
        loadout: "rifle",
        pose: "salute",
        facing: "front",
        brow: "proud",
        mouth: "closed",
        frame,
        fps: 30,
        blinkSeed: 11,
      });
    },
    dispose: () => {},
  };
}

// ============================================================================
// 5. REALISTIC WAVING FLAGS (inherits wave formula sin(x*1.8 - f*0.14))
// ============================================================================
export type Day13Country = "india" | "russia" | "iran" | "usa" | "israel" | "china" | "pakistan";

function makeFlagTexture(country: Day13Country): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 512; c.height = 320;
  const ctx = c.getContext("2d")!;
  if (country === "india") {
    ctx.fillStyle = "#E88626"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#F4F6F8"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#167B2D"; ctx.fillRect(0, 213, 512, 107);
    ctx.strokeStyle = "#14286E"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(256, 160, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(256, 160); ctx.lineTo(256 + Math.cos(a) * 42, 160 + Math.sin(a) * 42); ctx.stroke(); }
  } else if (country === "russia") {
    ctx.fillStyle = "#F4F6F8"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#1544A2"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#C42922"; ctx.fillRect(0, 213, 512, 107);
  } else if (country === "iran") {
    ctx.fillStyle = "#22913A"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#F4F6F8"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#C61C1C"; ctx.fillRect(0, 213, 512, 107);
    ctx.strokeStyle = "#C61C1C"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(256, 160, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#C61C1C"; ctx.fillRect(252, 128, 8, 64);
  } else if (country === "israel") {
    ctx.fillStyle = "#F4F6F8"; ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = "#0F42AA"; ctx.fillRect(0, 36, 512, 44); ctx.fillRect(0, 240, 512, 44);
    ctx.strokeStyle = "#0F42AA"; ctx.lineWidth = 9;
    for (const off of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let k = 0; k < 3; k++) { const a = off + (k * Math.PI * 2) / 3; const x = 256 + Math.cos(a) * 52; const y = 160 + Math.sin(a) * 52; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.stroke();
    }
  } else if (country === "china") {
    ctx.fillStyle = "#CC2418"; ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = "#E8C518"; ctx.beginPath(); ctx.arc(82, 82, 34, 0, Math.PI * 2); ctx.fill();
    for (const [sx, sy] of [[148, 42], [174, 72], [172, 114], [148, 144]] as const) { ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill(); }
  } else if (country === "pakistan") {
    ctx.fillStyle = "#F4F6F8"; ctx.fillRect(0, 0, 134, 320);
    ctx.fillStyle = "#116936"; ctx.fillRect(134, 0, 378, 320);
    ctx.fillStyle = "#F4F6F8"; ctx.beginPath(); ctx.arc(320, 160, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#116936"; ctx.beginPath(); ctx.arc(340, 148, 50, 0, Math.PI * 2); ctx.fill();
  } else {
    for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 === 0 ? "#A4242C" : "#F4F6F8"; ctx.fillRect(0, (i * 320) / 13, 512, 320 / 13 + 1); }
    ctx.fillStyle = "#132E56"; ctx.fillRect(0, 0, 210, (320 / 13) * 7);
    ctx.fillStyle = "#F4F6F8";
    for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) { ctx.beginPath(); ctx.arc(20 + col * 32, 20 + r * 32, 4.2, 0, Math.PI * 2); ctx.fill(); }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createRealisticFlag(country: Day13Country, poleHeight: number): { group: THREE.Group; updateWave: (f: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: "#424a54", metalness: 0.72, roughness: 0.38 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5; pole.castShadow = true;
  group.add(pole);

  const fw = 6.2; const fh = 3.9;
  const clothGeo = new THREE.PlaneGeometry(fw, fh, 18, 6);
  clothGeo.translate(fw * 0.5, 0, 0);
  const flagTex = makeFlagTexture(country);
  const clothMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.72, metalness: 0.04, side: THREE.DoubleSide });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.08, poleHeight - fh * 0.5 - 0.18, 0);
  cloth.castShadow = true;
  group.add(cloth);

  return {
    group,
    updateWave: (f) => {
      const p = clothGeo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i); const y = p.getY(i);
        p.setZ(i, Math.sin(x * 1.8 - f * 0.14 + y * 0.35) * 0.42 * clamp(x / fw, 0, 1));
      }
      p.needsUpdate = true;
      clothGeo.computeVertexNormals();
    },
    dispose: () => { poleMat.dispose(); clothGeo.dispose(); clothMat.dispose(); flagTex.dispose(); },
  };
}

// ============================================================================
// 6. REALISTIC KALI-5000 DIRECTED-ENERGY LASER TURRET (stealth gunmetal + cyan core)
// ============================================================================
function makeKaliHudTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 160;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(8, 12, 20, 0.88)";
  ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(12, 14, 1000, 132, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#F87171"; ctx.font = "bold 46px Arial, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("KALI-5000 | LOCKED — TARGET: 40,000", 512, 82);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createRealisticKali5000(): { group: THREE.Group; update: (f: number, camPos: [number, number, number]) => void; dispose: () => void } {
  const group = new THREE.Group();
  group.name = "RealisticKALI5000";

  const concMat = new THREE.MeshStandardMaterial({ color: "#4b525a", roughness: 0.86, metalness: 0.12 });
  const armorMat = new THREE.MeshStandardMaterial({ color: "#2d3540", metalness: 0.8, roughness: 0.32 });
  const finMat = new THREE.MeshStandardMaterial({ color: "#1d222a", metalness: 0.72, roughness: 0.4 });
  const coreMat = new THREE.MeshBasicMaterial({ color: "#00f2ff" });

  // Open 360-degree pedestal (NO blocking concrete side/back bunker walls!)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.4, 1.35, 8), concMat);
  base.position.y = 0.675;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.28, 8), concMat);
  plinth.position.y = 0.14;
  group.add(plinth, base);

  const head = new THREE.Group(); head.position.y = 2.4; head.rotation.y = -0.18;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.55, 3.6), armorMat); housing.castShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.52, 2.8), armorMat); cap.position.y = 0.96;
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 2.2), finMat);
    fin.position.set(i * 0.52, 0.25, -1.65); head.add(fin);
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.8, 3.2, 18), armorMat);
  barrel.rotation.x = Math.PI / 2 - 0.34; barrel.position.set(0, 0.45, 2.0);
  const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 10, 28), finMat);
  lensRim.position.set(0, 0.98, 3.45); lensRim.rotation.x = -0.34;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 18), coreMat);
  core.position.set(0, 0.94, 3.3);
  head.add(housing, cap, barrel, lensRim, core);
  group.add(head);

  const lockRingGeo = new THREE.TorusGeometry(3.9, 0.075, 10, 56); lockRingGeo.rotateX(Math.PI / 2);
  const lockRingMat = new THREE.MeshBasicMaterial({ color: "#EF4444", transparent: true, opacity: 0.88 });
  const lockRing = new THREE.Mesh(lockRingGeo, lockRingMat); lockRing.position.y = 2.9;
  group.add(lockRing);

  const labelTex = makeKaliHudTex();
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthTest: false, side: THREE.DoubleSide });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 0.76), labelMat);
  label.position.set(0, 5.4, 0); label.renderOrder = 25;
  group.add(label);

  const cyanLight = new THREE.PointLight("#00f2ff", 6.5, 28, 1.4);
  cyanLight.position.set(0, 3.1, 3.6);
  group.add(cyanLight);

  return {
    group,
    update: (f, camPos) => {
      const p = 0.85 + 0.35 * Math.sin(f * 0.25);
      core.scale.setScalar(0.9 + p * 0.2);
      cyanLight.intensity = 5.0 + p * 5.0;
      lockRing.rotation.z = f * 0.025;
      label.lookAt(camPos[0], camPos[1], camPos[2]);
    },
    dispose: () => {
      concMat.dispose(); armorMat.dispose(); finMat.dispose(); coreMat.dispose();
      lockRingGeo.dispose(); lockRingMat.dispose(); labelTex.dispose(); labelMat.dispose();
    },
  };
}
