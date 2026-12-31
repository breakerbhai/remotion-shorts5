// DAY 13 MEGA BATTLE — ULTRA-REALISTIC PBR MODELS (ZERO CARTOON, ZERO CEL OUTLINES)
// - createRealisticAgni5(): slender 16.4m 3-stage ICBM (r: 0.72 -> 0.44), matte olive-titanium & gunmetal (metalness >= 0.78),
//   carbon-black interstage rings, crisp AGNI-V stencil + subtle 18% tricolor roundel band, LatheGeometry ogive nosecone,
//   4 angled steel nozzles + 4 beveled grid-fin stabilizer blades.
// - createRealisticForwardMissile(): wraps day12india createForwardMissile() (+Z nose, single -Z flame, NO outlines, oscillating exhaust).
// - Realistic 1:7.5 soldiers (headScale = 0.13 * totalHeight), beveled PBR military vehicles, KALI-5000 stealth turret.

import * as THREE from "three";
import { createForwardMissile } from "../day12india/fx";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ============================================================================
// 1. REALISTIC AGNI-5 BALLISTIC MISSILE (16.4m, slender profile r <= 0.72)
// ============================================================================
function makeAgni5StencilTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  // Matte metallic slate payload skin
  ctx.fillStyle = "#525860";
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle brushed metal panel lines & rivets
  ctx.strokeStyle = "rgba(18, 22, 26, 0.35)";
  ctx.lineWidth = 4;
  for (let y = 128; y < 1024; y += 220) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }
  ctx.strokeRect(18, 18, 988, 988);

  // Subtle 18%-height muted Tricolor identification band near top
  const bandH = Math.round(1024 * 0.18);
  const bandY = 120;
  ctx.fillStyle = "#B86B24"; // muted tactical saffron
  ctx.fillRect(0, bandY, 1024, bandH / 3);
  ctx.fillStyle = "#CFD6DE"; // muted metallic white
  ctx.fillRect(0, bandY + bandH / 3, 1024, bandH / 3);
  ctx.fillStyle = "#1E5A31"; // muted tactical green
  ctx.fillRect(0, bandY + (bandH * 2) / 3, 1024, bandH / 3);

  // Crisp subtle vertical stencil "AGNI-V" repeated on 2 opposite sides
  ctx.fillStyle = "#0F1215";
  ctx.font = "bold 76px 'Arial Narrow', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const cx of [256, 768]) {
    const letters = ["A", "G", "N", "I", "-", "V"];
    letters.forEach((ch, idx) => {
      ctx.fillText(ch, cx, 420 + idx * 84);
    });
  }

  // Tiny tactical hazard stencil bars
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

  const matStage1 = new THREE.MeshStandardMaterial({ color: "#3a403a", metalness: 0.78, roughness: 0.42 });
  const matRing = new THREE.MeshStandardMaterial({ color: "#14171a", metalness: 0.4, roughness: 0.6 });
  const matStage2 = new THREE.MeshStandardMaterial({ color: "#454b52", metalness: 0.82, roughness: 0.36 });
  const stencilTexture = makeAgni5StencilTexture();
  const matStage3 = new THREE.MeshStandardMaterial({ map: stencilTexture, metalness: 0.8, roughness: 0.34 });
  const matNose = new THREE.MeshStandardMaterial({ color: "#1c1f24", metalness: 0.65, roughness: 0.28 });
  const matNozzle = new THREE.MeshStandardMaterial({ color: "#1a1e22", metalness: 0.88, roughness: 0.3 });

  // Vertical stack totaling exactly 16.40m (y = 0.0 -> 16.40)
  // Stage 1: r = 0.72 -> 0.70, h = 6.0m
  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 6.0, 32), matStage1);
  s1.position.y = 3.0; s1.castShadow = true; s1.receiveShadow = true;
  group.add(s1);

  // Interstage 1-2 ring: r = 0.69, h = 0.4m
  const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.4, 32), matRing);
  r1.position.y = 6.2; r1.castShadow = true;
  group.add(r1);

  // Stage 2: r = 0.62 -> 0.58, h = 4.5m
  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 4.5, 32), matStage2);
  s2.position.y = 8.65; s2.castShadow = true; s2.receiveShadow = true;
  group.add(s2);

  // Interstage 2-3 ring: r = 0.56, h = 0.35m
  const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.35, 32), matRing);
  r2.position.y = 11.075; r2.castShadow = true;
  group.add(r2);

  // Stage 3 + Payload: r = 0.50 -> 0.44, h = 2.75m (AGNI-V stencil + subtle 18% tricolor band)
  const s3 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 2.75, 32), matStage3);
  s3.position.y = 12.625; s3.castShadow = true; s3.receiveShadow = true;
  group.add(s3);

  // Ogive Aerodynamic Nosecone via LatheGeometry (r = 0.44 -> 0.02, h = 2.4m)
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const rad = 0.44 * Math.pow(1 - t, 0.72) + 0.02 * t;
    pts.push(new THREE.Vector2(rad, t * 2.4));
  }
  const noseGeo = new THREE.LatheGeometry(pts, 32);
  const nose = new THREE.Mesh(noseGeo, matNose);
  nose.position.y = 14.0; nose.castShadow = true;
  group.add(nose);

  // Base Nozzle Cluster: 4 angled dark steel rings
  const nozGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.55, 16, 1, true);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const nz = new THREE.Mesh(nozGeo, matNozzle);
    nz.position.set(Math.cos(a) * 0.38, -0.18, Math.sin(a) * 0.38);
    nz.rotation.z = -Math.cos(a) * 0.14;
    nz.rotation.x = Math.sin(a) * 0.14;
    group.add(nz);
  }

  // 4 thin beveled grid-fin stabilizer blades at 90 deg
  const finGeo = new THREE.BoxGeometry(0.06, 1.35, 0.62);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, matNozzle);
    fin.position.set(Math.cos(a) * 0.96, 1.15, Math.sin(a) * 0.96);
    fin.rotation.y = -a + Math.PI / 2;
    group.add(fin);
  }

  // Single intense rocket exhaust plume strictly at base (-Y local)
  const plume = new THREE.Group();
  const outerGeo = new THREE.ConeGeometry(0.95, 10.5, 16, 1, true);
  outerGeo.rotateX(Math.PI); // tip points -Y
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
// 2. REALISTIC FORWARD MISSILE WRAPPER (+Z nosecone, single -Z flame, NO ink outlines)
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
    true,
    !isInterceptor
  );
  // Strip cel/cartoon LineSegments outlines so model reads pure metallic PBR realism!
  const toRemove: THREE.Object3D[] = [];
  wrapper.traverse((obj) => {
    if (obj instanceof THREE.LineSegments) toRemove.push(obj);
  });
  toRemove.forEach((l) => l.parent?.remove(l));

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
// 3. REALISTIC 1:7.5 PROPORTION SOLDIER INSTANCING (NO big heads, NO eyes, NO cel)
// ============================================================================
export function createRealisticSoldierArmy(
  placements: Array<{ x: number; y: number; z: number; rotY: number; scale: number; faction: "india" | "russia" | "enemy" }>
): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  group.name = "RealisticSoldierArmy";

  const total = placements.length;
  // Total height = 1.80m -> headScale = 0.13 * 1.80 = 0.234m (1:7.5 ratio!)
  const torsoGeo = new THREE.BoxGeometry(0.42, 0.56, 0.24);
  const legGeo = new THREE.BoxGeometry(0.16, 0.82, 0.18);
  const helmetGeo = new THREE.SphereGeometry(0.125, 10, 8);
  const visorGeo = new THREE.BoxGeometry(0.2, 0.055, 0.1);
  const rifleGeo = new THREE.BoxGeometry(0.045, 0.08, 0.88);

  const makeMat = (hex: string, rough: number, metal: number) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });

  const matHelmet = makeMat("#222624", 0.56, 0.25);
  const matVisor = makeMat("#0a0d12", 0.18, 0.86);
  const matRifle = makeMat("#1c2024", 0.42, 0.72);
  const matUniform = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, metalness: 0.06 });

  const mTorso = new THREE.InstancedMesh(torsoGeo, matUniform, total);
  const mLegL = new THREE.InstancedMesh(legGeo, matUniform, total);
  const mLegR = new THREE.InstancedMesh(legGeo, matUniform, total);
  const mHelm = new THREE.InstancedMesh(helmetGeo, matHelmet, total);
  const mVisor = new THREE.InstancedMesh(visorGeo, matVisor, total);
  const mRifle = new THREE.InstancedMesh(rifleGeo, matRifle, total);
  [mTorso, mLegL, mLegR, mHelm, mVisor, mRifle].forEach((im) => { im.castShadow = true; im.receiveShadow = true; group.add(im); });

  const dummy = new THREE.Object3D();
  const cIndia = new THREE.Color("#3f4834");
  const cRussia = new THREE.Color("#36423a");
  const cEnemy = new THREE.Color("#524a3e");

  placements.forEach((p, i) => {
    const col = p.faction === "india" ? cIndia : p.faction === "russia" ? cRussia : cEnemy;
    const s = p.scale;
    const cos = Math.cos(p.rotY);
    const sin = Math.sin(p.rotY);
    const placePart = (im: THREE.InstancedMesh, lx: number, ly: number, lz: number, pitch = 0) => {
      dummy.position.set(p.x + (lx * cos + lz * sin) * s, p.y + ly * s, p.z + (-lx * sin + lz * cos) * s);
      dummy.rotation.set(pitch, p.rotY, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    };
    placePart(mLegL, -0.11, 0.41, 0);
    placePart(mLegR, 0.11, 0.41, 0);
    placePart(mTorso, 0, 1.1, 0);
    placePart(mHelm, 0, 1.56, 0);
    placePart(mVisor, 0, 1.53, 0.1);
    placePart(mRifle, 0.22, 1.12, 0.34, -0.1);
    mTorso.setColorAt(i, col);
    mLegL.setColorAt(i, col);
    mLegR.setColorAt(i, col);
  });

  [mTorso, mLegL, mLegR, mHelm, mVisor, mRifle].forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  return {
    group,
    dispose: () => {
      torsoGeo.dispose(); legGeo.dispose(); helmetGeo.dispose(); visorGeo.dispose(); rifleGeo.dispose();
      matHelmet.dispose(); matVisor.dispose(); matRifle.dispose(); matUniform.dispose();
    },
  };
}

