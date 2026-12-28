// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// Composes ONE cohesive Border Face-Off battlefield directly from kit/military + day8/9/10india modules.
// Constant lighting fiber tree -> zero WebGL shader recompiles on SwiftShader/CI.

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createSoldier,
  periodicBlink,
  talk,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import { createDogTagNameplate, type DogTagHandle } from "../day10india/dogTags";
import {
  createAmmoCrateStack,
  createBrahMosLaserPad,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createEnemyCoalitionCrowd,
  createEnemyHeavyMissileLauncher,
  createLocBorderBeacons,
  createMassiveIndiaArmy20k,
  createMilitarySupplyTruck,
  createNightToDawnSkyDome,
  createNoMansLandBarricades,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type RadarDishHandle,
  type WavingFlagHandle,
} from "../day10india/fx";
import {
  ASIF_POST_POS,
  BRAHMOS_POS,
  CAMP_CRATES,
  CAMP_RADARS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  DAY11_CAMP_SANDBAGS,
  ENEMY_COALITION_FLAGS,
  ENEMY_LAUNCHERS,
  ENEMY_TANKS,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  INDIA_TANKS,
  INDIA_WATCHTOWER_POS,
  RADAR_OPERATORS,
  RESERVE_SQUAD_SLOTS,
  RUSSIA_FLAG_POS,
  S400_POS,
  SPY_BUNKER_POS,
  getDay11GroundHeight,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import {
  createAsifCommandPost,
  createRussiaAlliedFlank,
  createSoftDay11Searchlights,
  createSpyCapturedCorner,
  createUsStrikeAndS400Fx,
} from "./fx";
import {
  ASIF_STRIKE_1,
  ASIF_STRIKE_2,
  BEAT2_END,
  BEAT3_END,
  BEAT4_END,
  BEAT5_END,
  BEAT6_END,
  BEAT7_END,
  DAY11_INDIA_FPS,
  JAI_HIND_FRAME,
  RUSSIA_MSG_FRAME,
  RUSSIA_ROLL_START,
  S400_FLASHBACK_START,
  day11Camera,
} from "./timeline";
import { getDay11VoRms } from "./voRms";

interface TaggedSoldier {
  slot: FeaturedFollowerSlot;
  soldier: SoldierHandle;
  tag: DogTagHandle;
}

export const Day11World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY11_INDIA_FPS;
  const { camera, gl } = useThree();
  const camState = day11Camera(frame);
  const voRms = getDay11VoRms(frame);

  const world = useMemo(() => {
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
    for (const child of battlefield.group.children) {
      if (child.position.z < -28) child.visible = false;
    }

    const groundGeo = new THREE.PlaneGeometry(380, 380, 112, 112);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(0, -0.02, -16);
    const pAttr = groundGeo.getAttribute("position");
    for (let i = 0; i < pAttr.count; i++) {
      pAttr.setY(i, getDay11GroundHeight(pAttr.getX(i), pAttr.getZ(i)) - 0.015);
    }
    pAttr.needsUpdate = true;
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#C2B093"),
      map: battlefield.textures.groundMap,
      bumpMap: battlefield.textures.groundBump,
      bumpScale: 0.08,
      roughnessMap: battlefield.textures.groundRoughness,
      roughness: 0.92,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;

    const skyDome = createNightToDawnSkyDome();
    const mountains = createDistantMountainHorizon();
    const searchlights = createSoftDay11Searchlights();
    const barricades = createNoMansLandBarricades();
    const locBeacons = createLocBorderBeacons();
    const indiaArmy = createMassiveIndiaArmy20k();
    const enemyCrowd = createEnemyCoalitionCrowd();

    const indiaFlags: WavingFlagHandle[] = INDIA_FLAGS.map((f) => {
      const wf = createDay8WavingFlag("india", f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });
    const russiaFlag: WavingFlagHandle = createDay8WavingFlag("russia", 11.2, 6.6, 4.1);
    russiaFlag.group.position.set(RUSSIA_FLAG_POS.x, RUSSIA_FLAG_POS.y, RUSSIA_FLAG_POS.z);

    const enemyFlags: WavingFlagHandle[] = ENEMY_COALITION_FLAGS.map((f) => {
      const wf = createDay8WavingFlag(f.country, f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const indiaTanks: TankHandle[] = INDIA_TANKS.map((t) =>
      createIndianTank({ position: [t.x, getDay11GroundHeight(t.x, t.z), t.z], rotationY: t.rotY, showTiranga: true, headlightsOn: true, unitNumber: t.unit, baNumber: "INDIA-FAUJ", inkOutlines: true })
    );
    const enemyTanks: TankHandle[] = ENEMY_TANKS.map((t) =>
      createIndianTank({ position: [t.x, getDay11GroundHeight(t.x, t.z), t.z], rotationY: t.rotY, turretYaw: Math.PI, showTiranga: false, camoColors: t.camo, headlightsOn: true, unitNumber: t.unit, baNumber: "COALITION", scale: 0.9, inkOutlines: true })
    );
    const enemyLaunchers = ENEMY_LAUNCHERS.map((ln) => {
      const g = createEnemyHeavyMissileLauncher(ln.country);
      g.position.set(ln.x, getDay11GroundHeight(ln.x, ln.z), ln.z);
      g.rotation.y = ln.rotY;
      return g;
    });

    const s400 = createS400System();
    s400.group.position.set(S400_POS.x, getDay11GroundHeight(S400_POS.x, S400_POS.z), S400_POS.z);
    s400.group.rotation.y = -0.22;

    const brahmosPad = createBrahMosLaserPad();
    brahmosPad.group.position.set(BRAHMOS_POS.x, getDay11GroundHeight(BRAHMOS_POS.x, BRAHMOS_POS.z), BRAHMOS_POS.z);
    brahmosPad.group.rotation.y = 0.08;

    const watchtower = createCampWatchtower();
    watchtower.position.set(INDIA_WATCHTOWER_POS.x, getDay11GroundHeight(INDIA_WATCHTOWER_POS.x, INDIA_WATCHTOWER_POS.z), INDIA_WATCHTOWER_POS.z);
    const campTents = CAMP_TENTS.map((p) => { const g = createCamoCampTent(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campTrucks = CAMP_TRUCKS.map((p) => { const g = createMilitarySupplyTruck(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campRadars: RadarDishHandle[] = CAMP_RADARS.map((p) => { const r = createTacticalRadarDish(); r.group.position.set(p.x, p.y, p.z); r.group.rotation.y = p.rotY; return r; });
    const campSandbags = DAY11_CAMP_SANDBAGS.map((p) => { const g = createSandbagAndWirePost(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campCrates = CAMP_CRATES.map((p) => { const g = createAmmoCrateStack(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campDetails = createCampGroundDetails();

    // Day 11 signature elements
    const asifPost = createAsifCommandPost();
    const strikeFx = createUsStrikeAndS400Fx();
    const spyCorner = createSpyCapturedCorner();
    const russiaFlank = createRussiaAlliedFlank();

    const makeTagged = (slot: FeaturedFollowerSlot): TaggedSoldier => ({
      slot,
      soldier: createSoldier({ faction: "india", loadout: slot.loadout, pose: slot.pose, facing: "front", brow: "proud", mouth: "closed", scale: slot.scale, position: [slot.x, slot.y, slot.z], blinkSeed: slot.blinkSeed }),
      tag: createDogTagNameplate({ handle: slot.username, role: slot.role, width: slot.tagWidth, accent: slot.accent }),
    });
    const b3Commanders = RADAR_OPERATORS.map((s) => makeTagged({ ...s, role: "COMMANDER" }));
    const heroCommander = makeTagged(HERO_COMMANDER_SLOT);
    const rallyCommanders = RESERVE_SQUAD_SLOTS.map((s) => makeTagged({ ...s, role: "COMMANDER" }));

    return {
      battlefield, groundGeo, groundMat, groundMesh, skyDome, mountains, searchlights, barricades, locBeacons,
      indiaArmy, enemyCrowd, indiaFlags, russiaFlag, enemyFlags, indiaTanks, enemyTanks, enemyLaunchers,
      s400, brahmosPad, watchtower, campTents, campTrucks, campRadars, campSandbags, campCrates, campDetails,
      asifPost, strikeFx, spyCorner, russiaFlank, b3Commanders, heroCommander, rallyCommanders,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.1;
    return () => {
      world.groundGeo.dispose(); world.groundMat.dispose(); world.skyDome.dispose();
      world.searchlights.dispose(); world.locBeacons.dispose(); world.indiaArmy.dispose(); world.enemyCrowd.dispose();
      world.brahmosPad.dispose(); world.asifPost.dispose(); world.strikeFx.dispose(); world.spyCorner.dispose(); world.russiaFlank.dispose();
      for (const e of [...world.b3Commanders, world.heroCommander, ...world.rallyCommanders]) e.tag.dispose();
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
    world.battlefield.setAtmosphere({ windPhase: timeSec * 1.9, dustIntensity: 0 });
    world.searchlights.update(frame, frame < BEAT2_END ? 0.5 : 0.92);
    world.locBeacons.update(frame);
    world.indiaArmy.update(camVec);
    world.enemyCrowd.update(camVec);
    world.indiaFlags.forEach((f, i) => f.updateWind(timeSec + i * 0.45));
    world.russiaFlag.group.visible = frame >= RUSSIA_ROLL_START - 20;
    if (world.russiaFlag.group.visible) world.russiaFlag.updateWind(timeSec + 0.65);
    world.enemyFlags.forEach((f, i) => f.updateWind(timeSec + 0.9 + i * 0.4));
    world.campRadars.forEach((r, i) => r.update(timeSec * (frame >= BEAT3_END && frame < S400_FLASHBACK_START ? 2.8 : 1.2) + i));
    world.s400.update(frame, frame >= BEAT3_END && frame < S400_FLASHBACK_START + 15);
    world.brahmosPad.update(frame, false, 0.25);

    world.asifPost.update(frame, camVec);
    world.strikeFx.update(frame, camVec);
    world.spyCorner.update(frame, camVec);
    world.russiaFlank.update(frame, camVec);

    const updateGroup = (entries: TaggedSoldier[], visible: boolean, speaking: boolean) => {
      for (const e of entries) {
        e.soldier.group.visible = visible;
        e.tag.group.visible = visible;
        if (!visible) continue;
        e.soldier.group.rotation.y = Math.atan2(camVec[0] - e.slot.x, camVec[2] - e.slot.z);
        e.soldier.update({
          faction: "india",
          loadout: e.slot.loadout,
          pose: e.slot.scene === "hero" && frame >= JAI_HIND_FRAME ? "salute" : e.slot.pose,
          facing: "front",
          brow: "proud",
          mouth: speaking && e.slot.scene === "hero" ? talk(voRms) : "closed",
          blink: periodicBlink(frame, DAY11_INDIA_FPS, e.slot.blinkSeed),
          frame,
          fps: DAY11_INDIA_FPS,
          blinkSeed: e.slot.blinkSeed,
          windPhase: timeSec * 1.9,
        });
        e.tag.group.position.set(e.slot.x, e.slot.y + e.slot.tagOffsetY + Math.sin(timeSec * 2.4 + e.slot.blinkSeed) * 0.05, e.slot.z + 0.15);
        e.tag.group.lookAt(camVec[0], camVec[1], camVec[2]);
      }
    };

    updateGroup(world.b3Commanders, frame >= 435 && frame < BEAT3_END, false);
    updateGroup([world.heroCommander], frame >= BEAT7_END, true);
    updateGroup(world.rallyCommanders, frame >= BEAT7_END, false);
  }

  const isSolemn = frame >= 230 && frame < BEAT2_END;
  const isSpy = frame >= BEAT4_END && frame < BEAT5_END;
  const isUsaWarn = frame >= BEAT5_END && frame < BEAT6_END;
  const isRally = frame >= BEAT7_END;
  const postBlastGlow = Math.max(
    frame >= ASIF_STRIKE_1 && frame < ASIF_STRIKE_1 + 38 ? (1 - (frame - ASIF_STRIKE_1) / 38) * 90 : 0,
    frame >= ASIF_STRIKE_2 && frame < ASIF_STRIKE_2 + 38 ? (1 - (frame - ASIF_STRIKE_2) / 38) * 85 : 0
  );

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: [isSpy ? "#07090F" : "#0A142C"] }),
    React.createElement("fog", { attach: "fog", args: [isSpy ? "#0A0B10" : "#1C2942", 88, 285] }),
    React.createElement("ambientLight", {
      intensity: isSpy ? 0.32 : isSolemn ? 0.44 : isRally ? 0.85 : 0.65,
      color: isSolemn ? "#FCA5A5" : "#DDE5F0",
    }),
    React.createElement("hemisphereLight", { args: ["#60A5FA", "#6B523B", isSpy ? 0.28 : isRally ? 0.92 : 0.68] }),
    React.createElement("directionalLight", {
      position: [28, 42, 32],
      intensity: isSpy ? 0.45 : isRally ? 2.2 : 1.75,
      color: isRally ? "#FFE9C2" : "#F5CBA7",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -52,
      "shadow-camera-right": 52,
      "shadow-camera-top": 52,
      "shadow-camera-bottom": -52,
    }),
    React.createElement("directionalLight", { position: [0, 14, -75], intensity: isUsaWarn ? 2.0 : 1.35, color: isUsaWarn ? "#60A5FA" : "#FF9F5A" }),
    React.createElement("pointLight", { key: "asif_boom", position: [ASIF_POST_POS.x, 6.5, ASIF_POST_POS.z + 2.0], intensity: postBlastGlow, distance: 56, decay: 1.2, color: "#FFA500" }),
    React.createElement("pointLight", { key: "asif_solemn", position: [ASIF_POST_POS.x, 5.5, ASIF_POST_POS.z + 3.0], intensity: isSolemn ? 36 : 0, distance: 26, decay: 1.3, color: "#EF4444" }),
    React.createElement("pointLight", { key: "spy_red", position: [SPY_BUNKER_POS.x, 5.8, SPY_BUNKER_POS.z + 2.0], intensity: isSpy ? 48 : 0, distance: 24, decay: 1.3, color: "#FF2E2E" }),
    React.createElement("pointLight", { key: "russia_green", position: [RUSSIA_FLAG_POS.x + 2, 9.0, 2.0], intensity: frame >= RUSSIA_MSG_FRAME ? 38 : 0, distance: 42, decay: 1.2, color: "#22C55E" }),
    React.createElement("pointLight", { key: "rally_saffron", position: [-11, 9, -2], intensity: isRally ? 46 : 0, distance: 46, decay: 1.2, color: "#FF9933" }),
    React.createElement("pointLight", { key: "rally_green", position: [11, 9, -2], intensity: isRally ? 42 : 0, distance: 46, decay: 1.2, color: "#22C55E" }),
    React.createElement("primitive", { object: world.skyDome.mesh }),
    React.createElement("primitive", { object: world.mountains }),
    React.createElement("primitive", { object: world.groundMesh }),
    React.createElement("primitive", { object: world.battlefield.group }),
    React.createElement("primitive", { object: world.campDetails }),
    React.createElement("primitive", { object: world.barricades }),
    React.createElement("primitive", { object: world.locBeacons.group }),
    React.createElement("primitive", { object: world.searchlights.group }),
    React.createElement("primitive", { object: world.indiaArmy.group }),
    React.createElement("primitive", { object: world.enemyCrowd.group }),
    React.createElement("primitive", { object: world.watchtower }),
    ...world.campTents.map((g, i) => React.createElement("primitive", { key: `tent_${i}`, object: g })),
    ...world.campTrucks.map((g, i) => React.createElement("primitive", { key: `trk_${i}`, object: g })),
    ...world.campRadars.map((r, i) => React.createElement("primitive", { key: `rad_${i}`, object: r.group })),
    ...world.campSandbags.map((g, i) => React.createElement("primitive", { key: `sb_${i}`, object: g })),
    ...world.campCrates.map((g, i) => React.createElement("primitive", { key: `crt_${i}`, object: g })),
    ...world.indiaFlags.map((f, i) => React.createElement("primitive", { key: `if_${i}`, object: f.group })),
    React.createElement("primitive", { object: world.russiaFlag.group }),
    ...world.enemyFlags.map((f, i) => React.createElement("primitive", { key: `ef_${i}`, object: f.group })),
    ...world.indiaTanks.map((t, i) => React.createElement("primitive", { key: `itk_${i}`, object: t.group })),
    ...world.enemyTanks.map((t, i) => React.createElement("primitive", { key: `etk_${i}`, object: t.group })),
    ...world.enemyLaunchers.map((g, i) => React.createElement("primitive", { key: `eln_${i}`, object: g })),
    React.createElement("primitive", { object: world.s400.group }),
    React.createElement("primitive", { object: world.brahmosPad.group }),
    React.createElement("primitive", { object: world.asifPost.group }),
    React.createElement("primitive", { object: world.strikeFx.group }),
    React.createElement("primitive", { object: world.spyCorner.group }),
    React.createElement("primitive", { object: world.russiaFlank.group }),
    ...world.b3Commanders.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat(),
    React.createElement("primitive", { object: world.heroCommander.soldier.group }),
    React.createElement("primitive", { object: world.heroCommander.tag.group }),
    ...world.rallyCommanders.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat()
  );
};
