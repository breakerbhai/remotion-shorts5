// NEW YEAR 2027 LIVE PROMO — REAL 3D GOLDEN-HOUR BORDER OUTPOST WORLD
// Reuses REAL military kit assets from day12india/day13mega/kit (day12india & day13mega untouched!):
//   - createBattlefield PBR desert textures (dustIntensity = 0!)
//   - createSoldier (Gumnam Bhai hero + saluting/patrolling Indian soldiers)
//   - createIndianTank (4 Arjun tanks in formation)
//   - createS400System (signs hidden, dark gunmetal radar face)
//   - createForwardRafaleJet (twin IAF Rafales roaring overhead with tricolor smoke!)
//   - createRealisticForwardMissile (via day12india/missile.ts)
//   - createRealisticAgni5 (open silo with pressurized steam)
//   - createRealisticKali5000 (beveled #4a5568 metallic gunmetal, cyan rings, r=8.8m red lock ring, zero bunker walls)
//   - createRealisticFlag ("india", waving Tricolor) + 3D sky fireworks!

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createSoldier,
  updateRafaleJet,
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
  createDetailedSoldierCrowd,
  createForwardRafaleJet,
  createRealisticAgni5,
  createRealisticFlag,
  createRealisticForwardMissile,
  createRealisticKali5000,
  type SoldierCrowdPlacement,
} from "../day13mega/models";
import {
  createInstancedSparkSystem,
  createSiloSteamRing,
  makeGunmetalRadarGridTexture,
  makeSoftDiscTexture,
  type SparkBurstEvent,
} from "../day13mega/fx";
import { S1_END, S2_END, S3_END, S4_END, S5_END, clamp, lerp } from "./constants";
import {
  AGNI5_POS,
  FLAG_POS,
  HERO_POS,
  KALI_POS,
  PATROL_Z,
  S400_POS,
  TANK_POSITIONS,
  evalPatrolX,
  promoCamera,
} from "./timeline";

const dustIntensity = 0; // ENFORCED: zero dust haze!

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

  // Warm glowing golden-hour sun halo on horizon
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

const FIREWORK_BURSTS: readonly SparkBurstEvent[] = [
  // Scene 1: Bright golden/cyan/Tricolor fireworks high in sky above flag & hero!
  { frame: 4, pos: [-8, 13.5, -22], count: 44, lifeFrames: 42, speedMult: 0.42, colorStart: "#ffd700", colorEnd: "#ff8c00" },
  { frame: 26, pos: [7, 14.8, -24], count: 42, lifeFrames: 42, speedMult: 0.4, colorStart: "#00e5ff", colorEnd: "#38bdf8" },
  { frame: 58, pos: [0, 16.5, -26], count: 48, lifeFrames: 44, speedMult: 0.44, colorStart: "#ffd700", colorEnd: "#ff9933" },
  { frame: 88, pos: [-10, 15.0, -24], count: 46, lifeFrames: 42, speedMult: 0.45, colorStart: "#ff9933", colorEnd: "#ffd700" },
  { frame: 108, pos: [9, 13.8, -22], count: 44, lifeFrames: 42, speedMult: 0.42, colorStart: "#22c55e", colorEnd: "#ffd700" },
  // Scene 5: Grand finale golden fireworks above the entire border base!
  { frame: 765, pos: [-12, 18.0, -26], count: 48, lifeFrames: 46, speedMult: 0.48, colorStart: "#ffd700", colorEnd: "#ff8c00" },
  { frame: 805, pos: [14, 20.0, -28], count: 48, lifeFrames: 46, speedMult: 0.48, colorStart: "#00e5ff", colorEnd: "#ffd700" },
  { frame: 850, pos: [0, 22.0, -32], count: 52, lifeFrames: 48, speedMult: 0.52, colorStart: "#ff9933", colorEnd: "#ffffff" },
  { frame: 892, pos: [-14, 21.0, -24], count: 52, lifeFrames: 50, speedMult: 0.5, colorStart: "#ffd700", colorEnd: "#ff9900" },
  { frame: 912, pos: [12, 23.0, -22], count: 52, lifeFrames: 50, speedMult: 0.5, colorStart: "#22c55e", colorEnd: "#ffd700" },
  { frame: 940, pos: [2, 24.0, -28], count: 56, lifeFrames: 50, speedMult: 0.52, colorStart: "#ffd700", colorEnd: "#00e5ff" },
];

