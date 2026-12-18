// Procedural 3D VFX for Day2IndiaKiFauj:
// - Squad spawn mitti dust-poof bursts for Scene 4
// - Tank tread dust puffs as the Battle Tank rolls in during Scene 3
// - Fighter Jet contrail / afterburner smoke trail in Scene 5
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
    spawnPoints: ReadonlyArray<{ x: number; y: number; z: number; spawnFrame: number }>,
    jetPosFn: (frame: number) => THREE.Vector3 | null,
    tankDustPos: THREE.Vector3 | null
  ) => void;
  dispose: () => void;
}

export function createDay2Fx(): Day2FxHandle {
  const group = new THREE.Group();
  group.name = "Day2BattlefieldVFX";

  const mittiTex = makeSoftSmokeTexture(
    "rgba(196,172,134,0.75)",
    "rgba(156,134,102,0.45)",
    "rgba(120,102,78,0)"
  );
  const contrailTex = makeSoftSmokeTexture(
    "rgba(245,248,252,0.82)",
    "rgba(218,226,236,0.46)",
    "rgba(200,210,224,0)"
  );

  // Squad spawn dust-poof puffs (5 puffs per squadmate)
  const spawnPoofs: Array<{
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    slotIdx: number;
    ang: number;
    spd: number;
  }> = [];
  for (let s = 0; s < 14; s++) {
    for (let k = 0; k < 4; k++) {
      const mat = new THREE.SpriteMaterial({
        map: mittiTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      spawnPoofs.push({
        sprite,
        mat,
        slotIdx: s,
        ang: (k / 4) * Math.PI * 2 + seeded(s * 5 + k, 11) * 0.6,
        spd: 0.45 + seeded(s * 5 + k, 13) * 0.45,
      });
    }
  }

  // Tank roll-in tread dust sprites
  const tankDust: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; phase: number }> = [];
  for (let i = 0; i < 10; i++) {
    const mat = new THREE.SpriteMaterial({
      map: mittiTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    tankDust.push({ sprite, mat, phase: i / 10 });
  }

  // Fighter jet afterburner smoke trail (36 trailing puffs sampled behind jet flight path)
  const jetTrail: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; ageFrames: number }> = [];
  for (let i = 0; i < 36; i++) {
    const mat = new THREE.SpriteMaterial({
      map: contrailTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    jetTrail.push({ sprite, mat, ageFrames: i * 1.4 });
  }

  const update = (
    frame: number,
    spawnPoints: ReadonlyArray<{ x: number; y: number; z: number; spawnFrame: number }>,
    jetPosFn: (f: number) => THREE.Vector3 | null,
    tankDustPos: THREE.Vector3 | null
  ) => {
    // 1. Squad spawn dust poofs
    for (const sp of spawnPoofs) {
      const pt = spawnPoints[sp.slotIdx];
      if (!pt) {
        sp.mat.opacity = 0;
        continue;
      }
      const dt = frame - pt.spawnFrame;
      if (dt < 0 || dt > 24) {
        sp.mat.opacity = 0;
        continue;
      }
      const u = dt / 24;
      const r = 0.25 + u * sp.spd * 1.2;
      sp.sprite.position.set(
        pt.x + Math.cos(sp.ang) * r,
        pt.y + 0.18 + u * 0.65,
        pt.z + Math.sin(sp.ang) * r
      );
      sp.sprite.scale.setScalar(0.55 + u * 1.05);
      sp.mat.opacity = Math.sin(u * Math.PI) * 0.65;
    }

    // 2. Tank tread dust while rolling in (frames 735..900)
    for (let i = 0; i < tankDust.length; i++) {
      const td = tankDust[i];
      if (!tankDustPos || frame < 735 || frame > 915) {
        td.mat.opacity = 0;
        continue;
      }
      const cycle = ((frame - 735) / 36 + td.phase) % 1;
      td.sprite.position.set(
        tankDustPos.x + (i % 2 === 0 ? -1.1 : 1.1) + Math.sin(i * 2.1) * 0.4,
        tankDustPos.y + 0.25 + cycle * 1.2,
        tankDustPos.z + 1.5 + cycle * 1.4
      );
      td.sprite.scale.setScalar(0.8 + cycle * 1.6);
      td.mat.opacity = Math.sin(cycle * Math.PI) * 0.45 * clamp((915 - frame) / 40, 0, 1);
    }

    // 3. Fighter Jet smoke / contrail puffs behind the flying jet
    for (let i = 0; i < jetTrail.length; i++) {
      const jt = jetTrail[i];
      const sampleFrame = frame - jt.ageFrames;
      const pos = jetPosFn(sampleFrame);
      if (!pos) {
        jt.mat.opacity = 0;
        continue;
      }
      const ageNorm = i / jetTrail.length;
      jt.sprite.position.set(
        pos.x + (seeded(i, 61) - 0.5) * 0.25 * ageNorm,
        pos.y + (seeded(i, 63) - 0.5) * 0.18 * ageNorm + ageNorm * 0.22,
        pos.z + (seeded(i, 67) - 0.5) * 0.25 * ageNorm
      );
      jt.sprite.scale.setScalar(0.45 + ageNorm * 1.85);
      jt.mat.opacity = (1 - ageNorm) * 0.52;
    }
  };

  const dispose = () => {
    mittiTex.dispose();
    contrailTex.dispose();
    for (const sp of spawnPoofs) sp.mat.dispose();
    for (const td of tankDust) td.mat.dispose();
    for (const jt of jetTrail) jt.mat.dispose();
  };

  return { group, update, dispose };
}
