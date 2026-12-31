// DAY 13 MEGA BATTLE — STRICT-CAP REALISTIC PARTICLE, CRATER, FIRE, ATMOSPHERE & SKY SYSTEMS
// - Impact Sparks: InstancedMesh stretched boxes (0.08 x 0.08 x 0.45), gravity -9.8 m/s^2, fade 22-34f
// - Smoke Plumes: semi-transparent billboards (opacity <= 0.26), upward drift +1.8..+3.2 m/s, fade 55-80f
// - Persistent Blast Craters: depressed charcoal bowl (#111214), fading #ff4500 ember cracks (90f), permanent!
// - Persistent Vehicle/Structure Fire & Smoke: oscillating orange flames + thin dark smoke (opacity <= 0.26)
// - Ground Shockwave Dust Ring: flat torus (height <= 0.9m), r=0.5->18m (or 48m depot), opacity = 0.38*(1-t)^1.8
// - Pressurized Silo Steam: radial XZ puffs (y < 2.2m), #dce6f0, opacity <= 0.28, fade 35f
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
// 1. INSTANCED IMPACT SPARKS (0.08 x 0.08 x 0.45, gravity -9.8, radial 18-38 m/s)
// ============================================================================
export interface SparkBurstEvent {
  frame: number;
  pos: [number, number, number];
  count: number;
  lifeFrames?: number;
  speedMult?: number;
  colorStart?: string;
  colorEnd?: string;
}

