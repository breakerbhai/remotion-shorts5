// DAY 13 MEGA BATTLE — STRICT-CAP REALISTIC PARTICLE, ATMOSPHERE & SKY SYSTEMS
// - Impact Sparks: InstancedMesh stretched boxes (0.08 x 0.08 x 0.45), gravity -9.8 m/s^2, fade 22-34f
// - Smoke Plumes: semi-transparent billboards (opacity <= 0.26), upward drift +1.8..+3.2 m/s, fade 55-80f
// - Ground Shockwave Dust Ring: flat torus (height <= 0.9m), r=0.5->18m (or 48m depot), opacity = 0.38*(1-t)^1.8
// - Pressurized Silo Steam: radial XZ puffs (y < 2.2m), #dce6f0, opacity <= 0.28, fade 35f
// - Soft additive searchlights ONLY (opacity <= 0.11)
// - dustIntensity = 0 everywhere!

import * as THREE from "three";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function makeSoftDiscTexture(kind: "smoke" | "steam" | "flash" | "plasma"): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 122);
  if (kind === "smoke") {
    g.addColorStop(0.0, "rgba(44, 48, 56, 0.72)");
    g.addColorStop(0.55, "rgba(30, 34, 40, 0.34)");
    g.addColorStop(1.0, "rgba(14, 16, 20, 0.0)");
  } else if (kind === "steam") {
    g.addColorStop(0.0, "rgba(220, 230, 240, 0.72)");
    g.addColorStop(0.52, "rgba(200, 214, 228, 0.32)");
    g.addColorStop(1.0, "rgba(160, 178, 198, 0.0)");
  } else if (kind === "plasma") {
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.32, "rgba(255, 174, 66, 0.9)");
    g.addColorStop(0.7, "rgba(255, 69, 0, 0.35)");
    g.addColorStop(1.0, "rgba(80, 12, 0, 0.0)");
  } else {
    g.addColorStop(0.0, "rgba(255, 248, 220, 0.95)");
    g.addColorStop(0.45, "rgba(255, 150, 48, 0.6)");
    g.addColorStop(1.0, "rgba(120, 32, 0, 0.0)");
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ============================================================================
// 1. DYNAMIC SKY GRADIENT DOME + STARS (Act 1-2 Dusk -> Act 3-5 Tactical Night)
// ============================================================================
export function createDynamicSkyDome(): { mesh: THREE.Mesh; stars: THREE.Points; update: (zenithHex: string, horizonHex: string, starOpacity: number) => void; dispose: () => void } {
  const uniforms = {
    uZenith: { value: new THREE.Color("#0e1726") },
    uHorizon: { value: new THREE.Color("#3b241d") },
  };
  const geo = new THREE.SphereGeometry(320, 32, 20);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uZenith; uniform vec3 uHorizon; varying vec3 vPos;
      void main(){
        float h = clamp(normalize(vPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.58));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);

  // Subtle starfield revealed during Deep Night (Act 3-5)
  const starPositions = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) {
    const th = seeded(i, 1) * Math.PI * 2;
    const ph = 0.2 + seeded(i, 2) * (Math.PI * 0.45);
    const r = 290;
    starPositions[i * 3] = Math.cos(th) * Math.cos(ph) * r;
    starPositions[i * 3 + 1] = Math.sin(ph) * r;
    starPositions[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const sMat = new THREE.PointsMaterial({ color: "#dbeafe", size: 1.15, transparent: true, opacity: 0.2, depthWrite: false });
  const stars = new THREE.Points(sGeo, sMat);

  return {
    mesh,
    stars,
    update: (zenithHex, horizonHex, starOpacity) => {
      uniforms.uZenith.value.set(zenithHex);
      uniforms.uHorizon.value.set(horizonHex);
      sMat.opacity = clamp(starOpacity, 0, 0.85);
    },
    dispose: () => { geo.dispose(); mat.dispose(); sGeo.dispose(); sMat.dispose(); },
  };
}

// ============================================================================
// 2. SOFT ADDITIVE VOLUMETRIC SEARCHLIGHTS (STRICTLY opacity <= 0.11)
// ============================================================================
export function createSoftSearchlights(): { group: THREE.Group; update: (f: number, intensity: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const geo = new THREE.ConeGeometry(3.8, 56, 14, 1, true); geo.translate(0, 28, 0);
  const mat = new THREE.MeshBasicMaterial({ color: "#dceeff", transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const pivots: Array<{ p: THREE.Group; ph: number; spd: number }> = [];
  for (const [x, z, ph, spd] of [[-26, -34, 0.2, 0.65], [-8, -46, 1.4, 0.72], [10, -44, 2.3, 0.6], [24, -42, 3.6, 0.78]] as const) {
    const p = new THREE.Group(); p.position.set(x, 0.5, z);
    const beam = new THREE.Mesh(geo, mat); beam.rotation.x = 0.28; p.add(beam); group.add(p); pivots.push({ p, ph, spd });
  }
  return {
    group,
    update: (f, intensity) => {
      mat.opacity = clamp(0.11 * intensity, 0, 0.11); // STRICT CAP <= 0.11
      const t = f / 30;
      pivots.forEach(({ p, ph, spd }) => { p.rotation.y = Math.sin(t * spd + ph) * 0.52; p.rotation.z = Math.cos(t * spd * 0.6 + ph) * 0.18; });
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}

// ============================================================================
// 3. INSTANCED IMPACT SPARKS (0.08 x 0.08 x 0.45, gravity -9.8, radial 18-38 m/s)
// ============================================================================
export interface SparkBurstEvent {
  frame: number;
  pos: [number, number, number];
  count: number;
  lifeFrames?: number;
  speedMult?: number;
}

export function createInstancedSparkSystem(maxSparks = 220): {
  mesh: THREE.InstancedMesh;
  update: (frame: number, events: SparkBurstEvent[]) => void;
  dispose: () => void;
} {
  const geo = new THREE.BoxGeometry(0.08, 0.08, 0.45);
  const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, mat, maxSparks);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const cStart = new THREE.Color("#ffae42");
  const cEnd = new THREE.Color("#ff4500");
  const cTmp = new THREE.Color();
  const vDir = new THREE.Vector3();

  return {
    mesh,
    update: (frame, events) => {
      let idx = 0;
      for (let e = 0; e < events.length && idx < maxSparks; e++) {
        const ev = events[e];
        const life = ev.lifeFrames ?? 28; // 22..34 frames
        const age = frame - ev.frame;
        if (age < 0 || age > life) continue;
        const dt = age / 30;
        const u = age / life;
        for (let k = 0; k < ev.count && idx < maxSparks; k++) {
          const salt = e * 100 + k;
          const th = seeded(salt, 1) * Math.PI * 2;
          const ph = (seeded(salt, 2) - 0.15) * Math.PI * 0.78;
          const spd = lerp(18, 38, seeded(salt, 3)) * (ev.speedMult ?? 1.0);
          vDir.set(Math.cos(th) * Math.cos(ph), Math.abs(Math.sin(ph)) * 0.85 + 0.15, Math.sin(th) * Math.cos(ph)).normalize();
          const vx = vDir.x * spd; const vy = vDir.y * spd; const vz = vDir.z * spd;
          const px = ev.pos[0] + vx * dt;
          const py = Math.max(0.05, ev.pos[1] + vy * dt - 4.9 * dt * dt); // gravity -9.8 m/s^2
          const pz = ev.pos[2] + vz * dt;
          dummy.position.set(px, py, pz);
          dummy.lookAt(px + vx, py + vy - 9.8 * dt, pz + vz);
          const sc = Math.max(0.05, (1 - u) * 1.15);
          dummy.scale.set(sc, sc, sc * 1.25);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          cTmp.copy(cStart).lerp(cEnd, u);
          mesh.setColorAt(idx, cTmp);
          idx++;
        }
      }
      // Hide unused instances cleanly
      dummy.scale.setScalar(0);
      dummy.position.set(0, -50, 0);
      dummy.updateMatrix();
      for (; idx < maxSparks; idx++) {
        mesh.setMatrixAt(idx, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}

// ============================================================================
// 4. THIN GROUND SHOCKWAVE RING (height <= 0.9m, opacity = 0.38*(1-t)^1.8)
// ============================================================================
export function createShockwaveRing(maxRadius = 18, colorHex = "#dce6f0"): { mesh: THREE.Mesh; update: (age: number, duration?: number) => void; dispose: () => void } {
  const geo = new THREE.TorusGeometry(1.0, 0.08, 8, 48);
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.38, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  return {
    mesh,
    update: (age, duration = 28) => {
      const show = age >= 0 && age <= duration;
      mesh.visible = show;
      if (!show) return;
      const t = clamp(age / duration, 0, 1);
      const r = lerp(0.5, maxRadius, Math.pow(t, 0.72));
      mesh.scale.set(r, Math.min(0.9, 0.35 + t * 0.4), r); // height strictly <= 0.9m!
      mat.opacity = 0.38 * Math.pow(1 - t, 1.8);
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}

// ============================================================================
// 5. THIN SMOKE BILLBOARDS (opacity <= 0.26) & PRESSURIZED SILO STEAM (y < 2.2m)
// ============================================================================
export function createExplosionCluster(
  parent: THREE.Object3D,
  pos: [number, number, number],
  smokeTex: THREE.CanvasTexture,
  flashTex: THREE.CanvasTexture,
  scaleMul = 1.0,
  persistentSmoke = false
): { update: (age: number, camPos: [number, number, number]) => void; group: THREE.Group } {
  const group = new THREE.Group(); group.position.set(...pos);
  const fGeo = new THREE.PlaneGeometry(3.2 * scaleMul, 3.2 * scaleMul);
  const fMat = new THREE.MeshBasicMaterial({ map: flashTex, transparent: true, opacity: 0.94, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const flash = new THREE.Mesh(fGeo, fMat); group.add(flash);

  const sGeo = new THREE.PlaneGeometry(2.6 * scaleMul, 2.6 * scaleMul);
  const sMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }); // <= 0.26!
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const m = new THREE.Mesh(sGeo, sMat); group.add(m); return { m, ph: i / 5, ang: i * 1.35 };
  });
  parent.add(group);
  return {
    group,
    update: (age, camPos) => {
      const show = age >= 0 && (persistentSmoke || age < 80);
      group.visible = show;
      if (!show) return;
      flash.visible = age < 14;
      if (flash.visible) {
        const fu = age / 14;
        flash.scale.setScalar(0.6 + fu * 2.4);
        fMat.opacity = 0.94 * (1 - fu);
        flash.lookAt(camPos[0], camPos[1], camPos[2]);
      }
      puffs.forEach((p) => {
        const t = persistentSmoke ? ((age * 0.015 + p.ph) % 1) : clamp(age / 75, 0, 1);
        const dt = t * 2.5;
        const rad = 0.4 + t * 2.2 * scaleMul;
        p.m.position.set(Math.cos(p.ang) * rad, 0.4 + dt * (1.8 + p.ph * 1.4), Math.sin(p.ang) * rad);
        p.m.scale.setScalar(lerp(1.0, 2.6, t));
        p.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
      sMat.opacity = persistentSmoke ? 0.22 : 0.24 * (1 - clamp((age - 25) / 50, 0, 1));
    },
  };
}

export function createSiloSteamRing(steamTex: THREE.CanvasTexture, count = 16): { group: THREE.Group; update: (f: number, active: boolean, camPos: [number, number, number]) => void; dispose: () => void } {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(2.4, 1.5);
  const mat = new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }); // <= 0.28!
  const puffs = Array.from({ length: count }, (_, i) => {
    const m = new THREE.Mesh(geo, mat); group.add(m); return { m, a: (i / count) * Math.PI * 2, ph: i / count };
  });
  return {
    group,
    update: (f, active, camPos) => {
      group.visible = active;
      if (!active) return;
      puffs.forEach((p) => {
        const cyc = (f * 0.03 + p.ph) % 1; // ~35 frames cycle
        const spd = 7 + (p.ph * 5); // 7..12 m/s radial outward
        const r = 1.6 + cyc * spd * 0.9;
        p.m.position.set(Math.cos(p.a) * r, Math.min(2.1, 0.35 + cyc * 1.4), Math.sin(p.a) * r); // strictly y < 2.2m!
        p.m.scale.setScalar(0.6 + cyc * 1.3);
        p.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
      mat.opacity = 0.26 * (0.7 + 0.3 * Math.sin(f * 0.1));
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}

// ============================================================================
// 6. AGNI-5 DEPOT DETONATION PLASMA DOME (Shot 13: r = 0.5 -> 28m over 22 frames)
// ============================================================================
export function createPlasmaDome(): { mesh: THREE.Mesh; update: (age: number) => void; dispose: () => void } {
  const geo = new THREE.SphereGeometry(1.0, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: "#fff8dc", transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  const cWhite = new THREE.Color("#ffffff");
  const cOrange = new THREE.Color("#ff6d1f");
  return {
    mesh,
    update: (age) => {
      const show = age >= 0 && age < 26;
      mesh.visible = show;
      if (!show) return;
      const t = clamp(age / 22, 0, 1);
      const r = lerp(0.5, 28, Math.pow(t, 0.65));
      mesh.scale.setScalar(r);
      mat.color.copy(cWhite).lerp(cOrange, clamp(t * 1.3, 0, 1));
      mat.opacity = 0.92 * Math.pow(1 - t, 1.4);
    },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
}
