// Procedural 3D VFX system for Day1IndiaKiFauj:
// - Missile impact fireball explosion + thick black/brown dust cloud (mitti)
// - Soft layered flickering flame sprite billboards, rising embers, and lighter smoke column
// - Squad spawn dust-poof bursts for Scene 7
import * as THREE from "three";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeSoftGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 72, 4, 64, 64, 58);
  g.addColorStop(0.0, inner);
  g.addColorStop(0.35, mid);
  g.addColorStop(0.75, outer);
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface BattlefieldFxHandle {
  group: THREE.Group;
  explosionLight: THREE.PointLight;
  update: (
    frame: number,
    impactPos: readonly [number, number, number],
    spawnPoints: Array<{ x: number; y: number; z: number; spawnFrame: number }>
  ) => void;
  dispose: () => void;
}

export function createBattlefieldFx(): BattlefieldFxHandle {
  const group = new THREE.Group();
  group.name = "BattlefieldVFX";

  const explosionLight = new THREE.PointLight("#FF8A2B", 0, 28, 1.4);
  explosionLight.position.set(0, 2.2, 0);
  group.add(explosionLight);

  // Crater charred scorch disc on the ground
  const scorchGeo = new THREE.CircleGeometry(2.3, 24);
  scorchGeo.rotateX(-Math.PI / 2);
  const scorchMat = new THREE.MeshBasicMaterial({
    color: "#1B1612",
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const scorchDisc = new THREE.Mesh(scorchGeo, scorchMat);
  group.add(scorchDisc);

  // Shockwave ring on impact
  const ringGeo = new THREE.RingGeometry(0.6, 1.15, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#FFD180",
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  group.add(shockRing);

  const flameTexCore = makeSoftGlowTexture(
    "rgba(255,253,220,1)",
    "rgba(255,196,64,0.85)",
    "rgba(255,94,14,0)"
  );
  const flameTexOuter = makeSoftGlowTexture(
    "rgba(255,215,100,0.92)",
    "rgba(249,115,22,0.68)",
    "rgba(185,28,28,0)"
  );
  const smokeTex = makeSoftGlowTexture(
    "rgba(42,36,33,0.72)",
    "rgba(66,58,52,0.42)",
    "rgba(80,72,66,0)"
  );

  // Fireball impact sprites & spheres
  const sphereGeo = new THREE.IcosahedronGeometry(1, 2);
  const fireballCores: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; dir: THREE.Vector3; spd: number }> = [];
  for (let i = 0; i < 14; i++) {
    const mat = new THREE.SpriteMaterial({
      map: i % 2 === 0 ? flameTexCore : flameTexOuter,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    const ang = (i / 14) * Math.PI * 2 + seeded(i, 3) * 0.4;
    const dir = new THREE.Vector3(
      Math.cos(ang) * (0.45 + seeded(i, 7) * 0.85),
      0.7 + seeded(i, 9) * 1.15,
      Math.sin(ang) * (0.45 + seeded(i, 11) * 0.85)
    );
    group.add(sprite);
    fireballCores.push({ sprite, mat, dir, spd: 0.7 + seeded(i, 13) * 0.9 });
  }

  // Thick black/brown dust cloud (mitti) on impact
  const dustPuffs: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; dir: THREE.Vector3; spd: number }> = [];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: i % 3 === 0 ? "#3E3026" : i % 3 === 1 ? "#5C4734" : "#7A6048",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const ang = (i / 18) * Math.PI * 2 + seeded(i, 21) * 0.5;
    const dir = new THREE.Vector3(
      Math.cos(ang) * (0.65 + seeded(i, 23) * 1.35),
      0.55 + seeded(i, 25) * 1.55,
      Math.sin(ang) * (0.65 + seeded(i, 27) * 1.35)
    );
    group.add(sprite);
    dustPuffs.push({ sprite, mat, dir, spd: 0.65 + seeded(i, 29) * 1.1 });
  }

  // Soft layered flickering flame sprites (continuous burning fire — zero sharp cones!)
  const flames: Array<{
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    phase: number;
    ox: number;
    oz: number;
    baseScale: number;
  }> = [];
  for (let i = 0; i < 14; i++) {
    const isInner = i < 6;
    const mat = new THREE.SpriteMaterial({
      map: isInner ? flameTexCore : flameTexOuter,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    flames.push({
      sprite,
      mat,
      phase: seeded(i, 41) * Math.PI * 2,
      ox: (seeded(i, 43) - 0.5) * 1.45,
      oz: (seeded(i, 47) - 0.5) * 1.25,
      baseScale: isInner ? 1.55 : 2.35,
    });
  }

  // Lighter billowing rising smoke sprites
  const smokeColumn: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number; ox: number; oz: number }> = [];
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: i % 2 === 0 ? "#403A36" : "#5B5149",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    smokeColumn.push({
      sprite,
      mat,
      phase: i / 16,
      ox: (seeded(i, 51) - 0.5) * 1.0,
      oz: (seeded(i, 53) - 0.5) * 1.0,
    });
  }

  // Rising glowing embers
  const embers: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; ox: number; oz: number }> = [];
  const emberGeo = new THREE.OctahedronGeometry(0.055, 0);
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#FFF3B0" : "#FF7A1A",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(emberGeo, mat);
    group.add(mesh);
    embers.push({
      mesh,
      mat,
      phase: seeded(i, 61),
      ox: (seeded(i, 63) - 0.5) * 1.6,
      oz: (seeded(i, 67) - 0.5) * 1.4,
    });
  }

  // Squad spawn dust-poofs (6 slots x 6 puffs = 36 puffs)
  const spawnPoofs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; slotIdx: number; ang: number }> = [];
  for (let s = 0; s < 6; s++) {
    for (let p = 0; p < 6; p++) {
      const mat = new THREE.MeshStandardMaterial({
        color: p % 2 === 0 ? "#C8B18B" : "#9E8762",
        roughness: 0.96,
        metalness: 0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      group.add(mesh);
      spawnPoofs.push({ mesh, mat, slotIdx: s, ang: (p / 6) * Math.PI * 2 + s * 0.4 });
    }
  }

  const update: BattlefieldFxHandle["update"] = (frame, impactPos, spawnPoints) => {
    const [ix, iy, iz] = impactPos;
    const impactStart = 630;
    const postImpact = frame >= impactStart;
    const dt = (frame - impactStart) / 30;
    const tSec = frame / 30;

    scorchDisc.visible = postImpact;
    if (postImpact) {
      scorchDisc.position.set(ix, iy + 0.04, iz);
      scorchMat.opacity = clamp(dt * 3, 0, 0.8);
    }

    const burstEnv = postImpact && dt < 2.2 ? Math.pow(1 - dt / 2.2, 1.4) : 0;
    shockRing.visible = postImpact && dt < 0.9;
    if (shockRing.visible) {
      const ru = dt / 0.9;
      shockRing.position.set(ix, iy + 0.14, iz);
      shockRing.scale.setScalar(0.5 + ru * 7.5);
      ringMat.opacity = (1 - ru) * 0.82;
    }

    for (let i = 0; i < fireballCores.length; i++) {
      const f = fireballCores[i];
      f.sprite.visible = burstEnv > 0.01;
      if (!f.sprite.visible) continue;
      const spread = Math.pow(dt, 0.65) * 2.2 * f.spd;
      f.sprite.position.set(ix + f.dir.x * spread, iy + 0.55 + f.dir.y * spread, iz + f.dir.z * spread);
      const rad = (1.6 + Math.sin(clamp(dt * 3.5, 0, Math.PI)) * 2.8) * (i === 0 ? 1.45 : 0.9);
      f.sprite.scale.set(rad, rad * 1.1, 1);
      f.mat.opacity = burstEnv * 0.85;
    }

    const dustEnv =
      postImpact && dt < 3.6
        ? Math.sin(clamp(dt / 0.35, 0, 1) * (Math.PI * 0.5)) * (1 - clamp((dt - 0.8) / 2.8, 0, 1))
        : 0;
    for (let i = 0; i < dustPuffs.length; i++) {
      const d = dustPuffs[i];
      d.sprite.visible = dustEnv > 0.01;
      if (!d.sprite.visible) continue;
      const spread = Math.pow(dt, 0.72) * 2.3 * d.spd;
      d.sprite.position.set(ix + d.dir.x * spread, iy + 0.65 + d.dir.y * spread * 1.15, iz + d.dir.z * spread);
      const rad = 2.0 + dt * 1.65;
      d.sprite.scale.set(rad, rad, 1);
      d.mat.opacity = dustEnv * 0.65;
    }

    // Soft layered flickering flames & lighter rising smoke column
    explosionLight.intensity = !postImpact
      ? 0
      : dt < 0.8
        ? 14 * (1 - dt / 0.8) + 2.5
        : 2.2 + 0.8 * Math.sin(tSec * 14);
    explosionLight.position.set(ix, iy + 1.6, iz);

    for (const fl of flames) {
      fl.sprite.visible = postImpact;
      if (!postImpact) continue;
      const flicker = 0.78 + 0.28 * Math.sin(tSec * 15 + fl.phase) + 0.12 * Math.cos(tSec * 23 + fl.phase);
      const sway = Math.sin(tSec * 6 + fl.phase) * 0.16;
      fl.sprite.position.set(ix + fl.ox + sway, iy + 0.62 * flicker + 0.25, iz + fl.oz);
      fl.sprite.scale.set(fl.baseScale * (0.85 + 0.15 * flicker), fl.baseScale * 1.32 * flicker, 1);
      fl.mat.opacity = clamp(dt * 2.0, 0, 0.72);
    }

    for (const sm of smokeColumn) {
      sm.sprite.visible = postImpact;
      if (!postImpact) continue;
      const age = (sm.phase + tSec * 0.3) % 1;
      const h = age * 7.6;
      const driftX = age * 1.4 + Math.sin(tSec * 1.5 + sm.phase * 6) * 0.32;
      sm.sprite.position.set(ix + sm.ox + driftX, iy + 0.9 + h, iz + sm.oz - age * 0.6);
      const s = 1.8 + age * 4.2;
      sm.sprite.scale.set(s, s, 1);
      sm.mat.opacity = Math.sin(age * Math.PI) * clamp(dt * 1.1, 0, 0.36);
    }

    for (const em of embers) {
      em.mesh.visible = postImpact;
      if (!postImpact) continue;
      const age = (em.phase + tSec * 0.55) % 1;
      em.mesh.position.set(
        ix + em.ox + Math.sin(tSec * 5 + em.phase * 10) * 0.55 + age * 0.7,
        iy + 0.35 + age * 5.2,
        iz + em.oz + Math.cos(tSec * 4 + em.phase * 8) * 0.45
      );
      em.mat.opacity = (1 - age) * clamp(dt * 1.5, 0, 0.92);
    }

    for (const poof of spawnPoofs) {
      const slot = spawnPoints[poof.slotIdx];
      if (!slot || frame < slot.spawnFrame || frame > slot.spawnFrame + 24) {
        poof.mesh.visible = false;
        continue;
      }
      poof.mesh.visible = true;
      const u = (frame - slot.spawnFrame) / 24;
      const r = 0.25 + u * 1.05;
      poof.mesh.position.set(
        slot.x + Math.cos(poof.ang) * r,
        slot.y + 0.22 + Math.sin(u * Math.PI) * 0.55,
        slot.z + Math.sin(poof.ang) * r
      );
      poof.mesh.scale.setScalar(0.3 + u * 0.4);
      poof.mat.opacity = (1 - u) * 0.68;
    }
  };

  const dispose = () => {
    scorchGeo.dispose();
    scorchMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    sphereGeo.dispose();
    emberGeo.dispose();
    flameTexCore.dispose();
    flameTexOuter.dispose();
    smokeTex.dispose();
    for (const f of fireballCores) f.mat.dispose();
    for (const d of dustPuffs) d.mat.dispose();
    for (const fl of flames) fl.mat.dispose();
    for (const sm of smokeColumn) sm.mat.dispose();
    for (const em of embers) em.mat.dispose();
    for (const p of spawnPoofs) p.mat.dispose();
  };

  return { group, explosionLight, update, dispose };
}
