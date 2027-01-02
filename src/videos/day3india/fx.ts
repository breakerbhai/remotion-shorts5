// Procedural 3D VFX for Day3IndiaKiFauj:
// - Tread dust puffs for all 6 enemy tanks
// - Contrail ribbons for the 5-jet enemy fighter formation
// - Launch flash & exhaust plume puffs for existing BrahMos / Agni-5 missile action (Scene 4)
import * as THREE from "three";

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

export interface Day3FxHandle {
  group: THREE.Group;
  update: (
    frame: number,
    enemyJetPosFns: ReadonlyArray<(f: number) => THREE.Vector3 | null>,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>,
    missileExhaustPositions?: ReadonlyArray<THREE.Vector3 | null>
  ) => void;
  dispose: () => void;
}

export function createDay3Fx(tankCount: number, jetCount: number): Day3FxHandle {
  const group = new THREE.Group();
  group.name = "Day3RedAlertVFX";

  const mittiTex = makeSoftSmokeTexture(
    "rgba(196,172,134,0.72)",
    "rgba(156,134,102,0.40)",
    "rgba(120,102,78,0)"
  );
  const contrailTex = makeSoftSmokeTexture(
    "rgba(245,248,252,0.82)",
    "rgba(218,226,236,0.44)",
    "rgba(200,210,224,0)"
  );
  const flashTex = makeSoftSmokeTexture(
    "rgba(255,250,210,0.96)",
    "rgba(255,152,32,0.72)",
    "rgba(220,56,18,0)"
  );

  const tankDust: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number; tankIdx: number }> = [];
  for (let tIdx = 0; tIdx < tankCount; tIdx++) {
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mittiTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      tankDust.push({ sprite, mat, phase: i / 6, tankIdx: tIdx });
    }
  }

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
      trail.push({ sprite, mat, ageFrames: i * 1.5 });
    }
    jetTrails.push(trail);
  }

  // Launch flash & exhaust smoke trail sprites for up to 2 existing missiles (BrahMos + Agni-5)
  const missileFlashes: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial }> = [];
  const missilePlumes: Array<Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number }>> = [];
  for (let m = 0; m < 2; m++) {
    const fMat = new THREE.SpriteMaterial({
      map: flashTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const fSprite = new THREE.Sprite(fMat);
    group.add(fSprite);
    missileFlashes.push({ sprite: fSprite, mat: fMat });

    const plume: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number }> = [];
    for (let i = 0; i < 10; i++) {
      const pMat = new THREE.SpriteMaterial({
        map: contrailTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const pSprite = new THREE.Sprite(pMat);
      group.add(pSprite);
      plume.push({ sprite: pSprite, mat: pMat, phase: i / 10 });
    }
    missilePlumes.push(plume);
  }

  const update = (
    frame: number,
    enemyJetPosFns: ReadonlyArray<(f: number) => THREE.Vector3 | null>,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>,
    missileExhaustPositions?: ReadonlyArray<THREE.Vector3 | null>
  ) => {
    // Active during Scene 1, Scene 2 enemy force, and Scene 5 storm threat
    const dustActive = frame < 280 || (frame >= 570 && frame < 720);
    for (let i = 0; i < tankDust.length; i++) {
      const td = tankDust[i];
      const pos = enemyTankDustPositions[td.tankIdx];
      if (!pos || !dustActive) {
        td.mat.opacity = 0;
        continue;
      }
      const cycle = (frame / 32 + td.phase) % 1;
      td.sprite.position.set(
        pos.x + (i % 2 === 0 ? -1.0 : 1.0) + Math.sin(i * 2.1) * 0.35,
        pos.y + 0.25 + cycle * 1.15,
        pos.z - 1.4 - cycle * 1.3
      );
      td.sprite.scale.setScalar(0.75 + cycle * 1.45);
      td.mat.opacity = Math.sin(cycle * Math.PI) * 0.44 * clamp(1, 0, 1);
    }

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
          pos.x + (seeded(i, 61 + j) - 0.5) * 0.22 * ageNorm,
          pos.y + (seeded(i, 63 + j) - 0.5) * 0.16 * ageNorm + ageNorm * 0.18,
          pos.z + (seeded(i, 65 + j) - 0.5) * 0.22 * ageNorm
        );
        jt.sprite.scale.setScalar(0.4 + ageNorm * 1.5);
        jt.mat.opacity = (1 - ageNorm) * 0.45;
      }
    }

    for (let m = 0; m < 2; m++) {
      const mp = missileExhaustPositions?.[m] ?? null;
      const mf = missileFlashes[m];
      const plume = missilePlumes[m];
      if (!mp) {
        mf.mat.opacity = 0;
        for (const p of plume) p.mat.opacity = 0;
        continue;
      }
      const flicker = 0.78 + 0.22 * Math.sin(frame * 1.4 + m * 2.1);
      mf.sprite.position.set(mp.x, mp.y - 0.65, mp.z);
      mf.sprite.scale.setScalar(2.6 * flicker);
      mf.mat.opacity = 0.85 * flicker;

      for (let i = 0; i < plume.length; i++) {
        const p = plume[i];
        const cycle = (frame / 18 + p.phase) % 1;
        p.sprite.position.set(
          mp.x + (seeded(i, 81 + m) - 0.5) * 0.55 * cycle,
          Math.max(0.2, mp.y - 0.8 - cycle * 3.8),
          mp.z + (seeded(i, 83 + m) - 0.5) * 0.55 * cycle
        );
        p.sprite.scale.setScalar(0.85 + cycle * 2.4);
        p.mat.opacity = (1 - cycle) * 0.62;
      }
    }
  };

  const dispose = () => {
    mittiTex.dispose();
    contrailTex.dispose();
    flashTex.dispose();
    for (const td of tankDust) td.mat.dispose();
    for (const tr of jetTrails) {
      for (const jt of tr) jt.mat.dispose();
    }
    for (const mf of missileFlashes) mf.mat.dispose();
    for (const pl of missilePlumes) {
      for (const p of pl) p.mat.dispose();
    }
  };

  return { group, update, dispose };
}
