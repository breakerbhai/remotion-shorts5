// DAY 13 MEGA BATTLE — UNIFIED 3D WORLD (18 SHOTS, ZERO CARTOON, dustIntensity = 0)
// Constant Three.js light tree (zero WebGL shader recompiles on SwiftShader CI).

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  AGNI5_SILO_POS,
  BUNKER_SIREN_POS,
  CHINA_TANK_POSITIONS,
  ENEMY_DEPOT_POS,
  ENEMY_FLAG_SPECS,
  ENEMY_RADAR_POS,
  GUMNAM_POS,
  INDIA_FLAG_SPECS,
  INDIA_RADAR_POS,
  IRAN_FLAG_POS,
  IRAN_PAD_POSITIONS,
  KALI5000_POS,
  RUSSIA_FLAG_POS,
  RUSSIA_S400_POSITIONS,
  USA_ARTILLERY_POSITIONS,
  buildDay13SoldierPlacements,
  getDay13GroundHeight,
} from "./worldLayout";
import {
  createLatticeRadarDish,
  createRealisticAgni5,
  createRealisticArtillery,
  createRealisticFighterJet,
  createRealisticFlag,
  createRealisticForwardMissile,
  createRealisticGumnamBhai,
  createRealisticKali5000,
  createRealisticS400TEL,
  createRealisticSoldierArmy,
  createRealisticTank,
  createSweptWingDrone,
} from "./models";
import {
  createDynamicSkyDome,
  createExplosionCluster,
  createInstancedSparkSystem,
  createPlasmaDome,
  createShockwaveRing,
  createSiloSteamRing,
  createSoftSearchlights,
  makeSoftDiscTexture,
  type SparkBurstEvent,
} from "./fx";
import {
  DAY13_MEGA_FRAMES,
  S10_END,
  S11_END,
  S12A_END,
  S13_END,
  S13_IMPACT,
  S14_END,
  S15_END,
  S4_END,
  S5_END,
  S6_END,
  S7_END,
  S8A_END,
  S8_END,
  S9_END,
  day13Camera,
  evalAgni5Flight,
  evalIranMissilePos,
} from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const dustIntensity = 0; // ENFORCED GLOBAL RULE: dustIntensity = 0 everywhere!

