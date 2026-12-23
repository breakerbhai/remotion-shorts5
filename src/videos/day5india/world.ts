// DAY 5 ("INDIA KI FAUJ - DAY 5") THREE.JS WORLD
// Built strictly from src/kit/military/ assets + src/data/followers.json + custom procedural FX.
// Features: Hero @indiakifauj strictly in front, dedicated stealth+gold Golden Jasoos @gumnaam_a_333,
// Russian Su-57 Fighter Jets with Russian tricolor markings + wingtip contrails,
// and Tallest Border Top Donor Billboard (14.8m high).

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createSoldier,
  getBattlefieldGroundHeight,
  periodicBlink,
  talk,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import {
  ALL_DETAILED_SOLDIERS,
  INDIA_TANKS,
  ENEMY_TANKS,
  INDIA_ARMY_SILHOUETTES,
  ENEMY_ARMY_SILHOUETTES,
  JASOOS_POS,
  TOP_DONOR_BOARD_POS,
  TOP_DONOR_LIST,
  type DetailedSoldierSlot,
} from "./crowdLayout";
import { day5Camera, getDay5Lighting, DAY5_INDIA_FPS } from "./timeline";
import { getDay5VoRms } from "./voRms";
import {
  createGoldenJasoos,
  createRussianSu57Jet,
  createTopDonorBillboard,
  createCrowdSilhouetteTexture,
  type GoldenJasoosHandle,
  type RussianJetHandle,
  type TopDonorBoardHandle,
} from "./fx";

interface SoldierEntry {
  slot: DetailedSoldierSlot;
  handle: SoldierHandle;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const Day5World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY5_INDIA_FPS;
  const { camera } = useThree();

  const camState = day5Camera(frame);
  const lighting = getDay5Lighting(frame);
  const voRms = getDay5VoRms(frame);

