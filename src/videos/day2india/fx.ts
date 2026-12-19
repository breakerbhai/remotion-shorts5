// Procedural 3D VFX for Day2IndiaKiFauj ("Red Alert at the Border"):
// - Enemy tank tread dust puffs & enemy jet afterburner contrails (Scene 1-2)
// - Defence wall warning sparks / dust haze (Scene 4)
// - Command Centre launchpad lock energy shimmer (Scene 5)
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

export interface Day2FxHandle {
  group: THREE.Group;
  update: (
    frame: number,
    jet1PosFn: (f: number) => THREE.Vector3 | null,
    jet2PosFn: (f: number) => THREE.Vector3 | null,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>
  ) => void;
  dispose: () => void;
}

export function createDay2Fx(): Day2FxHandle {
  const group = new THREE.Group();
  group.name = "Day2RedAlertVFX";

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

  const tankDust: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number; tankIdx: number }> = [];
  for (let tIdx = 0; tIdx < 2; tIdx++) {
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mittiTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      tankDust.push({ sprite, mat, phase: i / 8, tankIdx: tIdx });
    }
  }

  const makeJetTrail = () => {
    const trail: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; ageFrames: number }> = [];
    for (let i = 0; i < 24; i++) {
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
    return trail;
  };

  const jet1Trail = makeJetTrail();
  const jet2Trail = makeJetTrail();

  const update = (
    frame: number,
    jet1PosFn: (f: number) => THREE.Vector3 | null,
    jet2PosFn: (f: number) => THREE.Vector3 | null,
    enemyTankDustPositions: ReadonlyArray<THREE.Vector3>
  ) => {
    // 1. Enemy tank tread dust puffs (Scene 1 & Scene 2)
    for (let i = 0; i < tankDust.length; i++) {
      const td = tankDust[i];
      const pos = enemyTankDustPositions[td.tankIdx];
      if (!pos || frame > 445) {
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
      td.mat.opacity = Math.sin(cycle * Math.PI) * 0.48 * clamp((445 - frame) / 30, 0, 1);
    }

    // 2. Enemy fighter jet contrails
    const updateTrail = (
      trail: typeof jet1Trail,
      posFn: (f: number) => THREE.Vector3 | null,
      salt: number
    ) => {
      for (let i = 0; i < trail.length; i++) {
        const jt = trail[i];
        const pos = posFn(frame - jt.ageFrames);
        if (!pos) {
          jt.mat.opacity = 0;
          continue;
        }
        const ageNorm = i / trail.length;
        jt.sprite.position.set(
          pos.x + (seeded(i, salt) - 0.5) * 0.22 * ageNorm,
          pos.y + (seeded(i, salt + 2) - 0.5) * 0.16 * ageNorm + ageNorm * 0.18,
          pos.z + (seeded(i, salt + 4) - 0.5) * 0.22 * ageNorm
        );
        jt.sprite.scale.setScalar(0.42 + ageNorm * 1.65);
        jt.mat.opacity = (1 - ageNorm) * 0.5;
      }
    };

    updateTrail(jet1Trail, jet1PosFn, 61);
    updateTrail(jet2Trail, jet2PosFn, 83);
  };

  const dispose = () => {
    mittiTex.dispose();
    contrailTex.dispose();
    for (const td of tankDust) td.mat.dispose();
    for (const jt of jet1Trail) jt.mat.dispose();
    for (const jt of jet2Trail) jt.mat.dispose();
  };

  return { group, update, dispose };
}