// ============================================================================
// 4. REALISTIC GUMNAM BHAI (Shot 4: 1:7.5 dark tactical coat + glowing emerald tablet)
// ============================================================================
export function createRealisticGumnamBhai(): { group: THREE.Group; update: (f: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  group.name = "RealisticGumnamBhai";

  const matCoat = new THREE.MeshStandardMaterial({ color: "#1c2026", roughness: 0.78, metalness: 0.12 });
  const matHelm = new THREE.MeshStandardMaterial({ color: "#171a1f", roughness: 0.48, metalness: 0.45 });
  const matVisor = new THREE.MeshStandardMaterial({ color: "#0b1412", roughness: 0.15, metalness: 0.85, emissive: "#00e676", emissiveIntensity: 0.38 });
  const matTablet = new THREE.MeshBasicMaterial({ color: "#00e676" });

  // 1:7.5 articulated silhouette
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.84, 0.19), matCoat); legL.position.set(-0.12, 0.42, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.84, 0.19), matCoat); legR.position.set(0.12, 0.42, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), matCoat); torso.position.set(0, 1.15, 0);
  const coatTail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.28), matCoat); coatTail.position.set(0, 0.74, -0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), matHelm); head.position.set(0, 1.62, 0);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.06, 0.1), matVisor); visor.position.set(0, 1.6, 0.1);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.12), matCoat); armL.position.set(-0.28, 1.18, 0.16); armL.rotation.x = -0.8;
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.12), matCoat); armR.position.set(0.28, 1.18, 0.16); armR.rotation.x = -0.8;

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.025), matTablet);
  tablet.position.set(0, 1.18, 0.42);
  tablet.rotation.x = -0.45;
  const tabletLight = new THREE.PointLight("#00e676", 2.2, 4.5, 2);
  tabletLight.position.set(0, 1.32, 0.45);

  group.add(legL, legR, torso, coatTail, head, visor, armL, armR, tablet, tabletLight);
  return {
    group,
    update: (f) => {
      const p = 0.8 + Math.sin(f * 0.14) * 0.2;
      tabletLight.intensity = 1.8 * p;
      matVisor.emissiveIntensity = 0.35 * p;
    },
    dispose: () => { matCoat.dispose(); matHelm.dispose(); matVisor.dispose(); matTablet.dispose(); },
  };
}

