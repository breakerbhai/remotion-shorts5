// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") THREE.JS WORLD
// Rebuilt in the Day 2 crisp 2.5D ink-outlined toon style:
// - Seamless textured Day 2 desert battlefield + sky dome (no flat mud apron)
// - Wide Weapon Spacing (>= 24m): BrahMos (-26,-4), S-400 (+26,-4), Agni-5 (0,-18)
// - 48 articulated Indian soldiers (createSoldier, zero silhouettes, >= 2.35m spacing)
// - 3-Nation Enemy Ridge (z = -36m): Pakistan (-18), China (0), USA (+18) with flags,
//   flag-badged articulated soldiers, tanks, heavy missile launchers & toon smoke clouds
// - Animated crisp toon desert dust particles & sand wisps across the entire battlefield

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createRafaleJet,
  createSoldier,
  getBattlefieldGroundHeight,
  periodicBlink,
  talk,
  updateRafaleJet,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import {
  AGNI5_POS,
  ALL_DETAILED_SOLDIERS,
  ARJUN_TANK_POS,
  BRAHMOS_POS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  ENEMY_RIDGE_FLAGS,
  ENEMY_RIDGE_UNITS,
  INDIA_FLAGS,
  INDIA_WATCHTOWER_POS,
  JASOOS_POS,
  MILESTONE_BOARD_POS,
  S400_POS,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import {
  DAY7_INDIA_FPS,
  day7Camera,
  getDay7Lighting,
  getRafalePose,
} from "./timeline";
import { getDay7VoRms } from "./voRms";
import {
  createAgni5GoldenHologram,
  createAmmoCrateStack,
  createBrahMosLauncher,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay7GoldenJasoos,
  createDesertDustParticles,
  createEnemyHeavyMissileLauncher,
  createEnemyRidgeSmokeClouds,
  createMilitarySupplyTruck,
  createS400System,
  createSandbagAndWirePost,
  createTacticalMilestoneBoard,
  createTacticalRadarDish,
  createWavingNationalFlag,
  type Agni5HologramHandle,
  type BrahMosHandle,
  type Day7GoldenJasoosHandle,
  type DesertDustFxHandle,
  type EnemySmokeCloudsHandle,
  type MilestoneBoardHandle,
  type RadarDishHandle,
  type S400SystemHandle,
  type WavingFlagHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const Day7World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY7_INDIA_FPS;
  const { camera, gl } = useThree();

  const camState = day7Camera(frame);
  const lighting = getDay7Lighting(frame);
  const voRms = getDay7VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: false,
      showTiranga: false,
      showOutpostTents: false,
      inkOutlines: true,
      dustIntensity: 0.42,
    });

    // Day 2 style seamless terrain & sky dome expansion matching battlefield textures
    const extGeo = new THREE.PlaneGeometry(240, 240, 84, 84);
    extGeo.rotateX(-Math.PI / 2);
    extGeo.translate(0, -0.02, -4);
    const extPos = extGeo.getAttribute("position");
    for (let i = 0; i < extPos.count; i++) {
      const px = extPos.getX(i);
      const pz = extPos.getZ(i);
      extPos.setY(i, getBattlefieldGroundHeight(px, pz) - 0.015);
    }
    extPos.needsUpdate = true;
    extGeo.computeVertexNormals();

    const extGroundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FFFFFF"),
      map: battlefield.textures.groundMap,
      bumpMap: battlefield.textures.groundBump,
      bumpScale: 0.065,
      roughnessMap: battlefield.textures.groundRoughness,
      roughness: 0.92,
      metalness: 0.03,
    });
    const extGround = new THREE.Mesh(extGeo, extGroundMat);
    extGround.receiveShadow = true;

    const expandedSkyGeo = new THREE.SphereGeometry(280, 32, 20);
    const expandedSkyMat = new THREE.MeshBasicMaterial({
      map: battlefield.textures.skyMap,
      side: THREE.BackSide,
      fog: false,
    });
    const expandedSky = new THREE.Mesh(expandedSkyGeo, expandedSkyMat);

    const indiaSoldiers: SoldierEntry[] = [];
    const enemySoldiers: SoldierEntry[] = [];
    let jasoosHandle: Day7GoldenJasoosHandle | null = null;

    for (const slot of ALL_DETAILED_SOLDIERS) {
      if (slot.role === "jasoos") {
        jasoosHandle = createDay7GoldenJasoos({
          pose: slot.pose,
          brow: "proud",
          mouth: "closed",
          scale: slot.scale,
          position: [slot.x, slot.y, slot.z],
          blinkSeed: slot.blinkSeed,
        });
      } else {
        const handle = createSoldier({
          faction: slot.faction,
          loadout: slot.loadout,
          pose: slot.pose,
          brow: slot.side === "enemy" ? "angry" : "neutral",
          mouth: "closed",
          username: slot.username,
          scale: slot.scale,
          position: [slot.x, slot.y, slot.z],
          blinkSeed: slot.blinkSeed,
        });
        if (slot.side === "enemy") {
          enemySoldiers.push({ slot, handle });
        } else {
          indiaSoldiers.push({ slot, handle });
        }
      }
    }

    const jasoosHaloMat = new THREE.MeshBasicMaterial({
      color: "#FFD700",
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const jasoosHalo = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.94, 32), jasoosHaloMat);
    jasoosHalo.rotation.x = -Math.PI / 2;
    jasoosHalo.position.set(
      JASOOS_POS.x,
      getBattlefieldGroundHeight(JASOOS_POS.x, JASOOS_POS.z) + 0.08,
      JASOOS_POS.z
    );

    const arjunTank: TankHandle = createIndianTank({
      position: [
        ARJUN_TANK_POS.x,
        getBattlefieldGroundHeight(ARJUN_TANK_POS.x, ARJUN_TANK_POS.z),
        ARJUN_TANK_POS.z,
      ],
      rotationY: ARJUN_TANK_POS.rotationY,
      turretYaw: ARJUN_TANK_POS.turretYaw,
      showTiranga: true,
      unitNumber: "ARJUN-01",
      inkOutlines: true,
    });

    // 3-Nation Enemy Ridge Tanks & Heavy Missile Launchers (Pakistan -18, China 0, USA +18 at z=-36)
    const enemyTanks: TankHandle[] = [];
    const enemyLaunchers: THREE.Group[] = [];
    for (const eu of ENEMY_RIDGE_UNITS) {
      const camo: [string, string, string] =
        eu.country === "pakistan"
          ? ["#2D4A30", "#1C2E1E", "#446848"]
          : eu.country === "china"
          ? ["#4E3530", "#2F1E1B", "#6A4740"]
          : ["#4E545E", "#2D3138", "#6C7482"];
      const tank = createIndianTank({
        unitNumber: eu.country === "pakistan" ? "PAK-01" : eu.country === "china" ? "CHN-02" : "USA-03",
        baNumber: `HOSTILE-${eu.country.toUpperCase()}`,
        showTiranga: false,
        camoColors: camo,
        headlightsOn: true,
        position: [eu.tankX, getBattlefieldGroundHeight(eu.tankX, eu.tankZ), eu.tankZ],
        rotationY: eu.tankRotY,
        scale: 0.9,
        inkOutlines: true,
      });
      enemyTanks.push(tank);

      const launcher = createEnemyHeavyMissileLauncher(eu.country);
      launcher.position.set(
        eu.launcherX,
        getBattlefieldGroundHeight(eu.launcherX, eu.launcherZ),
        eu.launcherZ
      );
      launcher.rotation.y = eu.country === "pakistan" ? 0.14 : eu.country === "usa" ? -0.14 : 0;
      enemyLaunchers.push(launcher);
    }

    const enemySmokeClouds: EnemySmokeCloudsHandle = createEnemyRidgeSmokeClouds(
      ENEMY_RIDGE_UNITS.map((u) => ({ x: u.smokeX, z: u.smokeZ }))
    );

    const brahmos: BrahMosHandle = createBrahMosLauncher();
    brahmos.group.position.set(
      BRAHMOS_POS.x,
      getBattlefieldGroundHeight(BRAHMOS_POS.x, BRAHMOS_POS.z),
      BRAHMOS_POS.z
    );
    brahmos.group.rotation.y = 0.24;

    const s400: S400SystemHandle = createS400System();
    s400.group.position.set(
      S400_POS.x,
      getBattlefieldGroundHeight(S400_POS.x, S400_POS.z),
      S400_POS.z
    );
    s400.group.rotation.y = -0.24;

    const agni5: Agni5HologramHandle = createAgni5GoldenHologram();
    agni5.group.position.set(
      AGNI5_POS.x,
      getBattlefieldGroundHeight(AGNI5_POS.x, AGNI5_POS.z),
      AGNI5_POS.z
    );

    const milestoneBoard: MilestoneBoardHandle = createTacticalMilestoneBoard();
    milestoneBoard.group.position.set(
      MILESTONE_BOARD_POS.x,
      getBattlefieldGroundHeight(MILESTONE_BOARD_POS.x, MILESTONE_BOARD_POS.z),
      MILESTONE_BOARD_POS.z
    );
    milestoneBoard.group.rotation.y = MILESTONE_BOARD_POS.rotY;

    const indiaFlags: WavingFlagHandle[] = INDIA_FLAGS.map((f) => {
      const wf = createWavingNationalFlag(
        f.country,
        f.poleHeight,
        f.flagWidth,
        f.flagHeight
      );
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const enemyFlags: WavingFlagHandle[] = ENEMY_RIDGE_FLAGS.map((f) => {
      const wf = createWavingNationalFlag(
        f.country,
        f.poleHeight,
        f.flagWidth,
        f.flagHeight
      );
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const campWatchtower = createCampWatchtower();
    campWatchtower.position.set(
      INDIA_WATCHTOWER_POS.x,
      getBattlefieldGroundHeight(INDIA_WATCHTOWER_POS.x, INDIA_WATCHTOWER_POS.z),
      INDIA_WATCHTOWER_POS.z
    );
    campWatchtower.rotation.y = 0.25;

    const campTents = CAMP_TENTS.map((p) => {
      const g = createCamoCampTent();
      g.position.set(p.x, p.y, p.z);
      g.rotation.y = p.rotY;
      return g;
    });

    const campTrucks = CAMP_TRUCKS.map((p) => {
      const g = createMilitarySupplyTruck();
      g.position.set(p.x, p.y, p.z);
      g.rotation.y = p.rotY;
      return g;
    });

    const campRadars: RadarDishHandle[] = CAMP_RADARS.map((p) => {
      const r = createTacticalRadarDish();
      r.group.position.set(p.x, p.y, p.z);
      r.group.rotation.y = p.rotY;
      return r;
    });

    const campCrates = CAMP_CRATE_STACKS.map((p) => {
      const g = createAmmoCrateStack();
      g.position.set(p.x, p.y, p.z);
      g.rotation.y = p.rotY;
      return g;
    });

    const campSandbagPosts = CAMP_SANDBAG_POSTS.map((p) => {
      const g = createSandbagAndWirePost();
      g.position.set(p.x, p.y, p.z);
      g.rotation.y = p.rotY;
      return g;
    });

    const campGroundDetails = createCampGroundDetails();
    const desertDust: DesertDustFxHandle = createDesertDustParticles();

    const rafales = [
      createRafaleJet({ scale: 1.45, afterburner: 1.35, tricolorSmoke: true }),
      createRafaleJet({ scale: 1.35, afterburner: 1.3, tricolorSmoke: true }),
    ];

    return {
      battlefield,
      extGeo,
      extGroundMat,
      extGround,
      expandedSkyGeo,
      expandedSkyMat,
      expandedSky,
      indiaSoldiers,
      enemySoldiers,
      enemyTanks,
      enemyLaunchers,
      enemySmokeClouds,
      jasoosHandle,
      jasoosHalo,
      arjunTank,
      brahmos,
      s400,
      agni5,
      milestoneBoard,
      indiaFlags,
      enemyFlags,
      campWatchtower,
      campTents,
      campTrucks,
      campRadars,
      campCrates,
      campSandbagPosts,
      campGroundDetails,
      desertDust,
      rafales,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.07;
    return () => {
      worldObjects.extGeo.dispose();
      worldObjects.extGroundMat.dispose();
      worldObjects.expandedSkyGeo.dispose();
      worldObjects.expandedSkyMat.dispose();
      worldObjects.desertDust.dispose();
      worldObjects.enemySmokeClouds.dispose();
    };
  }, [gl, worldObjects]);

  const prevFrameRef = useRef(-1);

  if (prevFrameRef.current !== frame) {
    prevFrameRef.current = frame;

    camera.position.set(...camState.position);
    camera.lookAt(...camState.lookAt);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = camState.fov;
      camera.updateProjectionMatrix();
    }
    camera.rotateZ(camState.roll);

    worldObjects.battlefield.setAtmosphere({
      windPhase: timeSec * 1.9,
      dustIntensity: 0.45,
    });

    if (camera instanceof THREE.PerspectiveCamera) {
      worldObjects.desertDust.update(frame, camera);
    }

    worldObjects.brahmos.update(frame, frame >= 510 && frame < 600);
    worldObjects.s400.update(frame, frame >= 600 && frame < 690);
    worldObjects.agni5.update(frame, frame >= 810 && frame < 900);
    worldObjects.milestoneBoard.update(frame);
    worldObjects.campRadars.forEach((r) => r.update(timeSec));

    worldObjects.arjunTank.setPose({
      turretYaw: Math.sin(timeSec * 0.5) * 0.12,
      gunElevation: 0.05,
    });

    // Enemy ridge strictly hidden in frames 0..90 (NO enemy flags in frame 0)
    // and revealed cleanly from frame 235 onwards during 3-Nation Ridge & wide finale
    const showEnemyRidge = frame >= 235;

    for (let i = 0; i < worldObjects.enemyTanks.length; i++) {
      const et = worldObjects.enemyTanks[i];
      et.group.visible = showEnemyRidge;
      if (showEnemyRidge) {
        et.setPose({
          trackPhase: (frame - 235) * 0.12,
          turretYaw: Math.sin(timeSec * 0.8 + i) * 0.08,
          gunElevation: 0.04,
        });
      }
    }
    for (const el of worldObjects.enemyLaunchers) {
      el.visible = showEnemyRidge;
    }
    worldObjects.enemySmokeClouds.update(frame, showEnemyRidge);

    const isHook = frame < 90;
    const isCampSweep = frame >= 90 && frame < 240;
    const isHeroOrbit = frame >= 390 && frame < 510;
    const isDualCta = frame >= 900 && frame < 1050;
    const isFinaleSalute = frame >= 1050;

    for (let idx = 0; idx < worldObjects.indiaSoldiers.length; idx++) {
      const { slot, handle } = worldObjects.indiaSoldiers[idx];
      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;

      const isHero = slot.role === "hero";
      const blink = periodicBlink(frame, DAY7_INDIA_FPS, slot.blinkSeed);

      let pose = slot.pose;
      let loadout = slot.loadout;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" = "proud";
      let mouth: "closed" | "open" | "round" | "wide" | "grin" | "laugh" = "closed";

      if (isHero) {
        mouth = talk(voRms);
        if (isHook) {
          brow = "shocked";
          pose = "ready";
          loadout = "rifle";
        } else if (isCampSweep) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isHeroOrbit) {
          brow = "proud";
          pose = "point";
          loadout = "none";
        } else if (isDualCta) {
          brow = "proud";
          pose = "wave";
          loadout = "none";
        } else if (isFinaleSalute) {
          brow = "proud";
          pose = "salute";
          loadout = "none";
        } else {
          brow = "proud";
          pose = "ready";
        }
      } else {
        if (isCampSweep) {
          loadout = slot.loadout === "flag" ? "flag" : "rifle";
          pose = "ready";
          brow = "angry";
        } else if ((isHeroOrbit || isDualCta) && idx % 2 === 0) {
          pose = "wave";
          loadout = slot.loadout === "flag" ? "flag" : "none";
          brow = "proud";
        } else if (isFinaleSalute) {
          brow = "proud";
          loadout = slot.loadout === "flag" ? "flag" : "none";
          if (loadout === "none") pose = "salute";
        }
      }

      handle.update({
        faction: slot.faction,
        loadout,
        pose,
        brow,
        mouth,
        blink,
        frame,
        fps: DAY7_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.7,
        username: slot.username,
      });
    }

    for (const { slot, handle } of worldObjects.enemySoldiers) {
      handle.group.visible = showEnemyRidge;
      if (!showEnemyRidge) continue;
      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;
      handle.update({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        brow: "angry",
        mouth: slot.pose === "laugh" ? "laugh" : "closed",
        blink: periodicBlink(frame, DAY7_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY7_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.5,
      });
    }

    if (worldObjects.jasoosHandle) {
      const yaw = Math.atan2(
        camState.position[0] - JASOOS_POS.x,
        camState.position[2] - JASOOS_POS.z
      );
      worldObjects.jasoosHandle.group.rotation.y = yaw;
      const slamPhase = isDualCta ? clamp((frame - 900) / 14, 0.15, 1.0) : 1.0;
      worldObjects.jasoosHandle.update({
        pose: isFinaleSalute ? "salute" : isDualCta ? "wave" : "ready",
        brow: isDualCta ? "proud" : "neutral",
        mouth: isDualCta ? talk(voRms) : "closed",
        fileSlamPhase: slamPhase,
        frame,
        fps: DAY7_INDIA_FPS,
        blinkSeed: 11,
      });
      worldObjects.jasoosHalo.scale.setScalar(1.0 + Math.sin(timeSec * 4.2) * 0.08);
    }

    worldObjects.indiaFlags.forEach((wf, i) => wf.updateWind(timeSec + i * 0.45));
    worldObjects.enemyFlags.forEach((wf, i) => {
      wf.group.visible = showEnemyRidge;
      if (showEnemyRidge) wf.updateWind(timeSec + 1.2 + i * 0.5);
    });

    worldObjects.rafales.forEach((rf, idx) => {
      const rp = getRafalePose(frame, idx);
      if (!rp.visible) {
        rf.visible = false;
        return;
      }
      rf.visible = true;
      rf.position.set(...rp.pos);
      rf.lookAt(...rp.lookAt);
      updateRafaleJet(rf, timeSec, {
        afterburner: 1.38,
        tricolorSmoke: true,
        bank: -0.18,
      });
    });
  }

  const isAgniSpotlight = frame >= 810 && frame < 900;

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: [lighting.skyTop] }),
    React.createElement("fog", {
      attach: "fog",
      args: [lighting.fogColor, lighting.fogNear, lighting.fogFar],
    }),
    React.createElement("ambientLight", {
      intensity: lighting.ambientIntensity,
      color: "#FFF6E6",
    }),
    React.createElement("hemisphereLight", {
      args: [lighting.skyHorizon, "#6D5B42", 0.98],
    }),
    React.createElement("directionalLight", {
      position: lighting.sunPosition,
      intensity: lighting.sunIntensity,
      color: lighting.sunColor,
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-near": 1,
      "shadow-camera-far": 180,
      "shadow-camera-left": -48,
      "shadow-camera-right": 48,
      "shadow-camera-top": 48,
      "shadow-camera-bottom": -48,
      "shadow-bias": -0.0004,
    }),
    React.createElement("directionalLight", {
      position: [8, 12, -44],
      intensity: lighting.rimSteelIntensity,
      color: lighting.rimSteelColor,
    }),
    React.createElement("pointLight", {
      position: [JASOOS_POS.x + 0.6, 3.0, JASOOS_POS.z + 1.8],
      intensity: 10,
      distance: 10,
      color: "#FFD700",
    }),
    React.createElement("pointLight", {
      position: [AGNI5_POS.x, 7.5, AGNI5_POS.z + 4.0],
      intensity: isAgniSpotlight ? 28 : 8,
      distance: 22,
      decay: 1.3,
      color: isAgniSpotlight ? "#FFD700" : "#60A5FA",
    }),
    React.createElement("primitive", { object: worldObjects.expandedSky }),
    React.createElement("primitive", { object: worldObjects.extGround }),
    React.createElement("primitive", { object: worldObjects.battlefield.group }),
    React.createElement("primitive", { object: worldObjects.campGroundDetails }),
    React.createElement("primitive", { object: worldObjects.campWatchtower }),
    ...worldObjects.campTents.map((g, i) =>
      React.createElement("primitive", { key: `tent_${i}`, object: g })
    ),
    ...worldObjects.campTrucks.map((g, i) =>
      React.createElement("primitive", { key: `trk_${i}`, object: g })
    ),
    ...worldObjects.campRadars.map((r, i) =>
      React.createElement("primitive", { key: `rad_${i}`, object: r.group })
    ),
    ...worldObjects.campCrates.map((g, i) =>
      React.createElement("primitive", { key: `crt_${i}`, object: g })
    ),
    ...worldObjects.campSandbagPosts.map((g, i) =>
      React.createElement("primitive", { key: `sbp_${i}`, object: g })
    ),
    React.createElement("primitive", { object: worldObjects.arjunTank.group }),
    ...worldObjects.enemyTanks.map((t, i) =>
      React.createElement("primitive", { key: `etk_${i}`, object: t.group })
    ),
    ...worldObjects.enemyLaunchers.map((g, i) =>
      React.createElement("primitive", { key: `eln_${i}`, object: g })
    ),
    React.createElement("primitive", { object: worldObjects.enemySmokeClouds.group }),
    React.createElement("primitive", { object: worldObjects.brahmos.group }),
    React.createElement("primitive", { object: worldObjects.s400.group }),
    React.createElement("primitive", { object: worldObjects.agni5.group }),
    React.createElement("primitive", { object: worldObjects.milestoneBoard.group }),
    React.createElement("primitive", { object: worldObjects.jasoosHalo }),
    ...(worldObjects.jasoosHandle
      ? [React.createElement("primitive", { key: "jasoos", object: worldObjects.jasoosHandle.group })]
      : []),
    ...worldObjects.indiaSoldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.enemySoldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.indiaFlags.map((f, i) =>
      React.createElement("primitive", { key: `inf_${i}`, object: f.group })
    ),
    ...worldObjects.enemyFlags.map((f, i) =>
      React.createElement("primitive", { key: `enf_${i}`, object: f.group })
    ),
    React.createElement("primitive", { object: worldObjects.desertDust.group }),
    ...worldObjects.rafales.map((r, i) =>
      React.createElement("primitive", { key: `rf_${i}`, object: r })
    )
  );
};