  const worldObjects = useMemo(() => {
    const battlefield = createBattlefield({
      showWatchtower: true,
      showTiranga: true,
      showOutpostTents: true,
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
        soldiers.push({ slot, handle });
      }
    }

    // Glowing golden pedestal ring under Golden Jasoos (@gumnaam_a_333)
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

    const enemyTanks: TankHandle[] = ENEMY_TANKS.map((t, idx) =>
      createIndianTank({
        position: [t.x, t.y, t.z],
        rotationY: t.rotationY,
        turretYaw: t.turretYaw,
        showTiranga: false,
        unitNumber: `E-${idx + 1}`,
        baNumber: `ENEMY-${idx + 201}`,
        camoColors: ["#3A4038", "#232822", "#4E5348"],
        inkOutlines: true,
      })
    );

    const russianJets: RussianJetHandle[] = [
      createRussianSu57Jet(0.92),
      createRussianSu57Jet(0.84),
    ];

    const topDonorBoard: TopDonorBoardHandle = createTopDonorBillboard(TOP_DONOR_LIST);
    const boardGroundY = getBattlefieldGroundHeight(
      TOP_DONOR_BOARD_POS.x,
      TOP_DONOR_BOARD_POS.z
    );
    topDonorBoard.group.position.set(
      TOP_DONOR_BOARD_POS.x,
      boardGroundY,
      TOP_DONOR_BOARD_POS.z
    );
    topDonorBoard.group.rotation.y = -0.33;

    const buildArmyInstanced = (
      transforms: typeof INDIA_ARMY_SILHOUETTES,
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

    const indiaCrowdMesh = buildArmyInstanced(INDIA_ARMY_SILHOUETTES, "india");
    const enemyCrowdMesh = buildArmyInstanced(ENEMY_ARMY_SILHOUETTES, "enemy");

    return {
      battlefield,
      soldiers,
      jasoosHandle,
      jasoosHalo,
      indiaTanks,
      enemyTanks,
      russianJets,
      topDonorBoard,
      indiaCrowdMesh,
      enemyCrowdMesh,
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

    const isFinale = frame >= 1015;
    const heroSpeaking = frame >= 0;

    // Update Hero & detailed soldiers
    for (const { slot, handle } of worldObjects.soldiers) {
      const yaw = Math.atan2(camState.position[0] - slot.x, camState.position[2] - slot.z);
      handle.group.rotation.y = yaw;

      const isHero = slot.role === "hero";
      const mouthShape = isHero && heroSpeaking ? talk(voRms) : "closed";
      const blink = periodicBlink(frame, DAY5_INDIA_FPS, slot.blinkSeed);

      let pose = slot.pose;
      let brow: "neutral" | "proud" | "angry" | "laughing" | "shocked" =
        slot.side === "enemy" ? "angry" : "neutral";

      if (isHero) {
        if (isFinale) {
          pose = "salute";
          brow = "proud";
        } else if (frame >= 944) {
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
        fps: DAY5_INDIA_FPS,
        blinkSeed: slot.blinkSeed,
        windPhase: timeSec * 1.5,
        username: slot.username,
      });
    }

    // Update dedicated Golden Jasoos (@gumnaam_a_333)
    if (worldObjects.jasoosHandle) {
      const yaw = Math.atan2(
        camState.position[0] - JASOOS_POS.x,
        camState.position[2] - JASOOS_POS.z
      );
      worldObjects.jasoosHandle.group.rotation.y = yaw;
      worldObjects.jasoosHandle.update({
        pose: isFinale ? "salute" : "ready",
        brow: "proud",
        mouth: "closed",
        frame,
        fps: DAY5_INDIA_FPS,
        blinkSeed: 9,
      });
    }

    worldObjects.jasoosHalo.scale.setScalar(1.0 + Math.sin(timeSec * 4.2) * 0.08);
    worldObjects.topDonorBoard.update(frame);

    // Update Russian Su-57 Fighter Jets:
    // - Scene 1 (frames 45..264): Roar diagonally across the dark border sky behind our army
    // - Scene 5 (frames 944..1096): Circle majestically overhead above the India army
    const showJetsScene1 = frame >= 45 && frame < 275;
    const showJetsScene5 = frame >= 935;

    worldObjects.russianJets.forEach((rj, idx) => {
      if (showJetsScene1) {
        rj.group.visible = true;
        const u = clamp((frame - 45 - idx * 14) / 205, 0, 1);
        const px = lerp(-21.0, 22.0, u) - idx * 4.2;
        const py = lerp(6.6, 10.6, u) + idx * 1.35 + Math.sin(u * Math.PI) * 0.8;
        const pz = lerp(-23.0, -14.0, u) - idx * 3.4;

        const uNext = clamp(u + 0.03, 0, 1);
        const nx = lerp(-21.0, 22.0, uNext) - idx * 4.2;
        const ny = lerp(6.6, 10.6, uNext) + idx * 1.35 + Math.sin(uNext * Math.PI) * 0.8;
        const nz = lerp(-23.0, -14.0, uNext) - idx * 3.4;

        rj.group.position.set(px, py, pz);
        // Jet nose points along -Z, so point +Z backward (lookAt opposite velocity) or lookAt(pos - vel)
        rj.group.lookAt(2 * px - nx, 2 * py - ny, 2 * pz - nz);
        rj.group.rotateZ(0.28 + idx * 0.06);
        rj.updateFlight(timeSec, 1.15);
      } else if (showJetsScene5) {
        rj.group.visible = true;
        const tLocal = (frame - 935) / DAY5_INDIA_FPS;
        const ang = tLocal * 0.95 + idx * Math.PI;
        const rx = 13.0;
        const rz = 8.2;
        const cx = 0.0;
        const cz = -13.5;

        const px = cx + Math.cos(ang) * rx;
        const pz = cz + Math.sin(ang) * rz;
        const py = 9.4 + idx * 1.45 + Math.sin(ang * 2) * 0.65;

        const angNext = ang + 0.06;
        const nx = cx + Math.cos(angNext) * rx;
        const nz = cz + Math.sin(angNext) * rz;
        const ny = 9.4 + idx * 1.45 + Math.sin(angNext * 2) * 0.65;

        rj.group.position.set(px, py, pz);
        rj.group.lookAt(2 * px - nx, 2 * py - ny, 2 * pz - nz);
        rj.group.rotateZ(0.38);
        rj.updateFlight(timeSec, 1.2);
      } else {
        rj.group.visible = false;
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
      "shadow-camera-left": -32,
      "shadow-camera-right": 32,
      "shadow-camera-top": 32,
      "shadow-camera-bottom": -32,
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
      position: [TOP_DONOR_BOARD_POS.x, 9.5, TOP_DONOR_BOARD_POS.z + 5.5],
      intensity: frame >= 764 && frame < 944 ? 28 : 12,
      distance: 22,
      decay: 1.3,
      color: "#FFE799",
    }),
    React.createElement("primitive", { object: worldObjects.battlefield.group }),
    React.createElement("primitive", { object: worldObjects.indiaCrowdMesh }),
    React.createElement("primitive", { object: worldObjects.enemyCrowdMesh }),
    React.createElement("primitive", { object: worldObjects.topDonorBoard.group }),
    React.createElement("primitive", { object: worldObjects.jasoosHalo }),
    ...(worldObjects.jasoosHandle
      ? [React.createElement("primitive", { key: "jasoos", object: worldObjects.jasoosHandle.group })]
      : []),
    ...worldObjects.soldiers.map((s) =>
      React.createElement("primitive", { key: s.slot.id, object: s.handle.group })
    ),
    ...worldObjects.indiaTanks.map((t, i) =>
      React.createElement("primitive", { key: `it_${i}`, object: t.group })
    ),
    ...worldObjects.enemyTanks.map((t, i) =>
      React.createElement("primitive", { key: `et_${i}`, object: t.group })
    ),
    ...worldObjects.russianJets.map((j, i) =>
      React.createElement("primitive", { key: `rj_${i}`, object: j.group })
    )
  );
};
