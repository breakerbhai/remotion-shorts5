// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") THREE.JS WORLD
// STRICT QUALITY:
// - ZERO silhouette cutouts, ZERO blurry crowd clones, ZERO looping idle shadows.
// - Every character uses crisp articulated 2.5D rigs (soldier.ts + createGoldenJasoos).
// - Includes: Hero @indiakifauj, Golden Jasoos @gumnaam_a_333, Pakistan Commander,
//   China army + ballistic missiles, America (USA) army + tanks + fighter jets + B-2,
//   1 Jan 2027 Countdown Beacon, Empty Flank Target Markers, and Indian T-90/Arjun
//   Battle Tank with glowing open Commander Turret Hatch.

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createB2Bomber,
  createBattlefield,
  createIndianTank,
  createSoldier,
  getBattlefieldGroundHeight,
  periodicBlink,
  talk,
  updateB2Bomber,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import {
  ALL_DETAILED_SOLDIERS,
  AMERICA_TANKS,
  BORDER_COUNTDOWN_POS,
  CHINA_MISSILES,
  EMPTY_FLANK_TARGET_MARKERS,
  ENEMY_FLAGS,
  INDIA_TANKS,
  JASOOS_POS,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import { day6Camera, getDay6Lighting, DAY6_INDIA_FPS } from "./timeline";
import { getDay6VoRms } from "./voRms";
import {
  createBorderCountdownBeacon,
  createCommanderHatchHighlight,
  createFlankTargetMarkerRig,
  createGoldenJasoos,
  createStandingMissileLauncher,
  createUsaFighterJet,
  createWavingNationalFlag,
  type CommanderHatchHandle,
  type CountdownBeaconHandle,
  type FlankTargetRigHandle,
  type GoldenJasoosHandle,
  type UsaJetHandle,
  type WavingFlagHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const Day6World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY6_INDIA_FPS;
  const { camera } = useThree();

  const camState = day6Camera(frame);
  const lighting = getDay6Lighting(frame);
  const voRms = getDay6VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: true,
      showTiranga: true,
      showOutpostTents: false,
      inkOutlines: true,
      dustIntensity: 0.12,
    });

    const soldiers: SoldierEntry[] = [];
    let jasoosHandle: GoldenJasoosHandle | null = null;

    for (const slot of ALL_DETAILED_SOLDIERS) {
      if (slot.role === "jasoos") {
        jasoosHandle = createGoldenJasoos({
          pose: slot.pose,
          brow: "proud",
          mouth: "closed",
          loadout: "secret_file",
          scale: slot.scale,
          position: [slot.x, slot.y, slot.z],
          blinkSeed: slot.blinkSeed,
        });
      } else {
        const handle = createSoldier({
          faction: slot.faction,
          loadout: slot.loadout,
          pose: slot.pose,
          brow: slot.role === "pak_commander" ? "laughing" : slot.side === "enemy" ? "angry" : "neutral",
          mouth: slot.role === "pak_commander" ? "laugh" : "closed",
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

    const indiaTanks: TankHandle[] = INDIA_TANKS.map((t) =>
      createIndianTank({
        position: [t.x, t.y, t.z],
        rotationY: t.rotationY,
        turretYaw: t.turretYaw,
        showTiranga: true,
        unitNumber: t.unitNumber,
        inkOutlines: true,
      })
    );

    // Attach open Commander Hatch + glowing golden slot to Hero Indian Battle Tank
    const commanderHatch: CommanderHatchHandle = createCommanderHatchHighlight();
    indiaTanks[0].turret.add(commanderHatch.group);

    // America Tanks on right enemy flank
    const americaTanks: TankHandle[] = AMERICA_TANKS.map((t, idx) =>
      createIndianTank({
        position: [t.x, t.y, t.z],
        rotationY: t.rotationY,
        turretYaw: t.turretYaw,
        showTiranga: false,
        unitNumber: t.unitNumber,
        baNumber: `US-M1A2-${idx + 1}`,
        camoColors: ["#8C7F63", "#5F5540", "#A6997A"],
        inkOutlines: true,
      })
    );

    // China Ballistic Missiles on left enemy flank
    const chinaMissiles = CHINA_MISSILES.map((m) => {
      const grp = createStandingMissileLauncher(m.serial, m.scale);
      grp.position.set(m.x, m.y, m.z);
      return grp;
    });

    // Enemy National Flags (China, Pakistan, USA)
    const enemyFlags: WavingFlagHandle[] = ENEMY_FLAGS.map((f) => {
      const wf = createWavingNationalFlag(f.id, f.poleHeight, 5.6, 3.5);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    // America Fighter Jets & B-2 Stealth Bomber
    const usaJets: UsaJetHandle[] = [createUsaFighterJet(0.9), createUsaFighterJet(0.84)];
    const usaBomber = createB2Bomber({
      scale: 2.25,
      flying: true,
      attachRimLight: true,
      showContrails: true,
    });

    // Scene 1 Border Countdown Beacon
    const countdownBeacon: CountdownBeaconHandle = createBorderCountdownBeacon();
    countdownBeacon.group.position.set(
      BORDER_COUNTDOWN_POS.x,
      getBattlefieldGroundHeight(BORDER_COUNTDOWN_POS.x, BORDER_COUNTDOWN_POS.z),
      BORDER_COUNTDOWN_POS.z
    );

    // Scene 3 Empty Flank Target Slot Markers
    const targetMarkers: FlankTargetRigHandle[] = EMPTY_FLANK_TARGET_MARKERS.map((m) => {
      const rig = createFlankTargetMarkerRig(m.slotTag);
      rig.group.position.set(m.x, m.y, m.z);
      return rig;
    });

    return {
      battlefield,
      soldiers,
      jasoosHandle,
      jasoosHalo,
      indiaTanks,
      commanderHatch,
      americaTanks,
      chinaMissiles,
      enemyFlags,
      usaJets,
      usaBomber,
      countdownBeacon,
      targetMarkers,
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
      dustIntensity: 0.12,
    });

    const isScene1 = frame < 270;
    const isScene2 = frame >= 270 && frame < 540;
    const isScene3 = frame >= 540 && frame < 720;
    const isScene4 = frame >= 720 && frame < 960;
    const isFinale = frame >= 960;

    // Scene 1 Border Countdown Beacon visible in 1c/1d (175..270)
    worldObjects.countdownBeacon.group.visible = frame >= 175 && frame < 270;
    worldObjects.countdownBeacon.update(frame);

    // Scene 3 Empty Flank Target Markers visible in Scene 3
    worldObjects.targetMarkers.forEach((rig, idx) => {
      if (!isScene3) {
        rig.group.visible = false;
      } else {
        rig.update(frame, EMPTY_FLANK_TARGET_MARKERS[idx].revealFrame);
        rig.group.lookAt(camState.position[0], rig.group.position.y, camState.position[2]);
      }
    });

    // Commander Hatch golden beam highlights cleanly during Scene 4 & Finale
    worldObjects.commanderHatch.group.visible = isScene4 || isFinale;
    worldObjects.commanderHatch.update(frame);

    // Hero Indian Tank gentle turret track during Scene 4
    if (isScene4) {
      const u = (frame - 720) / 240;
      worldObjects.indiaTanks[0].setPose({
        turretYaw: 0.16 + Math.sin(u * Math.PI * 2) * 0.08,
        gunElevation: 0.05 + Math.sin(u * Math.PI) * 0.04,
      });
    } else {
      worldObjects.indiaTanks[0].setPose({ turretYaw: 0.16, gunElevation: 0.04 });
    }

    // Update Hero, Followers & Enemy Soldiers (ZERO silhouette cutouts)
    for (const { slot, handle } of worldObjects.soldiers) {
      // In Scene 3, Hero stands ALONE at the front border while empty flanks fill with target markers
      if (slot.role === "follower" && isScene3) {
        handle.group.visible = false;
        continue;
      }
      handle.group.visible = true;

      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;

      const isHero = slot.role === "hero";
      const isPakCmdr = slot.role === "pak_commander";
      const blink = periodicBlink(frame, DAY6_INDIA_FPS, slot.blinkSeed);

      let pose = slot.pose;
      let loadout = slot.loadout;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" =
        slot.side === "enemy" ? "angry" : "neutral";
      let mouth: "closed" | "open" | "round" | "wide" | "grin" | "laugh" = "closed";

      if (isHero) {
        mouth = !isScene2 ? talk(voRms) : "closed";
        if (isScene1) {
          brow = frame < 85 ? "shocked" : "angry";
          pose = "ready";
        } else if (isScene3) {
          brow = "angry";
          pose = "ready";
        } else if (isFinale) {
          brow = "proud";
          if (frame < 1035) {
            loadout = "flag";
            pose = "wave";
          } else {
            loadout = "none";
            pose = "salute";
          }
        }
      } else if (isPakCmdr) {
        brow = "laughing";
        pose = frame < 360 ? "laugh" : "point";
        if (frame >= 270 && frame < 325) {
          mouth = "laugh";
        } else if (isScene2) {
          mouth = voRms > 0.35 ? talk(voRms) : "grin";
        } else {
          mouth = "laugh";
        }
      } else if (slot.side === "india" && isFinale) {
        brow = "proud";
        if (loadout === "none") pose = "salute";
      }

      handle.update({
        faction: slot.faction,
        loadout,
        pose,
        brow,
        mouth,
        blink,
        frame,
        fps: DAY6_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.55,
        username: slot.username,
      });
    }

    // Update Golden Jasoos (@gumnaam_a_333)
    if (worldObjects.jasoosHandle) {
      // Hidden in Scene 3 so Hero stands completely alone at the front border
      worldObjects.jasoosHandle.group.visible = !isScene3;
      worldObjects.jasoosHalo.visible = !isScene3;

      if (!isScene3) {
        const yaw = Math.atan2(
          camState.position[0] - JASOOS_POS.x,
          camState.position[2] - JASOOS_POS.z
        );
        worldObjects.jasoosHandle.group.rotation.y = yaw;
        const slamPhase = frame < 85 ? 0.15 : clamp((frame - 85) / 14, 0.15, 1.0);
        worldObjects.jasoosHandle.update({
          pose: isFinale ? "wave" : "ready",
          loadout: isFinale ? "flag" : "secret_file",
          brow: frame >= 85 && frame < 175 ? "shocked" : "proud",
          mouth: frame >= 85 && frame < 175 ? talk(voRms) : "closed",
          fileSlamPhase: slamPhase,
          frame,
          fps: DAY6_INDIA_FPS,
          blinkSeed: 11,
          windPhase: timeSec * 1.6,
        });
        worldObjects.jasoosHalo.scale.setScalar(1.0 + Math.sin(timeSec * 4.2) * 0.08);
      }
    }

    // Enemy National Flags wind animation
    worldObjects.enemyFlags.forEach((wf, i) => wf.updateWind(timeSec + i * 0.4));

    // America Fighter Jets & B-2 Bomber flight pass in Scene 2C (440..545) & Scene 5 (960..1110)
    const showUsaAir = (frame >= 435 && frame < 548) || isFinale;
    worldObjects.usaJets.forEach((uj, idx) => {
      if (!showUsaAir) {
        uj.group.visible = false;
        return;
      }
      uj.group.visible = true;
      const u =
        frame < 600
          ? clamp((frame - 435 - idx * 14) / 96, 0, 1)
          : clamp((frame - 960 - idx * 16) / 135, 0, 1);
      const px = lerp(5.0, 21.0, u) - idx * 3.4;
      const py = lerp(6.2, 8.6, u) + idx * 1.1;
      const pz = lerp(-34.0, -21.0, u) - idx * 2.5;
      const uNext = clamp(u + 0.03, 0, 1);
      const nx = lerp(5.0, 21.0, uNext) - idx * 3.4;
      const ny = lerp(6.2, 8.6, uNext) + idx * 1.1;
      const nz = lerp(-34.0, -21.0, uNext) - idx * 2.5;
      uj.group.position.set(px, py, pz);
      uj.group.lookAt(2 * px - nx, 2 * py - ny, 2 * pz - nz);
      uj.group.rotateZ(-0.22);
      uj.updateFlight(timeSec, 1.15);
    });

    if (showUsaAir) {
      worldObjects.usaBomber.visible = true;
      const u = frame < 600 ? clamp((frame - 445) / 95, 0, 1) : clamp((frame - 975) / 135, 0, 1);
      const bx = lerp(7.0, 18.0, u);
      const by = lerp(8.4, 10.2, u);
      const bz = lerp(-38.0, -24.5, u);
      worldObjects.usaBomber.position.set(bx, by, bz);
      worldObjects.usaBomber.lookAt(bx + 11.0, by + 1.8, bz + 13.5);
      updateB2Bomber(worldObjects.usaBomber, timeSec, { flying: true, bank: -0.16 });
    } else {
      worldObjects.usaBomber.visible = false;
    }
  }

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
      intensity: lighting.indiaAmberIntensity * 11,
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
      position: [-7.9, 4.0, -1.2],
      intensity: frame >= 720 && frame < 960 ? 22 : 6,
      distance: 14,
      decay: 1.4,
      color: "#FFD700",
    }),
    React.createElement("primitive", { object: worldObjects.battlefield.group }),
    React.createElement("primitive", { object: worldObjects.countdownBeacon.group }),
    React.createElement("primitive", { object: worldObjects.jasoosHalo }),
    ...(worldObjects.jasoosHandle
      ? [React.createElement("primitive", { key: "jasoos", object: worldObjects.jasoosHandle.group })]
      : []),
    ...worldObjects.soldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.targetMarkers.map((tm, i) =>
      React.createElement("primitive", { key: `tm_${i}`, object: tm.group })
    ),
    ...worldObjects.indiaTanks.map((t, i) =>
      React.createElement("primitive", { key: `it_${i}`, object: t.group })
    ),
    ...worldObjects.americaTanks.map((t, i) =>
      React.createElement("primitive", { key: `at_${i}`, object: t.group })
    ),
    ...worldObjects.chinaMissiles.map((m, i) =>
      React.createElement("primitive", { key: `cm_${i}`, object: m })
    ),
    ...worldObjects.enemyFlags.map((f, i) =>
      React.createElement("primitive", { key: `ef_${i}`, object: f.group })
    ),
    ...worldObjects.usaJets.map((j, i) =>
      React.createElement("primitive", { key: `uj_${i}`, object: j.group })
    ),
    React.createElement("primitive", { object: worldObjects.usaBomber })
  );
};