// ============================================================================
// 5. REALISTIC MILITARY VEHICLES (S-400 TEL, China Tanks, US Artillery, Radars)
// ============================================================================
export function createRealisticS400TEL(): { group: THREE.Group; tubesPivot: THREE.Group; muzzleWorldPos: (out: THREE.Vector3) => void } {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: "#364035", metalness: 0.45, roughness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#181b1e", roughness: 0.9 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: "#424a42", metalness: 0.55, roughness: 0.52 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 7.2), hullMat);
  chassis.position.y = 0.98; chassis.castShadow = true; chassis.receiveShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.4, 2.1), hullMat);
  cab.position.set(0, 1.85, 2.35); cab.castShadow = true;
  group.add(chassis, cab);

  const wGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.4, 14); wGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.35, 1.35]) {
    for (const wz of [-2.6, -0.9, 0.9, 2.6]) {
      const w = new THREE.Mesh(wGeo, wheelMat); w.position.set(wx, 0.52, wz); group.add(w);
    }
  }

  const tubesPivot = new THREE.Group();
  tubesPivot.position.set(0, 1.55, -2.1);
  for (const tx of [-0.62, -0.21, 0.21, 0.62]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 5.4, 16), tubeMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(tx, 0.42, 2.2);
    tube.castShadow = true;
    tubesPivot.add(tube);
  }
  group.add(tubesPivot);

  return {
    group,
    tubesPivot,
    muzzleWorldPos: (out) => {
      out.set(0, 0.5, 4.8);
      tubesPivot.localToWorld(out);
    },
  };
}