export const PromoWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;
  const { camera, gl } = useThree();
  const camState = promoCamera(frame);

  const world = useMemo(() => {
    const root = new THREE.Group();
    const steamTex = makeSoftDiscTexture("steam");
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

    // Flat sunlit desert ground plane around border outpost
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
    const fencePosts: THREE.Group[] = [];
    for (let x = -30; x <= 30; x += 6) {
      const sb = createSandbagAndWirePost();
      sb.position.set(x, 0, 10.0);
      sb.rotation.y = Math.PI;
      root.add(sb);
      fencePosts.push(sb);
    }

    // Rear military camp props framing wide hero shots cleanly (zero sightline overlap!)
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

    // 4. Hero Gumnam Bhai (dead-center foreground!) + Bright Golden Rim Lights
    const gumnamGroup = new THREE.Group();
    const gumnam = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "salute",
      facing: "front",
      brow: "proud",
      mouth: "grin",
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

    // 6 Flanking Saluting Indian Soldiers (V-formation behind Gumnam Bhai)
    const flankCoords: ReadonlyArray<{ x: number; z: number; scale: number; seed: number }> = [
      { x: -3.2, z: -6.5, scale: 1.06, seed: 1 },
      { x: 3.2, z: -6.5, scale: 1.06, seed: 2 },
      { x: -6.2, z: -8.5, scale: 1.04, seed: 3 },
      { x: 6.2, z: -8.5, scale: 1.04, seed: 4 },
      { x: -9.0, z: -10.4, scale: 1.02, seed: 6 },
      { x: 9.0, z: -10.4, scale: 1.02, seed: 7 },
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

    // 4 Patrolling Indian Riflemen accompanying Gumnam Bhai in Shot 4 along border fence
    const patrolOffs: ReadonlyArray<{ dx: number; dz: number; seed: number }> = [
      { dx: -4.0, dz: -1.6, seed: 11 },
      { dx: -2.0, dz: -0.9, seed: 12 },
      { dx: 2.1, dz: -1.2, seed: 13 },
      { dx: 4.1, dz: -1.8, seed: 14 },
    ];
    const patrolSoldiers = patrolOffs.map((po) => {
      const s = createSoldier({
        faction: "india",
        loadout: "rifle",
        pose: "march",
        facing: "front",
        brow: "proud",
        mouth: "closed",
        scale: 1.08,
        position: [0, 0, 0],
        blinkSeed: po.seed,
      });
      s.group.visible = false;
      root.add(s.group);
      return { s, po };
    });

    // Background Indian Infantry Crowd (kept >18.5m away from KALI-5000 orbit!)
    const crowdPts: SoldierCrowdPlacement[] = [];
    for (let row = 0; row < 2; row++) {
      for (let x = -22; x <= 6; x += 2.8) {
        if (Math.hypot(x - KALI_POS.x, -23.5 - row * 2.2 - KALI_POS.z) < 18.5) continue;
        crowdPts.push({ x, y: 0, z: -23.5 - row * 2.2, rotY: 0, scale: 0.96, faction: "india" });
      }
    }
    const armyCrowd = createDetailedSoldierCrowd(crowdPts);
    root.add(armyCrowd.group);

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

    // Display missiles from real day12india/missile.ts mounted cleanly beside S-400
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

    // 10. 3D Celebratory Fireworks Spark System (upper sky bursts in Shots 1 & 5)
    const fireworks = createInstancedSparkSystem(360);
    root.add(fireworks.mesh);

    return {
      root, skyDome, mountains, battlefield, groundGeo, groundMat, ground,
      mainFlag, rearFlag, gumnamGroup, gumnam, flankSoldiers, patrolSoldiers, armyCrowd,
      s400, agni5, siloSteam, kali, rafales, fireworks,
      steamTex, radarGridTex, goldenSkyTex, s400RadarFaceMat, concMat, doorMat, pitMat,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.24;
    return () => {
      world.skyDome.dispose(); world.groundGeo.dispose(); world.groundMat.dispose();
      world.mainFlag.dispose(); world.rearFlag.dispose(); world.armyCrowd.dispose();
      world.agni5.dispose(); world.siloSteam.dispose(); world.kali.dispose();
      world.fireworks.dispose(); world.steamTex.dispose(); world.radarGridTex.dispose();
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

    // Hero Gumnam Bhai: salute/wave at outpost (Shots 1,2,3,5) OR march along border fence (Shot 4)!
    const isPatrol = frame >= S3_END && frame < S4_END;
    if (isPatrol) {
      const px = evalPatrolX(frame);
      world.gumnamGroup.position.set(px, 0, PATROL_Z);
      world.gumnamGroup.rotation.y = Math.atan2(camState.position[0] - px, camState.position[2] - PATROL_Z);
      world.gumnam.update({
        faction: "india",
        loadout: "none",
        pose: "march",
        facing: "front",
        brow: "proud",
        mouth: "grin",
        frame,
        fps: 30,
        blinkSeed: 5,
      });
      world.patrolSoldiers.forEach(({ s, po }) => {
        s.group.visible = true;
        const sx = px + po.dx;
        const sz = PATROL_Z + po.dz;
        s.group.position.set(sx, 0, sz);
        s.group.rotation.y = Math.atan2(camState.position[0] - sx, camState.position[2] - sz);
        s.update({
          faction: "india",
          loadout: "rifle",
          pose: "march",
          facing: "front",
          brow: "proud",
          mouth: "closed",
          frame: frame + po.seed * 5,
          fps: 30,
          blinkSeed: po.seed,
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
        mouth: "grin",
        frame,
        fps: 30,
        blinkSeed: 5,
      });
      world.patrolSoldiers.forEach(({ s }) => { s.group.visible = false; });
    }

    // Flanking saluting Indian soldiers face camera cleanly
    world.flankSoldiers.forEach(({ s, fc }) => {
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

    world.armyCrowd.updateBillboards(camState.position, 0, []);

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

    // 3D golden/cyan/Tricolor fireworks in upper sky during Shots 1 & 5!
    const activeBursts = FIREWORK_BURSTS.filter((ev) => frame >= ev.frame && frame <= ev.frame + (ev.lifeFrames ?? 44));
    world.fireworks.update(frame, activeBursts);
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: ["#6a96c7"] }),
    React.createElement("fog", { attach: "fog", args: ["#e3b587", 210 + dustIntensity, 520] }),
    // Bright celebratory golden-hour sunset lighting across ALL 5 shots!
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
