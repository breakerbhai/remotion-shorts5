// CLEAN REBUILD: DAY 4 THREE.JS WORLD
// Built strictly from src/kit/military/ assets + data files + fresh FX.
// Zero blur, high-contrast Daylight-Dusk / Golden-Hour-to-Red-Storm lighting,
// border enemy jawans strictly closest to camera ahead of tanks/missiles/flags,
// and 23 dynamic camera angles across 72 seconds.

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createFighterJet,
  createB2Bomber,
  updateB2Bomber,
  createRafaleJet,
  updateRafaleJet,
  createSoldier,
  periodicBlink,
  talk,
  type SoldierHandle,
  type TankHandle,
  type FighterJetHandle,
} from "../../kit/military";
import {
  ALL_DETAILED_SOLDIERS,
  ENEMY_TANKS,
  ENEMY_MISSILES,
  ENEMY_FLAGS,
  INDIA_TANKS,
  AGNI5_SITE,
  JASOOS_POS,
  ENEMY_ARMY_SILHOUETTES,
  INDIA_ARMY_SILHOUETTES,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import { day4Camera, getDay4Lighting, DAY4_INDIA_FPS } from "./timeline";
import { getDay4VoRms } from "./voRms";
import {
  createWavingNationalFlag,
  createStandingMissileLauncher,
  createAgni5Launcher,
  createIncomingExplosionRig,
  createSecretFileProp,
  createCrowdSilhouetteTexture,
  decorateGoldenJasoosCanvas,
  type WavingFlagHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

export const Day4World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY4_INDIA_FPS;
  const { camera } = useThree();

  const camState = day4Camera(frame);
  const lighting = getDay4Lighting(frame);
  const voRms = getDay4VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: true,
      showTiranga: true,
      showOutpostTents: true,
      inkOutlines: true,
      dustIntensity: 0.14,
    });

    const soldiers: SoldierEntry[] = ALL_DETAILED_SOLDIERS.map((slot) => {
      const handle = createSoldier({
        faction: slot.faction,
        loadout: slot.loadout,
        pose: slot.pose,
        brow: slot.side === "enemy" ? "angry" : slot.role === "jasoos" ? "proud" : "neutral",
        mouth: "closed",
        username: slot.username,
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      });
      return { slot, handle };
    });

    const secretFile = createSecretFileProp();
    secretFile.position.set(JASOOS_POS.x - 0.35, 1.28, JASOOS_POS.z + 0.35);

    // Distinct glowing golden ring pedestal under Golden Jasoos (@gumnaam_a_333)
    const jasoosHaloMat = new THREE.MeshBasicMaterial({
      color: "#FACC15",
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const jasoosHalo = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.92, 32), jasoosHaloMat);
    jasoosHalo.rotation.x = -Math.PI / 2;
    jasoosHalo.position.set(JASOOS_POS.x, 0.08, JASOOS_POS.z);

    const enemyTanks: TankHandle[] = ENEMY_TANKS.map((t, idx) =>
      createIndianTank({
        position: [t.x, t.y, t.z],
        rotationY: t.rotationY,
        turretYaw: t.turretYaw,
        showTiranga: false,
        unitNumber: `E-${idx + 1}`,
        baNumber: `ENEMY-${idx + 101}`,
        camoColors: ["#3A4038", "#232822", "#4E5348"],
        inkOutlines: true,
      })
    );

    const indiaTanks: TankHandle[] = INDIA_TANKS.map((t, idx) =>
      createIndianTank({
        position: [t.x, t.y, t.z],
        rotationY: t.rotationY,
        turretYaw: t.turretYaw,
        showTiranga: true,
        unitNumber: `IND-${idx + 1}`,
        inkOutlines: true,
      })
    );

    const enemyMissiles = ENEMY_MISSILES.map((m) => {
      const grp = createStandingMissileLauncher(m.serial, m.scale);
      grp.position.set(m.x, m.y, m.z);
      return grp;
    });

    const enemyFlags: WavingFlagHandle[] = ENEMY_FLAGS.map((f) => {
      const wf = createWavingNationalFlag(f.id, f.poleHeight, 5.8, 3.6);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const agni5 = createAgni5Launcher();
    agni5.group.position.set(AGNI5_SITE.x, AGNI5_SITE.y, AGNI5_SITE.z);

    const explosionRig = createIncomingExplosionRig();

    const enemyJets: FighterJetHandle[] = [
      createFighterJet({
        unitCode: "ENM-01",
        scale: 0.72,
        afterburner: 1.0,
        inkOutlines: true,
      }),
      createFighterJet({
        unitCode: "ENM-02",
        scale: 0.7,
        afterburner: 0.95,
        inkOutlines: true,
      }),
    ];

    const b2Bomber = createB2Bomber({
      scale: 2.35,
      flying: true,
      attachRimLight: true,
      showContrails: true,
    });

    const rafales = [
      createRafaleJet({
        scale: 1.55,
        afterburner: 1.1,
        tricolorSmoke: true,
        attachRimLight: true,
      }),
      createRafaleJet({
        scale: 1.45,
        afterburner: 1.0,
        tricolorSmoke: true,
        attachRimLight: false,
      }),
    ];

    const buildArmyInstanced = (
      transforms: typeof ENEMY_ARMY_SILHOUETTES,
      side: "india" | "enemy"
    ) => {
      const geo = new THREE.PlaneGeometry(1.18, 1.92);
      geo.translate(0, 0.96, 0);
      const tex = createCrowdSilhouetteTexture(side);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        roughness: 0.92,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.InstancedMesh(geo, mat, transforms.length);
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      transforms.forEach((t, i) => {
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.rotY, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        col.set(t.tint);
        mesh.setColorAt(i, col);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      return mesh;
    };

    const enemyCrowdMesh = buildArmyInstanced(ENEMY_ARMY_SILHOUETTES, "enemy");
    const indiaCrowdMesh = buildArmyInstanced(INDIA_ARMY_SILHOUETTES, "india");

    return {
      battlefield,
      soldiers,
      secretFile,
      jasoosHalo,
      enemyTanks,
      indiaTanks,
      enemyMissiles,
      enemyFlags,
      agni5,
      explosionRig,
      enemyJets,
      b2Bomber,
      rafales,
      enemyCrowdMesh,
      indiaCrowdMesh,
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
      windPhase: timeSec * 1.4,
      dustIntensity: 0.14,
    });

    worldObjects.enemyFlags.forEach((wf, idx) => {
      wf.updateWind(timeSec * 1.6 + idx * 0.9);
    });

    const heroSpeaking = (frame >= 0 && frame < 450) || (frame >= 715 && frame < 2160);
    const jasoosSpeaking = frame >= 450 && frame < 715;
    const isFinale = frame >= 1970;

    for (const { slot, handle } of worldObjects.soldiers) {
      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;

      const isHero = slot.role === "hero";
      const isJasoos = slot.role === "jasoos";
      const mouthShape =
        (isHero && heroSpeaking) || (isJasoos && jasoosSpeaking) ? talk(voRms) : "closed";

      const blink = periodicBlink(frame, DAY4_INDIA_FPS, slot.blinkSeed);

      let pose = slot.pose;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" =
        slot.side === "enemy" ? "angry" : isJasoos ? "proud" : "neutral";

      if (isHero) {
        if (frame >= 760 && frame < 1113) brow = "angry";
        else if (isFinale) {
          pose = "salute";
          brow = "proud";
        }
      } else if (isJasoos) {
        if (frame >= 1595 && frame < 1764) {
          pose = "point";
          brow = "proud";
        }
      } else if (slot.side === "india" && isFinale) {
        pose = slot.loadout === "none" ? "salute" : slot.pose;
        brow = "proud";
      }

      handle.update({
        faction: slot.faction,
        loadout: slot.loadout,
        pose,
        brow,
        mouth: mouthShape,
        blink,
        frame,
        fps: DAY4_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.5,
        username: slot.username,
      });

      if (isJasoos) {
        decorateGoldenJasoosCanvas(handle.canvas, handle.texture);
      }
    }

    worldObjects.jasoosHalo.visible = frame >= 450 && frame < 1775;
    worldObjects.jasoosHalo.scale.setScalar(1.0 + Math.sin(timeSec * 4.0) * 0.08);

    const showFile = (frame >= 450 && frame < 765) || (frame >= 1595 && frame < 1775);
    worldObjects.secretFile.visible = showFile;
    if (showFile) {
      const hover = Math.sin(timeSec * 3.5) * 0.035;
      if (frame >= 1680 && frame < 1775) {
        worldObjects.secretFile.position.set(JASOOS_POS.x - 0.35, 1.25 + hover, JASOOS_POS.z + 0.35);
        worldObjects.secretFile.rotation.set(0, 0.06, Math.sin(timeSec * 2.0) * 0.03);
        worldObjects.secretFile.scale.setScalar(0.8);
      } else {
        worldObjects.secretFile.position.set(JASOOS_POS.x - 0.45, 1.15 + hover, JASOOS_POS.z + 0.3);
        worldObjects.secretFile.rotation.set(0, -0.15, 0);
        worldObjects.secretFile.scale.setScalar(0.75);
      }
    }

    worldObjects.explosionRig.update(frame);
    worldObjects.agni5.update(frame);

    worldObjects.enemyJets.forEach((jet, idx) => {
      const ang = timeSec * 0.65 + idx * Math.PI;
      const rx = Math.cos(ang) * 11.5;
      const rz = -31 + Math.sin(ang) * 8.0;
      const ry = 10.6 + idx * 1.6 + Math.sin(timeSec * 1.8 + idx) * 0.45;
      jet.group.position.set(rx, ry, rz);
      jet.group.rotation.set(0.08, -ang, 0.36);
      jet.setFlightState({ throttle: 0.9, afterburner: 1.1, time: timeSec });
    });

    const showB2 = frame >= 840 && frame <= 1140;
    worldObjects.b2Bomber.visible = showB2;
    if (showB2) {
      const u = (frame - 840) / 300;
      worldObjects.b2Bomber.position.set(
        -12 + u * 24,
        15.2 + Math.sin(u * Math.PI) * 1.2,
        -44 + u * 16
      );
      worldObjects.b2Bomber.rotation.set(-0.04, -0.68, -0.12);
      updateB2Bomber(worldObjects.b2Bomber, timeSec, { flying: true, bank: -0.14 });
    }

    const showRafales = frame >= 1750;
    worldObjects.rafales.forEach((raf, idx) => {
      raf.visible = showRafales;
      if (showRafales) {
        const loop = ((frame - 1750 + idx * 110) % 220) / 220;
        const rx = -8.5 + loop * 17.5 + idx * 2.1;
        const rz = 12.0 - loop * 22.0;
        const ry = 4.2 + loop * 2.1 + idx * 0.85;
        raf.position.set(rx, ry, rz);
        raf.rotation.set(0.14, -0.62, -0.22);
        updateRafaleJet(raf, timeSec, {
          afterburner: 1.15,
          tricolorSmoke: true,
          bank: -0.22,
        });
      }
    });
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
      color: "#FFF4E0",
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
      "shadow-camera-left": -32,
      "shadow-camera-right": 32,
      "shadow-camera-top": 32,
      "shadow-camera-bottom": -32,
      "shadow-bias": -0.0004,
    }),
    React.createElement("pointLight", {
      position: [2.5, 4.5, 8.5],
      intensity: lighting.indiaAmberIntensity * 12,
      distance: 32,
      decay: 1.6,
      color: lighting.indiaAmberColor,
    }),
    React.createElement("directionalLight", {
      position: [14, 10, -52],
      intensity: lighting.enemyCrimsonIntensity,
      color: lighting.enemyCrimsonColor,
    }),
    frame >= 450 && frame < 765
      ? React.createElement("pointLight", {
          position: [JASOOS_POS.x + 0.5, 3.2, JASOOS_POS.z + 1.6],
          intensity: 16,
          distance: 10,
          color: "#FACC15",
        })
      : null,
    React.createElement("primitive", { object: worldObjects.battlefield.group }),
    React.createElement("primitive", { object: worldObjects.enemyCrowdMesh }),
    React.createElement("primitive", { object: worldObjects.indiaCrowdMesh }),
    React.createElement("primitive", { object: worldObjects.agni5.group }),
    React.createElement("primitive", { object: worldObjects.explosionRig.group }),
    React.createElement("primitive", { object: worldObjects.secretFile }),
    React.createElement("primitive", { object: worldObjects.jasoosHalo }),
    React.createElement("primitive", { object: worldObjects.b2Bomber }),
    ...worldObjects.soldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.enemyTanks.map((t, i) =>
      React.createElement("primitive", { key: `et_${i}`, object: t.group })
    ),
    ...worldObjects.indiaTanks.map((t, i) =>
      React.createElement("primitive", { key: `it_${i}`, object: t.group })
    ),
    ...worldObjects.enemyMissiles.map((m, i) =>
      React.createElement("primitive", { key: `em_${i}`, object: m })
    ),
    ...worldObjects.enemyFlags.map((f, i) =>
      React.createElement("primitive", { key: `ef_${i}`, object: f.group })
    ),
    ...worldObjects.enemyJets.map((j, i) =>
      React.createElement("primitive", { key: `ej_${i}`, object: j.group })
    ),
    ...worldObjects.rafales.map((r, i) =>
      React.createElement("primitive", { key: `rf_${i}`, object: r })
    )
  );
};
