// NEW YEAR 2027 LIVE PROMO — REAL 3D GOLDEN-HOUR BORDER OUTPOST WORLD
// Fixed:
//   1. ZERO ghost PAK/RUSSIA soldier at (0,0,0) (pure India-only crowd via renderSoldier2D!)
//   2. Real voiceover RMS lip-sync on Gumnam Bhai (Shots 1, 4 & early Shot 5)
//   3. Bright golden/saffron/green/white 3D sky fireworks framed cleanly behind hero (f0-f75 & finale!)
//   4. Baarood missile launches f90 -> hits enemy tank PAK-01 f120 -> fireball, shockwave, crater & fire!
//   5. Shot 4 hero dead-center (x=0), zero left-edge clipping; Shot 5 continuous pullback + crane through f989!

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createSoldier,
  renderSoldier2D,
  updateRafaleJet,
  type SoldierMouthShape,
} from "../../kit/military";
import {
  createAmmoCrateStack,
  createCamoCampTent,
  createCampWatchtower,
  createDistantMountainHorizon,
  createMilitarySupplyTruck,
  createNightToDawnSkyDome,
  createS400System,
  createSandbagAndWirePost,
} from "../day10india/fx";
import {
  createForwardRafaleJet,
  createRealisticAgni5,
  createRealisticFlag,
  createRealisticForwardMissile,
  createRealisticKali5000,
} from "../day13mega/models";
import {
  createBlastCrater,
  createInstancedSparkSystem,
  createPersistentFireSmoke,
  createPlasmaDome,
  createShockwaveRing,
  createSiloSteamRing,
  makeEmberCracksTexture,
  makeGunmetalRadarGridTexture,
  makeScorchDecalTexture,
  makeSoftDiscTexture,
  type SparkBurstEvent,
} from "../day13mega/fx";
import {
  MISSILE_IMPACT_F,
  S1_END,
  S2_END,
  S3_END,
  S4_END,
  S5_END,
  clamp,
  lerp,
} from "./constants";
import {
  AGNI5_POS,
  ENEMY_TANK_POS,
  FLAG_POS,
  HERO_POS,
  HERO_S4_POS,
  KALI_POS,
  PATROL_Z,
  S400_POS,
  TANK_POSITIONS,
  evalBaaroodMissile,
  promoCamera,
} from "./timeline";
import { PROMO_VO_RMS } from "./voRms";

const dustIntensity = 0; // ENFORCED: zero dust haze!

// Real audio-RMS syllable lip-sync mouth driver
function voMouthShape(frame: number): SoldierMouthShape {
  const rms = PROMO_VO_RMS[clamp(Math.round(frame), 0, PROMO_VO_RMS.length - 1)] ?? 0;
  if (rms < 0.08) return "closed";
  const beat = Math.floor(frame / 2) % 3;
  if (rms > 0.62) return beat === 0 ? "wide" : "open";
  if (rms > 0.34) return beat === 1 ? "round" : "open";
  return beat === 2 ? "grin" : "open";
}

function makeGoldenHourSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#1d5fa7");
  grad.addColorStop(0.28, "#3e82c4");
  grad.addColorStop(0.52, "#8ab8d8");
  grad.addColorStop(0.68, "#f0c896");
  grad.addColorStop(0.82, "#ffae52");
  grad.addColorStop(0.92, "#ffd98a");
  grad.addColorStop(1.0, "#d8a46c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  const sun = ctx.createRadialGradient(520, 355, 16, 520, 355, 290);
  sun.addColorStop(0.0, "rgba(255, 252, 224, 0.96)");
  sun.addColorStop(0.22, "rgba(255, 224, 130, 0.72)");
  sun.addColorStop(0.58, "rgba(255, 166, 70, 0.25)");
  sun.addColorStop(1.0, "rgba(255, 140, 40, 0.0)");
  ctx.fillStyle = sun;
  ctx.fillRect(140, 60, 760, 452);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pure India-only background platoon (NO PAK/RUSSIA dummy identity matrix at (0,0,0)!)
function createIndiaOnlyPlatoon(pts: Array<{ x: number; z: number; scale: number }>): {
  group: THREE.Group;
  update: (camPos: [number, number, number]) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  renderSoldier2D(ctx, {
    faction: "india",
    loadout: "rifle",
    pose: "salute",
    facing: "front",
    brow: "proud",
    mouth: "closed",
    blink: 0,
    canvas2D: { x: 128, y: 296, scale: 0.56 },
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(1.55, 2.05);
  geo.translate(0, 1.02, 0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, mat, pts.length);
  im.frustumCulled = false;
  group.add(im);

  const dummy = new THREE.Object3D();
  const update = (camPos: [number, number, number]) => {
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      dummy.position.set(p.x, 0, p.z);
      dummy.rotation.set(0, Math.atan2(camPos[0] - p.x, camPos[2] - p.z), 0);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  return { group, update, dispose: () => { geo.dispose(); mat.dispose(); tex.dispose(); } };
}

const FIREWORK_BURSTS: readonly SparkBurstEvent[] = [
  // Scene 1 (00:00-00:02.5): Bright gold, saffron, green & white crackers DIRECTLY inside portrait sky behind hero!
  { frame: 2, pos: [-2.8, 7.6, -15], count: 46, lifeFrames: 42, speedMult: 0.24, colorStart: "#ffd700", colorEnd: "#ff9933" },
  { frame: 14, pos: [2.6, 8.2, -16], count: 44, lifeFrames: 42, speedMult: 0.22, colorStart: "#ffffff", colorEnd: "#ffd700" },
  { frame: 28, pos: [0.0, 9.2, -17], count: 50, lifeFrames: 44, speedMult: 0.26, colorStart: "#ff9933", colorEnd: "#ffd700" },
  { frame: 44, pos: [-2.4, 6.8, -14], count: 42, lifeFrames: 40, speedMult: 0.22, colorStart: "#22c55e", colorEnd: "#ffffff" },
  { frame: 56, pos: [2.2, 7.4, -15], count: 44, lifeFrames: 40, speedMult: 0.22, colorStart: "#ffd700", colorEnd: "#22c55e" },
  // Enemy Tank Explosion Sparks at exact impact f120 (~00:04)!
  { frame: MISSILE_IMPACT_F, pos: [ENEMY_TANK_POS.x, 1.8, ENEMY_TANK_POS.z], count: 92, lifeFrames: 36, speedMult: 0.68, colorStart: "#ffdd66", colorEnd: "#ff4500" },
  // Scene 5 (00:25-00:33): Continuous faint celebratory sky fireworks right through final frames f960-f990!
  { frame: 765, pos: [-10, 16.0, -24], count: 44, lifeFrames: 46, speedMult: 0.42, colorStart: "#ffd700", colorEnd: "#ff9933" },
  { frame: 810, pos: [12, 18.0, -26], count: 44, lifeFrames: 46, speedMult: 0.42, colorStart: "#ffffff", colorEnd: "#ffd700" },
  { frame: 855, pos: [-2, 19.5, -28], count: 48, lifeFrames: 48, speedMult: 0.45, colorStart: "#ff9933", colorEnd: "#ffd700" },
  { frame: 895, pos: [10, 18.5, -24], count: 46, lifeFrames: 48, speedMult: 0.42, colorStart: "#22c55e", colorEnd: "#ffd700" },
  { frame: 930, pos: [-8, 19.0, -22], count: 46, lifeFrames: 48, speedMult: 0.42, colorStart: "#ffd700", colorEnd: "#ffffff" },
  { frame: 958, pos: [4, 20.5, -25], count: 48, lifeFrames: 48, speedMult: 0.44, colorStart: "#ff9933", colorEnd: "#22c55e" },
];

export const PromoWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;
  const { camera, gl } = useThree();
  const camState = promoCamera(frame);

  const world = useMemo(() => {
    const root = new THREE.Group();
    const smokeTex = makeSoftDiscTexture("smoke");
    const steamTex = makeSoftDiscTexture("steam");
    const scorchTex = makeScorchDecalTexture();
    const emberTex = makeEmberCracksTexture();
    const radarGridTex = makeGunmetalRadarGridTexture();
    const goldenSkyTex = makeGoldenHourSkyTexture();

    // 1. Real Desert Battlefield Texture Bundle + Bright Golden-Hour Sky Dome (dustIntensity = 0)
    const battlefield = createBattlefield({
      showWatchtower: false,
      showTiranga: false,
      showOutpostTents: false,
      showTerrain: false,
      showMountains: false,
      inkOutlines: true,
      dustIntensity: 0,
    });
    battlefield.dustVeils.forEach((v) => { v.visible = false; });
    battlefield.group.visible = false;

    const skyDome = createNightToDawnSkyDome();
    const skyMat = skyDome.mesh.material as THREE.MeshBasicMaterial;
    skyMat.map?.dispose();
    skyMat.map = goldenSkyTex;
    skyMat.needsUpdate = true;

    const mountains = createDistantMountainHorizon();
    mountains.position.set(0, 0, -175);

    const groundGeo = new THREE.PlaneGeometry(320, 260, 48, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#D8BA92"),
      map: battlefield.textures.groundMap,
      bumpMap: battlefield.textures.groundBump,
      bumpScale: 0.06,
      roughnessMap: battlefield.textures.groundRoughness,
      roughness: 0.86,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;

    // 2. Border Fence Line (Sandbags + Concertina Wire) cleanly along z = +10.0
    for (let x = -30; x <= 30; x += 6) {
      const sb = createSandbagAndWirePost();
      sb.position.set(x, 0, 10.0);
      sb.rotation.y = Math.PI;
      root.add(sb);
    }

    const watchtower = createCampWatchtower();
    watchtower.position.set(-34, 0, -30);
    root.add(watchtower);
    for (const [tx, tz, ry] of [[-40, -24, 0.2], [42, -32, -0.35], [-26, -38, 0.15]] as const) {
      const tent = createCamoCampTent();
      tent.position.set(tx, 0, tz);
      tent.rotation.y = ry;
      root.add(tent);
    }
    for (const [tx, tz, ry] of [[-32, -20, 0.28], [40, -22, -0.22]] as const) {
      const truck = createMilitarySupplyTruck();
      truck.position.set(tx, 0, tz);
      truck.rotation.y = ry;
      root.add(truck);
    }
    for (const [cx, cz, ry] of [[-11, -13.5, 0.3], [11, -13.5, -0.25], [-19, -20, 0.15]] as const) {
      const crate = createAmmoCrateStack();
      crate.position.set(cx, 0, cz);
      crate.rotation.y = ry;
      root.add(crate);
    }

    // 3. Waving Indian Tricolor Flags
    const mainFlag = createRealisticFlag("india", 13.0);
    mainFlag.group.position.set(FLAG_POS.x, 0, FLAG_POS.z);
    const rearFlag = createRealisticFlag("india", 12.0);
    rearFlag.group.position.set(18, 0, -28);
    root.add(mainFlag.group, rearFlag.group);

    // 4. Hero Gumnam Bhai (IND soldier, dead-center x=0, real RMS lip-sync!) + Bright Golden Rim Lights
    const gumnamGroup = new THREE.Group();
    const gumnam = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "salute",
      facing: "front",
      brow: "proud",
      mouth: "closed",
      scale: 1.32,
      position: [0, 0, 0],
      blinkSeed: 5,
    });
    gumnamGroup.add(gumnam.group);
    const gumnamRim = new THREE.PointLight("#ffe6b0", 5.5, 11, 1.35);
    gumnamRim.position.set(-1.5, 2.5, -1.8);
    const gumnamKey = new THREE.PointLight("#ffffff", 3.6, 10, 1.4);
    gumnamKey.position.set(1.6, 2.2, 2.2);
    gumnamGroup.add(gumnamRim, gumnamKey);
    root.add(gumnamGroup);

    // 4 Flanking Saluting Indian Soldiers (clean left/rear formation — clear of enemy tank blast zone at (4.8,-11.5)!)
    const flankCoords: ReadonlyArray<{ x: number; z: number; scale: number; seed: number }> = [
      { x: -3.2, z: -6.8, scale: 1.06, seed: 1 },
      { x: -6.0, z: -8.6, scale: 1.04, seed: 2 },
      { x: -8.8, z: -10.5, scale: 1.02, seed: 3 },
      { x: -1.8, z: -8.8, scale: 1.02, seed: 4 },
    ];
    const flankSoldiers = flankCoords.map((fc) => {
      const s = createSoldier({
        faction: "india",
        loadout: "rifle",
        pose: "salute",
        facing: "front",
        brow: "proud",
        mouth: "grin",
        scale: fc.scale,
        position: [fc.x, 0, fc.z],
        blinkSeed: fc.seed,
      });
      root.add(s.group);
      return { s, fc };
    });

    // 2 Symmetric Background Guards for Shot 4 (far behind hero at z=+6.5 — ZERO left-edge clipping!)
    const s4Guards = [{ x: -1.65, z: 6.5, seed: 11 }, { x: 1.65, z: 6.5, seed: 12 }].map((g) => {
      const s = createSoldier({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        facing: "front",
        brow: "proud",
        mouth: "closed",
        scale: 1.04,
        position: [g.x, 0, g.z],
        blinkSeed: g.seed,
      });
      s.group.visible = false;
      root.add(s.group);
      return { s, g };
    });

    // Pure India-only background platoon (NO PAK or RUSSIA ghost soldiers!)
    const crowdPts: Array<{ x: number; z: number; scale: number }> = [];
    for (let row = 0; row < 2; row++) {
      for (let x = -22; x <= 2; x += 2.8) {
        crowdPts.push({ x, z: -23.5 - row * 2.2, scale: 0.96 });
      }
    }
    const indiaPlatoon = createIndiaOnlyPlatoon(crowdPts);
    root.add(indiaPlatoon.group);

    // 5. 4 Real Indian Arjun Tanks parked proudly facing the border (+Z -> rotationY: Math.PI)
    const tanks = TANK_POSITIONS.map((tp, i) =>
      createIndianTank({
        position: [tp.x, 0, tp.z],
        rotationY: Math.PI,
        showTiranga: true,
        headlightsOn: true,
        unitNumber: `ARJUN-0${i + 1}`,
        baNumber: "INDIA-2027",
        inkOutlines: true,
      })
    );
    tanks.forEach((t) => root.add(t.group));

    // 5B. Enemy Tank target ("PAK-01") blown up by Baarood missile at f120 (~00:04)!
    const enemyTank = createIndianTank({
      position: [ENEMY_TANK_POS.x, 0, ENEMY_TANK_POS.z],
      rotationY: -0.35, // facing South-West toward India!
      showTiranga: false,
      camoColors: ["#3E473A", "#2A3027", "#555E4F"],
      headlightsOn: true,
      unitNumber: "PAK-01",
      baNumber: "ENEMY",
      scale: 0.96,
      inkOutlines: true,
    });
    const enemyTankMats: Array<{ mat: THREE.MeshStandardMaterial; origColor: THREE.Color; origRough: number }> = [];
    const seenMat = new Set<THREE.Material>();
    enemyTank.group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial && !seenMat.has(child.material)) {
        const cloned = child.material.clone();
        child.material = cloned;
        seenMat.add(cloned);
        enemyTankMats.push({ mat: cloned, origColor: cloned.color.clone(), origRough: cloned.roughness });
      }
    });
    root.add(enemyTank.group);

    // Baarood Missile (+Z nosecone, single -Z exhaust flame via day12india/missile.ts!)
    const baaroodMissile = createRealisticForwardMissile("BAAROOD-1", 1.15, false);
    baaroodMissile.wrapper.visible = false;
    root.add(baaroodMissile.wrapper);

    // Fireball Dome + Shockwave Ring + Permanent Charred Black Crater + Continuous Tank Fire & Smoke!
    const tankBoomDome = createPlasmaDome();
    tankBoomDome.mesh.position.set(ENEMY_TANK_POS.x, 0.4, ENEMY_TANK_POS.z);
    root.add(tankBoomDome.mesh);

    const tankShockRing = createShockwaveRing(9.5, "#ffe2b0");
    tankShockRing.mesh.position.set(ENEMY_TANK_POS.x, 0.45, ENEMY_TANK_POS.z);
    root.add(tankShockRing.mesh);

    const tankCrater = createBlastCrater(
      { id: "baarood_tank", x: ENEMY_TANK_POS.x, y: 0, z: ENEMY_TANK_POS.z, radius: 4.6, impactFrame: MISSILE_IMPACT_F },
      scorchTex,
      emberTex
    );
    root.add(tankCrater.group);

    const tankFire = createPersistentFireSmoke(
      [ENEMY_TANK_POS.x, 1.35, ENEMY_TANK_POS.z],
      smokeTex,
      MISSILE_IMPACT_F,
      1.15
    );
    root.add(tankFire.group);

    // 6. Real S-400 Air Defence Launcher (signs hidden, gunmetal phased-array radar face!)
    const s400RadarFaceMat = new THREE.MeshStandardMaterial({
      map: radarGridTex,
      color: "#6b7d93",
      metalness: 0.78,
      roughness: 0.36,
    });
    const s400 = createS400System();
    s400.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry instanceof THREE.PlaneGeometry || obj.geometry.type === "PlaneGeometry") {
          obj.visible = false;
        } else if (
          obj.geometry instanceof THREE.BoxGeometry &&
          obj.material instanceof THREE.MeshStandardMaterial &&
          obj.material.color.getHexString() === "cbd5e1"
        ) {
          obj.material = s400RadarFaceMat;
        }
      }
    });
    s400.group.position.set(S400_POS.x, 0, S400_POS.z);
    s400.group.rotation.y = 0.2;
    root.add(s400.group);

    const displayMissiles = [
      createRealisticForwardMissile("PR-01", 1.15, true),
      createRealisticForwardMissile("PR-02", 1.15, true),
    ];
    displayMissiles.forEach((m, i) => {
      m.wrapper.position.set(S400_POS.x - 4.2 + i * 1.4, 2.2, S400_POS.z + 1.8);
      m.wrapper.rotation.set(-Math.PI * 0.48, 0, 0);
      m.updateOsc(0, i, 0.001);
      root.add(m.wrapper);
    });

    // 7. Gleaming Agni-5 ICBM standing ready in open reinforced silo + gentle pressurized steam
    const siloGroup = new THREE.Group();
    siloGroup.position.set(AGNI5_POS.x, 0, AGNI5_POS.z);
    const concMat = new THREE.MeshStandardMaterial({ color: "#525a64", roughness: 0.85, metalness: 0.14 });
    const doorMat = new THREE.MeshStandardMaterial({ color: "#3d4650", metalness: 0.68, roughness: 0.42 });
    const pitMat = new THREE.MeshStandardMaterial({ color: "#15181c", roughness: 0.96 });
    const collar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.55, 10.6), concMat); collar.position.y = 0.275;
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.6, 28), pitMat); pit.position.y = 0.31;
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorL.position.set(-6.7, 0.72, 0);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorR.position.set(6.7, 0.72, 0);
    siloGroup.add(collar, pit, doorL, doorR);
    root.add(siloGroup);

    const agni5 = createRealisticAgni5();
    agni5.group.position.set(AGNI5_POS.x, 0.35, AGNI5_POS.z);
    agni5.updateFlame(0, 0.0);
    root.add(agni5.group);

    const siloSteam = createSiloSteamRing(steamTex, 14);
    siloSteam.group.position.set(AGNI5_POS.x, 0.35, AGNI5_POS.z);
    root.add(siloSteam.group);

    // 8. Upgraded Beveled Gunmetal KALI-5000 Turret (zero blocking bunker walls, cyan core!)
    const kali = createRealisticKali5000();
    kali.group.position.set(KALI_POS.x, 0, KALI_POS.z);
    root.add(kali.group);

    // 9. Twin Real IAF Rafale Jets (roaring overhead with tricolor smoke trails!)
    const rafales = [
      createForwardRafaleJet(2.15, "RB-001"),
      createForwardRafaleJet(2.15, "RB-008"),
    ];
    rafales.forEach((r) => root.add(r.wrapper));

    // 10. 3D Celebratory Fireworks + Tank Blast Spark System
    const fireworks = createInstancedSparkSystem(380);
    root.add(fireworks.mesh);

    return {
      root, skyDome, mountains, battlefield, groundGeo, groundMat, ground,
      mainFlag, rearFlag, gumnamGroup, gumnam, flankSoldiers, s4Guards, indiaPlatoon,
      enemyTank, enemyTankMats, baaroodMissile, tankBoomDome, tankShockRing, tankCrater, tankFire,
      s400, agni5, siloSteam, kali, rafales, fireworks,
      smokeTex, steamTex, scorchTex, emberTex, radarGridTex, goldenSkyTex, s400RadarFaceMat, concMat, doorMat, pitMat,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.24;
    return () => {
      world.skyDome.dispose(); world.groundGeo.dispose(); world.groundMat.dispose();
      world.mainFlag.dispose(); world.rearFlag.dispose(); world.indiaPlatoon.dispose();
      world.tankBoomDome.dispose(); world.tankShockRing.dispose(); world.tankCrater.dispose(); world.tankFire.dispose();
      world.agni5.dispose(); world.siloSteam.dispose(); world.kali.dispose();
      world.fireworks.dispose(); world.smokeTex.dispose(); world.steamTex.dispose();
      world.scorchTex.dispose(); world.emberTex.dispose(); world.radarGridTex.dispose();
      world.goldenSkyTex.dispose(); world.s400RadarFaceMat.dispose();
      world.concMat.dispose(); world.doorMat.dispose(); world.pitMat.dispose();
    };
  }, [gl, world]);

  const prevFrame = useRef(-1);
  if (prevFrame.current !== frame) {
    prevFrame.current = frame;

    camera.position.set(...camState.position);
    camera.lookAt(...camState.lookAt);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
    }

    // Waving Tricolor flags
    world.mainFlag.updateWave(frame);
    world.rearFlag.updateWave(frame + 12);

    // Real voiceover lip-sync mouth shape for Hero Gumnam Bhai!
    const mouth = voMouthShape(frame);
    const isS4 = frame >= S3_END && frame < S4_END;
    if (isS4) {
      // Shot 4: Hero centered dead-on (x=0, z=+3.5) facing camera with active lip-sync!
      world.gumnamGroup.position.set(HERO_S4_POS.x, 0, HERO_S4_POS.z);
      world.gumnamGroup.rotation.y = Math.atan2(camState.position[0] - HERO_S4_POS.x, camState.position[2] - HERO_S4_POS.z);
      world.gumnam.update({
        faction: "india",
        loadout: "none",
        pose: "point",
        facing: "front",
        brow: "proud",
        mouth,
        frame,
        fps: 30,
        blinkSeed: 5,
      });
      world.s4Guards.forEach(({ s, g }) => {
        s.group.visible = true;
        s.group.rotation.y = Math.atan2(camState.position[0] - g.x, camState.position[2] - g.z);
        s.update({
          faction: "india",
          loadout: "rifle",
          pose: "salute",
          facing: "front",
          brow: "proud",
          mouth: "closed",
          frame: frame + g.seed * 6,
          fps: 30,
          blinkSeed: g.seed,
        });
      });
    } else {
      world.gumnamGroup.position.set(HERO_POS.x, 0, HERO_POS.z);
      world.gumnamGroup.rotation.y = Math.atan2(camState.position[0] - HERO_POS.x, camState.position[2] - HERO_POS.z);
      world.gumnam.update({
        faction: "india",
        loadout: "none",
        pose: frame < 52 ? "wave" : "salute",
        facing: "front",
        brow: "proud",
        mouth: frame < S1_END || (frame >= S4_END && frame < S5_END) ? mouth : "grin",
        frame,
        fps: 30,
        blinkSeed: 5,
      });
      world.s4Guards.forEach(({ s }) => { s.group.visible = false; });
    }

    // Flanking saluting Indian soldiers face camera cleanly (only visible in background Shots 1,2,3,5)
    world.flankSoldiers.forEach(({ s, fc }) => {
      s.group.visible = !isS4;
      if (!s.group.visible) return;
      s.group.rotation.y = Math.atan2(camState.position[0] - fc.x, camState.position[2] - fc.z);
      s.update({
        faction: "india",
        loadout: "rifle",
        pose: frame < 45 ? "cheer" : "salute",
        facing: "front",
        brow: "proud",
        mouth: "grin",
        frame: frame + fc.seed * 7,
        fps: 30,
        blinkSeed: fc.seed,
      });
    });

    world.indiaPlatoon.update(camState.position);

    // Baarood Missile Launch (f90) -> Enemy Tank Explosion (f120) -> Permanent Crater & Burning Tank!
    const m = evalBaaroodMissile(frame);
    world.baaroodMissile.wrapper.visible = m.active;
    if (m.active) {
      world.baaroodMissile.wrapper.position.set(...m.pos);
      world.baaroodMissile.wrapper.lookAt(...m.next);
      world.baaroodMissile.updateOsc(frame, 1, 1.0);
    }

    const boomAge = frame - MISSILE_IMPACT_F;
    world.tankBoomDome.update(boomAge);
    if (boomAge >= 0) {
      world.tankBoomDome.mesh.scale.multiplyScalar(0.28); // crisp ~7.5m fireball centered cleanly on tank!
    }
    world.tankShockRing.update(boomAge, 28);
    world.tankCrater.update(frame);
    world.tankFire.update(frame, camState.position);

    // Deterministically char enemy tank (#1e1e1e) and tilt damaged off-axis at impact!
    if (frame >= MISSILE_IMPACT_F) {
      world.enemyTank.group.rotation.set(0.16, -0.35, -0.22);
      world.enemyTank.group.position.y = -0.14;
      world.enemyTankMats.forEach((em) => { em.mat.color.set("#1e1e1e"); em.mat.roughness = 0.95; });
    } else {
      world.enemyTank.group.rotation.set(0, -0.35, 0);
      world.enemyTank.group.position.y = 0;
      world.enemyTankMats.forEach((em) => { em.mat.color.copy(em.origColor); em.mat.roughness = em.origRough; });
    }

    // Active systems
    world.s400.update(frame, frame >= S1_END && frame < S2_END);
    world.siloSteam.update(frame, frame >= S1_END && frame < S2_END + 60, camState.position);
    world.kali.update(frame, camState.position);

    // Twin Rafale Jets swooping low overhead during Shot 2 & Shot 5!
    const showRafalesS2 = frame >= S1_END && frame < S2_END;
    const showRafalesS5 = frame >= S4_END && frame < S5_END;
    world.rafales.forEach((rf, i) => {
      rf.wrapper.visible = showRafalesS2 || showRafalesS5;
      if (!rf.wrapper.visible) return;
      if (showRafalesS2) {
        const u = clamp((frame - S1_END) / Math.max(1, S2_END - S1_END), 0, 1);
        const rx = lerp(-56, 52, u) - i * 10;
        const ry = 18.5 + i * 3.8 + Math.sin(u * Math.PI) * 3.0;
        const rz = lerp(-12, -24, u) - i * 7;
        rf.wrapper.position.set(rx, ry, rz);
        rf.wrapper.lookAt(rx + 18, ry + 0.8, rz - 2.0);
      } else {
        const u = clamp((frame - S4_END) / Math.max(1, S5_END - S4_END), 0, 1);
        const rx = lerp(-58, 56, u) - i * 12;
        const ry = 17.0 + i * 4.2;
        const rz = lerp(-6, -18, u) - i * 6;
        rf.wrapper.position.set(rx, ry, rz);
        rf.wrapper.lookAt(rx + 18, ry + 0.6, rz - 2.0);
      }
      updateRafaleJet(rf.jet, timeSec + i, { afterburner: 1.0, tricolorSmoke: true, bank: -0.14 });
    });

    // 3D golden/saffron/green/white fireworks + tank blast sparks
    const activeBursts = FIREWORK_BURSTS.filter((ev) => frame >= ev.frame && frame <= ev.frame + (ev.lifeFrames ?? 44));
    world.fireworks.update(frame, activeBursts);
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: ["#6a96c7"] }),
    React.createElement("fog", { attach: "fog", args: ["#e3b587", 210 + dustIntensity, 520] }),
    React.createElement("hemisphereLight", { args: ["#cfe8ff", "#d4a26a", 2.25] }),
    React.createElement("directionalLight", {
      position: [-36, 32, 48],
      intensity: 2.75,
      color: "#ffd9a0",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -54,
      "shadow-camera-right": 54,
      "shadow-camera-top": 54,
      "shadow-camera-bottom": -54,
    }),
    React.createElement("directionalLight", { position: [40, 26, -42], intensity: 1.25, color: "#9ecfff" }),
    React.createElement("primitive", { object: world.skyDome.mesh }),
    React.createElement("primitive", { object: world.mountains }),
    React.createElement("primitive", { object: world.ground }),
    React.createElement("primitive", { object: world.battlefield.group }),
    React.createElement("primitive", { object: world.root })
  );
};
