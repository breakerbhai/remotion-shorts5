// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") MAIN THREE.JS WORLD
// - Continuous India Ki Fauj procedural comic-toon 3D style (#111111 ink outlines, CanvasTexture PBR)
// - Dedicated ultra-readable 3D metallic/military dog-tag nameplates floating cleanly above every active soldier & jet
// - Constant light graph (zero runtime shader recompiles on SwiftShader/CI)

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createRafaleJet,
  createSoldier,
  periodicBlink,
  talk,
  updateRafaleJet,
  type SoldierHandle,
} from "../../kit/military";
import {
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createNightSkyDome,
  createTacticalRadarDish,
  type RadarDishHandle,
  type WavingFlagHandle,
} from "../day9india/fx";
import {
  BRAHMOS_POS,
  HERO_COMMANDER_SLOT,
  PARADE_FLAG_POS,
  RADAR_DOME_POS,
  RADAR_OPERATORS,
  RAFALE_PILOTS,
  RESERVE_SQUAD_SLOTS,
  BRAHMOS_CREW,
  SILO_CENTER,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import { createDogTagNameplate, type DogTagHandle } from "./dogTags";
import {
  createAgni5UndergroundSilo,
  createBrahMosLaserPad,
  createBrahMosStrikeFx,
  createHolographicRadarDome,
  createParadeBackgroundBattalion,
  createRafaleSkyFx,
  createRedAlertStrobeTowers,
} from "./fx";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  BRAHMOS_LAUNCH_FRAME,
  DAY10_INDIA_FPS,
  RAFALE_END,
  RAFALE_START,
  SCENE1_END,
  SCENE2_END,
  SCENE3_END,
  SILO_ENTRY_FRAME,
  day10Camera,
  getBrahMosMissilePose,
  getRafalePairPose,
} from "./timeline";
import { getDay10VoRms } from "./voRms";

interface TaggedSoldier {
  slot: FeaturedFollowerSlot;
  soldier: SoldierHandle;
  tag: DogTagHandle;
}

function createBaseGroundTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3B443C";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tactical concrete grid & dust grain
  ctx.strokeStyle = "rgba(17, 17, 17, 0.35)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  for (let i = 0; i < 650; i++) {
    const x = (Math.sin(i * 12.98) * 43758.54 % 1 + 1) % 1 * 512;
    const y = (Math.sin(i * 78.23) * 43758.54 % 1 + 1) % 1 * 512;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)";
    ctx.fillRect(x, y, 4, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Day10World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY10_INDIA_FPS;
  const { camera, gl } = useThree();
  const camState = day10Camera(frame);
  const voRms = getDay10VoRms(frame);

  const world = useMemo(() => {
    const nightSky = createNightSkyDome();
    const mountains = createDistantMountainHorizon();

    const groundTex = createBaseGroundTexture();
    const groundGeo = new THREE.PlaneGeometry(340, 340);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.92,
      metalness: 0.06,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;

    // Scene 1: Border Radar Command Base
    const radarDome = createHolographicRadarDome();
    radarDome.group.position.set(RADAR_DOME_POS.x, RADAR_DOME_POS.y, RADAR_DOME_POS.z);
    const strobeTowers = createRedAlertStrobeTowers();
    const radarDishL: RadarDishHandle = createTacticalRadarDish();
    radarDishL.group.position.set(-10.5, 0, -9.5);
    const radarDishR: RadarDishHandle = createTacticalRadarDish();
    radarDishR.group.position.set(10.5, 0, -9.5);
    const watchtower = createCampWatchtower();
    watchtower.position.set(-14.5, 0, -2.5);

    const makeTaggedSoldier = (slot: FeaturedFollowerSlot): TaggedSoldier => {
      const soldier = createSoldier({
        faction: "india",
        loadout: slot.loadout,
        pose: slot.pose,
        facing: "front",
        brow: "proud",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
        // Intentionally omit default tiny white pill username; we mount our HUGE glowing Day 10 dog-tag instead!
      });
      const tag = createDogTagNameplate({
        handle: slot.username,
        role: slot.role,
        width: slot.tagWidth,
        accent: slot.accent,
      });
      tag.group.position.set(slot.x, slot.y + slot.tagOffsetY, slot.z + 0.15);
      return { slot, soldier, tag };
    };

    const radarOps: TaggedSoldier[] = RADAR_OPERATORS.map(makeTaggedSoldier);

    // Scene 2a: Twin Rafale Jets + Pilot Dog-Tag Nameplates
    const rafale1 = createRafaleJet({ scale: 1.5, afterburner: 1.65, tricolorSmoke: false });
    const rafale2 = createRafaleJet({ scale: 1.5, afterburner: 1.65, tricolorSmoke: false });
    const rafaleSkyFx = createRafaleSkyFx();
    const pilotTag1 = createDogTagNameplate({
      handle: RAFALE_PILOTS[0].username,
      role: RAFALE_PILOTS[0].role,
      width: RAFALE_PILOTS[0].tagWidth,
      accent: RAFALE_PILOTS[0].accent,
    });
    const pilotTag2 = createDogTagNameplate({
      handle: RAFALE_PILOTS[1].username,
      role: RAFALE_PILOTS[1].role,
      width: RAFALE_PILOTS[1].tagWidth,
      accent: RAFALE_PILOTS[1].accent,
    });

    // Scene 2b: BrahMos Battery, 3 Crew Members & Enemy Tower Explosion
    const brahmosPad = createBrahMosLaserPad();
    brahmosPad.group.position.set(BRAHMOS_POS.x, BRAHMOS_POS.y, BRAHMOS_POS.z);
    brahmosPad.group.rotation.y = 0.06;
    const brahmosCrew: TaggedSoldier[] = BRAHMOS_CREW.map(makeTaggedSoldier);
    const brahmosStrikeFx = createBrahMosStrikeFx();

    // Scene 3: Enclosed High-Security Underground Agni-5 Silo
    const agni5Silo = createAgni5UndergroundSilo();

    // Scene 4: Hero Formation, Giant Waving 3D Tiranga & Background Battalions
    const heroCommander: TaggedSoldier = makeTaggedSoldier(HERO_COMMANDER_SLOT);
    const reserveSquad: TaggedSoldier[] = RESERVE_SQUAD_SLOTS.map(makeTaggedSoldier);
    const giantTiranga: WavingFlagHandle = createDay8WavingFlag("india", 13.8, 8.2, 5.1);
    giantTiranga.group.position.set(PARADE_FLAG_POS.x, PARADE_FLAG_POS.y, PARADE_FLAG_POS.z);
    const paradeCrowd = createParadeBackgroundBattalion();

    // Tricolor Rim Floor Pad beneath Scene 4 squad
    const deckRingGeo = new THREE.TorusGeometry(6.8, 0.16, 8, 48);
    deckRingGeo.rotateX(Math.PI / 2);
    const deckRingMat = new THREE.MeshBasicMaterial({ color: "#FF9933" });
    const deckRing = new THREE.Mesh(deckRingGeo, deckRingMat);
    deckRing.position.set(0, 0.08, 65.5);

    const deckRingInnerGeo = new THREE.TorusGeometry(4.8, 0.14, 8, 48);
    deckRingInnerGeo.rotateX(Math.PI / 2);
    const deckRingInnerMat = new THREE.MeshBasicMaterial({ color: "#138808" });
    const deckRingInner = new THREE.Mesh(deckRingInnerGeo, deckRingInnerMat);
    deckRingInner.position.set(0, 0.08, 65.5);

    return {
      nightSky,
      mountains,
      ground,
      groundGeo,
      groundMat,
      groundTex,
      radarDome,
      strobeTowers,
      radarDishL,
      radarDishR,
      watchtower,
      radarOps,
      rafale1,
      rafale2,
      rafaleSkyFx,
      pilotTag1,
      pilotTag2,
      brahmosPad,
      brahmosCrew,
      brahmosStrikeFx,
      agni5Silo,
      heroCommander,
      reserveSquad,
      giantTiranga,
      paradeCrowd,
      deckRing,
      deckRingGeo,
      deckRingMat,
      deckRingInner,
      deckRingInnerGeo,
      deckRingInnerMat,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
    return () => {
      world.nightSky.dispose();
      world.groundGeo.dispose();
      world.groundMat.dispose();
      world.groundTex.dispose();
      world.radarDome.dispose();
      world.strobeTowers.dispose();
      world.rafaleSkyFx.dispose();
      world.pilotTag1.dispose();
      world.pilotTag2.dispose();
      world.brahmosPad.dispose();
      world.brahmosStrikeFx.dispose();
      world.agni5Silo.dispose();
      world.paradeCrowd.dispose();
      world.deckRingGeo.dispose();
      world.deckRingMat.dispose();
      world.deckRingInnerGeo.dispose();
      world.deckRingInnerMat.dispose();
      for (const e of [...world.radarOps, ...world.brahmosCrew, world.heroCommander, ...world.reserveSquad]) {
        e.tag.dispose();
      }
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
    camera.rotateZ(camState.roll);

    const camVec = camState.position;
    const isScene1 = frame < SCENE1_END;
    const isRafale = frame >= RAFALE_START && frame < RAFALE_END;
    const isBrahMos = frame >= RAFALE_END && frame < SILO_ENTRY_FRAME;
    const isSilo = frame >= SILO_ENTRY_FRAME && frame < SCENE3_END;
    const isParade = frame >= SCENE3_END;

    // Scene 1: Radar Base + Strobe + 4 Radar OP Dog-Tags
    world.radarDome.group.visible = isScene1;
    world.strobeTowers.group.visible = isScene1;
    world.radarDishL.group.visible = isScene1;
    world.radarDishR.group.visible = isScene1;
    world.watchtower.visible = isScene1 || isBrahMos;
    if (isScene1) {
      world.radarDome.update(frame, camVec);
      world.strobeTowers.update(frame);
      world.radarDishL.update(timeSec * 2.2);
      world.radarDishR.update(-timeSec * 2.2);
    }

    const updateTaggedGroup = (entries: TaggedSoldier[], visible: boolean, speaking: boolean) => {
      for (const e of entries) {
        e.soldier.group.visible = visible;
        e.tag.group.visible = visible;
        if (!visible) continue;
        e.soldier.group.rotation.y = Math.atan2(camVec[0] - e.slot.x, camVec[2] - e.slot.z);
        e.soldier.update({
          faction: "india",
          loadout: e.slot.loadout,
          pose: e.slot.scene === "hero" && frame >= 1372 ? "salute" : e.slot.pose,
          facing: "front",
          brow: "proud",
          mouth: speaking && e.slot.scene === "hero" ? talk(voRms) : "closed",
          blink: periodicBlink(frame, DAY10_INDIA_FPS, e.slot.blinkSeed),
          frame,
          fps: DAY10_INDIA_FPS,
          blinkSeed: e.slot.blinkSeed,
          windPhase: timeSec * 1.9,
        });
        // Smooth subtle bob on huge dog-tag nameplate facing camera directly
        e.tag.group.position.set(
          e.slot.x,
          e.slot.y + e.slot.tagOffsetY + Math.sin(timeSec * 2.4 + e.slot.blinkSeed) * 0.06,
          e.slot.z + 0.15
        );
        e.tag.group.lookAt(camVec[0], camVec[1], camVec[2]);
      }
    };

    updateTaggedGroup(world.radarOps, isScene1, false);

    // Scene 2a: Twin Rafale Jets + Pilot Dog-Tags
    const rp = getRafalePairPose(frame);
    world.rafale1.visible = isRafale;
    world.rafale2.visible = isRafale;
    world.pilotTag1.group.visible = isRafale;
    world.pilotTag2.group.visible = isRafale;
    world.rafaleSkyFx.update(frame, rp.jet1Pos, rp.jet2Pos, isRafale);
    if (isRafale) {
      world.rafale1.position.set(...rp.jet1Pos);
      world.rafale1.lookAt(...rp.jet1Look);
      updateRafaleJet(world.rafale1, timeSec, { afterburner: 1.6, bank: rp.bank });

      world.rafale2.position.set(...rp.jet2Pos);
      world.rafale2.lookAt(...rp.jet2Look);
      updateRafaleJet(world.rafale2, timeSec, { afterburner: 1.6, bank: -rp.bank });

      world.pilotTag1.group.position.set(rp.jet1Pos[0], rp.jet1Pos[1] + RAFALE_PILOTS[0].tagOffsetY, rp.jet1Pos[2]);
      world.pilotTag1.group.lookAt(camVec[0], camVec[1], camVec[2]);
      world.pilotTag2.group.position.set(rp.jet2Pos[0], rp.jet2Pos[1] + RAFALE_PILOTS[1].tagOffsetY, rp.jet2Pos[2]);
      world.pilotTag2.group.lookAt(camVec[0], camVec[1], camVec[2]);
    }

    // Scene 2b: BrahMos Crew, Launch & Enemy Tower Explosion
    const mp = getBrahMosMissilePose(frame);
    world.brahmosPad.group.visible = isBrahMos;
    world.brahmosStrikeFx.group.visible = isBrahMos;
    if (isBrahMos) {
      const tilt = Math.min(1, Math.max(0, (frame - RAFALE_END) / 28));
      world.brahmosPad.update(frame, frame < BRAHMOS_LAUNCH_FRAME, tilt);
      world.brahmosStrikeFx.update(frame, mp.pos, mp.ahead, mp.inFlight);
    }
    updateTaggedGroup(world.brahmosCrew, frame >= RAFALE_END && frame < 515, false);

    // Scene 3: Dark-Lit Underground Agni-5 Silo
    world.agni5Silo.group.visible = isSilo;
    if (isSilo) {
      world.agni5Silo.update(frame, camVec);
    }

    // Scene 4: Hero Formation, Giant Waving Tiranga & Reserve Squad Dog-Tags
    world.giantTiranga.group.visible = isParade;
    world.paradeCrowd.group.visible = isParade;
    world.deckRing.visible = isParade;
    world.deckRingInner.visible = isParade;
    if (isParade) {
      world.giantTiranga.updateWind(timeSec * 1.15);
      world.paradeCrowd.update(camVec);
    }
    updateTaggedGroup([world.heroCommander], isParade, true);
    updateTaggedGroup(world.reserveSquad, isParade, false);

    // Keep global ground/sky hidden inside enclosed underground silo for crisp dark mood!
    world.ground.visible = !isSilo;
    world.mountains.visible = !isSilo;
  }

  // Dynamic Scene Lighting (constant fiber nodes -> zero shader recompile!)
  const isFrame0Flash = frame < 9;
  const redPulse = 0.5 + 0.5 * Math.sin(frame * 0.45);
  const explosionGlow =
    frame >= BRAHMOS_IMPACT_FRAME && frame < BRAHMOS_IMPACT_FRAME + 45
      ? (1 - (frame - BRAHMOS_IMPACT_FRAME) / 45) * 95
      : 0;
  const isBassDropLit = frame >= AGNI5_BASSDROP_FRAME && frame < SCENE3_END;
  const isSiloScene = frame >= SILO_ENTRY_FRAME && frame < SCENE3_END;
  const isParadeScene = frame >= SCENE3_END;

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", {
      attach: "background",
      args: [isSiloScene ? "#04070F" : isParadeScene ? "#0E1D34" : "#071022"],
    }),
    React.createElement("fog", {
      attach: "fog",
      args: [isSiloScene ? "#04070F" : "#0E182B", 95, 290],
    }),
    // Ambient & hemisphere
    React.createElement("ambientLight", {
      intensity: isFrame0Flash ? 1.55 : isSiloScene ? 0.42 : isParadeScene ? 0.92 : 0.72,
      color: isFrame0Flash ? "#FEE2E2" : "#E2E8F0",
    }),
    React.createElement("hemisphereLight", {
      args: ["#60A5FA", "#292524", isParadeScene ? 0.85 : 0.58],
    }),
    // Main directional key
    React.createElement("directionalLight", {
      position: [26, 44, 34],
      intensity: isFrame0Flash ? 2.4 : isSiloScene ? 0.65 : isParadeScene ? 2.15 : 1.75,
      color: isParadeScene ? "#FEF3C7" : "#E0F2FE",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
    }),
    // Scene 1 Red Alert Strobe Point Light
    React.createElement("pointLight", {
      key: "s1_red_alert",
      position: [0, 8.5, -1.5],
      intensity: frame < SCENE1_END ? (isFrame0Flash ? 70 : 22 + redPulse * 28) : 0,
      distance: 42,
      decay: 1.2,
      color: "#FF3B30",
    }),
    // Scene 2b BrahMos Impact Explosion Fireball Light
    React.createElement("pointLight", {
      key: "s2_blast",
      position: [-26.2, 8.0, -52.0],
      intensity: explosionGlow,
      distance: 70,
      decay: 1.1,
      color: "#FFA500",
    }),
    // Scene 3 Underground Silo Dramatic Rim Lights (snaps BLAZING bright on "AGNI-5!" f=936!)
    React.createElement("pointLight", {
      key: "s3_silo_red",
      position: [SILO_CENTER.x - 8, 12, SILO_CENTER.z + 8],
      intensity: isSiloScene ? (isBassDropLit ? 55 : 22 + redPulse * 14) : 0,
      distance: 40,
      decay: 1.2,
      color: "#EF4444",
    }),
    React.createElement("pointLight", {
      key: "s3_silo_gold",
      position: [SILO_CENTER.x + 8, 9.5, SILO_CENTER.z + 9],
      intensity: isSiloScene ? (isBassDropLit ? 72 : 16) : 0,
      distance: 42,
      decay: 1.2,
      color: "#FACC15",
    }),
    // Scene 4 Golden-Saffron-Green Hero Rim Lights
    React.createElement("pointLight", {
      key: "s4_saffron_rim",
      position: [-10, 10, 62],
      intensity: isParadeScene ? 48 : 0,
      distance: 44,
      decay: 1.2,
      color: "#FF9933",
    }),
    React.createElement("pointLight", {
      key: "s4_green_rim",
      position: [10, 10, 62],
      intensity: isParadeScene ? 44 : 0,
      distance: 44,
      decay: 1.2,
      color: "#22C55E",
    }),
    React.createElement("primitive", { object: world.nightSky.mesh }),
    React.createElement("primitive", { object: world.mountains }),
    React.createElement("primitive", { object: world.ground }),
    React.createElement("primitive", { object: world.radarDome.group }),
    React.createElement("primitive", { object: world.strobeTowers.group }),
    React.createElement("primitive", { object: world.radarDishL.group }),
    React.createElement("primitive", { object: world.radarDishR.group }),
    React.createElement("primitive", { object: world.watchtower }),
    ...world.radarOps.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat(),
    React.createElement("primitive", { object: world.rafale1 }),
    React.createElement("primitive", { object: world.rafale2 }),
    React.createElement("primitive", { object: world.rafaleSkyFx.group }),
    React.createElement("primitive", { object: world.pilotTag1.group }),
    React.createElement("primitive", { object: world.pilotTag2.group }),
    React.createElement("primitive", { object: world.brahmosPad.group }),
    ...world.brahmosCrew.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat(),
    React.createElement("primitive", { object: world.brahmosStrikeFx.group }),
    React.createElement("primitive", { object: world.agni5Silo.group }),
    React.createElement("primitive", { object: world.giantTiranga.group }),
    React.createElement("primitive", { object: world.paradeCrowd.group }),
    React.createElement("primitive", { object: world.deckRing }),
    React.createElement("primitive", { object: world.deckRingInner }),
    React.createElement("primitive", { object: world.heroCommander.soldier.group }),
    React.createElement("primitive", { object: world.heroCommander.tag.group }),
    ...world.reserveSquad.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat()
  );
};