export function createRealisticTank(colorHex = "#404742"): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.6 });
  const treadMat = new THREE.MeshStandardMaterial({ color: "#191c1e", roughness: 0.9 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 6.2), bodyMat); hull.position.y = 1.05; hull.castShadow = true;
  const tL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 6.5), treadMat); tL.position.set(-1.5, 0.5, 0);
  const tR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 6.5), treadMat); tR.position.set(1.5, 0.5, 0);
  const turret = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.78, 2.8), bodyMat); turret.position.set(0, 1.98, 0.1); turret.castShadow = true;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.8, 12), bodyMat);
  barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 2.02, 3.3); barrel.castShadow = true;
  g.add(hull, tL, tR, turret, barrel);
  return g;
}

export function createRealisticArtillery(): { group: THREE.Group; barrel: THREE.Mesh; muzzleFlash: THREE.Mesh } {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#5f5a4a", metalness: 0.45, roughness: 0.6 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: "#2b2f33", metalness: 0.75, roughness: 0.4 });
  const treadMat = new THREE.MeshStandardMaterial({ color: "#181a1d", roughness: 0.92 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.3, 5.8), bodyMat); hull.position.y = 1.05; hull.castShadow = true;
  const turret = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.2, 3.1), bodyMat); turret.position.set(0, 2.15, -0.4);
  const tL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.9, 6.0), treadMat); tL.position.set(-1.45, 0.45, 0);
  const tR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.9, 6.0), treadMat); tR.position.set(1.45, 0.45, 0);
  // Pointing South (-Z) toward Allied base
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 5.4, 14), barrelMat);
  barrel.rotation.x = Math.PI / 2 + 0.16;
  barrel.position.set(0, 2.55, -3.5);
  barrel.castShadow = true;

  const flashGeo = new THREE.ConeGeometry(0.85, 3.2, 10, 1, true);
  flashGeo.rotateX(-Math.PI / 2);
  const muzzleFlash = new THREE.Mesh(
    flashGeo,
    new THREE.MeshBasicMaterial({ color: "#FFAE42", transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  muzzleFlash.position.set(0, 3.0, -6.9);
  muzzleFlash.visible = false;

  group.add(hull, turret, tL, tR, barrel, muzzleFlash);
  return { group, barrel, muzzleFlash };
}

export function createLatticeRadarDish(): { group: THREE.Group; dishPivot: THREE.Group } {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: "#363c42", metalness: 0.68, roughness: 0.46 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 2.6, 8), steelMat);
  base.position.y = 1.3;
  const dishPivot = new THREE.Group();
  dishPivot.position.y = 2.75;
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 0.35), steelMat);
  mast.position.y = 0.55;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 0.18), steelMat);
  panel.position.y = 1.35; panel.rotation.x = -0.22;
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 0.9), steelMat); strutL.position.set(-1.3, 1.35, -0.3);
  const strutR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 0.9), steelMat); strutR.position.set(1.3, 1.35, -0.3);
  dishPivot.add(mast, panel, strutL, strutR);
  group.add(base, dishPivot);
  return { group, dishPivot };
}

