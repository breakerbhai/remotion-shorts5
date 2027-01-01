// DAY 14 INDIA KI FAUJ — MICRO-PHYSICS, ZERO-CUBE PARTICLES & PERSISTENT IMPACT STATE
// STRICT RULE: ZERO square/cube/box particles anywhere in air!
// Every particle uses spherical, teardrop/cone streak, thin circular ash flake, or soft radial sprite textures.

import * as THREE from "three";
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";
import { getBattlefieldGroundHeight } from "../../kit/military";
import type { ImpactEvent } from "./timeline";

const FX = STYLE_LOCK.fxPalette;
const HP = STYLE_LOCK.hudPalette;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// Procedural soft radial textures (strictly smooth circular alpha falloff)
export function makeMicroFxTextures(): {
  smoke: THREE.CanvasTexture;
  fire: THREE.CanvasTexture;
  flash: THREE.CanvasTexture;
  ember: THREE.CanvasTexture;
  ash: THREE.CanvasTexture;
  crater: THREE.CanvasTexture;
  plasma: THREE.CanvasTexture;
  haze: THREE.CanvasTexture;
  dispose: () => void;
} {
  const mk = (size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    draw(c.getContext("2d")!, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  const smoke = mk(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 8, s / 2, s / 2, s * 0.48);
    g.addColorStop(0.0, "rgba(28, 30, 35, 0.88)");
    g.addColorStop(0.45, "rgba(38, 40, 46, 0.52)");
    g.addColorStop(0.78, "rgba(20, 22, 26, 0.16)");
    g.addColorStop(1.0, "rgba(10, 11, 14, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const fire = mk(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 6, s / 2, s / 2, s * 0.48);
    g.addColorStop(0.0, "rgba(255, 250, 220, 0.98)");
    g.addColorStop(0.28, "rgba(255, 168, 48, 0.88)");
    g.addColorStop(0.62, "rgba(234, 68, 12, 0.45)");
    g.addColorStop(1.0, "rgba(60, 16, 6, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const flash = mk(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * 0.49);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.35, "rgba(255, 238, 180, 0.72)");
    g.addColorStop(0.7, "rgba(255, 150, 60, 0.18)");
    g.addColorStop(1.0, "rgba(255, 120, 20, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const ember = mk(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s * 0.46);
    g.addColorStop(0.0, "rgba(255, 245, 200, 1.0)");
    g.addColorStop(0.38, "rgba(255, 124, 24, 0.85)");
    g.addColorStop(1.0, "rgba(200, 40, 0, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const ash = mk(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * 0.46);
    g.addColorStop(0.0, "rgba(92, 96, 102, 0.9)");
    g.addColorStop(0.65, "rgba(52, 54, 60, 0.52)");
    g.addColorStop(1.0, "rgba(20, 22, 26, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  // Layered scorched terrain crater decal (earthy blast apron + warm charcoal ash + ember veins — NO flat black disc!)
  const crater = mk(512, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);

    // Wide dusty scorch ejecta apron blending naturally into arid ground
    const apron = ctx.createRadialGradient(cx, cy, s * 0.06, cx, cy, s * 0.49);
    apron.addColorStop(0.0, "rgba(38, 28, 22, 0.88)");
    apron.addColorStop(0.28, "rgba(56, 42, 30, 0.72)");
    apron.addColorStop(0.55, "rgba(92, 72, 50, 0.38)");
    apron.addColorStop(0.82, "rgba(116, 94, 68, 0.14)");
    apron.addColorStop(1.0, "rgba(116, 94, 68, 0.0)");
    ctx.fillStyle = apron;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.49, 0, Math.PI * 2);
    ctx.fill();

    // Irregular radial blast rays (dust ejecta streaks)
    for (let r = 0; r < 18; r++) {
      const a = (r / 18) * Math.PI * 2 + seeded(r, 41) * 0.25;
      const len = s * (0.28 + seeded(r, 43) * 0.19);
      const rg = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      rg.addColorStop(0, "rgba(44, 34, 26, 0.55)");
      rg.addColorStop(1, "rgba(68, 52, 38, 0.0)");
      ctx.strokeStyle = rg;
      ctx.lineWidth = 8 + seeded(r, 47) * 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * s * 0.06, cy + Math.sin(a) * s * 0.06);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }

    // Mottled inner charcoal ash bed with soft radial glow
    const bed = ctx.createRadialGradient(cx, cy, s * 0.02, cx, cy, s * 0.22);
    bed.addColorStop(0.0, "rgba(255, 118, 36, 0.45)");
    bed.addColorStop(0.32, "rgba(46, 32, 24, 0.78)");
    bed.addColorStop(0.85, "rgba(32, 26, 22, 0.52)");
    bed.addColorStop(1.0, "rgba(32, 26, 22, 0.0)");
    ctx.fillStyle = bed;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Branching cracked fissures + glowing ember veins
    for (let f = 0; f < 14; f++) {
      const a = (f / 14) * Math.PI * 2 + seeded(f, 13) * 0.3;
      const len = s * (0.22 + seeded(f, 19) * 0.18);
      ctx.strokeStyle = f % 2 === 0 ? "rgba(255, 102, 24, 0.72)" : "rgba(34, 24, 18, 0.65)";
      ctx.lineWidth = f % 2 === 0 ? 2.6 : 3.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * s * 0.06, cy + Math.sin(a) * s * 0.06);
      let curR = s * 0.06;
      while (curR < len) {
        curR += 22;
        const j = (seeded(f * 31 + curR, 5) - 0.5) * 0.18;
        ctx.lineTo(cx + Math.cos(a + j) * curR, cy + Math.sin(a + j) * curR);
      }
      ctx.stroke();
    }
  });

  const plasma = mk(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 6, s / 2, s / 2, s * 0.48);
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.28, "rgba(110, 244, 255, 0.92)");
    g.addColorStop(0.62, "rgba(34, 180, 255, 0.38)");
    g.addColorStop(1.0, "rgba(0, 60, 140, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const haze = mk(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 12, s / 2, s / 2, s * 0.48);
    g.addColorStop(0.0, "rgba(255, 180, 96, 0.22)");
    g.addColorStop(0.55, "rgba(255, 118, 48, 0.09)");
    g.addColorStop(1.0, "rgba(255, 90, 20, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  return {
    smoke,
    fire,
    flash,
    ember,
    ash,
    crater,
    plasma,
    haze,
    dispose: () => {
      smoke.dispose();
      fire.dispose();
      flash.dispose();
      ember.dispose();
      ash.dispose();
      crater.dispose();
      plasma.dispose();
      haze.dispose();
    },
  };
}

// ============================================================================
// 1. PERSISTENT IMPACT DECALS, CRATER RIMS, COALS & 4-STAGE BLAST LIFECYCLE
// ============================================================================
export interface PersistentBlastHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createPersistentBlastSystem(
  impacts: readonly ImpactEvent[],
  tex: ReturnType<typeof makeMicroFxTextures>
): PersistentBlastHandle {
  const group = new THREE.Group();
  group.name = "PersistentBlastSystem";

  // Teardrop spark streaks (ConeGeometry elongated) — ZERO BoxGeometry!
  const sparkGeo = new THREE.ConeGeometry(0.045, 0.56, 6);
  sparkGeo.rotateX(Math.PI / 2);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const maxSparks = 320;
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, maxSparks);
  sparkMesh.frustumCulled = false;
  group.add(sparkMesh);

  // Irregular curved debris shards (flattened TetrahedronGeometry — NEVER cubes!)
  const shardGeo = new THREE.TetrahedronGeometry(0.18, 0);
  shardGeo.scale(1.6, 0.42, 0.95);
  const shardMat = new THREE.MeshStandardMaterial({
    color: "#2a2826",
    roughness: 0.92,
    metalness: 0.12,
  });
  const maxShards = 120;
  const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, maxShards);
  shardMesh.frustumCulled = false;
  group.add(shardMesh);

  const rimGeo = new THREE.TorusGeometry(1.0, 0.2, 8, 24);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({ color: FX.craterBerm, roughness: 0.96, metalness: 0.04 });

  const shockGeo = new THREE.TorusGeometry(1.0, 0.08, 8, 42);
  shockGeo.rotateX(Math.PI / 2);

  const coalGeo = new THREE.SphereGeometry(0.12, 8, 8);
  const coalMat = new THREE.MeshBasicMaterial({ color: FX.coalGlow, transparent: true, opacity: 0.85 });

  const planeGeo = new THREE.PlaneGeometry(1, 1);

  interface CraterNode {
    imp: ImpactEvent;
    holder: THREE.Group;
    decal: THREE.Mesh;
    rim: THREE.Mesh;
    flash: THREE.Mesh;
    flashMat: THREE.MeshBasicMaterial;
    shock: THREE.Mesh;
    shockMat: THREE.MeshBasicMaterial;
    skirt: THREE.Mesh;
    skirtMat: THREE.MeshBasicMaterial;
    fireballs: THREE.Mesh[];
    fireMat: THREE.MeshBasicMaterial;
    smokePuffs: { m: THREE.Mesh; ph: number; ang: number; rad: number }[];
    smokeMat: THREE.MeshBasicMaterial;
    haze: THREE.Mesh;
    hazeMat: THREE.MeshBasicMaterial;
    coals: THREE.Mesh[];
  }

  const nodes: CraterNode[] = impacts.map((imp, idx) => {
    const holder = new THREE.Group();
    const gy = getBattlefieldGroundHeight(imp.hitPos[0], imp.hitPos[2]);
    holder.position.set(imp.hitPos[0], gy, imp.hitPos[2]);

    // Permanent vitrified crater & fissure decal flush on ground
    const decalMat = new THREE.MeshBasicMaterial({
      map: tex.crater,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const decal = new THREE.Mesh(planeGeo, decalMat);
    decal.rotation.x = -Math.PI / 2;
    decal.rotation.z = seeded(idx, 11) * Math.PI * 2;
    decal.position.y = 0.06;
    decal.scale.setScalar(imp.radius * 2.25);
    holder.add(decal);

    // Permanent charred crater rim berm
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.y = 0.14;
    rim.scale.set(imp.radius * 0.56, 0.72, imp.radius * 0.52);
    holder.add(rim);

    // Stage 1: White-hot flash core (0.00–0.12s)
    const flashMat = new THREE.MeshBasicMaterial({
      map: tex.flash,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const flash = new THREE.Mesh(planeGeo, flashMat);
    flash.position.y = 1.6;
    holder.add(flash);

    // Stage 1: Supersonic shockwave ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: FX.shockwaveLight,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const shock = new THREE.Mesh(shockGeo, shockMat);
    shock.position.y = 0.35;
    holder.add(shock);

    // Stage 1: Ground-hugging dust skirt
    const skirtMat = new THREE.MeshBasicMaterial({
      map: tex.smoke,
      color: FX.dustSkirt,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const skirt = new THREE.Mesh(planeGeo, skirtMat);
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = 0.25;
    holder.add(skirt);

    // Stage 3: Mushrooming fireballs (0.85–3.50s)
    const fireMat = new THREE.MeshBasicMaterial({
      map: tex.fire,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const fireballs = Array.from({ length: 4 }, () => {
      const m = new THREE.Mesh(planeGeo, fireMat);
      holder.add(m);
      return m;
    });

    // Stage 3–4: Persistent dark charcoal smoke column & rising ash curtain
    const smokeMat = new THREE.MeshBasicMaterial({
      map: tex.smoke,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const smokePuffs = Array.from({ length: 7 }, (_, i) => {
      const m = new THREE.Mesh(planeGeo, smokeMat);
      holder.add(m);
      return { m, ph: i / 7, ang: i * 1.15 + idx, rad: 0.55 + seeded(idx * 10 + i, 3) * 1.1 };
    });

    // Stage 4: Lingering thermal shimmer haze
    const hazeMat = new THREE.MeshBasicMaterial({
      map: tex.haze,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const haze = new THREE.Mesh(planeGeo, hazeMat);
    haze.position.y = 2.0;
    holder.add(haze);

    // Stage 4: Glowing ground coals inside crater bowl
    const coals = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + seeded(idx, i) * 0.5;
      const r = imp.radius * (0.14 + seeded(i, idx + 4) * 0.25);
      const m = new THREE.Mesh(coalGeo, coalMat);
      m.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
      m.scale.set(1.0, 0.45, 0.9);
      holder.add(m);
      return m;
    });

    holder.visible = false;
    group.add(holder);
    return { imp, holder, decal, rim, flash, flashMat, shock, shockMat, skirt, skirtMat, fireballs, fireMat, smokePuffs, smokeMat, haze, hazeMat, coals };
  });

  const dummy = new THREE.Object3D();
  const cHot = new THREE.Color(FX.emberHot);
  const cMid = new THREE.Color(FX.emberMid);
  const cCool = new THREE.Color(FX.emberCool);
  const cTmp = new THREE.Color();

  return {
    group,
    update: (frame, camPos) => {
      let sIdx = 0;
      let dIdx = 0;

      for (let nIdx = 0; nIdx < nodes.length; nIdx++) {
        const n = nodes[nIdx];
        const ageF = frame - n.imp.frame;
        if (ageF < 0) {
          n.holder.visible = false;
          continue;
        }
        n.holder.visible = true;
        const sec = ageF / 30;

        // Stage 1: 0.00–0.12s white-hot flash + shockwave + ground-hugging dust skirt
        n.flash.visible = sec < 0.28;
        if (n.flash.visible) {
          const u = clamp(sec / 0.28, 0, 1);
          n.flash.scale.setScalar(lerp(2.6, n.imp.radius * 2.8, Math.pow(u, 0.6)));
          n.flashMat.opacity = 0.96 * Math.pow(1 - u, 1.5);
          n.flash.lookAt(...camPos);
        }

        n.shock.visible = sec < 1.1;
        if (n.shock.visible) {
          const u = clamp(sec / 1.1, 0, 1);
          const rr = lerp(0.8, n.imp.radius * 3.2, Math.pow(u, 0.68));
          n.shock.scale.set(rr, Math.min(0.85, 0.3 + u * 0.45), rr);
          n.shockMat.opacity = 0.48 * Math.pow(1 - u, 1.7);
        }

        n.skirt.visible = sec < 1.6;
        if (n.skirt.visible) {
          const u = clamp(sec / 1.6, 0, 1);
          n.skirt.scale.setScalar(lerp(n.imp.radius * 0.9, n.imp.radius * 4.4, Math.pow(u, 0.65)));
          n.skirtMat.opacity = 0.38 * Math.pow(1 - u, 1.6);
        }

        // Stage 2: 0.12–0.85s ballistic spark streaks + irregular shards (velocity drag + gravity)
        if (sec >= 0.0 && sec <= 1.25) {
          const sparkCount = 34;
          const u = sec / 1.25;
          for (let k = 0; k < sparkCount && sIdx < maxSparks; k++) {
            const salt = nIdx * 200 + k;
            const th = seeded(salt, 1) * Math.PI * 2;
            const ph = 0.18 + seeded(salt, 2) * 1.12;
            const spd = lerp(11, 29, seeded(salt, 3)) * n.imp.intensity;
            const drag = Math.exp(-sec * 1.45);
            const effT = (1 - drag) / 1.45;
            const vx = Math.cos(th) * Math.cos(ph) * spd;
            const vy = Math.sin(ph) * spd;
            const vz = Math.sin(th) * Math.cos(ph) * spd;
            const px = n.imp.hitPos[0] + vx * effT;
            const py = Math.max(0.08, n.imp.hitPos[1] + 0.6 + vy * effT - 4.9 * sec * sec);
            const pz = n.imp.hitPos[2] + vz * effT;
            const cvx = vx * drag;
            const cvy = vy * drag - 9.8 * sec;
            const cvz = vz * drag;
            dummy.position.set(px, py, pz);
            dummy.lookAt(px + cvx, py + cvy, pz + cvz);
            const sc = Math.max(0.08, (1 - u) * 1.35);
            dummy.scale.set(sc, sc, sc * 1.5);
            dummy.updateMatrix();
            sparkMesh.setMatrixAt(sIdx, dummy.matrix);
            cTmp.copy(u < 0.3 ? cHot : cMid).lerp(cCool, u);
            sparkMesh.setColorAt(sIdx, cTmp);
            sIdx++;
          }

          const shardCount = 12;
          for (let k = 0; k < shardCount && dIdx < maxShards; k++) {
            const salt = nIdx * 90 + k + 500;
            const th = seeded(salt, 1) * Math.PI * 2;
            const ph = 0.45 + seeded(salt, 2) * 0.85;
            const spd = lerp(7, 17, seeded(salt, 3)) * n.imp.intensity;
            const px = n.imp.hitPos[0] + Math.cos(th) * Math.cos(ph) * spd * sec;
            const py = Math.max(0.08, n.imp.hitPos[1] + 0.3 + Math.sin(ph) * spd * sec - 4.9 * sec * sec);
            const pz = n.imp.hitPos[2] + Math.sin(th) * Math.cos(ph) * spd * sec;
            dummy.position.set(px, py, pz);
            dummy.rotation.set(sec * (5 + k), sec * (4 + k * 0.7), sec * 3);
            dummy.scale.setScalar(lerp(0.9, 1.35, seeded(salt, 4)));
            dummy.updateMatrix();
            shardMesh.setMatrixAt(dIdx, dummy.matrix);
            dIdx++;
          }
        }

        // Stage 3: 0.08–3.50s mushrooming fireballs
        const showFire = sec < 3.6;
        n.fireMat.opacity = showFire ? 0.84 * Math.pow(1 - clamp(sec / 3.6, 0, 1), 1.45) : 0;
        n.fireballs.forEach((fm, i) => {
          fm.visible = showFire;
          if (!showFire) return;
          const u = clamp(sec / 3.6, 0, 1);
          const ang = i * 1.57 + nIdx;
          const rise = (0.8 + i * 0.65) + u * (5.8 + i * 1.8) * n.imp.intensity;
          fm.position.set(Math.cos(ang) * u * 1.9, rise, Math.sin(ang) * u * 1.9);
          fm.scale.setScalar(lerp(1.8, 5.2, Math.pow(u, 0.7)) * n.imp.intensity);
          fm.lookAt(...camPos);
        });

        // Stage 3–4: Persistent rising charcoal smoke column (stays active forever after impact!)
        const smokeOp = sec < 0.4 ? (sec / 0.4) * 0.48 : 0.42;
        n.smokeMat.opacity = smokeOp;
        n.smokePuffs.forEach((sp) => {
          const cycle = (sec * 0.22 + sp.ph) % 1;
          const driftX = Math.sin(sec * 0.7 + sp.ang) * 1.2 + cycle * 2.8;
          const h = 0.9 + cycle * (13.5 * n.imp.intensity);
          sp.m.position.set(Math.cos(sp.ang) * sp.rad * cycle + driftX, h, Math.sin(sp.ang) * sp.rad * cycle);
          sp.m.scale.setScalar(lerp(2.2, 8.8, cycle) * n.imp.intensity);
          sp.m.lookAt(...camPos);
        });

        // Stage 4: Lingering thermal shimmer haze & pulsing ground coals
        n.hazeMat.opacity = 0.25 + 0.12 * Math.sin(frame * 0.16 + nIdx);
        n.haze.scale.setScalar(n.imp.radius * 1.65);
        n.haze.lookAt(...camPos);

        const coalGlow = 0.55 + 0.35 * Math.sin(frame * 0.22 + nIdx * 1.7);
        n.coals.forEach((cm) => {
          cm.scale.setScalar(0.82 + coalGlow * 0.35);
        });
      }

      // Hide unused instances cleanly
      dummy.scale.setScalar(0);
      dummy.position.set(0, -100, 0);
      dummy.updateMatrix();
      for (; sIdx < maxSparks; sIdx++) sparkMesh.setMatrixAt(sIdx, dummy.matrix);
      for (; dIdx < maxShards; dIdx++) shardMesh.setMatrixAt(dIdx, dummy.matrix);
      sparkMesh.instanceMatrix.needsUpdate = true;
      shardMesh.instanceMatrix.needsUpdate = true;
      if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
    },
    dispose: () => {
      sparkGeo.dispose();
      sparkMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      shockGeo.dispose();
      coalGeo.dispose();
      coalMat.dispose();
      planeGeo.dispose();
      nodes.forEach((n) => {
        (n.decal.material as THREE.Material).dispose();
        n.flashMat.dispose();
        n.shockMat.dispose();
        n.skirtMat.dispose();
        n.fireMat.dispose();
        n.smokeMat.dispose();
        n.hazeMat.dispose();
      });
    },
  };
}

// ============================================================================
// 2. FINE ASH FLAKES, GLOWING EMBERS & VOLUMETRIC BAY MOTES (ZERO CUBES!)
// ============================================================================
export function createDriftingAshField(count = 260): {
  group: THREE.Group;
  update: (frame: number) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geo = new THREE.CircleGeometry(0.065, 7); // thin organic circular ash flake / ember!
  const mat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  group.add(mesh);

  const dummy = new THREE.Object3D();
  const cAsh = new THREE.Color(FX.ashFlake);
  const cEmber = new THREE.Color(FX.emberGlow);
  const cMote = new THREE.Color(FX.moteCyan);

  return {
    group,
    update: (frame) => {
      const t = frame / 30;
      const inBay = frame >= 645 && frame < 903;
      for (let i = 0; i < count; i++) {
        const isEmber = i % 3 === 0;
        const bx = (seeded(i, 1) - 0.5) * (inBay ? 34 : 96);
        const bz = inBay ? 16 + seeded(i, 2) * 34 : -78 + seeded(i, 2) * 128;
        const baseY = seeded(i, 3) * 32;
        // Curl-like turbulent drift + updraft for embers, gentle fall for ash flakes
        const vy = isEmber ? 2.2 + seeded(i, 4) * 1.8 : -0.65 - seeded(i, 4) * 0.45;
        const px = bx + Math.sin(t * 0.9 + i * 0.37) * 2.4 + Math.cos(t * 0.45 + bz * 0.1) * 1.2;
        const pz = bz + Math.cos(t * 0.75 + i * 0.51) * 2.1;
        const py = ((baseY + t * vy) % 34 + 34) % 34 + 0.5;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(t * 1.6 + i, t * 2.1 + i * 0.5, t * 0.9);
        const s = isEmber ? lerp(0.55, 1.35, seeded(i, 5)) : lerp(0.85, 1.9, seeded(i, 6));
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, inBay && isEmber ? cMote : isEmber ? cEmber : cAsh);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

// ============================================================================
// 3. RAYCASTED KAALI-5000 DUAL BEAM DISCHARGE & VAPORIZATION CLOUD (CHUNK 09)
//    Dynamically spans exact barrel aperture -> exact live target coordinates every frame!
// ============================================================================
export function createLaserDischargeFX(
  origin: [number, number, number],
  tex: ReturnType<typeof makeMicroFxTextures>
): {
  group: THREE.Group;
  update: (
    frame: number,
    fireFrame: number,
    vaporFrame: number,
    camPos: [number, number, number],
    liveOrigin: [number, number, number],
    liveTargetA: [number, number, number],
    liveTargetB: [number, number, number]
  ) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const unitUp = new THREE.Vector3(0, 1, 0);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vMid = new THREE.Vector3();
  const vDir = new THREE.Vector3();

  const makeBeam = () => {
    const coreGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.0, 12);
    const haloGeo = new THREE.CylinderGeometry(0.48, 0.72, 1.0, 12);
    const coreMat = new THREE.MeshBasicMaterial({ color: HP.accentWhite, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false });
    const haloMat = new THREE.MeshBasicMaterial({ color: HP.accentLaser, transparent: true, opacity: 0.56, blending: THREE.AdditiveBlending, depthWrite: false });
    const holder = new THREE.Group();
    holder.add(new THREE.Mesh(haloGeo, haloMat), new THREE.Mesh(coreGeo, coreMat));
    group.add(holder);
    return {
      holder,
      coreMat,
      haloMat,
      setEndpoints: (o: [number, number, number], t: [number, number, number]) => {
        vA.set(...o);
        vB.set(...t);
        const len = Math.max(0.01, vA.distanceTo(vB));
        vMid.copy(vA).add(vB).multiplyScalar(0.5);
        vDir.copy(vB).sub(vA).normalize();
        holder.position.copy(vMid);
        holder.quaternion.setFromUnitVectors(unitUp, vDir);
        holder.scale.set(1, len, 1);
      },
      dispose: () => { coreGeo.dispose(); haloGeo.dispose(); coreMat.dispose(); haloMat.dispose(); },
    };
  };

  const beamA = makeBeam();
  const beamB = makeBeam();

  // Hit spark scatter cones at exact vaporization coords (zero cubes!)
  const sparkGeo = new THREE.ConeGeometry(0.06, 0.72, 6);
  sparkGeo.rotateX(Math.PI / 2);
  const sparkMat = new THREE.MeshBasicMaterial({ color: HP.accentBeamFlash, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const hitSparks = new THREE.InstancedMesh(sparkGeo, sparkMat, 64);
  hitSparks.frustumCulled = false;
  group.add(hitSparks);

  const puffGeo = new THREE.PlaneGeometry(1, 1);
  const vaporMat = new THREE.MeshBasicMaterial({ map: tex.plasma, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ashCloudMat = new THREE.MeshBasicMaterial({ map: tex.smoke, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const muzzleMat = new THREE.MeshBasicMaterial({ map: tex.plasma, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const muzzleFlash = new THREE.Mesh(puffGeo, muzzleMat); muzzleFlash.position.set(...origin);
  const flashA = new THREE.Mesh(puffGeo, vaporMat);
  const flashB = new THREE.Mesh(puffGeo, vaporMat);
  const ashA = new THREE.Mesh(puffGeo, ashCloudMat);
  const ashB = new THREE.Mesh(puffGeo, ashCloudMat);
  group.add(muzzleFlash, flashA, flashB, ashA, ashB);

  const dummy = new THREE.Object3D();

  return {
    group,
    update: (frame, fireFrame, vaporFrame, camPos, liveOrigin, liveTargetA, liveTargetB) => {
      const fireA = frame >= fireFrame && frame <= vaporFrame + 16;
      const fireB = frame >= fireFrame + 6 && frame <= vaporFrame + 18;
      beamA.holder.visible = fireA;
      beamB.holder.visible = fireB;
      muzzleFlash.visible = fireA || fireB;

      if (fireA) {
        beamA.setEndpoints(liveOrigin, liveTargetA);
        const pulse = 0.74 + 0.26 * Math.sin(frame * 1.9);
        beamA.coreMat.opacity = 0.98 * pulse;
        beamA.haloMat.opacity = 0.56 * pulse;
      }
      if (fireB) {
        beamB.setEndpoints(liveOrigin, liveTargetB);
        const pulse = 0.74 + 0.26 * Math.cos(frame * 2.1);
        beamB.coreMat.opacity = 0.98 * pulse;
        beamB.haloMat.opacity = 0.56 * pulse;
      }
      if (muzzleFlash.visible) {
        muzzleFlash.position.set(...liveOrigin);
        muzzleFlash.scale.setScalar(3.2 + Math.sin(frame * 1.7) * 0.9);
        muzzleMat.opacity = 0.9;
        muzzleFlash.lookAt(...camPos);
      }

      const vAge = frame - vaporFrame;
      const showVap = vAge >= 0 && vAge < 70;
      flashA.visible = showVap && vAge < 18;
      flashB.visible = showVap && vAge < 22;
      ashA.visible = showVap;
      ashB.visible = showVap;
      if (showVap) {
        flashA.position.set(...liveTargetA);
        flashB.position.set(...liveTargetB);
        ashA.position.set(...liveTargetA);
        ashB.position.set(...liveTargetB);
        const u = clamp(vAge / 68, 0, 1);
        const fu = clamp(vAge / 18, 0, 1);
        vaporMat.opacity = 0.98 * Math.pow(1 - fu, 1.3);
        flashA.scale.setScalar(lerp(2.8, 16.0, fu));
        flashB.scale.setScalar(lerp(2.4, 13.0, fu));
        ashCloudMat.opacity = 0.58 * Math.pow(1 - u, 1.15);
        ashA.scale.setScalar(lerp(4.0, 21.0, Math.pow(u, 0.7)));
        ashB.scale.setScalar(lerp(3.2, 17.0, Math.pow(u, 0.7)));
        flashA.lookAt(...camPos);
        flashB.lookAt(...camPos);
        ashA.lookAt(...camPos);
        ashB.lookAt(...camPos);
      }

      // Scattered hit spark streaks at exact target coordinates
      let idx = 0;
      if (vAge >= -4 && vAge < 42) {
        const dt = Math.max(0, vAge + 4) / 30;
        for (let tIdx = 0; tIdx < 2; tIdx++) {
          const tgt = tIdx === 0 ? liveTargetA : liveTargetB;
          for (let k = 0; k < 32 && idx < 64; k++) {
            const th = seeded(k + tIdx * 100, 3) * Math.PI * 2;
            const ph = (seeded(k + tIdx * 100, 5) - 0.5) * Math.PI * 0.9;
            const spd = lerp(10, 24, seeded(k + tIdx * 100, 7));
            const vx = Math.cos(th) * Math.cos(ph) * spd;
            const vy = Math.sin(ph) * spd;
            const vz = Math.sin(th) * Math.cos(ph) * spd;
            const px = tgt[0] + vx * dt;
            const py = tgt[1] + vy * dt - 4.0 * dt * dt;
            const pz = tgt[2] + vz * dt;
            dummy.position.set(px, py, pz);
            dummy.lookAt(px + vx, py + vy, pz + vz);
            dummy.scale.setScalar(Math.max(0.05, (1 - dt / 1.5) * 1.4));
            dummy.updateMatrix();
            hitSparks.setMatrixAt(idx++, dummy.matrix);
          }
        }
      }
      dummy.scale.setScalar(0);
      dummy.position.set(0, -100, 0);
      dummy.updateMatrix();
      for (; idx < 64; idx++) hitSparks.setMatrixAt(idx, dummy.matrix);
      hitSparks.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      beamA.dispose();
      beamB.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      puffGeo.dispose();
      vaporMat.dispose();
      ashCloudMat.dispose();
      muzzleMat.dispose();
    },
  };
}
