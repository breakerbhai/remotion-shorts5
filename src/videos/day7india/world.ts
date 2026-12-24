// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") THREE.JS WORLD
// - ZERO silhouette cutouts, ZERO blurry crowd clones.
// - Reuses battlefield.ts, tank.ts, soldier.ts, rafaleJet.ts, and camp props from day6india/fx.ts.
// - Unique @username from followers.json on every Indian soldier.
// - BrahMos, S-400, Agni-5 w/ Golden Lock Hologram, Arjun Battle Tank, Milestone Board,
//   Huge Waving Indian Tiranga, and Twin IAF Rafale Fighter Jets (>= 6.5m above flagpoles).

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
  ARJUN_TANK_POS,
  BRAHMOS_POS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_WATCHTOWER_POS,
  JASOOS_POS,
  MILESTONE_BOARD_POS,
  NATIONAL_FLAGS,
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

    const soldiers: SoldierEntry[] = [];
    let jasoosHandle: Day7GoldenJasoosHandle | null = null;

    for (const slot of INDIA_DETAILED_SOLDIERS) {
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
          brow: "neutral",
          mouth: "closed",
          username: slot.username,
          scale: slot.scale,
          position: [slot.x, slot.y, slot.z],
          blinkSeed: slot.blinkSeed,
        });
        soldiers.push({ slot, handle });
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
    brahmos.group.rotation.y = 0.32;

    const s400: S400SystemHandle = createS400System();
    s400.group.position.set(
      S400_POS.x,
      getBattlefieldGroundHeight(S400_POS.x, S400_POS.z),
      S400_POS.z
    );
    s400.group.rotation.y = -0.32;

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

    const nationalFlags: WavingFlagHandle[] = NATIONAL_FLAGS.map((f) => {
      const wf = createWavingNationalFlag(
        f.country,
        f.poleHeight,
        f.flagWidth,
        f.flagHeight
      );
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    // Camp Tactical Props (Watchtower strictly off-center)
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

    // Twin IAF Rafale Fighter Jets
    const rafales = [
      createRafaleJet({ scale: 1.45, afterburner: 1.35, tricolorSmoke: true }),
      createRafaleJet({ scale: 1.35, afterburner: 1.3, tricolorSmoke: true }),
    ];

    return {
      battlefield,
      soldiers,
      jasoosHandle,
      jasoosHalo,
      arjunTank,
      brahmos,
      s400,
      agni5,
      milestoneBoard,
      nationalFlags,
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

    worldObjects.brahmos.update(frame, frame >= 450 && frame < 540);
    worldObjects.s400.update(frame, frame >= 540 && frame < 630);
    worldObjects.agni5.update(frame, frame >= 840 && frame < 1020);
    worldObjects.milestoneBoard.update(frame);
    worldObjects.campRadars.forEach((r) => r.update(timeSec));

    // Arjun Battle Tank subtle turret sweep in Scene 4C (1290..1380)
    if (frame >= 1290 && frame < 1380) {
      const u = (frame - 1290) / 90;
      worldObjects.arjunTank.setPose({
        turretYaw: 0.14 + Math.sin(u * Math.PI * 2) * 0.08,
        gunElevation: 0.05 + Math.sin(u * Math.PI) * 0.04,
      });
    } else {
      worldObjects.arjunTank.setPose({ turretYaw: 0.14, gunElevation: 0.04 });
    }

    const isScene1B = frame >= 90 && frame < 180;
    const isScene1C = frame >= 180 && frame < 270;
    const isScene1D = frame >= 270 && frame < 360;
    const isScene2Dual = frame >= 630 && frame < 750;
    const isScene4Challenge = frame >= 1110 && frame < 1200;
    const isScene4Dual = frame >= 1380 && frame < 1500;
    const isScene5Salute = frame >= 1680;

    for (let idx = 0; idx < worldObjects.soldiers.length; idx++) {
      const { slot, handle } of worldObjects.soldiers[idx];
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
        } else if (isScene1C) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isScene1D) {
          brow = "proud";
          pose = "wave";
          loadout = "none";
        } else if (isScene2Dual) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isScene4Challenge) {
          brow = "angry";
          pose = "point";
          loadout = "none";
        } else if (isScene4Dual) {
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
        // Indian follower soldiers
        if (isScene1B) {
          loadout = slot.loadout === "flag" ? "flag" : "rifle";
          pose = "ready";
          brow = "angry";
        } else if (isScene1D && slot.z >= -1.5) {
          pose = idx % 2 === 0 ? "wave" : "ready";
          loadout = idx % 2 === 0 ? "none" : slot.loadout;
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

    if (worldObjects.jasoosHandle) {
      const yaw = Math.atan2(
        camState.position[0] - JASOOS_POS.x,
        camState.position[2] - JASOOS_POS.z
      );
      worldObjects.jasoosHandle.group.rotation.y = yaw;
      const slamPhase = isScene2Dual ? clamp((frame - 630) / 14, 0.15, 1.0) : 1.0;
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

    worldObjects.nationalFlags.forEach((wf, i) => wf.updateWind(timeSec + i * 0.45));

    // Twin IAF Rafale fighter jets high above flagpoles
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

  const isAgniSpotlight = frame >= 840 && frame < 1020;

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
      "shadow-camera-far": 110,
      "shadow-camera-left": -34,
      "shadow-camera-right": 34,
      "shadow-camera-top": 34,
      "shadow-camera-bottom": -34,
      "shadow-bias": -0.0004,
    }),
    React.createElement("pointLight", {
      position: [2.5, 4.5, 8.5],
      intensity: lighting.indiaAmberIntensity * 10,
      distance: 34,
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
      position: [AGNI5_POS.x, 7.5, AGNI5_POS.z + 3.2],
      intensity: isAgniSpotlight ? 28 : 8,
      distance: 18,
      decay: 1.3,
      color: isAgniSpotlight ? "#FFD700" : "#60A5FA",
    }),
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
    ...worldObjects.soldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.nationalFlags.map((f, i) =>
      React.createElement("primitive", { key: `nf_${i}`, object: f.group })
    ),
    ...worldObjects.rafales.map((r, i) =>
      React.createElement("primitive", { key: `rf_${i}`, object: r })
    )
  );
};