// ============================================================================
// 6. REALISTIC WAVING FLAGS (inherits wave formula sin(x*1.8 - f*0.14))
// ============================================================================
export type Day13Country = "india" | "russia" | "iran" | "usa" | "israel" | "china" | "pakistan";

function makeFlagTexture(country: Day13Country): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 512; c.height = 320;
  const ctx = c.getContext("2d")!;
  if (country === "india") {
    ctx.fillStyle = "#D47A22"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#DCE2E8"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#166828"; ctx.fillRect(0, 213, 512, 107);
    ctx.strokeStyle = "#14286E"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(256, 160, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(256, 160); ctx.lineTo(256 + Math.cos(a) * 42, 160 + Math.sin(a) * 42); ctx.stroke(); }
  } else if (country === "russia") {
    ctx.fillStyle = "#DCE2E8"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#153D8A"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#A82822"; ctx.fillRect(0, 213, 512, 107);
  } else if (country === "iran") {
    ctx.fillStyle = "#1F7D34"; ctx.fillRect(0, 0, 512, 107);
    ctx.fillStyle = "#DCE2E8"; ctx.fillRect(0, 107, 512, 106);
    ctx.fillStyle = "#B01A1A"; ctx.fillRect(0, 213, 512, 107);
    ctx.strokeStyle = "#B01A1A"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(256, 160, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#B01A1A"; ctx.fillRect(252, 128, 8, 64);
  } else if (country === "israel") {
    ctx.fillStyle = "#DCE2E8"; ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = "#103D96"; ctx.fillRect(0, 36, 512, 44); ctx.fillRect(0, 240, 512, 44);
    ctx.strokeStyle = "#103D96"; ctx.lineWidth = 9;
    for (const off of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let k = 0; k < 3; k++) { const a = off + (k * Math.PI * 2) / 3; const x = 256 + Math.cos(a) * 52; const y = 160 + Math.sin(a) * 52; if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.stroke();
    }
  } else if (country === "china") {
    ctx.fillStyle = "#B82218"; ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = "#D4B618"; ctx.beginPath(); ctx.arc(82, 82, 34, 0, Math.PI * 2); ctx.fill();
    for (const [sx, sy] of [[148, 42], [174, 72], [172, 114], [148, 144]] as const) { ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill(); }
  } else if (country === "pakistan") {
    ctx.fillStyle = "#DCE2E8"; ctx.fillRect(0, 0, 134, 320);
    ctx.fillStyle = "#115C30"; ctx.fillRect(134, 0, 378, 320);
    ctx.fillStyle = "#DCE2E8"; ctx.beginPath(); ctx.arc(320, 160, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#115C30"; ctx.beginPath(); ctx.arc(340, 148, 50, 0, Math.PI * 2); ctx.fill();
  } else {
    for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 === 0 ? "#8C222A" : "#DCE2E8"; ctx.fillRect(0, (i * 320) / 13, 512, 320 / 13 + 1); }
    ctx.fillStyle = "#13294B"; ctx.fillRect(0, 0, 210, (320 / 13) * 7);
    ctx.fillStyle = "#DCE2E8";
    for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) { ctx.beginPath(); ctx.arc(20 + col * 32, 20 + r * 32, 4.2, 0, Math.PI * 2); ctx.fill(); }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createRealisticFlag(country: Day13Country, poleHeight: number): { group: THREE.Group; updateWave: (f: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: "#333940", metalness: 0.72, roughness: 0.42 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5; pole.castShadow = true;
  group.add(pole);

  const fw = 6.2; const fh = 3.9;
  const clothGeo = new THREE.PlaneGeometry(fw, fh, 18, 6);
  clothGeo.translate(fw * 0.5, 0, 0);
  const flagTex = makeFlagTexture(country);
  const clothMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.8, metalness: 0.04, side: THREE.DoubleSide });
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
// 7. REALISTIC KALI-5000 DIRECTED-ENERGY LASER TURRET (stealth gunmetal + cyan core)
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

  const concMat = new THREE.MeshStandardMaterial({ color: "#32373d", roughness: 0.9, metalness: 0.12 });
  const armorMat = new THREE.MeshStandardMaterial({ color: "#21262d", metalness: 0.8, roughness: 0.35 });
  const finMat = new THREE.MeshStandardMaterial({ color: "#15191f", metalness: 0.72, roughness: 0.42 });
  const coreMat = new THREE.MeshBasicMaterial({ color: "#00f2ff" });

  // Reinforced concrete bay walls & octagonal pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.4, 1.35, 8), concMat); base.position.y = 0.675;
  const bayBack = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.4, 0.8), concMat); bayBack.position.set(0, 2.2, -4.8);
  const bayL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.4, 8.2), concMat); bayL.position.set(-5.0, 2.2, -0.8);
  const bayR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.4, 8.2), concMat); bayR.position.set(5.0, 2.2, -0.8);
  group.add(base, bayBack, bayL, bayR);

  // Stealth angular gunmetal turret head + cooling fin vents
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

  const cyanLight = new THREE.PointLight("#00f2ff", 6.0, 26, 1.4);
  cyanLight.position.set(0, 3.1, 3.6);
  group.add(cyanLight);

  return {
    group,
    update: (f, camPos) => {
      const p = 0.85 + 0.35 * Math.sin(f * 0.25);
      core.scale.setScalar(0.9 + p * 0.2);
      cyanLight.intensity = 4.5 + p * 5.0;
      lockRing.rotation.z = f * 0.025;
      label.lookAt(camPos[0], camPos[1], camPos[2]);
    },
    dispose: () => {
      concMat.dispose(); armorMat.dispose(); finMat.dispose(); coreMat.dispose();
      lockRingGeo.dispose(); lockRingMat.dispose(); labelTex.dispose(); labelMat.dispose();
    },
  };
}