export function createInstancedSparkSystem(maxSparks = 280): {
  mesh: THREE.InstancedMesh;
  update: (frame: number, events: SparkBurstEvent[]) => void;
  dispose: () => void;
} {
  const geo = new THREE.BoxGeometry(0.08, 0.08, 0.45);
  const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, mat, maxSparks);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const cDefaultStart = new THREE.Color("#ffae42");
  const cDefaultEnd = new THREE.Color("#ff4500");
  const cStart = new THREE.Color();
  const cEnd = new THREE.Color();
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
        if (ev.colorStart) cStart.set(ev.colorStart); else cStart.copy(cDefaultStart);
        if (ev.colorEnd) cEnd.set(ev.colorEnd); else cEnd.copy(cDefaultEnd);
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
// 6. AGNI-5 DEPOT DETONATION FIREBALL DOME (Shot 13: crisp orange-white, NO flat white wash)
// ============================================================================
export function createPlasmaDome(): { mesh: THREE.Group; update: (age: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const outerGeo = new THREE.SphereGeometry(1.0, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const outerMat = new THREE.MeshBasicMaterial({ color: "#dc2626", transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const outer = new THREE.Mesh(outerGeo, outerMat);

  const midGeo = new THREE.SphereGeometry(0.76, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const midMat = new THREE.MeshBasicMaterial({ color: "#ff7a18", transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const mid = new THREE.Mesh(midGeo, midMat);

  const coreGeo = new THREE.SphereGeometry(0.45, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const coreMat = new THREE.MeshBasicMaterial({ color: "#fff5cc", transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending });
  const core = new THREE.Mesh(coreGeo, coreMat);

  group.add(outer, mid, core);
  group.visible = false;

  return {
    mesh: group,
    update: (age) => {
      const show = age >= 0 && age < 75;
      group.visible = show;
      if (!show) return;
      const t = clamp(age / 60, 0, 1);
      const r = lerp(1.0, 27, Math.pow(t, 0.56));
      group.scale.setScalar(r);
      outerMat.opacity = 0.78 * Math.pow(1 - t, 1.25);
      midMat.opacity = 0.88 * Math.pow(1 - t, 1.45);
      coreMat.opacity = 0.96 * Math.pow(1 - clamp(t * 1.45, 0, 1), 1.55);
    },
    dispose: () => {
      outerGeo.dispose(); outerMat.dispose(); midGeo.dispose(); midMat.dispose(); coreGeo.dispose(); coreMat.dispose();
    },
  };
}

// ============================================================================
// 7. PROCEDURAL TEXTURES: SOFT TWILIGHT SKY, GUNMETAL RADAR, DARK CONCRETE
// ============================================================================
export function makeSoftTwilightSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#0b1326");
  grad.addColorStop(0.28, "#152544");
  grad.addColorStop(0.48, "#22385e");
  grad.addColorStop(0.64, "#3b4c6c");
  grad.addColorStop(0.76, "#6a5158");
  grad.addColorStop(0.86, "#ae6b42");
  grad.addColorStop(0.95, "#dc9350");
  grad.addColorStop(1.0, "#503f3a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Ultra-subtle faint stars (no harsh snow-like white dots!)
  for (let i = 0; i < 65; i++) {
    const sx = seeded(i, 11) * 1024;
    const sy = seeded(i, 12) * 185;
    const sr = 0.35 + seeded(i, 13) * 0.45;
    const alpha = (1 - sy / 200) * (0.08 + seeded(i, 14) * 0.14);
    ctx.fillStyle = `rgba(218, 228, 245, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  const dawnGlow = ctx.createRadialGradient(512, 435, 30, 512, 435, 420);
  dawnGlow.addColorStop(0.0, "rgba(255, 194, 120, 0.34)");
  dawnGlow.addColorStop(0.5, "rgba(235, 120, 62, 0.15)");
  dawnGlow.addColorStop(1.0, "rgba(20, 30, 50, 0.0)");
  ctx.fillStyle = dawnGlow;
  ctx.fillRect(0, 220, 1024, 292);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeGunmetalRadarGridTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3b4656";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#1b2330";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 2;
  for (let r = 48; r <= 240; r += 48) {
    ctx.beginPath(); ctx.arc(256, 256, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(256, 256); ctx.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeDarkConcreteBunkerTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2b3038";
  ctx.fillRect(0, 0, 512, 512);
  // Subtle concrete panel seams & weathered grime
  for (let i = 0; i < 650; i++) {
    const px = seeded(i, 31) * 512;
    const py = seeded(i, 32) * 512;
    const w = 6 + seeded(i, 33) * 24;
    const h = 4 + seeded(i, 34) * 18;
    const tone = seeded(i, 35) > 0.5 ? "rgba(62, 68, 78, 0.28)" : "rgba(18, 21, 26, 0.34)";
    ctx.fillStyle = tone;
    ctx.fillRect(px, py, w, h);
  }
  ctx.strokeStyle = "#16191e";
  ctx.lineWidth = 4;
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  // Form-tie rivet holes
  ctx.fillStyle = "#121518";
  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 64) {
      ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Subtle vertical rain/soot streaks
  for (let s = 0; s < 18; s++) {
    const sx = seeded(s, 41) * 512;
    const g = ctx.createLinearGradient(sx, 0, sx, 180 + seeded(s, 42) * 220);
    g.addColorStop(0, "rgba(10, 12, 15, 0.55)");
    g.addColorStop(1, "rgba(10, 12, 15, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(sx, 0, 8 + seeded(s, 43) * 14, 340);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// ============================================================================
// 8. PERSISTENT BLAST CRATER, SCORCHED EARTH & FADING EMBER CRACKS
// ============================================================================
export interface BlastImpactZone {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;      // crater radius (4-6m Iran/arty, 16-22m Agni-5)
  impactFrame: number;
}

export function makeScorchDecalTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);
  const g = ctx.createRadialGradient(256, 256, 24, 256, 256, 248);
  g.addColorStop(0.0, "rgba(10, 11, 13, 0.98)");
  g.addColorStop(0.55, "rgba(17, 18, 20, 0.92)");
  g.addColorStop(0.78, "rgba(28, 26, 24, 0.65)");
  g.addColorStop(1.0, "rgba(20, 18, 16, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // Radial soot/blast rays
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + seeded(i, 51) * 0.14;
    const len = 165 + seeded(i, 52) * 85;
    ctx.strokeStyle = `rgba(12, 12, 14, ${(0.35 + seeded(i, 53) * 0.45).toFixed(2)})`;
    ctx.lineWidth = 8 + seeded(i, 54) * 14;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60);
    ctx.lineTo(256 + Math.cos(a) * len, 256 + Math.sin(a) * len);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeEmberCracksTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);
  const g = ctx.createRadialGradient(256, 256, 12, 256, 256, 190);
  g.addColorStop(0.0, "rgba(255, 110, 30, 0.85)");
  g.addColorStop(0.45, "rgba(255, 69, 0, 0.55)");
  g.addColorStop(1.0, "rgba(180, 20, 0, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Jagged glowing fracture cracks radiating from blast floor
  for (let i = 0; i < 16; i++) {
    let a = (i / 16) * Math.PI * 2 + seeded(i, 61) * 0.25;
    let cx = 256 + Math.cos(a) * 28;
    let cy = 256 + Math.sin(a) * 28;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 190, 90, 0.95)" : "rgba(255, 69, 0, 0.9)";
    ctx.lineWidth = 3 + seeded(i, 62) * 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      a += (seeded(i * 10 + s, 63) - 0.5) * 0.45;
      cx += Math.cos(a) * (24 + seeded(i * 10 + s, 64) * 20);
      cy += Math.sin(a) * (24 + seeded(i * 10 + s, 65) * 20);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface BlastCraterHandle {
  group: THREE.Group;
  zone: BlastImpactZone;
  update: (frame: number) => void;
  dispose: () => void;
}

export function createBlastCrater(
  zone: BlastImpactZone,
  scorchTex: THREE.CanvasTexture,
  emberTex: THREE.CanvasTexture
): BlastCraterHandle {
  const group = new THREE.Group();
  group.name = `BlastCrater_${zone.id}`;
  group.position.set(zone.x, zone.y, zone.z);

  const r = zone.radius;
  const rimH = Math.min(0.62, Math.max(0.24, r * 0.04));

  // Permanent dark scorched ash apron decal flush on ground
  const apronGeo = new THREE.CircleGeometry(r * 1.24, 36);
  apronGeo.rotateX(-Math.PI / 2);
  const apronMat = new THREE.MeshStandardMaterial({
    map: scorchTex,
    color: "#111214",
    roughness: 0.96,
    metalness: 0.05,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.position.y = 0.06;

  // 3D depressed charcoal crater bowl + raised scorched rim mound
  const profile = [
    new THREE.Vector2(0.0, -0.02),
    new THREE.Vector2(r * 0.36, 0.02),
    new THREE.Vector2(r * 0.58, rimH * 0.42),
    new THREE.Vector2(r * 0.76, rimH),
    new THREE.Vector2(r * 0.92, rimH * 0.45),
    new THREE.Vector2(r * 1.06, 0.03),
  ];
  const bowlGeo = new THREE.LatheGeometry(profile, 32);
  const bowlMat = new THREE.MeshStandardMaterial({
    color: "#111214",
    roughness: 0.96,
    metalness: 0.05,
  });
  const bowl = new THREE.Mesh(bowlGeo, bowlMat);
  bowl.receiveShadow = true;

  // Inner subtle charred crater ring rim
  const rimGeo = new THREE.TorusGeometry(r * 0.74, Math.max(0.08, r * 0.022), 8, 36);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({ color: "#191b1f", roughness: 0.96, metalness: 0.05 });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = rimH * 0.88;

  // Glowing ember cracks (#ff4500) fading cleanly over 90 frames after impact
  const emberGeo = new THREE.PlaneGeometry(r * 1.9, r * 1.9);
  emberGeo.rotateX(-Math.PI / 2);
  const emberMat = new THREE.MeshBasicMaterial({
    map: emberTex,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ember = new THREE.Mesh(emberGeo, emberMat);
  ember.position.y = rimH * 0.25 + 0.12;

  group.add(apron, bowl, rim, ember);
  group.visible = false;

  return {
    group,
    zone,
    update: (frame) => {
      const age = frame - zone.impactFrame;
      // PERMANENTLY visible for the rest of the video after impact!
      group.visible = age >= 0;
      if (age < 0) return;
      const emberFade = age <= 90 ? Math.pow(1 - age / 90, 1.35) : 0;
      ember.visible = emberFade > 0.01;
      if (ember.visible) {
        emberMat.opacity = 0.92 * emberFade * (0.85 + 0.15 * Math.sin(frame * 0.28 + zone.x));
      }
    },
    dispose: () => {
      apronGeo.dispose(); apronMat.dispose(); bowlGeo.dispose(); bowlMat.dispose();
      rimGeo.dispose(); rimMat.dispose(); emberGeo.dispose(); emberMat.dispose();
    },
  };
}

// ============================================================================
// 9. PERSISTENT BURNING FIRE FLAMES & THIN DARK SMOKE (opacity <= 0.26)
// ============================================================================
export interface PersistentFireHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createPersistentFireSmoke(
  pos: [number, number, number],
  smokeTex: THREE.CanvasTexture,
  startFrame: number,
  scaleMul = 1.0
): PersistentFireHandle {
  const group = new THREE.Group();
  group.position.set(...pos);

  const outerGeo = new THREE.ConeGeometry(0.9 * scaleMul, 2.8 * scaleMul, 10);
  outerGeo.translate(0, 1.4 * scaleMul, 0);
  const outerMat = new THREE.MeshBasicMaterial({
    color: "#ff4500",
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const midGeo = new THREE.ConeGeometry(0.58 * scaleMul, 2.0 * scaleMul, 8);
  midGeo.translate(0, 1.0 * scaleMul, 0);
  const midMat = new THREE.MeshBasicMaterial({
    color: "#ff9a1f",
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreGeo = new THREE.ConeGeometry(0.32 * scaleMul, 1.25 * scaleMul, 8);
  coreGeo.translate(0, 0.62 * scaleMul, 0);
  const coreMat = new THREE.MeshBasicMaterial({
    color: "#fff3b0",
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameGroup = new THREE.Group();
  const f1 = new THREE.Mesh(outerGeo, outerMat);
  const f2 = new THREE.Mesh(midGeo, midMat); f2.position.set(0.22 * scaleMul, 0, -0.15 * scaleMul);
  const f3 = new THREE.Mesh(coreGeo, coreMat); f3.position.set(-0.14 * scaleMul, 0, 0.1 * scaleMul);
  flameGroup.add(f1, f2, f3);
  group.add(flameGroup);

  const sGeo = new THREE.PlaneGeometry(2.5 * scaleMul, 2.5 * scaleMul);
  const sMat = new THREE.MeshBasicMaterial({
    map: smokeTex,
    transparent: true,
    opacity: 0.25, // strictly <= 0.28!
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const puffs = Array.from({ length: 5 }, (_, i) => {
    const m = new THREE.Mesh(sGeo, sMat);
    group.add(m);
    return { m, ph: i / 5, ang: i * 1.37 };
  });

  group.visible = false;
  return {
    group,
    update: (frame, camPos) => {
      const age = frame - startFrame;
      group.visible = age >= 0;
      if (age < 0) return;
      const flick = 0.86 + 0.24 * Math.sin(frame * 0.41 + pos[0] * 1.7);
      const flick2 = 0.82 + 0.28 * Math.sin(frame * 0.57 + pos[2] * 1.3);
      f1.scale.set(0.92 + 0.08 * flick2, flick, 0.92 + 0.08 * flick);
      f2.scale.set(0.9 + 0.1 * flick, flick2, 0.9 + 0.1 * flick2);
      f3.scale.setScalar(0.88 + 0.2 * flick2);
      flameGroup.rotation.y = Math.sin(frame * 0.18 + pos[0]) * 0.4;

      puffs.forEach((p) => {
        const cyc = (age * 0.016 + p.ph) % 1;
        p.m.position.set(
          Math.cos(p.ang + cyc * 0.8) * (0.4 + cyc * 1.8) * scaleMul,
          (1.2 + cyc * 6.8) * scaleMul,
          Math.sin(p.ang + cyc * 0.8) * (0.4 + cyc * 1.8) * scaleMul
        );
        p.m.scale.setScalar(lerp(0.85, 2.35, cyc));
        p.m.lookAt(camPos[0], camPos[1], camPos[2]);
      });
    },
    dispose: () => {
      outerGeo.dispose(); outerMat.dispose(); midGeo.dispose(); midMat.dispose();
      coreGeo.dispose(); coreMat.dispose(); sGeo.dispose(); sMat.dispose();
    },
  };
}

// ============================================================================
// 10. ENEMY RADAR RED SPARK ARCS (crackling electric bolts on blinded dish)
// ============================================================================
export function createRadarArcs(pos: [number, number, number]): {
  group: THREE.Group;
  update: (frame: number, active: boolean) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.position.set(...pos);
  const boltMat = new THREE.LineBasicMaterial({ color: "#ff2222", transparent: true, opacity: 0.95 });
  const bolts: THREE.Line[] = [];
  const geos: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 4; b++) {
    const arr = new Float32Array(7 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const ln = new THREE.Line(geo, boltMat);
    group.add(ln);
    bolts.push(ln);
    geos.push(geo);
  }
  const light = new THREE.PointLight("#ff2222", 0, 14, 1.5);
  light.position.set(0, 0.8, 0.8);
  group.add(light);

  group.visible = false;
  return {
    group,
    update: (frame, active) => {
      group.visible = active;
      if (!active) { light.intensity = 0; return; }
      const pulse = (Math.sin(frame * 0.85) > 0.1 || Math.cos(frame * 1.37) > 0.25);
      light.intensity = pulse ? 8.5 : 2.5;
      bolts.forEach((ln, bi) => {
        const showBolt = Math.sin(frame * (0.9 + bi * 0.31) + bi * 2.1) > -0.2;
        ln.visible = showBolt;
        if (!showBolt) return;
        const attr = geos[bi].getAttribute("position") as THREE.BufferAttribute;
        const baseA = (bi / 4) * Math.PI * 2 + frame * 0.08;
        for (let i = 0; i < 7; i++) {
          const u = i / 6;
          const r = lerp(0.3, 1.9, u);
          const jitter = Math.sin(frame * 3.7 + bi * 17 + i * 9.3) * 0.42;
          attr.setXYZ(
            i,
            Math.cos(baseA) * r + jitter,
            0.2 + Math.sin(u * Math.PI) * 1.2 + Math.cos(frame * 2.9 + i * 5) * 0.3,
            Math.sin(baseA) * r + jitter * 0.8
          );
        }
        attr.needsUpdate = true;
      });
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      boltMat.dispose();
    },
  };
}

// ============================================================================
// 11. DETERMINISTIC SOLDIER BLAST KNOCKBACK PHYSICS (18-32 m/s out, 12-20 m/s up)
// ============================================================================
export interface SoldierBlastState {
  visible: boolean;
  hit: boolean;
  blastId: string | null;
  x: number;
  y: number;
  z: number;
  spinX: number;
  spinZ: number;
  scaleFactor: number;
}

export function computeSoldierBlastState(
  p: { x: number; y: number; z: number; scale: number },
  idx: number,
  frame: number,
  blasts: readonly BlastImpactZone[]
): SoldierBlastState {
  let hitBlast: BlastImpactZone | null = null;
  let minHitFrame = Infinity;
  for (let i = 0; i < blasts.length; i++) {
    const b = blasts[i];
    const d = Math.hypot(p.x - b.x, p.z - b.z);
    if (d <= b.radius && b.impactFrame < minHitFrame) {
      minHitFrame = b.impactFrame;
      hitBlast = b;
    }
  }
  if (!hitBlast || frame < hitBlast.impactFrame) {
    return { visible: true, hit: false, blastId: null, x: p.x, y: p.y, z: p.z, spinX: 0, spinZ: 0, scaleFactor: p.scale };
  }

  const dt = (frame - hitBlast.impactFrame) / 30;
  if (dt > 1.85) {
    return { visible: false, hit: true, blastId: hitBlast.id, x: p.x, y: p.y - 50, z: p.z, spinX: 0, spinZ: 0, scaleFactor: 0 };
  }

  let rx = p.x - hitBlast.x;
  let rz = p.z - hitBlast.z;
  const dist = Math.hypot(rx, rz);
  if (dist < 0.01) {
    const a = seeded(idx, 88) * Math.PI * 2;
    rx = Math.cos(a);
    rz = Math.sin(a);
  } else {
    rx /= dist;
    rz /= dist;
  }
  const hSpd = lerp(18, 32, seeded(idx, 91));
  const vSpd = lerp(12, 20, seeded(idx, 92));
  const nx = p.x + rx * hSpd * dt;
  const ny = p.y + vSpd * dt - 4.9 * dt * dt;
  const nz = p.z + rz * hSpd * dt;
  if (ny < p.y - 2.0) {
    return { visible: false, hit: true, blastId: hitBlast.id, x: nx, y: ny, z: nz, spinX: 0, spinZ: 0, scaleFactor: 0 };
  }
  const spinRate = lerp(7, 13, seeded(idx, 93)) * (idx % 2 === 0 ? 1 : -1);
  const fade = dt > 1.25 ? Math.max(0, 1 - (dt - 1.25) / 0.6) : 1.0;
  return {
    visible: fade > 0.02,
    hit: true,
    blastId: hitBlast.id,
    x: nx,
    y: ny,
    z: nz,
    spinX: dt * spinRate,
    spinZ: dt * spinRate * 0.72,
    scaleFactor: p.scale * fade,
  };
}
