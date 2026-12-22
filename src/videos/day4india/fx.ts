// Procedural 3D VFX for Day4IndiaKiFauj:
// - Scene 1 Missile Strike Fireball, Shockwave Ring, Debris Sparks & Smoke Plume behind Hero
// - Tread dust puffs for front enemy tanks
// - Contrail ribbons for the 10-jet enemy fighter squadron
import * as THREE from "three";
import { MISSILE_IMPACT_FRAME, MISSILE_STRIKE_END } from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeSoftSmokeTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0.0, inner);
  g.addColorStop(0.4, mid);
  g.addColorStop(0.8, outer);
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Day4FxHandle {
  group: THREE.Group;
  update: (
    frame: number,
    enemyJetPosFns: ReadonlyArray<(f: number) => THREE.Vector3 | null>,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>
  ) => void;
  dispose: () => void;
}

export function createDay4Fx(tankCount: number, jetCount: number): Day4FxHandle {
  const group = new THREE.Group();
  group.name = "Day4BattlefieldVFX";

  const mittiTex = makeSoftSmokeTexture(
    "rgba(196,172,134,0.72)",
    "rgba(156,134,102,0.40)",
    "rgba(120,102,78,0)"
  );
  const contrailTex = makeSoftSmokeTexture(
    "rgba(245,248,252,0.85)",
    "rgba(218,226,236,0.45)",
    "rgba(200,210,224,0)"
  );
  const fireTex = makeSoftSmokeTexture(
    "rgba(255,248,185,1.0)",
    "rgba(255,107,26,0.85)",
    "rgba(180,30,10,0)"
  );
  const blastSmokeTex = makeSoftSmokeTexture(
    "rgba(32,28,26,0.92)",
    "rgba(64,56,52,0.62)",
    "rgba(40,36,34,0)"
  );

  // 1. Missile Strike Fireball, Shockwave Ring, Embers & Smoke Column behind Hero
  const blastGroup = new THREE.Group();
  blastGroup.position.set(MISSILE_STRIKE_END[0], MISSILE_STRIKE_END[1], MISSILE_STRIKE_END[2]);
  blastGroup.visible = false;
  group.add(blastGroup);

  const blastLight = new THREE.PointLight("#FF7A1A", 0, 28, 1.4);
  blastLight.position.set(0, 2.2, 0.5);
  blastGroup.add(blastLight);

  const coreGeo = new THREE.SphereGeometry(1, 18, 14);
  const coreMat = new THREE.MeshBasicMaterial({
    color: "#FFF7CC",
    transparent: true,
    opacity: 0.95,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  blastGroup.add(coreMesh);

  const ringGeo = new THREE.RingGeometry(0.65, 1.0, 36);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#FDBA74",
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  shockRing.position.y = 0.14;
  blastGroup.add(shockRing);

  const fireSprites: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; vx: number; vy: number; vz: number }> = [];
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.SpriteMaterial({
      map: fireTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    blastGroup.add(sprite);
    const ang = (i / 16) * Math.PI * 2 + seeded(i, 3) * 0.4;
    const spd = 1.6 + seeded(i, 5) * 3.4;
    fireSprites.push({
      sprite,
      mat,
      vx: Math.cos(ang) * spd,
      vy: 2.2 + seeded(i, 7) * 5.2,
      vz: Math.sin(ang) * spd,
    });
  }

  const smokeSprites: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; vx: number; vy: number; vz: number; sc: number }> = [];
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.SpriteMaterial({
      map: blastSmokeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    blastGroup.add(sprite);
    const ang = (i / 18) * Math.PI * 2 + seeded(i, 11) * 0.5;
    const spd = 0.8 + seeded(i, 13) * 2.2;
    smokeSprites.push({
      sprite,
      mat,
      vx: Math.cos(ang) * spd,
      vy: 2.8 + seeded(i, 15) * 4.4,
      vz: Math.sin(ang) * spd,
      sc: 2.4 + seeded(i, 19) * 2.6,
    });
  }

  // 2. Tank Tread Dust
  const tankDust: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number; tankIdx: number }> = [];
  for (let tIdx = 0; tIdx < tankCount; tIdx++) {
    for (let i = 0; i < 5; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mittiTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      tankDust.push({ sprite, mat, phase: i / 5, tankIdx: tIdx });
    }
  }

  // 3. Fighter Jet Contrails
  const jetTrails: Array<Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; ageFrames: number }>> = [];
  for (let j = 0; j < jetCount; j++) {
    const trail: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; ageFrames: number }> = [];
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.SpriteMaterial({
        map: contrailTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      trail.push({ sprite, mat, ageFrames: i * 1.4 });
    }
    jetTrails.push(trail);
  }

  const update = (
    frame: number,
    enemyJetPosFns: ReadonlyArray<(f: number) => THREE.Vector3 | null>,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>
  ) => {
    // Update Scene 1 Explosion (frames 106..190 @ 24fps)
    if (frame >= MISSILE_IMPACT_FRAME && frame < 190) {
      blastGroup.visible = true;
      const dt = (frame - MISSILE_IMPACT_FRAME) / 24; // seconds since impact
      const flashU = clamp(1 - dt / 0.45, 0, 1);
      blastLight.intensity = flashU * 14.0;
      coreMesh.visible = flashU > 0.02;
      coreMesh.scale.setScalar(0.6 + (1 - flashU) * 3.6);
      coreMat.opacity = flashU * 0.95;

      const ringU = clamp(dt / 0.75, 0, 1);
      shockRing.visible = ringU < 0.98;
      shockRing.scale.setScalar(0.8 + ringU * 9.5);
      ringMat.opacity = (1 - ringU) * 0.85;

      for (const fs of fireSprites) {
        const life = clamp(1 - dt / 1.15, 0, 1);
        fs.sprite.position.set(fs.vx * dt, 0.5 + fs.vy * dt - 1.8 * dt * dt, fs.vz * dt);
        fs.sprite.scale.setScalar(1.6 + dt * 3.4);
        fs.mat.opacity = life * 0.92;
      }

      for (const ss of smokeSprites) {
        const life = clamp(1 - dt / 2.8, 0, 1);
        const rise = Math.pow(dt, 0.75);
        ss.sprite.position.set(ss.vx * rise, 0.8 + ss.vy * rise, ss.vz * rise);
        ss.sprite.scale.setScalar(ss.sc * (0.7 + rise * 1.4));
        ss.mat.opacity = life * 0.78;
      }
    } else {
      blastGroup.visible = false;
    }

    // Tank dust active during enemy pans (S2, S4, S6 @ 24fps)
    const dustActive = (frame >= 140 && frame < 368) || (frame >= 620 && frame < 872) || (frame >= 1100 && frame < 1236);
    for (let i = 0; i < tankDust.length; i++) {
      const td = tankDust[i];
      const pos = enemyTankDustPositions[td.tankIdx];
      if (!pos || !dustActive) {
        td.mat.opacity = 0;
        continue;
      }
      const cycle = (frame / 26 + td.phase) % 1;
      td.sprite.position.set(
        pos.x + (i % 2 === 0 ? -1.0 : 1.0) + Math.sin(i * 2.1) * 0.35,
        pos.y + 0.25 + cycle * 1.15,
        pos.z - 1.4 - cycle * 1.3
      );
      td.sprite.scale.setScalar(0.75 + cycle * 1.45);
      td.mat.opacity = Math.sin(cycle * Math.PI) * 0.42;
    }

    // Enemy Jet Contrails
    for (let j = 0; j < jetTrails.length; j++) {
      const trail = jetTrails[j];
      const posFn = enemyJetPosFns[j];
      if (!posFn) continue;
      for (let i = 0; i < trail.length; i++) {
        const jt = trail[i];
        const pos = posFn(frame - jt.ageFrames);
        if (!pos) {
          jt.mat.opacity = 0;
          continue;
        }
        const ageNorm = i / trail.length;
        jt.sprite.position.set(
          pos.x + (seeded(i, 61 + j) - 0.5) * 0.24 * ageNorm,
          pos.y + (seeded(i, 63 + j) - 0.5) * 0.16 * ageNorm + ageNorm * 0.2,
          pos.z + (seeded(i, 65 + j) - 0.5) * 0.24 * ageNorm
        );
        jt.sprite.scale.setScalar(0.95 + ageNorm * 2.45);
        jt.mat.opacity = (1 - ageNorm) * 0.62;
      }
    }
  };

  const dispose = () => {
    mittiTex.dispose();
    contrailTex.dispose();
    fireTex.dispose();
    blastSmokeTex.dispose();
    coreGeo.dispose();
    coreMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    for (const fs of fireSprites) fs.mat.dispose();
    for (const ss of smokeSprites) ss.mat.dispose();
    for (const td of tankDust) td.mat.dispose();
    for (const tr of jetTrails) {
      for (const jt of tr) jt.mat.dispose();
    }
  };

  return { group, update, dispose };
}
