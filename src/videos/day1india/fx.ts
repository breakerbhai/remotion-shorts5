// Procedural 3D VFX system for Day1IndiaKiFauj:
// - Missile impact fireball explosion + thick black/brown dust cloud (mitti)
// - Continuous burning flames, embers, and rising smoke column after frame 630
// - Squad spawn dust-poof bursts for Scene 7
import * as THREE from "three";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export interface BattlefieldFxHandle {
  group: THREE.Group;
  explosionLight: THREE.PointLight;
  update: (frame: number, impactPos: readonly [number, number, number], spawnPoints: Array<{ x: number; y: number; z: number; spawnFrame: number }>) => void;
  dispose: () => void;
}

export function createBattlefieldFx(): BattlefieldFxHandle {
  const group = new THREE.Group();
  group.name = "BattlefieldVFX";

  const explosionLight = new THREE.PointLight("#FF7A1A", 0, 26, 1.4);
  explosionLight.position.set(0, 2.2, 0);
  group.add(explosionLight);

  // Crater charred scorch disc on the ground
  const scorchGeo = new THREE.CircleGeometry(2.2, 24);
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

  // Fireball core spheres (impact burst)
  const sphereGeo = new THREE.IcosahedronGeometry(1, 2);
  const fireballCores: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; dir: THREE.Vector3; spd: number }> = [];
  const fireColors = ["#FFF7CC", "#FFB300", "#FF6D00", "#EA580C", "#DC2626"];
  for (let i = 0; i < 14; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: fireColors[i % fireColors.length],
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    const ang = (i / 14) * Math.PI * 2 + seeded(i, 3) * 0.4;
    const dir = new THREE.Vector3(Math.cos(ang) * (0.4 + seeded(i, 7) * 0.8), 0.7 + seeded(i, 9) * 1.1, Math.sin(ang) * (0.4 + seeded(i, 11) * 0.8));
    group.add(mesh);
    fireballCores.push({ mesh, mat, dir, spd: 0.7 + seeded(i, 13) * 0.9 });
  }

  // Thick black/brown mitti dust puffs on impact
  const dustPuffs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; dir: THREE.Vector3; spd: number }> = [];
  for (let i = 0; i < 20; i++) {
    const shade = i % 3 === 0 ? "#2A211B" : i % 3 === 1 ? "#4B3A28" : "#6A533A";
    const mat = new THREE.MeshStandardMaterial({
      color: shade,
      roughness: 0.98,
      metalness: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    const ang = (i / 20) * Math.PI * 2 + seeded(i, 21) * 0.5;
    const dir = new THREE.Vector3(Math.cos(ang) * (0.6 + seeded(i, 23) * 1.4), 0.5 + seeded(i, 25) * 1.6, Math.sin(ang) * (0.6 + seeded(i, 27) * 1.4));
    group.add(mesh);
    dustPuffs.push({ mesh, mat, dir, spd: 0.65 + seeded(i, 29) * 1.1 });
  }

  // Persistent burning flame tongues + embers + rising dark smoke column
  const flames: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; ox: number; oz: number }> = [];
  const coneGeo = new THREE.ConeGeometry(0.45, 1.5, 7);
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#FF7A1A" : "#FFD166",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(coneGeo, mat);
    group.add(mesh);
    flames.push({
      mesh,
      mat,
      phase: seeded(i, 41) * Math.PI * 2,
      ox: (seeded(i, 43) - 0.5) * 1.4,
      oz: (seeded(i, 47) - 0.5) * 1.2,
    });
  }

  const smokeColumn: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; phase: number; ox: number; oz: number }> = [];
  for (let i = 0; i < 14; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? "#242120" : "#3E362E",
      roughness: 1.0,
      metalness: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    group.add(mesh);
    smokeColumn.push({
      mesh,
      mat,
      phase: i / 14,
      ox: (seeded(i, 51) - 0.5) * 1.0,
      oz: (seeded(i, 53) - 0.5) * 1.0,
    });
  }

  const embers: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; ox: number; oz: number }> = [];
  const emberGeo = new THREE.OctahedronGeometry(0.06, 0);
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? "#FFF3B0" : "#FF6B1A",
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
    const dt = (frame - impactStart) / 30; // seconds since impact

    // Scorch crater mark
    scorchDisc.visible = postImpact;
    if (postImpact) {
      scorchDisc.position.set(ix, iy + 0.04, iz);
      scorchMat.opacity = clamp(dt * 3, 0, 0.85);
    }

    // Impact fireball (0..2.2s)
    const burstEnv = postImpact && dt < 2.2 ? Math.pow(1 - dt / 2.2, 1.4) : 0;
    shockRing.visible = postImpact && dt < 0.9;
    if (shockRing.visible) {
      const ru = dt / 0.9;
      shockRing.position.set(ix, iy + 0.14, iz);
      shockRing.scale.setScalar(0.5 + ru * 7.5);
      ringMat.opacity = (1 - ru) * 0.85;
    }

    for (let i = 0; i < fireballCores.length; i++) {
      const f = fireballCores[i];
      f.mesh.visible = burstEnv > 0.01;
      if (!f.mesh.visible) continue;
      const spread = Math.pow(dt, 0.65) * 2.2 * f.spd;
      f.mesh.position.set(ix + f.dir.x * spread, iy + 0.35 + f.dir.y * spread, iz + f.dir.z * spread);
      const rad = (0.45 + Math.sin(clamp(dt * 3.5, 0, Math.PI)) * 1.15) * (i === 0 ? 1.45 : 0.85);
      f.mesh.scale.setScalar(Math.max(0.05, rad));
      f.mat.opacity = burstEnv * 0.92;
    }

    // Thick black/brown dust cloud (mitti) (0..3.8s)
    const dustEnv = postImpact && dt < 3.8 ? Math.sin(clamp(dt / 0.35, 0, 1) * (Math.PI * 0.5)) * (1 - clamp((dt - 0.8) / 3.0, 0, 1)) : 0;
    for (let i = 0; i < dustPuffs.length; i++) {
      const d = dustPuffs[i];
      d.mesh.visible = dustEnv > 0.01;
      if (!d.mesh.visible) continue;
      const spread = Math.pow(dt, 0.72) * 2.4 * d.spd;
      d.mesh.position.set(ix + d.dir.x * spread, iy + 0.4 + d.dir.y * spread * 1.15, iz + d.dir.z * spread);
      const rad = 0.65 + dt * 0.72;
      d.mesh.scale.setScalar(rad);
      d.mat.opacity = dustEnv * 0.78;
    }

    // Continuous burning flames, embers & rising smoke column (frame >= 630 through end)
    const fireVisible = postImpact;
    const tSec = frame / 30;
    explosionLight.intensity = !postImpact ? 0 : dt < 0.8 ? 14 * (1 - dt / 0.8) + 2.5 : 2.2 + 0.8 * Math.sin(tSec * 14);
    explosionLight.position.set(ix, iy + 1.6, iz);

    for (const fl of flames) {
      fl.mesh.visible = fireVisible;
      if (!fireVisible) continue;
      const pulse = 0.7 + 0.35 * Math.sin(tSec * 13 + fl.phase);
      fl.mesh.position.set(ix + fl.ox, iy + 0.52 * pulse, iz + fl.oz);
      fl.mesh.scale.set(0.65 + 0.2 * pulse, 0.85 * pulse + 0.25, 0.65 + 0.2 * pulse);
      fl.mesh.rotation.z = Math.sin(tSec * 8 + fl.phase) * 0.22;
      fl.mat.opacity = clamp(dt * 2.2, 0, 0.88);
    }

    for (const sm of smokeColumn) {
      sm.mesh.visible = fireVisible;
      if (!fireVisible) continue;
      const age = (sm.phase + tSec * 0.32) % 1;
      const h = age * 7.8;
      const driftX = age * 1.6 + Math.sin(tSec * 1.4 + sm.phase * 6) * 0.35;
      sm.mesh.position.set(ix + sm.ox + driftX, iy + 0.6 + h, iz + sm.oz - age * 0.7);
      sm.mesh.scale.setScalar(0.55 + age * 1.75);
      sm.mat.opacity = Math.sin(age * Math.PI) * clamp(dt * 1.2, 0, 0.58);
    }

    for (const em of embers) {
      em.mesh.visible = fireVisible;
      if (!fireVisible) continue;
      const age = (em.phase + tSec * 0.55) % 1;
      em.mesh.position.set(
        ix + em.ox + Math.sin(tSec * 5 + em.phase * 10) * 0.55 + age * 0.7,
        iy + 0.3 + age * 5.2,
        iz + em.oz + Math.cos(tSec * 4 + em.phase * 8) * 0.45
      );
      em.mat.opacity = (1 - age) * clamp(dt * 1.5, 0, 0.95);
    }

    // Scene 7 Squad spawn dust poofs
    for (const poof of spawnPoofs) {
      const slot = spawnPoints[poof.slotIdx];
      if (!slot || frame < slot.spawnFrame || frame > slot.spawnFrame + 24) {
        poof.mesh.visible = false;
        continue;
      }
      poof.mesh.visible = true;
      const u = (frame - slot.spawnFrame) / 24;
      const r = 0.25 + u * 1.1;
      poof.mesh.position.set(
        slot.x + Math.cos(poof.ang) * r,
        slot.y + 0.22 + Math.sin(u * Math.PI) * 0.55,
        slot.z + Math.sin(poof.ang) * r
      );
      poof.mesh.scale.setScalar(0.32 + u * 0.42);
      poof.mat.opacity = (1 - u) * 0.72;
    }
  };

  const dispose = () => {
    scorchGeo.dispose();
    scorchMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    sphereGeo.dispose();
    coneGeo.dispose();
    emberGeo.dispose();
    for (const f of fireballCores) f.mat.dispose();
    for (const d of dustPuffs) d.mat.dispose();
    for (const fl of flames) fl.mat.dispose();
    for (const sm of smokeColumn) sm.mat.dispose();
    for (const em of embers) em.mat.dispose();
    for (const p of spawnPoofs) p.mat.dispose();
  };

  return { group, explosionLight, update, dispose };
}
