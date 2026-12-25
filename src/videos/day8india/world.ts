// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") THREE.JS WORLD
// Day 2 / Segment Zero crisp #111111 ink-outlined toon aesthetic, ZERO blur.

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
  BRAHMOS_POS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  COMMANDER_ENDING_POS,
  COMMANDER_HANDLE,
  ENEMY_DETAILED_SOLDIERS,
  ENEMY_RIDGE_FLAGS,
  ENEMY_ZONES,
  HERO_ENDING_POS,
  HERO_POS,
  HERO_TANK_REST_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_FLAGS,
  INDIA_WATCHTOWER_POS,
  RUSSIA_ALLY_SOLDIERS,
  RUSSIA_FLAG,
  S400_POS,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import {
  DAY8_INDIA_FPS,
  day8Camera,
  getDay8Lighting,
  getRafalePose,
  getRussiaEntryProgress,
  getTankCommanderState,
} from "./timeline";
import { getDay8VoRms } from "./voRms";
import {
  createAgni5HazardLockedPad,
  createAmmoCrateStack,
  createBrahMosLauncher,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDesertDustParticles,
  createEnemyHeavyMissileLauncher,
  createEnemyRidgeInstancedCrowd,
  createEnemyRidgeSmokeClouds,
  createMassiveIndiaArmy16k,
  createMilitarySupplyTruck,
  createRussiaEntryConvoy,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  createTankHatchCommander,
  createTankRollingDust,
  type Agni5LockedPadHandle,
  type BrahMosHandle,
  type DesertDustFxHandle,
  type EnemyInstancedCrowdHandle,
  type EnemySmokeCloudsHandle,
  type HatchCommanderHandle,
  type MassiveArmyHandle,
  type RadarDishHandle,
  type RussiaConvoyHandle,
  type S400SystemHandle,
  type TankDustHandle,
  type WavingFlagHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

export const Day8World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY8_INDIA_FPS;
  const { camera, gl } = useThree();

  const camState = day8Camera(frame);
  const lighting = getDay8Lighting(frame);
  const voRms = getDay8VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: false,
      showTiranga: false,
      showOutpostTents: false,
      inkOutlines: true,
      dustIntensity: 0.4,
    });

    // Seamless textured desert floor & sky dome
    const extGeo = new THREE.PlaneGeometry(340, 340, 96, 96);
    extGeo.rotateX(-Math.PI / 2);
    extGeo.translate(0, -0.02, -6);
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

    const expandedSkyGeo = new THREE.SphereGeometry(320, 32, 20);
    const expandedSkyMat = new THREE.MeshBasicMaterial({
      map: battlefield.textures.skyMap,
      side: THREE.BackSide,
      fog: false,
    });
    const expandedSky = new THREE.Mesh(expandedSkyGeo, expandedSkyMat);

    // 16,900+ Massive Digital Army behind the foreground
    const massiveArmy: MassiveArmyHandle = createMassiveIndiaArmy16k();
    const enemyCrowd: EnemyInstancedCrowdHandle = createEnemyRidgeInstancedCrowd();

    // 48 articulated named foreground Indian followers + Hero @indiakifauj
    const indiaSoldiers: SoldierEntry[] = INDIA_DETAILED_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        brow: "proud",
        mouth: "closed",
        username: slot.username,
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    // Standing Tank Commander @asifrider.12 for Beat 5 Ending Pose (1350..1530)
    const commanderEndingHandle = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "point",
      brow: "proud",
      mouth: "closed",
      username: COMMANDER_HANDLE,
      scale: 1.08,
      position: [
        COMMANDER_ENDING_POS.x,
        getBattlefieldGroundHeight(COMMANDER_ENDING_POS.x, COMMANDER_ENDING_POS.z),
        COMMANDER_ENDING_POS.z,
      ],
      blinkSeed: 19,
    });

    // Russian Ally Escorts
    const russiaSoldiers: SoldierEntry[] = RUSSIA_ALLY_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: "russia",
        loadout: slot.loadout,
        pose: slot.pose,
        brow: "proud",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    // Articulated Front Enemy Soldiers (Pakistan, China, USA)
    const enemySoldiers: SoldierEntry[] = ENEMY_DETAILED_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        brow: "angry",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    // Hero Main Battle Tank + Hatch Commander @asifrider.12
    const arjunTank: TankHandle = createIndianTank({
      position: [
        HERO_TANK_REST_POS.x,
        getBattlefieldGroundHeight(HERO_TANK_REST_POS.x, HERO_TANK_REST_POS.z),
        HERO_TANK_REST_POS.z,
      ],
      rotationY: HERO_TANK_REST_POS.rotationY,
      turretYaw: HERO_TANK_REST_POS.turretYaw,
      showTiranga: true,
      unitNumber: "ARJUN-01",
      baNumber: "ASIFRIDER.12",
      inkOutlines: true,
    });
    const hatchCommander: HatchCommanderHandle = createTankHatchCommander();
    arjunTank.turret.add(hatchCommander.group);
    const tankDust: TankDustHandle = createTankRollingDust();

    // Russia Ally Convoy + Entry Dust Plume
    const russiaConvoy: RussiaConvoyHandle = createRussiaEntryConvoy();

    // Heavy 3-Nation Enemy Ridge: 9 Heavy Tanks + 6 Heavy Raised TEL Launchers + Smoke Plumes
    const enemyTanks: TankHandle[] = [];
    const enemyLaunchers: THREE.Group[] = [];
    const enemyWarningMat = new THREE.MeshBasicMaterial({ color: "#FF2E2E" });
    const enemyWarningOrbs: THREE.Mesh[] = [];

    for (const ez of ENEMY_ZONES) {
      const camo: [string, string, string] =
        ez.country === "pakistan"
          ? ["#2D4A30", "#1C2E1E", "#446848"]
          : ez.country === "china"
          ? ["#4E3530", "#2F1E1B", "#6A4740"]
          : ["#4E545E", "#2D3138", "#6C7482"];

      for (const tk of ez.tanks) {
        const tank = createIndianTank({
          unitNumber: tk.unit,
          baNumber: `HOSTILE-${ez.country.toUpperCase()}`,
          showTiranga: false,
          camoColors: camo,
          headlightsOn: true,
          position: [tk.x, getBattlefieldGroundHeight(tk.x, tk.z), tk.z],
          rotationY: tk.rotY,
          scale: 0.9,
          inkOutlines: true,
        });
        enemyTanks.push(tank);
      }

      for (const ln of ez.launchers) {
        const launcher = createEnemyHeavyMissileLauncher(ez.country);
        launcher.position.set(
          ln.x,
          getBattlefieldGroundHeight(ln.x, ln.z),
          ln.z
        );
        launcher.rotation.y = ln.rotY;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), enemyWarningMat);
        orb.position.set(0, 4.45, 0.25);
        launcher.add(orb);
        enemyWarningOrbs.push(orb);
        enemyLaunchers.push(launcher);
      }
    }

    const enemySmokeClouds: EnemySmokeCloudsHandle = createEnemyRidgeSmokeClouds(
      ENEMY_ZONES.map((z) => z.smokeCenter)
    );

    // Weapon Systems (wide 56m isolation)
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

    const agni5: Agni5LockedPadHandle = createAgni5HazardLockedPad();
    agni5.group.position.set(
      AGNI5_POS.x,
      getBattlefieldGroundHeight(AGNI5_POS.x, AGNI5_POS.z),
      AGNI5_POS.z
    );

    // National Flags (India, Russia, Pakistan, China, USA)
    const indiaFlags: WavingFlagHandle[] = INDIA_FLAGS.map((f) => {
      const wf = createDay8WavingFlag(f.country, f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const russiaFlag: WavingFlagHandle = createDay8WavingFlag(
      "russia",
      RUSSIA_FLAG.poleHeight,
      RUSSIA_FLAG.flagWidth,
      RUSSIA_FLAG.flagHeight
    );
    russiaFlag.group.position.set(RUSSIA_FLAG.x, RUSSIA_FLAG.y, RUSSIA_FLAG.z);

    const enemyFlags: WavingFlagHandle[] = ENEMY_RIDGE_FLAGS.map((f) => {
      const wf = createDay8WavingFlag(f.country, f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    // Camp Props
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
      massiveArmy,
      enemyCrowd,
      indiaSoldiers,
      commanderEndingHandle,
      russiaSoldiers,
      enemySoldiers,
      arjunTank,
      hatchCommander,
      tankDust,
      russiaConvoy,
      enemyTanks,
      enemyLaunchers,
      enemyWarningMat,
      enemyWarningOrbs,
      enemySmokeClouds,
      brahmos,
      s400,
      agni5,
      indiaFlags,
      russiaFlag,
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
      worldObjects.massiveArmy.dispose();
      worldObjects.enemyCrowd.dispose();
      worldObjects.hatchCommander.dispose();
      worldObjects.tankDust.dispose();
      worldObjects.russiaConvoy.dispose();
      worldObjects.agni5.dispose();
      worldObjects.desertDust.dispose();
      worldObjects.enemySmokeClouds.dispose();
      worldObjects.enemyWarningMat.dispose();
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
    gl.toneMappingExposure = lighting.exposure;

    worldObjects.battlefield.setAtmosphere({
      skyTop: lighting.skyTop,
      skyHorizon: lighting.skyHorizon,
      windPhase: timeSec * 1.9,
      dustIntensity: 0.4,
    });

    if (camera instanceof THREE.PerspectiveCamera) {
      worldObjects.desertDust.update(frame, camera);
    }

    // 16,900+ Digital Army billboards
    worldObjects.massiveArmy.update(camState.position);

    // Russia Ally Entry (Frame 150+)
    const russiaState = getRussiaEntryProgress(frame);
    worldObjects.russiaFlag.group.visible = russiaState.visible;
    if (russiaState.visible) {
      worldObjects.russiaFlag.group.position.set(
        RUSSIA_FLAG.x,
        RUSSIA_FLAG.y - (1 - russiaState.flagRise) * 7.5,
        RUSSIA_FLAG.z
      );
      worldObjects.russiaFlag.updateWind(timeSec + 0.6);
    }
    worldObjects.russiaConvoy.update(
      frame,
      russiaState.visible,
      russiaState.convoySlide,
      russiaState.dustPlumeIntensity
    );
    for (const { slot, handle } of worldObjects.russiaSoldiers) {
      handle.group.visible = russiaState.visible;
      if (!russiaState.visible) continue;
      handle.group.position.x = slot.x + (1 - russiaState.convoySlide) * 14.0;
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - handle.group.position.x,
        camState.position[2] - slot.z
      );
      handle.update({
        faction: "russia",
        loadout: slot.loadout,
        pose: frame >= 1350 ? "salute" : slot.pose,
        brow: "proud",
        mouth: "closed",
        blink: periodicBlink(frame, DAY8_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY8_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.8,
      });
    }

    // Tank Commander Beat 3 (510..810)
    const tankState = getTankCommanderState(frame);
    worldObjects.arjunTank.group.position.set(
      tankState.posX,
      getBattlefieldGroundHeight(tankState.posX, tankState.posZ),
      tankState.posZ
    );
    worldObjects.arjunTank.group.rotation.y = tankState.rotY;
    worldObjects.arjunTank.setPose({
      trackPhase: tankState.trackPhase,
      turretYaw: tankState.turretYaw,
      gunElevation: 0.05,
    });
    worldObjects.arjunTank.group.updateMatrixWorld(true);
    worldObjects.hatchCommander.update({
      frame,
      hatchOpen: tankState.hatchOpen,
      popAmount: tankState.commanderPop,
      brow: "proud",
      mouth: frame >= 562 && frame < 810 ? talk(voRms) : "closed",
      pose: frame < 690 ? "salute" : "point",
      blink: periodicBlink(frame, DAY8_INDIA_FPS, 19),
      camWorldPos: new THREE.Vector3(...camState.position),
    });
    worldObjects.tankDust.update(frame, tankState.posX, tankState.posZ, tankState.dustTrail);

    // Weapon Pads
    worldObjects.brahmos.update(frame, frame >= 810 && frame < 880);
    worldObjects.s400.update(frame, frame >= 880 && frame < 945);
    worldObjects.agni5.update(frame, frame >= 1140 && frame < 1350);
    worldObjects.campRadars.forEach((r) => r.update(timeSec));

    // Heavy 3-Nation Enemy Ridge (hidden in Beat 1, revealed frame >= 268)
    const showEnemyRidge = frame >= 268;
    const redPulse = 0.5 + 0.5 * Math.sin(frame * 0.32);
    worldObjects.enemyWarningMat.color.setRGB(0.85 + redPulse * 0.15, 0.12, 0.12);
    worldObjects.enemyWarningOrbs.forEach((o) =>
      o.scale.setScalar(showEnemyRidge ? 0.9 + redPulse * 0.45 : 0.01)
    );
    worldObjects.enemyCrowd.update(camState.position, showEnemyRidge);
    worldObjects.enemySmokeClouds.update(frame, showEnemyRidge);

    for (let i = 0; i < worldObjects.enemyTanks.length; i++) {
      const et = worldObjects.enemyTanks[i];
      et.group.visible = showEnemyRidge;
      if (showEnemyRidge) {
        et.setPose({
          trackPhase: (frame - 268) * 0.08,
          turretYaw: Math.sin(timeSec * 0.7 + i) * 0.08,
          gunElevation: 0.04,
        });
      }
    }
    for (const el of worldObjects.enemyLaunchers) {
      el.visible = showEnemyRidge;
    }
    for (const { slot, handle } of worldObjects.enemySoldiers) {
      handle.group.visible = showEnemyRidge;
      if (!showEnemyRidge) continue;
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - slot.x,
        camState.position[2] - slot.z
      );
      handle.update({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        brow: "angry",
        mouth: slot.pose === "laugh" ? "laugh" : "closed",
        blink: periodicBlink(frame, DAY8_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY8_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.5,
      });
    }
    worldObjects.enemyFlags.forEach((wf, i) => {
      wf.group.visible = showEnemyRidge;
      if (showEnemyRidge) wf.updateWind(timeSec + 1.2 + i * 0.5);
    });

    // India Flags
    worldObjects.indiaFlags.forEach((wf, i) => wf.updateWind(timeSec + i * 0.45));

    // Beat 5 Ending Dual Pose (1350..1530)
    const isEndingDual = frame >= 1350;
    worldObjects.commanderEndingHandle.group.visible = isEndingDual;
    if (isEndingDual) {
      worldObjects.commanderEndingHandle.group.rotation.y = Math.atan2(
        camState.position[0] - COMMANDER_ENDING_POS.x,
        camState.position[2] - COMMANDER_ENDING_POS.z
      );
      worldObjects.commanderEndingHandle.update({
        faction: "india",
        loadout: "none",
        pose: frame >= 1470 ? "salute" : "point",
        brow: "proud",
        mouth: talk(voRms),
        blink: periodicBlink(frame, DAY8_INDIA_FPS, 19),
        frame,
        fps: DAY8_INDIA_FPS,
        blinkSeed: 19,
        username: COMMANDER_HANDLE,
      });
    }

    // 48 Articulated Foreground Indian Soldiers + Hero @indiakifauj
    const isBeat1Hook = frame < 270;
    const isBeat4Army = frame >= 945 && frame < 1140;
    for (let idx = 0; idx < worldObjects.indiaSoldiers.length; idx++) {
      const { slot, handle } = worldObjects.indiaSoldiers[idx];
      const isHero = slot.role === "hero";

      const targetX = isHero && isEndingDual ? HERO_ENDING_POS.x : slot.x;
      const targetZ = isHero && isEndingDual ? HERO_ENDING_POS.z : slot.z;
      handle.group.position.set(targetX, getBattlefieldGroundHeight(targetX, targetZ), targetZ);
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - targetX,
        camState.position[2] - targetZ
      );

      let pose = slot.pose;
      let loadout = slot.loadout;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" = "proud";
      let mouth: "closed" | "open" | "round" | "wide" | "grin" | "laugh" = "closed";

      if (isHero) {
        mouth = talk(voRms);
        if (isEndingDual) {
          pose = frame >= 1470 ? "salute" : "point";
          loadout = "none";
          brow = "proud";
        } else if (isBeat1Hook) {
          pose = frame < 90 ? "point" : frame < 150 ? "wave" : "salute";
          loadout = frame < 90 ? "rifle" : "none";
          brow = frame < 90 ? "angry" : "proud";
        } else if (isBeat4Army) {
          pose = "cheer";
          loadout = "none";
          brow = "proud";
        } else {
          pose = "ready";
        }
      } else if (isBeat4Army && idx % 2 === 0) {
        pose = "cheer";
        loadout = slot.loadout === "flag" ? "flag" : "none";
      } else if (isEndingDual && idx % 3 === 0) {
        pose = "salute";
        loadout = slot.loadout === "flag" ? "flag" : "none";
      }

      handle.update({
        faction: slot.faction,
        loadout,
        pose,
        brow,
        mouth,
        blink: periodicBlink(frame, DAY8_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY8_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.7,
        username: slot.username,
      });
    }

    // Rafales
    worldObjects.rafales.forEach((rf, idx) => {
      const rp = getRafalePose(frame, idx);
      rf.visible = rp.visible;
      if (!rp.visible) return;
      rf.position.set(...rp.pos);
      rf.lookAt(...rp.lookAt);
      updateRafaleJet(rf, timeSec, {
        afterburner: 1.4,
        tricolorSmoke: true,
        bank: -0.18,
      });
    });
  }

  const showEnemyWarningLights = frame >= 268 && frame < 510;
  const showAgniLockLight = frame >= 1140 && frame < 1350;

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
      args: [lighting.skyHorizon, "#6D5B42", 0.96],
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
      "shadow-camera-left": -52,
      "shadow-camera-right": 52,
      "shadow-camera-top": 52,
      "shadow-camera-bottom": -52,
      "shadow-bias": -0.0004,
    }),
    React.createElement("directionalLight", {
      position: [8, 14, -46],
      intensity: lighting.rimSteelIntensity,
      color: lighting.rimSteelColor,
    }),
    // Subtle Red Warning Glow on 3-Nation Enemy Ridge during Beat 2
    ...(showEnemyWarningLights
      ? ENEMY_ZONES.map((ez) =>
          React.createElement("pointLight", {
            key: `ewarn_${ez.country}`,
            position: [ez.centerX, 6.5, -40.5],
            intensity: 26,
            distance: 24,
            decay: 1.4,
            color: "#FF2A2A",
          })
        )
      : []),
    // Red Lock Glow on Agni-5 Pad during Beat 5a
    ...(showAgniLockLight
      ? [
          React.createElement("pointLight", {
            key: "agni_red_lock",
            position: [AGNI5_POS.x, 6.0, AGNI5_POS.z + 3.5],
            intensity: 34,
            distance: 24,
            decay: 1.3,
            color: "#EF4444",
          }),
        ]
      : []),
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
    React.createElement("primitive", { object: worldObjects.massiveArmy.group }),
    React.createElement("primitive", { object: worldObjects.enemyCrowd.group }),
    React.createElement("primitive", { object: worldObjects.arjunTank.group }),
    React.createElement("primitive", { object: worldObjects.tankDust.group }),
    React.createElement("primitive", { object: worldObjects.russiaConvoy.group }),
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
    React.createElement("primitive", { object: worldObjects.commanderEndingHandle.group }),
    ...worldObjects.indiaSoldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.russiaSoldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.enemySoldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.indiaFlags.map((f, i) =>
      React.createElement("primitive", { key: `inf_${i}`, object: f.group })
    ),
    React.createElement("primitive", { object: worldObjects.russiaFlag.group }),
    ...worldObjects.enemyFlags.map((f, i) =>
      React.createElement("primitive", { key: `enf_${i}`, object: f.group })
    ),
    React.createElement("primitive", { object: worldObjects.desertDust.group }),
    ...worldObjects.rafales.map((r, i) =>
      React.createElement("primitive", { key: `rf_${i}`, object: r })
    )
  );
};