// ============================================================================
// 8. SWEPT-WING DRONE & FIGHTER JET (Shot 5 & Shot 14)
// ============================================================================
export function createSweptWingDrone(scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#1d2228", metalness: 0.72, roughness: 0.35 });
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.2); shape.lineTo(1.15, -0.75); shape.lineTo(0.28, -0.5); shape.lineTo(0, -0.9); shape.lineTo(-0.28, -0.5); shape.lineTo(-1.15, -0.75); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02 });
  geo.rotateX(Math.PI / 2); // +Z nose forward!
  const body = new THREE.Mesh(geo, mat);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: "#ff2d2d" })); navR.position.set(1.1, 0, -0.65);
  const navL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: "#f8fafc" })); navL.position.set(-1.1, 0, -0.65);
  const burn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.75, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff8c2b", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  burn.position.set(0, 0, -1.25);
  g.add(body, navR, navL, burn);
  g.scale.setScalar(scale);
  return g;
}

export function createRealisticFighterJet(scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#32383f", metalness: 0.78, roughness: 0.32 });
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 6.2, 12).rotateX(Math.PI / 2), mat);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.9), mat); wing.position.set(0, 0, -0.6);
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 1.15), mat); tailL.position.set(-0.65, 0.65, -2.5); tailL.rotation.z = 0.25;
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 1.15), mat); tailR.position.set(0.65, 0.65, -2.5); tailR.rotation.z = -0.25;
  const ab = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.2, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff942e", transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending }));
  ab.position.set(0, 0, -4.15);
  g.add(fus, wing, tailL, tailR, ab);
  g.scale.setScalar(scale);
  return g;
}
