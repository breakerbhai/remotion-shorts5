// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") THREE.JS NIGHT WORLD
// - Full 3D night battlefield (moonlit sky dome + stars, searchlights, dynamic launch/explosion flashes)
// - ALL characters strictly use soldier.ts (createSoldier / createTankHatchCommander) — crisp #111111 ink outlines
// - Beat 1 Pakistan-only enemy ridge (z = -55m, NO China/USA, 8 TEL launchers + red warning strobes)
// - Beat 2 S-400 procedural mid-air missile-vs-missile interceptions + starbursts + torus shockwaves + shake
// - Beat 3 @asifrider.12 Tank Commander (+0.85m hatch reveal), India+Russia flags, 16,900+ Digital Army
// - Beat 4 Rafale chase + isolated BrahMos pad with red laser lock beam
// - Beat 5 Agni-5 Locked Pad inside India (z=+19.5) + Beat 6 Dual Heroes @indiakifauj & @asifrider.12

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
  HERO_ENDING_POS,
  HERO_POS,
  HERO_TANK_REST_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_FLAGS,
  INDIA_WATCHTOWER_POS,
  PAK_LAUNCHERS,
  PAK_TANKS,
  RUSSIA_ALLY_SOLDIERS,
  RUSSIA_FLAG,
  S400_POS,
  getDay9GroundHeight,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import {
  DAY9_INDIA_FPS,
  day9Camera,
  getDay9Lighting,
  getRafalePose,
  getTankCommanderState,
} from "./timeline";
import { getDay9VoRms } from "./voRms";
import {
  createAgni5HazardLockedPad,
  createAmmoCrateStack,
  createBrahMosLaserPad,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createMassiveIndiaArmyNight,
  createMilitarySupplyTruck,
  createMissileBattleVfx,
  createNightSearchlights,
  createNightSkyDome,
  createNoMansLandBarricades,
  createPakistanRidgeInstancedCrowd,
  createRafaleVaporTrails,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  createTankHatchCommander,
  createTankRollingDust,
  type Agni5LockedPadHandle,
  type BrahMosLaserHandle,
  type EnemyInstancedCrowdHandle,
  type HatchCommanderHandle,
  type MassiveArmyHandle,
  type MissileBattleVfxHandle,
  type NightSearchlightsHandle,
  type RadarDishHandle,
  type RafaleTrailHandle,
  type S400SystemHandle,
  type TankDustHandle,
  type WavingFlagHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

export const Day9World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY9_INDIA_FPS;
  const { camera, gl } = useThree();

  const camState = day9Camera(frame);
  const lighting = getDay9Lighting(frame);
  const voRms = getDay9VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: false,
      showTiranga: false,
      showOutpostTents: false,
      showTerrain: false,
      showMountains: false,
      inkOutlines: true,
      dustIntensity: 0,
    });
    battlefield.dustVeils.forEach((v) => {
      v.visible = false;
    });
    for (const child of battlefield.group.children) {
      if (child.position.z < -30) {
        child.visible = false;
      }
    }

    const extGeo = new THREE.PlaneGeometry(380, 380, 112, 112);
    extGeo.rotateX(-Math.PI / 2);
    extGeo.translate(0, -0.02, -16);
    const extPos = extGeo.getAttribute("position");
    for (let i = 0; i < extPos.count; i++) {
      const px = extPos.getX(i);
      const pz = extPos.getZ(i);
      extPos.setY(i, getDay9GroundHeight(px, pz) - 0.015);
    }
    extPos.needsUpdate = true;
    extGeo.computeVertexNormals();

    const extGroundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#94A3B8"),
      map: battlefield.textures.groundMap,
      bumpMap: battlefield.textures.groundBump,
      bumpScale: 0.065,
      roughnessMap: battlefield.textures.groundRoughness,
      roughness: 0.9,
      metalness: 0.05,
    });
    const extGround = new THREE.Mesh(extGeo, extGroundMat);
    extGround.receiveShadow = true;

    const nightSky = createNightSkyDome();
    const distantMountains = createDistantMountainHorizon();
    const searchlights: NightSearchlightsHandle = createNightSearchlights();
    const massiveArmy: MassiveArmyHandle = createMassiveIndiaArmyNight();
    const enemyCrowd: EnemyInstancedCrowdHandle = createPakistanRidgeInstancedCrowd();
    const borderBarricades = createNoMansLandBarricades();
    const missileBattleVfx: MissileBattleVfxHandle = createMissileBattleVfx();

    // 48 Articulated Named Foreground Indian Followers + Hero @indiakifauj
    const indiaSoldiers: SoldierEntry[] = INDIA_DETAILED_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        facing: slot.role === "hero" ? "front" : "back",
        brow: "proud",
        mouth: "closed",
        username: slot.username,
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    // Standing @asifrider.12 for Beat 6 Dual Hero CTA (1585..1830)
    const commanderEndingHandle = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "point",
      facing: "front",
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

    const russiaSoldiers: SoldierEntry[] = RUSSIA_ALLY_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: "russia",
        loadout: slot.loadout,
        pose: slot.pose,
        facing: "back",
        brow: "proud",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    const enemySoldiers: SoldierEntry[] = ENEMY_DETAILED_SOLDIERS.map((slot) => ({
      slot,
      handle: createSoldier({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        facing: "front",
        brow: "angry",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
    }));

    const arjunTank: TankHandle = createIndianTank({
      position: [
        HERO_TANK_REST_POS.x,
        getBattlefieldGroundHeight(HERO_TANK_REST_POS.x, HERO_TANK_REST_POS.z),
        HERO_TANK_REST_POS.z,
      ],
      rotationY: HERO_TANK_REST_POS.rotationY,
      turretYaw: HERO_TANK_REST_POS.turretYaw,
      showTiranga: true,
      headlightsOn: true,
      unitNumber: "ARJUN-01",
      baNumber: "ASIFRIDER.12",
      inkOutlines: true,
    });
    const hatchCommander: HatchCommanderHandle = createTankHatchCommander();
    arjunTank.turret.add(hatchCommander.group);
    const tankDust: TankDustHandle = createTankRollingDust();

    // Pakistan-Only Ridge Tanks & 8 TEL Missile Launchers (NO China/USA!)
    const enemyTanks: TankHandle[] = PAK_TANKS.map((tk) =>
      createIndianTank({
        unitNumber: tk.unit,
        baNumber: "HOSTILE-PAKISTAN",
        showTiranga: false,
        camoColors: ["#2D4A30", "#1C2E1E", "#446848"],
        headlightsOn: true,
        position: [tk.x, getDay9GroundHeight(tk.x, tk.z), tk.z],
        rotationY: tk.rotY,
        scale: 0.9,
        inkOutlines: true,
      })
    );

    const enemyWarningMat = new THREE.MeshBasicMaterial({ color: "#FF2E2E" });
    const enemyWarningOrbs: THREE.Mesh[] = [];
    const enemyLaunchers: THREE.Group[] = PAK_LAUNCHERS.map((ln) => {
      const launcher = createEnemyHeavyMissileLauncher("pakistan");
      launcher.position.set(ln.x, ln.y, ln.z);
      launcher.rotation.y = ln.rotY;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), enemyWarningMat);
      orb.position.set(0, 4.5, 0.25);
      launcher.add(orb);
      enemyWarningOrbs.push(orb);
      return launcher;
    });

    const brahmos: BrahMosLaserHandle = createBrahMosLaserPad();
    brahmos.group.position.set(
      BRAHMOS_POS.x,
      getBattlefieldGroundHeight(BRAHMOS_POS.x, BRAHMOS_POS.z),
      BRAHMOS_POS.z
    );
    brahmos.group.rotation.y = 0.08;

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
      const wf = createDay8WavingFlag("pakistan", f.poleHeight, f.flagWidth, f.flagHeight);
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

    const rafaleJet = createRafaleJet({ scale: 1.55, afterburner: 1.5, tricolorSmoke: false });
    const rafaleTrails: RafaleTrailHandle = createRafaleVaporTrails();

    return {
      battlefield,
      extGeo,
      extGroundMat,
      extGround,
      nightSky,
      distantMountains,
      searchlights,
      massiveArmy,
      enemyCrowd,
      borderBarricades,
      missileBattleVfx,
      indiaSoldiers,
      commanderEndingHandle,
      russiaSoldiers,
      enemySoldiers,
      arjunTank,
      hatchCommander,
      tankDust,
      enemyTanks,
      enemyLaunchers,
      enemyWarningMat,
      enemyWarningOrbs,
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
      rafaleJet,
      rafaleTrails,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.1;
    return () => {
      worldObjects.extGeo.dispose();
      worldObjects.extGroundMat.dispose();
      worldObjects.nightSky.dispose();
      worldObjects.searchlights.dispose();
      worldObjects.massiveArmy.dispose();
      worldObjects.enemyCrowd.dispose();
      worldObjects.missileBattleVfx.dispose();
      worldObjects.hatchCommander.dispose();
      worldObjects.tankDust.dispose();
      worldObjects.brahmos.dispose();
      worldObjects.agni5.dispose();
      worldObjects.rafaleTrails.dispose();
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
      windPhase: timeSec * 1.9,
      dustIntensity: 0.0,
    });

    // Searchlights illuminate Beat 3 Army & Beat 6 Hero Ending
    const searchlightPower =
      frame >= 540 && frame < 960 ? 1.0 : frame >= 1245 ? 0.95 : 0.28;
    worldObjects.searchlights.update(frame, searchlightPower);

    // 16,900+ Digital Army & Pakistan-only Ridge Crowd
    worldObjects.massiveArmy.update(camState.position);
    worldObjects.enemyCrowd.update(camState.position, true);

    // Procedural Night Missile Raid & S-400 Mid-Air Interception VFX
    worldObjects.missileBattleVfx.update(frame);

    // Red Strobe Warning Lights on Pakistan Ridge
    const strobe = 0.5 + 0.5 * Math.sin(frame * 0.45);
    worldObjects.enemyWarningMat.color.setRGB(0.9 + strobe * 0.1, 0.08, 0.08);
    worldObjects.enemyWarningOrbs.forEach((o) => o.scale.setScalar(0.85 + strobe * 0.6));

    // Flags
    worldObjects.indiaFlags.forEach((wf, i) => wf.updateWind(timeSec + i * 0.45));
    worldObjects.russiaFlag.updateWind(timeSec + 0.6);
    worldObjects.enemyFlags.forEach((wf, i) => wf.updateWind(timeSec + 1.1 + i * 0.4));

    // Russian Allies
    for (const { slot, handle } of worldObjects.russiaSoldiers) {
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - slot.x,
        camState.position[2] - slot.z
      );
      handle.update({
        faction: "russia",
        loadout: slot.loadout,
        pose: frame >= 1585 ? "salute" : slot.pose,
        facing: "back",
        brow: "proud",
        mouth: "closed",
        blink: periodicBlink(frame, DAY9_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY9_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.8,
      });
    }

    // Pakistan Ridge Soldiers & Tanks
    for (let i = 0; i < worldObjects.enemyTanks.length; i++) {
      worldObjects.enemyTanks[i].setPose({
        trackPhase: 0,
        turretYaw: Math.sin(timeSec * 0.6 + i) * 0.06,
        gunElevation: 0.06,
      });
    }
    for (const { slot, handle } of worldObjects.enemySoldiers) {
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - slot.x,
        camState.position[2] - slot.z
      );
      handle.update({
        faction: "pakistan",
        loadout: slot.loadout,
        pose: slot.pose,
        facing: "front",
        brow: "angry",
        mouth: slot.pose === "laugh" ? "laugh" : "closed",
        blink: periodicBlink(frame, DAY9_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY9_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.5,
      });
    }

    // Arjun Tank + @asifrider.12 Hatch Commander (Beat 3)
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
      mouth: frame >= 588 && frame < 825 ? talk(voRms) : "closed",
      pose: frame < 690 ? "salute" : "point",
      blink: periodicBlink(frame, DAY9_INDIA_FPS, 19),
      camWorldPos: new THREE.Vector3(...camState.position),
    });
    worldObjects.tankDust.update(
      frame,
      tankState.posX,
      tankState.posZ,
      tankState.rotY,
      tankState.dustTrail
    );

    // S-400 Shield, BrahMos Laser Lock & Agni-5 Locked Pad (Agni-5 visible ONLY in Beat 5!)
    worldObjects.s400.update(frame, frame >= 270 && frame < 540);
    const brahmosTilt = Math.max(0, Math.min(1, (frame - 1122) / 38));
    const brahmosLaserOn = frame >= 1145 && frame < 1260;
    worldObjects.brahmos.update(frame, brahmosLaserOn, brahmosTilt);

    const showAgni5Pad = frame >= 1245 && frame < 1592;
    worldObjects.agni5.group.visible = showAgni5Pad;
    if (showAgni5Pad) {
      worldObjects.agni5.update(frame, frame >= 1370 && frame < 1590);
    }
    worldObjects.campRadars.forEach((r) => r.update(timeSec * (frame >= 270 && frame < 540 ? 2.1 : 1.0)));

    // Beat 4 Rafale Jet Chase & Vapor Trails
    const rp = getRafalePose(frame);
    worldObjects.rafaleJet.visible = rp.visible;
    if (rp.visible) {
      worldObjects.rafaleJet.position.set(...rp.pos);
      worldObjects.rafaleJet.lookAt(...rp.lookAt);
      updateRafaleJet(worldObjects.rafaleJet, timeSec, {
        afterburner: 1.55,
        tricolorSmoke: false,
        bank: rp.bank,
      });
    }
    worldObjects.rafaleTrails.update(frame, rp.pos, rp.lookAt, rp.visible);

    // Beat 6 Dual Heroes @indiakifauj + @asifrider.12
    const isEndingDual = frame >= 1585;
    worldObjects.commanderEndingHandle.group.visible = isEndingDual;
    if (isEndingDual) {
      worldObjects.commanderEndingHandle.group.rotation.y = Math.atan2(
        camState.position[0] - COMMANDER_ENDING_POS.x,
        camState.position[2] - COMMANDER_ENDING_POS.z
      );
      worldObjects.commanderEndingHandle.update({
        faction: "india",
        loadout: "none",
        pose: frame >= 1800 ? "salute" : "point",
        facing: "front",
        brow: "proud",
        mouth: talk(voRms),
        blink: periodicBlink(frame, DAY9_INDIA_FPS, 19),
        frame,
        fps: DAY9_INDIA_FPS,
        blinkSeed: 19,
        username: COMMANDER_HANDLE,
      });
    }

    const isBeat3TankShot = frame >= 500 && frame < 825;
    const isBeat3Army = frame >= 825 && frame < 960;
    const isBeat5Agni5 = frame >= 1370 && frame < 1585;

    for (let idx = 0; idx < worldObjects.indiaSoldiers.length; idx++) {
      const { slot, handle } = worldObjects.indiaSoldiers[idx];
      const isHero = slot.role === "hero";

      if (isHero) {
        handle.group.visible = !isBeat3TankShot && !isBeat5Agni5;
      }

      const targetX = isHero && isEndingDual ? HERO_ENDING_POS.x : slot.x;
      const targetZ = isHero && isEndingDual ? HERO_ENDING_POS.z : slot.z;
      handle.group.position.set(targetX, getBattlefieldGroundHeight(targetX, targetZ), targetZ);
      handle.group.rotation.y = Math.atan2(
        camState.position[0] - targetX,
        camState.position[2] - targetZ
      );

      const facing: "front" | "back" =
        isHero && isEndingDual
          ? "front"
          : camState.position[2] >= targetZ
          ? "back"
          : "front";

      let pose = slot.pose;
      let loadout = slot.loadout;
      let mouth: "closed" | "open" | "round" | "wide" | "grin" | "laugh" = "closed";

      if (isHero) {
        mouth = isEndingDual ? talk(voRms) : "closed";
        if (isEndingDual) {
          pose = frame >= 1800 ? "salute" : "point";
          loadout = "none";
        } else if (isBeat3Army) {
          pose = "cheer";
          loadout = "none";
        } else {
          pose = "ready";
        }
      } else if (isBeat3Army && idx % 2 === 0) {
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
        facing,
        brow: "proud",
        mouth,
        blink: periodicBlink(frame, DAY9_INDIA_FPS, slot.blinkSeed),
        frame,
        fps: DAY9_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.7,
        username: slot.username,
      });
    }
  }

  const dynFlash = worldObjects.missileBattleVfx.getDynamicFlash(frame);
  const redStrobeIntensity =
    frame < 270 ? 18 + 22 * (0.5 + 0.5 * Math.sin(frame * 0.45)) : 12;
  const showAgniLockLight = frame >= 1370 && frame < 1590;
  const showHeroWarmLights = (frame >= 540 && frame < 950) || frame >= 1585;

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
      color: "#CBD5E1",
    }),
    React.createElement("hemisphereLight", {
      args: ["#3B82F6", "#2B2520", 0.72],
    }),
    React.createElement("directionalLight", {
      position: lighting.moonPosition,
      intensity: lighting.moonIntensity,
      color: lighting.moonColor,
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
      position: [8, 16, -46],
      intensity: lighting.rimIntensity,
      color: lighting.rimColor,
    }),
    // Pakistan Ridge Red Strobe Warning Lights (clearly illuminating Pakistan flag & TELs at night)
    React.createElement("pointLight", {
      position: [0, 8.5, -56.5],
      intensity: redStrobeIntensity,
      distance: 44,
      decay: 1.3,
      color: "#FF2A2A",
    }),
    React.createElement("pointLight", {
      position: [-12, 7.5, -55.0],
      intensity: redStrobeIntensity * 0.75,
      distance: 32,
      decay: 1.3,
      color: "#FF3B1F",
    }),
    React.createElement("pointLight", {
      position: [12, 7.5, -55.0],
      intensity: redStrobeIntensity * 0.75,
      distance: 32,
      decay: 1.3,
      color: "#FF3B1F",
    }),
    // Dynamic Missile Launch Ground Flash
    ...(dynFlash.launchFlashIntensity > 0.5
      ? [
          React.createElement("pointLight", {
            key: "pak_launch_flash",
            position: dynFlash.launchFlashPos,
            intensity: dynFlash.launchFlashIntensity,
            distance: 42,
            decay: 1.2,
            color: "#FF6B1A",
          }),
        ]
      : []),
    // Dynamic Mid-Air S-400 Interception Explosion Flash
    ...(dynFlash.interceptFlashIntensity > 0.5
      ? [
          React.createElement("pointLight", {
            key: "s400_intercept_flash",
            position: dynFlash.interceptFlashPos,
            intensity: dynFlash.interceptFlashIntensity,
            distance: 68,
            decay: 1.15,
            color: "#FEF08A",
          }),
        ]
      : []),
    // Warm Hero & Tank Stage Searchlight Rim in Beats 3 & 6
    ...(showHeroWarmLights
      ? [
          React.createElement("pointLight", {
            key: "hero_stage_key",
            position: [0, 7.5, 9.5],
            intensity: 28,
            distance: 38,
            decay: 1.25,
            color: "#FFFBEB",
          }),
          React.createElement("pointLight", {
            key: "flags_rim_key",
            position: [0, 8.5, -19.0],
            intensity: 26,
            distance: 44,
            decay: 1.2,
            color: "#FDE68A",
          }),
        ]
      : []),
    // Agni-5 Red Containment Glow in Beat 5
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
    React.createElement("primitive", { object: worldObjects.nightSky.mesh }),
    React.createElement("primitive", { object: worldObjects.extGround }),
    React.createElement("primitive", { object: worldObjects.distantMountains }),
    React.createElement("primitive", { object: worldObjects.battlefield.group }),
    React.createElement("primitive", { object: worldObjects.campGroundDetails }),
    React.createElement("primitive", { object: worldObjects.borderBarricades }),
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
    React.createElement("primitive", { object: worldObjects.searchlights.group }),
    React.createElement("primitive", { object: worldObjects.massiveArmy.group }),
    React.createElement("primitive", { object: worldObjects.enemyCrowd.group }),
    React.createElement("primitive", { object: worldObjects.arjunTank.group }),
    React.createElement("primitive", { object: worldObjects.tankDust.group }),
    ...worldObjects.enemyTanks.map((t, i) =>
      React.createElement("primitive", { key: `etk_${i}`, object: t.group })
    ),
    ...worldObjects.enemyLaunchers.map((g, i) =>
      React.createElement("primitive", { key: `eln_${i}`, object: g })
    ),
    React.createElement("primitive", { object: worldObjects.brahmos.group }),
    React.createElement("primitive", { object: worldObjects.s400.group }),
    React.createElement("primitive", { object: worldObjects.agni5.group }),
    React.createElement("primitive", { object: worldObjects.missileBattleVfx.group }),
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
    React.createElement("primitive", { object: worldObjects.rafaleJet }),
    React.createElement("primitive", { object: worldObjects.rafaleTrails.group })
  );
};