function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export const Day13World: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, gl } = useThree();
  const camState = day13Camera(frame);

  // Dynamic refs for constant light nodes (zero mount/unmount shader recompiles)
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const sirenLightRef = useRef<THREE.PointLight | null>(null);
  const depotFlareRef = useRef<THREE.PointLight | null>(null);
  const fogRef = useRef<THREE.Fog | null>(null);
  const bgRef = useRef<THREE.Color | null>(null);

  const world = useMemo(() => {
    const root = new THREE.Group();
    const smokeTex = makeSoftDiscTexture("smoke");
    const steamTex = makeSoftDiscTexture("steam");
    const flashTex = makeSoftDiscTexture("flash");

    // 1. Dynamic Sky Dome + Starfield + Soft Searchlights (opacity <= 0.11)
    const sky = createDynamicSkyDome();
    const searchlights = createSoftSearchlights();

    // 2. Sculpted Realistic Desert Terrain (280 x 260m)
    const groundGeo = new THREE.PlaneGeometry(300, 260, 108, 100);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(-10, 0, 4);
    const gp = groundGeo.getAttribute("position");
    for (let i = 0; i < gp.count; i++) {
      gp.setY(i, getDay13GroundHeight(gp.getX(i), gp.getZ(i)));
    }
    gp.needsUpdate = true;
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({ color: "#5e5344", roughness: 0.94, metalness: 0.04 });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;

    // 3. Command Bunker + Rotating Red Siren + Trench Concrete Barriers
    const concMat = new THREE.MeshStandardMaterial({ color: "#383d42", roughness: 0.9, metalness: 0.1 });
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 6.2), concMat);
    bunker.position.set(0, 2.1, -49.5); bunker.receiveShadow = true; bunker.castShadow = true;
    const beaconPivot = new THREE.Group();
    beaconPivot.position.set(BUNKER_SIREN_POS.x, BUNKER_SIREN_POS.y, BUNKER_SIREN_POS.z);
    const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshBasicMaterial({ color: "#ff1f1f" }));
    beaconPivot.add(beaconBulb);
    const barrierGeo = new THREE.BoxGeometry(3.8, 1.15, 0.55);
    for (let x = -26; x <= 26; x += 4.4) {
      if (Math.abs(x) < 2.2) continue;
      const b = new THREE.Mesh(barrierGeo, concMat);
      const bz = -25.8;
      b.position.set(x, getDay13GroundHeight(x, bz) + 0.55, bz);
      b.receiveShadow = true; b.castShadow = true;
      root.add(b);
    }

    // 4. Realistic 1:7.5 Instanced Soldiers + Gumnam Bhai
    const army = createRealisticSoldierArmy(buildDay13SoldierPlacements());
    const gumnam = createRealisticGumnamBhai();
    gumnam.group.position.set(GUMNAM_POS.x, getDay13GroundHeight(GUMNAM_POS.x, GUMNAM_POS.z), GUMNAM_POS.z);

    // 5. Realistic Waving Flags (India, Russia, Iran, USA, Israel, China, Pakistan)
    const flags = [
      ...INDIA_FLAG_SPECS.map((s) => ({ f: createRealisticFlag(s.country, s.poleHeight), pos: [s.x, getDay13GroundHeight(s.x, s.z), s.z] as const })),
      { f: createRealisticFlag("russia", 12.2), pos: [RUSSIA_FLAG_POS.x, getDay13GroundHeight(RUSSIA_FLAG_POS.x, RUSSIA_FLAG_POS.z), RUSSIA_FLAG_POS.z] as const },
      { f: createRealisticFlag("iran", 12.5), pos: [IRAN_FLAG_POS.x, getDay13GroundHeight(IRAN_FLAG_POS.x, IRAN_FLAG_POS.z), IRAN_FLAG_POS.z] as const },
      ...ENEMY_FLAG_SPECS.map((s) => ({ f: createRealisticFlag(s.country, s.poleHeight), pos: [s.x, getDay13GroundHeight(s.x, s.z), s.z] as const })),
    ];
    flags.forEach(({ f, pos }) => f.group.position.set(pos[0], pos[1], pos[2]));

    // 6. Allied & Enemy Vehicles + Radars
    const s400Batteries = RUSSIA_S400_POSITIONS.map((p) => {
      const b = createRealisticS400TEL();
      b.group.position.set(p.x, getDay13GroundHeight(p.x, p.z), p.z);
      b.group.rotation.y = 0.08;
      return b;
    });
    const chinaTanks = CHINA_TANK_POSITIONS.map((p) => {
      const t = createRealisticTank("#404742");
      t.position.set(p.x, getDay13GroundHeight(p.x, p.z), p.z);
      t.rotation.y = Math.PI;
      return t;
    });
    const usArtillery = USA_ARTILLERY_POSITIONS.map((p) => {
      const a = createRealisticArtillery();
      a.group.position.set(p.x, getDay13GroundHeight(p.x, p.z), p.z);
      return a;
    });
    const indiaRadar = createLatticeRadarDish();
    indiaRadar.group.position.set(INDIA_RADAR_POS.x, 3.45, INDIA_RADAR_POS.z);
    const enemyRadar = createLatticeRadarDish();
    enemyRadar.group.position.set(ENEMY_RADAR_POS.x, getDay13GroundHeight(ENEMY_RADAR_POS.x, ENEMY_RADAR_POS.z), ENEMY_RADAR_POS.z);

    // 7. Iran 5 Scorched Pads + Faint Smoke Wisps + 5 Hypersonic Missiles
    const padMat = new THREE.MeshStandardMaterial({ color: "#2b3036", roughness: 0.92, metalness: 0.18 });
    const scorchMat = new THREE.MeshStandardMaterial({ color: "#14171a", roughness: 0.98 });
    const iranIdleSmoke = IRAN_PAD_POSITIONS.map((p, i) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 3.2), padMat);
      pad.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.18, p.z);
      const scorch = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.2, 12), scorchMat);
      scorch.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.38, p.z);
      root.add(pad, scorch);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 2.6),
        new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
      );
      root.add(m);
      return { m, p, ph: i * 0.21 };
    });
    const iranMissiles = IRAN_PAD_POSITIONS.map((_, i) => {
      const rm = createRealisticForwardMissile(`IRN-${i + 1}`, 1.25, false);
      root.add(rm.wrapper);
      return rm;
    });
    const iranRearExplosions = IRAN_PAD_POSITIONS.map((_, i) =>
      createExplosionCluster(root, [10 + i * 3.8, 4.4, 54 + (i % 2) * 3.5], smokeTex, flashTex, 1.35, true)
    );

    // 8. Enemy Ammo Depot Target (4, 4, 68)
    const depotGroup = new THREE.Group();
    const depotIntactMat = new THREE.MeshStandardMaterial({ color: "#4e4b43", roughness: 0.88, metalness: 0.2 });
    const depotMat = [
      new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 6.0), depotIntactMat),
      new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.4, 5.2), depotIntactMat),
    ];
    depotMat[0].position.set(ENEMY_DEPOT_POS.x - 2.2, ENEMY_DEPOT_POS.y + 2.1, ENEMY_DEPOT_POS.z);
    depotMat[1].position.set(ENEMY_DEPOT_POS.x + 4.4, ENEMY_DEPOT_POS.y + 1.7, ENEMY_DEPOT_POS.z + 1.2);
    depotGroup.add(...depotMat);

    // 9. AGNI-5 Silo + Twin Steel Blast Doors + Realistic 16.4m ICBM + Pressurized Steam
    const siloGroup = new THREE.Group();
    siloGroup.position.set(AGNI5_SILO_POS.x, getDay13GroundHeight(AGNI5_SILO_POS.x, AGNI5_SILO_POS.z), AGNI5_SILO_POS.z);
    const doorMat = new THREE.MeshStandardMaterial({ color: "#2d3339", metalness: 0.65, roughness: 0.48 });
    const siloCollar = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 10.5), concMat); siloCollar.position.y = 0.275;
    const siloPit = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.6, 28), scorchMat); siloPit.position.y = 0.31;
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorL.position.set(-2.22, 0.72, 0);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorR.position.set(2.22, 0.72, 0);
    const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: "#ff9e22" })); strobeL.position.set(-4.6, 1.0, 4.6);
    const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: "#ff9e22" })); strobeR.position.set(4.6, 1.0, 4.6);
    siloGroup.add(siloCollar, siloPit, doorL, doorR, strobeL, strobeR);

    const agni5 = createRealisticAgni5();
    const siloSteam = createSiloSteamRing(steamTex, 18);
    siloSteam.group.position.set(AGNI5_SILO_POS.x, 0.35, AGNI5_SILO_POS.z);
    const launchShockRing = createShockwaveRing(22, "#dce6f0");
    launchShockRing.mesh.position.set(AGNI5_SILO_POS.x, 0.5, AGNI5_SILO_POS.z);

    // Depot Detonation VFX (Shot 13)
    const depotPlasmaDome = createPlasmaDome();
    depotPlasmaDome.mesh.position.set(ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 0.5, ENEMY_DEPOT_POS.z);
    const depotShockRing = createShockwaveRing(48, "#ffe2b0");
    depotShockRing.mesh.position.set(ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 0.6, ENEMY_DEPOT_POS.z);
    const depotSmoke = createExplosionCluster(root, [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 1.2, ENEMY_DEPOT_POS.z], smokeTex, flashTex, 3.2, true);

    // 10. KALI-5000 Armored Bunker & Turret
    const kali = createRealisticKali5000();
    kali.group.position.set(KALI5000_POS.x, getDay13GroundHeight(KALI5000_POS.x, KALI5000_POS.z), KALI5000_POS.z);

    // 11. Wave 1: 14 Suicide Drones + 4 Fighter Jets + 8 S-400 Interceptors (Shot 5-8)
    const wave1Drones = Array.from({ length: 14 }, (_, i) => {
      const d = createSweptWingDrone(0.95);
      root.add(d);
      return {
        d,
        sx: -22 + (i / 13) * 44,
        sy: 26 + seeded(i, 41) * 14,
        sz: 72 + seeded(i, 42) * 18,
        killFrame: i < 8 ? S8A_END + 24 + i * 24 : 99999,
      };
    });
    const wave1Jets = Array.from({ length: 4 }, (_, i) => {
      const j = createRealisticFighterJet(0.95);
      root.add(j);
      return { j, sx: -16 + i * 10.6, sy: 34 + (i % 2) * 6, sz: 78 + i * 6 };
    });
    const s400Interceptors = Array.from({ length: 8 }, (_, i) => {
      const rm = createRealisticForwardMissile(`S400-${i + 1}`, 0.92, true);
      root.add(rm.wrapper);
      const tx = -22 + (i / 7) * 44;
      const ty = 24 + (i % 3) * 6;
      const tz = 10 + (i % 4) * 7.5;
      const killF = S8A_END + 24 + i * 24;
      const launchF = S7_END + 14 + i * 12;
      const ex = createExplosionCluster(root, [tx, ty, tz], smokeTex, flashTex, 1.45, false);
      const ring = createShockwaveRing(6.5, "#f1f5f9");
      ring.mesh.position.set(tx, ty, tz);
      ring.mesh.rotation.x = Math.PI * 0.2;
      root.add(ring.mesh);
      return { rm, launchF, killF, target: [tx, ty, tz] as [number, number, number], telIdx: i % 4, ex, ring };
    });

    // 12. Wave 2: 42 High-Altitude Night Drones/Missiles (Shot 14-15)
    const wave2Swarm = Array.from({ length: 42 }, (_, i) => {
      const isMissile = i % 2 === 0;
      const obj = isMissile ? createRealisticForwardMissile(`W2-${i}`, 0.85, false).wrapper : createSweptWingDrone(0.8);
      root.add(obj);
      return {
        obj,
        sx: -36 + seeded(i, 61) * 72,
        sy: 48 + seeded(i, 62) * 32,
        sz: 64 + seeded(i, 63) * 32,
        ex: -28 + seeded(i, 64) * 56,
        ez: -34 + seeded(i, 65) * 18,
        speed: 0.0014 + seeded(i, 66) * 0.0012,
        ph: seeded(i, 67) * 1.2,
      };
    });

    // 13. Artillery Tracers (Shot 6) + Embers (Shot 1: 12 particles) + Instanced Spark System
    const tracerGeo = new THREE.BoxGeometry(0.14, 0.14, 2.2);
    const tracerMat = new THREE.MeshBasicMaterial({ color: "#ffae42" });
    const tracers = USA_ARTILLERY_POSITIONS.map(() => { const m = new THREE.Mesh(tracerGeo, tracerMat); m.visible = false; root.add(m); return m; });
    const artyRings = USA_ARTILLERY_POSITIONS.map((p) => { const r = createShockwaveRing(5.5, "#d6cbbd"); r.mesh.position.set(p.x, p.y + 0.5, p.z - 6.5); root.add(r.mesh); return r; });
    const emberGeo = new THREE.OctahedronGeometry(0.08, 0);
    const emberMat = new THREE.MeshBasicMaterial({ color: "#ff8c2b" });
    const embers12 = Array.from({ length: 12 }, (_, i) => {
      const m = new THREE.Mesh(emberGeo, emberMat);
      root.add(m);
      return { m, ox: -16 + seeded(i, 71) * 32, oy: 0.8 + seeded(i, 72) * 4.2, oz: -62 + seeded(i, 73) * 26 };
    });
    const sparks = createInstancedSparkSystem(240);

    return {
      root, sky, searchlights, groundGeo, groundMat, groundMesh, bunker, beaconPivot, army, gumnam,
      flags, s400Batteries, chinaTanks, usArtillery, indiaRadar, enemyRadar,
      iranIdleSmoke, iranMissiles, iranRearExplosions, depotGroup, depotIntactMat,
      siloGroup, doorL, doorR, strobeL, strobeR, agni5, siloSteam, launchShockRing,
      depotPlasmaDome, depotShockRing, depotSmoke, kali,
      wave1Drones, wave1Jets, s400Interceptors, wave2Swarm, tracers, artyRings, embers12, sparks,
      smokeTex, steamTex, flashTex,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    return () => {
      world.sky.dispose(); world.searchlights.dispose(); world.groundGeo.dispose(); world.groundMat.dispose();
      world.army.dispose(); world.gumnam.dispose(); world.flags.forEach(({ f }) => f.dispose());
      world.agni5.dispose(); world.siloSteam.dispose(); world.launchShockRing.dispose();
      world.depotPlasmaDome.dispose(); world.depotShockRing.dispose(); world.kali.dispose();
      world.sparks.dispose(); world.smokeTex.dispose(); world.steamTex.dispose(); world.flashTex.dispose();
    };
  }, [gl, world]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);
  const sparkEvents = useMemo<SparkBurstEvent[]>(() => [], []);

  const prevFrame = useRef(-1);
  if (prevFrame.current !== frame) {
    prevFrame.current = frame;

    // Camera sync (zero static freeze verified via micro-drift)
    camera.position.set(...camState.position);
    camera.lookAt(...camState.lookAt);
    if (camera instanceof THREE.PerspectiveCamera) { camera.fov = camState.fov; camera.updateProjectionMatrix(); }
    camera.rotateZ(camState.roll);

    // Act Lighting Progression: Dusk Twilight (Act 1-2) -> Deep Night (Act 3) -> Tactical Night (Act 4-5)
    const isAct3 = frame >= S8_END && frame < S13_END;
    const isAct45 = frame >= S13_END;
    if (isAct3) {
      world.sky.update("#070b14", "#1b1a22", 0.72);
      if (bgRef.current) bgRef.current.set("#0b0f18");
      if (fogRef.current) fogRef.current.color.set("#161a24");
      if (hemiRef.current) hemiRef.current.intensity = 0.42;
      if (sunRef.current) sunRef.current.intensity = 0.45;
    } else if (isAct45) {
      world.sky.update("#060910", "#111824", 0.8);
      if (bgRef.current) bgRef.current.set("#070b14");
      if (fogRef.current) fogRef.current.color.set("#101622");
      if (hemiRef.current) hemiRef.current.intensity = 0.36;
      if (sunRef.current) sunRef.current.intensity = 0.32;
    } else {
      world.sky.update("#0e1726", "#3b241d", 0.25);
      if (bgRef.current) bgRef.current.set("#1b1a22");
      if (fogRef.current) fogRef.current.color.set("#282124");
      if (hemiRef.current) hemiRef.current.intensity = 0.85;
      if (sunRef.current) sunRef.current.intensity = 1.35;
    }

    // Searchlights (strictly opacity <= 0.11)
    world.searchlights.update(frame, isAct45 ? 0.95 : 0.45);

    // Bunker rotating red siren beacon (0.18 rad/frame)
    world.beaconPivot.rotation.y = frame * 0.18;
    if (sirenLightRef.current) {
      sirenLightRef.current.position.set(Math.sin(frame * 0.18) * 1.4, BUNKER_SIREN_POS.y, BUNKER_SIREN_POS.z + Math.cos(frame * 0.18) * 1.4);
      sirenLightRef.current.intensity = frame < S4_END ? 8.5 : 3.2;
    }

    // Dynamic Agni-5 depot impact flare peaking at intensity = 14 (day-bright desert rim!)
    const boomAge = frame - S13_IMPACT;
    if (depotFlareRef.current) {
      depotFlareRef.current.intensity = boomAge >= 0 && boomAge < 45 ? 14.0 * Math.pow(1 - boomAge / 45, 1.5) : 0;
    }

    // Waving flags (sin(x*1.8 - f*0.14))
    world.flags.forEach(({ f }, i) => f.updateWave(frame + i * 9));

    // Radars: enemy radar dish stops & tilts offline in Shot 10!
    world.indiaRadar.dishPivot.rotation.y = frame * 0.045;
    if (frame < S9_END + 90) {
      world.enemyRadar.dishPivot.rotation.y = frame * 0.04;
      world.enemyRadar.dishPivot.rotation.z = 0;
    } else {
      world.enemyRadar.dishPivot.rotation.z = lerp(0, 0.28, clamp((frame - (S9_END + 90)) / 30, 0, 1));
    }

    // Gumnam Bhai tablet glow + KALI-5000 core pulse
    world.gumnam.update(frame);
    world.kali.update(frame, camState.position);

    // Embers drifting slowly in Shot 1 (12 particles)
    world.embers12.forEach((e, i) => {
      e.m.visible = frame < S4_END;
      if (!e.m.visible) return;
      e.m.position.set(e.ox + ((frame * 0.04 + i) % 8), ((e.oy + frame * 0.025) % 5.5) + 0.5, e.oz);
    });

    // Russia S-400 tubes elevate to 72 deg during Shot 8 & stay ready during Act 4
    const elevateU = clamp((frame - S7_END) / 36, 0, 1);
    const tubePitch = frame >= S7_END ? lerp(0, -1.2566, elevateU) : 0; // -72 deg tilts front up!
    world.s400Batteries.forEach((b) => { b.tubesPivot.rotation.x = tubePitch; });

    // Staggered US Artillery barrage (every 18 frames during Shot 6)
    world.usArtillery.forEach((a, i) => {
      const active = frame >= S5_END && frame < S6_END;
      const firePhase = ((frame - S5_END) - i * 4.5 + 1800) % 18;
      const firing = active && firePhase < 5;
      a.barrel.position.z = firing ? -3.5 + (1 - firePhase / 5) * 0.9 : -3.5; // -0.9m recoil along local Z
      a.muzzleFlash.visible = firing;
      if (firing) a.muzzleFlash.scale.setScalar(Math.sin((firePhase / 5) * Math.PI) * 2.2);
      world.artyRings[i].update(active ? firePhase : -1, 14);
      const tr = world.tracers[i];
      tr.visible = active && firePhase < 16;
      if (tr.visible) {
        const u = firePhase / 16;
        const p = USA_ARTILLERY_POSITIONS[i];
        tr.position.set(p.x, p.y + 3.0 + Math.sin(u * Math.PI) * 8.0, p.z - 6.5 - u * 72);
      }
    });

    // Wave 1 Drones & Fighter Jets (Shot 5 -> Shot 8)
    const w1Active = frame >= S4_END - 20 && frame < S8_END + 20;
    world.wave1Drones.forEach((wd) => {
      const alive = w1Active && frame < wd.killFrame;
      wd.d.visible = alive;
      if (!alive) return;
      const u = clamp((frame - S4_END) / Math.max(1, S8_END - S4_END), 0, 1);
      wd.d.position.set(wd.sx, wd.sy - u * 6.0, wd.sz - u * 72.0);
      wd.d.rotation.y = Math.PI; // flying South (-Z)
    });
    world.wave1Jets.forEach((wj) => {
      wj.j.visible = w1Active;
      if (!w1Active) return;
      const u = clamp((frame - S4_END) / Math.max(1, S8_END - S4_END), 0, 1);
      wj.j.position.set(wj.sx, wj.sy - u * 4.0, wj.sz - u * 90.0);
      wj.j.rotation.y = Math.PI;
    });

    // Reset spark event buffer cleanly
    sparkEvents.length = 0;

    // 8 S-400 Interceptors (Shot 8) + mid-air explosions
    world.s400Interceptors.forEach((it, i) => {
      const alive = frame >= it.launchF && frame < it.killF;
      it.rm.wrapper.visible = alive;
      if (alive) {
        const dur = Math.max(1, it.killF - it.launchF);
        const u = clamp((frame - it.launchF) / dur, 0, 1);
        const origin = RUSSIA_S400_POSITIONS[it.telIdx];
        tmpPos.set(lerp(origin.x, it.target[0], u), lerp(origin.y + 4.5, it.target[1], Math.pow(u, 0.85)), lerp(origin.z, it.target[2], u));
        tmpNext.set(lerp(origin.x, it.target[0], Math.min(1, u + 0.04)), lerp(origin.y + 4.5, it.target[1], Math.pow(Math.min(1, u + 0.04), 0.85)), lerp(origin.z, it.target[2], Math.min(1, u + 0.04)));
        it.rm.wrapper.position.copy(tmpPos);
        it.rm.wrapper.lookAt(tmpNext);
        it.rm.updateOsc(frame, i);
      }
      const kAge = frame - it.killF;
      it.ex.update(kAge, camState.position);
      it.ring.update(kAge, 28);
      if (kAge >= 0 && kAge <= 30) {
        sparkEvents.push({ frame: it.killF, pos: it.target, count: 28, lifeFrames: 28, speedMult: 0.8 });
      }
    });

    // Iran pads idle smoke + 5 retaliation missiles (Shots 9-10)
    world.iranIdleSmoke.forEach(({ m, p, ph }) => {
      const cyc = (frame * 0.012 + ph) % 1;
      m.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.6 + cyc * 4.5, p.z);
      m.scale.setScalar(0.8 + cyc * 1.4);
      m.lookAt(...camState.position);
    });
    world.iranMissiles.forEach((rm, i) => {
      const tr = evalIranMissilePos(i, frame);
      rm.wrapper.visible = tr.active;
      if (tr.active) {
        rm.wrapper.position.set(...tr.pos);
        rm.wrapper.lookAt(...tr.next);
        rm.updateOsc(frame, i + 20);
      }
      const rAge = frame - tr.impactFrame;
      world.iranRearExplosions[i].update(rAge, camState.position);
      if (rAge >= 0 && rAge <= 30) {
        sparkEvents.push({ frame: tr.impactFrame, pos: tr.pos, count: 24, lifeFrames: 30, speedMult: 0.9 });
      }
    });

    // AGNI-5 Silo twin blast doors + realistic 16.4m ICBM + pressurized steam + depot blast
    const doorU = clamp((frame - S10_END) / 55, 0, 1);
    const slide = doorU * doorU * (3 - 2 * doorU) * 4.5;
    world.doorL.position.x = -2.22 - slide;
    world.doorR.position.x = 2.22 + slide;
    const strobeOn = frame >= S10_END && frame < S12A_END && Math.floor(frame / 6) % 2 === 0;
    world.strobeL.visible = strobeOn; world.strobeR.visible = strobeOn;

    const agniFlight = evalAgni5Flight(frame);
    world.agni5.group.visible = !agniFlight.impacted;
    if (world.agni5.group.visible) {
      world.agni5.group.position.set(...agniFlight.pos);
      // Point local +Y axis strictly along forward flight vector!
      if (agniFlight.inFlight) {
        tmpPos.set(...agniFlight.forward).normalize();
        world.agni5.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmpPos);
      } else {
        world.agni5.group.quaternion.identity();
      }
      world.agni5.updateFlame(frame, agniFlight.inFlight ? 1.0 : 0.0);
    }
    world.siloSteam.update(frame, frame >= S10_END + 20 && frame < S12A_END + 40, camState.position);
    world.launchShockRing.update(frame - S11_END, 30);

    // Depot Detonation VFX (Shot 13)
    world.depotIntactMat.color.set(frame >= S13_IMPACT ? "#1c1c1e" : "#4e4b43");
    world.depotPlasmaDome.update(boomAge);
    world.depotShockRing.update(boomAge, 34);
    world.depotSmoke.update(boomAge, camState.position);
    if (boomAge >= 0 && boomAge <= 34) {
      sparkEvents.push({ frame: S13_IMPACT, pos: [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 2.0, ENEMY_DEPOT_POS.z], count: 160, lifeFrames: 34, speedMult: 1.15 });
    }

    // Wave 2 Night Swarm (42 high-altitude missiles/drones arcing down in Act 4)
    const w2Active = frame >= S13_END && frame < DAY13_MEGA_FRAMES;
    world.wave2Swarm.forEach((w) => {
      w.obj.visible = w2Active;
      if (!w2Active) return;
      const u = ((frame - S13_END) * w.speed + w.ph) % 1;
      const px = lerp(w.sx, w.ex, u);
      const py = lerp(w.sy, 10.0, u * u);
      const pz = lerp(w.sz, w.ez, u);
      w.obj.position.set(px, py, pz);
      w.obj.lookAt(w.ex, 8.0, w.ez);
    });

    // Shot 15 rapid sky spark flashes representing heavy pressure interception
    if (frame >= S14_END && frame < S15_END) {
      const slot = Math.floor((frame - S14_END) / 18);
      const f0 = S14_END + slot * 18;
      sparkEvents.push({ frame: f0, pos: [-14 + ((slot * 11) % 28), 24 + (slot % 3) * 5, 6 + (slot % 4) * 6], count: 22, lifeFrames: 18, speedMult: 0.7 });
    }

    world.sparks.update(frame, sparkEvents);
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { ref: bgRef, attach: "background", args: ["#1b1a22"] }),
    React.createElement("fog", { ref: fogRef, attach: "fog", args: ["#282124", 120 + dustIntensity, 340] }),
    React.createElement("hemisphereLight", { ref: hemiRef, args: ["#5c7fa6", "#2a221c", 0.85] }),
    React.createElement("directionalLight", {
      ref: sunRef,
      position: [-40, 22, 60],
      intensity: 1.35,
      color: "#ff9e66",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -65,
      "shadow-camera-right": 65,
      "shadow-camera-top": 65,
      "shadow-camera-bottom": -65,
    }),
    React.createElement("pointLight", { ref: sirenLightRef, position: [0, 5.2, -46], intensity: 8.5, distance: 26, decay: 1.5, color: "#ff2222" }),
    React.createElement("pointLight", { ref: depotFlareRef, position: [ENEMY_DEPOT_POS.x, 12, ENEMY_DEPOT_POS.z], intensity: 0, distance: 180, decay: 1.1, color: "#ff9f43" }),
    React.createElement("primitive", { object: world.sky.mesh }),
    React.createElement("primitive", { object: world.sky.stars }),
    React.createElement("primitive", { object: world.searchlights.group }),
    React.createElement("primitive", { object: world.groundMesh }),
    React.createElement("primitive", { object: world.bunker }),
    React.createElement("primitive", { object: world.beaconPivot }),
    React.createElement("primitive", { object: world.army.group }),
    React.createElement("primitive", { object: world.gumnam.group }),
    ...world.flags.map(({ f }, i) => React.createElement("primitive", { key: `flg_${i}`, object: f.group })),
    ...world.s400Batteries.map((b, i) => React.createElement("primitive", { key: `s400_${i}`, object: b.group })),
    ...world.chinaTanks.map((t, i) => React.createElement("primitive", { key: `ctk_${i}`, object: t })),
    ...world.usArtillery.map((a, i) => React.createElement("primitive", { key: `uart_${i}`, object: a.group })),
    React.createElement("primitive", { object: world.indiaRadar.group }),
    React.createElement("primitive", { object: world.enemyRadar.group }),
    React.createElement("primitive", { object: world.depotGroup }),
    React.createElement("primitive", { object: world.siloGroup }),
    React.createElement("primitive", { object: world.agni5.group }),
    React.createElement("primitive", { object: world.siloSteam.group }),
    React.createElement("primitive", { object: world.launchShockRing.mesh }),
    React.createElement("primitive", { object: world.depotPlasmaDome.mesh }),
    React.createElement("primitive", { object: world.depotShockRing.mesh }),
    React.createElement("primitive", { object: world.kali.group }),
    React.createElement("primitive", { object: world.sparks.mesh }),
    React.createElement("primitive", { object: world.root })
  );
};
