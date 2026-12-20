// High-performance procedural VFX for Day3IndiaKiFauj:
// - 54-unit No-Man's-Land drifting dust & smoke strip
// - Atmospheric floating battlefield embers/dust particles
// - Rafale afterburner/tricolor smoke contrails
import * as THREE from "three";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeSmokeTex(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0.0, inner);
  g.addColorStop(0.45, mid);
  g.addColorStop(0.85, outer);
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Day3FxHandle {
  group: THREE.Group;
  update: (frame: number, rafalePositions: ReadonlyArray<(f: number) => THREE.Vector3 | null>) => void;
  dispose: () => void;
}

export function createDay3Fx(): Day3FxHandle {
  const group = new THREE.Group();
  group.name = "Day3BattlefieldFX";

  const smokeTex = makeSmokeTex("rgba(186,164,132,0.58)", "rgba(138,118,94,0.34)", "rgba(92,78,64,0)");
  const darkSmokeTex = makeSmokeTex("rgba(72,62,56,0.55)", "rgba(48,40,38,0.32)", "rgba(28,22,22,0)");

  // 1. No-Man's-Land smoke & dust haze bank (64 wide soft sprites spanning X=-135..+135, Z=-22..+18)
  const trenchSmoke: Array<{
    sprite: THREE.Sprite;
    baseX: number;
    baseY: number;
    baseZ: number;
    scale: number;
    speed: number;
    phase: number;
  }> = [];

  const smokeMatLight = new THREE.SpriteMaterial({
    map: smokeTex,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const smokeMatDark = new THREE.SpriteMaterial({
    map: darkSmokeTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  for (let i = 0; i < 64; i++) {
    const bx = -132 + (i / 63) * 264 + (seeded(i, 3) - 0.5) * 6;
    const bz = -20 + seeded(i, 7) * 38;
    const by = 1.6 + seeded(i, 11) * 2.8;
    const mat = i % 3 === 0 ? smokeMatDark : smokeMatLight;
    const sprite = new THREE.Sprite(mat);
    const sc = 12 + seeded(i, 17) * 14;
    sprite.position.set(bx, by, bz);
    sprite.scale.set(sc * 1.45, sc * 0.72, 1);
    group.add(sprite);
    trenchSmoke.push({
      sprite,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      scale: sc,
      speed: 0.35 + seeded(i, 23) * 0.45,
      phase: seeded(i, 29) * Math.PI * 2,
    });
  }

  // 2. Drifting battlefield dust particles across the dividing line (Instanced points for ultra-fast rendering)
  const PARTICLE_COUNT = 650;
  const pPositions = new Float32Array(PARTICLE_COUNT * 3);
  const pSeeds = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const px = (seeded(i, 31) - 0.5) * 270;
    const py = 0.6 + seeded(i, 37) * 26;
    const pz = -45 + seeded(i, 41) * 95;
    pPositions[i * 3 + 0] = px;
    pPositions[i * 3 + 1] = py;
    pPositions[i * 3 + 2] = pz;
    pSeeds[i * 3 + 0] = px;
    pSeeds[i * 3 + 1] = py;
    pSeeds[i * 3 + 2] = pz;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#E8CFA8",
    size: 0.85,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;
  group.add(dustPoints);

  // 3. Rafale contrail plumes (for the 3 flyby jets in Scene 2)
  const contrailTex = makeSmokeTex("rgba(248,250,252,0.75)", "rgba(226,232,240,0.38)", "rgba(200,210,224,0)");
  const jetTrails: Array<Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; age: number }>> = [];
  for (let j = 0; j < 3; j++) {
    const trail: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial; age: number }> = [];
    for (let k = 0; k < 20; k++) {
      const mat = new THREE.SpriteMaterial({
        map: contrailTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      group.add(sprite);
      trail.push({ sprite, mat, age: k * 1.3 });
    }
    jetTrails.push(trail);
  }

  const update = (frame: number, rafalePositions: ReadonlyArray<(f: number) => THREE.Vector3 | null>) => {
    const t = frame / 30;

    // Gentle wind drift across No-Man's-Land smoke strip
    for (let i = 0; i < trenchSmoke.length; i++) {
      const ts = trenchSmoke[i];
      const driftX = Math.sin(t * ts.speed + ts.phase) * 3.8 + t * 0.45;
      const wrappedX = ((ts.baseX + driftX + 140) % 280) - 140;
      ts.sprite.position.set(
        wrappedX,
        ts.baseY + Math.sin(t * 0.8 + ts.phase) * 0.45,
        ts.baseZ + Math.cos(t * 0.5 + ts.phase) * 1.4
      );
    }

    // Drifting dust particles
    const posAttr = dustGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const bx = pSeeds[i * 3 + 0];
      const by = pSeeds[i * 3 + 1];
      const bz = pSeeds[i * 3 + 2];
      const dx = ((bx + t * (2.2 + (i % 5) * 0.4) + 135) % 270) - 135;
      const dy = by + Math.sin(t * 1.2 + i * 0.3) * 0.65;
      const dz = bz + Math.cos(t * 0.7 + i * 0.2) * 0.9;
      posAttr.setXYZ(i, dx, dy, dz);
    }
    posAttr.needsUpdate = true;

    // Rafale jet trails
    for (let j = 0; j < jetTrails.length; j++) {
      const posFn = rafalePositions[j];
      const trail = jetTrails[j];
      for (let k = 0; k < trail.length; k++) {
        const pt = trail[k];
        const pos = posFn ? posFn(frame - pt.age) : null;
        if (!pos) {
          pt.mat.opacity = 0;
          continue;
        }
        const ageNorm = k / trail.length;
        pt.sprite.position.set(pos.x, pos.y + ageNorm * 0.35, pos.z + ageNorm * 1.6);
        pt.sprite.scale.setScalar(1.2 + ageNorm * 4.8);
        pt.mat.opacity = (1 - ageNorm) * 0.48 * clamp(1 - ageNorm * 0.8, 0, 1);
      }
    }
  };

  const dispose = () => {
    smokeTex.dispose();
    darkSmokeTex.dispose();
    contrailTex.dispose();
    smokeMatLight.dispose();
    smokeMatDark.dispose();
    dustGeo.dispose();
    dustMat.dispose();
    for (const trail of jetTrails) {
      for (const pt of trail) pt.mat.dispose();
    }
  };

  return { group, update, dispose };
}
