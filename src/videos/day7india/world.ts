// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") THREE.JS WORLD
// - ZERO silhouette cutouts, ZERO blurry crowd clones.
// - Wide weapon spacing (>= 24m): BrahMos (-26,-4), S-400 (+26,-4), Agni-5 (0,-18).
// - 48 articulated Indian soldiers (followers.json @usernames) guarding ALL zones +
//   Enemy Ridge (z = -38) with Pakistan (-18), China (0), USA (+18) flags & compact enemy rows
//   (hidden in Scene 1A 0..90 so zero enemy flag is visible in hook, visible across all wide/orbit shots).

import React, { useMemo, useRef } from "react";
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
  createMilitarySupplyTruck,
  createS400System,
  createSandbagAndWirePost,
  createTacticalMilestoneBoard,
  createTacticalRadarDish,
  createWavingNationalFlag,
  type Agni5HologramHandle,
  type BrahMosHandle,
  type Day7GoldenJasoosHandle,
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
  const { camera } = useThree();

  const camState = day7Camera(frame);
  const lighting = getDay7Lighting(frame);
  const voRms = getDay7VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: false,
      showTiranga: false,
      showOutpostTents: false,
      inkOutlines: true,
      dustIntensity: 0.13,
    });

    // Seamless ground apron extending south of z = +31 for wide lineup & 360 orbits
    const apronMat = new THREE.MeshStandardMaterial({
      color: "#7C6E51",
      roughness: 0.94,
      metalness: 0.02,
    });
    const groundApron = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), apronMat);
    groundApron.rotation.x = -Math.PI / 2;
    groundApron.position.set(0, -0.22, 10);
    groundApron.receiveShadow = true;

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

    const brahmos: BrahMosHandle = createBrahMosLauncher();
    brahmos.group.position.set(
      BRAHMOS_POS.x,
      getBattlefieldGroundHeight(BRAHMOS_POS.x, BRAHMOS_POS.z),
      BRAHMOS_POS.z
    );
    brahmos.group.rotation.y = 0.28;

    const s400: S400SystemHandle = createS400System();
    s400.group.position.set(
      S400_POS.x,
      getBattlefieldGroundHeight(S400_POS.x, S400_POS.z),
      S400_POS.z
    );
    s400.group.rotation.y = -0.28;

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

    // Camp Tactical Props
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

    const rafales = [
      createRafaleJet({ scale: 1.5, afterburner: 1.35, tricolorSmoke: true }),
      createRafaleJet({ scale: 1.4, afterburner: 1.3, tricolorSmoke: true }),
    ];

    return {
      battlefield,
      groundApron,
      indiaSoldiers,
      enemySoldiers,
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
      rafales,
    };
  }, []);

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
      windPhase: timeSec * 1.45,
      dustIntensity: 0.13,
    });

    worldObjects.brahmos.update(frame, frame >= 510 && frame < 600);
    worldObjects.s400.update(frame, frame >= 600 && frame < 690);
    worldObjects.agni5.update(frame, frame >= 840 && frame < 1110);
    worldObjects.milestoneBoard.update(frame);
    worldObjects.campRadars.forEach((r) => r.update(timeSec));

    worldObjects.arjunTank.setPose({ turretYaw: 0.14, gunElevation: 0.04 });

    const showEnemyRidge = frame >= 90;
    const isScene1B = frame >= 90 && frame < 150;
    const isOrbit1 = frame >= 150 && frame < 360;
    const isHeroPoint = frame >= 360 && frame < 450;
    const isScene2Dual = frame >= 690 && frame < 750;
    const isScene4Challenge = frame >= 1110 && frame < 1200;
    const isOrbit2 = frame >= 1200 && frame < 1410;
    const isScene4Dual = frame >= 1410 && frame < 1500;
    const isScene5Salute = frame >= 1680;

    for (let idx = 0; idx < worldObjects.indiaSoldiers.length; idx++) {
      const { slot, handle } = worldObjects.indiaSoldiers[idx];
      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;

      const isHero = slot.role === "hero";
      const blink = periodicBlink(frame, DAY7_INDIA_FPS, slot.blinkSeed);

      let pose = slot.pose;
      let loadout = slot.loadout;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" = "neutral";
      let mouth: "closed" | "open" | "round" | "wide" | "grin" | "laugh" = "closed";

      if (isHero) {
        mouth = talk(voRms);
        if (frame < 90) {
          brow = "shocked";
          pose = "ready";
        } else if (isScene1B) {
          brow = "angry";
          pose = "ready";
        } else if (isOrbit1 || isHeroPoint) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isScene2Dual || isScene4Challenge) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isOrbit2 || isScene4Dual) {
          brow = "proud";
          pose = "wave";
          loadout = "none";
        } else if (isScene5Salute) {
          brow = "proud";
          pose = "salute";
          loadout = "none";
        } else {
          brow = "proud";
          pose = "ready";
        }
      } else {
        if (isScene1B) {
          loadout = slot.loadout === "flag" ? "flag" : "rifle";
          pose = "ready";
          brow = "angry";
        } else if ((isOrbit1 || isOrbit2) && idx % 3 === 0) {
          pose = "wave";
          loadout = slot.loadout === "flag" ? "flag" : "none";
          brow = "proud";
        } else if (isScene5Salute) {
          brow = "proud";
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
        windPhase: timeSec * 1.55,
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
        windPhase: timeSec * 1.45,
        username: slot.username,
      });
    }

    if (worldObjects.jasoosHandle) {
      const yaw = Math.atan2(
        camState.position[0] - JASOOS_POS.x,
        camState.position[2] - JASOOS_POS.z
      );
      worldObjects.jasoosHandle.group.rotation.y = yaw;
      const slamPhase = isScene2Dual ? clamp((frame - 690) / 14, 0.15, 1.0) : 1.0;
      worldObjects.jasoosHandle.update({
        pose: isScene5Salute ? "salute" : isScene4Dual ? "wave" : "ready",
        brow: isScene2Dual ? "shocked" : "proud",
        mouth: isScene2Dual || isScene4Dual ? talk(voRms) : "closed",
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
        bank: -0.2,
      });
    });
  }

  const isAgniSpotlight = frame >= 840 && frame < 1110;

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
      args: [lighting.skyHorizon, "#4A3F31", 0.95],
    }),
    React.createElement("directionalLight", {
      position: lighting.sunPosition,
      intensity: lighting.sunIntensity,
      color: lighting.sunColor,
      castShadow: true,
      "shadow-mapSize-width": 2048,
      "shadow-mapSize-height": 2048,
      "shadow-camera-near": 1,
      "shadow-camera-far": 140,
      "shadow-camera-left": -48,
      "shadow-camera-right": 48,
      "shadow-camera-top": 48,
      "shadow-camera-bottom": -48,
      "shadow-bias": -0.0004,
    }),
    React.createElement("pointLight", {
      position: [2.5, 4.5, 8.5],
      intensity: lighting.indiaAmberIntensity * 10,
      distance: 44,
      decay: 1.6,
      color: lighting.indiaAmberColor,
    }),
    React.createElement("directionalLight", {
      position: [12, 14, -44],
      intensity: lighting.rimSteelIntensity,
      color: lighting.rimSteelColor,
    }),
    React.createElement("pointLight", {
      position: [JASOOS_POS.x + 0.6, 3.0, JASOOS_POS.z + 1.8],
      intensity: 14,
      distance: 9,
      color: "#FFD700",
    }),
    React.createElement("pointLight", {
      position: [AGNI5_POS.x, 7.5, AGNI5_POS.z + 4.0],
      intensity: isAgniSpotlight ? 30 : 8,
      distance: 22,
      decay: 1.3,
      color: isAgniSpotlight ? "#FFD700" : "#60A5FA",
    }),
    React.createElement("primitive", { object: worldObjects.groundApron }),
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
    ...worldObjects.rafales.map((r, i) =>
      React.createElement("primitive", { key: `rf_${i}`, object: r })
    )
  );
};
