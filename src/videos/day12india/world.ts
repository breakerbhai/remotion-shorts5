// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// Clones stable Three.js + Remotion battlefield setup from day11india.
// Enforces: dustIntensity = 0 everywhere, crisp twilight-to-dusk desert lighting (HemisphereLight + warm sunset rim),
// soft additive searchlights (opacity <= 0.11), constant lighting fiber tree (zero WebGL shader recompiles).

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
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type RadarDishHandle,
  type WavingFlagHandle,
} from "../day10india/fx";
import {
  CAMP_CRATES,
  CAMP_RADARS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  DAY12_CAMP_SANDBAGS,
  DAY12_HERO_SLOT,
  DAY12_RALLY_SLOTS,
  ENEMY_COALITION_FLAGS,
  ENEMY_LAUNCHERS,
  ENEMY_TANKS,
  HYPERSONIC_MISSILES_5,
  INDIAN_COMMANDER_POS,
  INDIA_FLAGS,
  INDIA_TANKS,
  INDIA_WATCHTOWER_POS,
  IRAN_RIDGE_POS,
  KALI5000_POS,
  AGNI5_SILO_POS,
  RUSSIA_FLAG_POS,
  US_FLANK_POS,
  getDay12GroundHeight,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import {
  createAgni5SiloUnlock,
  createGumnamBhaiRig,
  createHypersonicStrikeFx,
  createIranFlankReveal,
  createIsraelFlagReveal,
  createKali5000Turret,
  createRussiaIdleLaunchers,
  createSoftDay12Searchlights,
} from "./fx";
import {
  BEAT2_END,
  BEAT3_END,
  BEAT4_END,
  BEAT5_END,
  BEAT5_UNLOCK_FRAME,
  BEAT6_END,
  BEAT6_LASER_END,
  BEAT6_LASER_START,
  DAY12_INDIA_FPS,
  JAI_HIND_FRAME,
  day12Camera,
} from "./timeline";
import { getDay12VoRms } from "./voRms";

interface TaggedSoldier {
  slot: FeaturedFollowerSlot;
  soldier: SoldierHandle;
  tag: DogTagHandle;
}

export const Day12World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY12_INDIA_FPS;
  const { camera, gl } = useThree();
  const camState = day12Camera(frame);
  const voRms = getDay12VoRms(frame);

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
      pAttr.setY(i, getDay12GroundHeight(pAttr.getX(i), pAttr.getZ(i)) - 0.015);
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
    const searchlights = createSoftDay12Searchlights();
    const barricades = createNoMansLandBarricades();
    const locBeacons = createLocBorderBeacons();
    const indiaArmy = createMassiveIndiaArmy20k();
    const enemyCrowd = createEnemyCoalitionCrowd();

    // Waving national flags: India, Russia (always visible idle ally), USA/China/Pakistan
    const indiaFlags: WavingFlagHandle[] = INDIA_FLAGS.map((f) => {
      const wf = createDay8WavingFlag("india", f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });
    // Giant hero Tiranga waving right behind the AGNI-5 silo!
    const agniTiranga: WavingFlagHandle = createDay8WavingFlag("india", 13.8, 7.2, 4.5);
    agniTiranga.group.position.set(-4.8, getDay12GroundHeight(-4.8, -16.8), -16.8);

    const russiaFlag: WavingFlagHandle = createDay8WavingFlag("russia", 11.2, 6.6, 4.1);
    russiaFlag.group.position.set(RUSSIA_FLAG_POS.x, RUSSIA_FLAG_POS.y, RUSSIA_FLAG_POS.z);

    const enemyFlags: WavingFlagHandle[] = ENEMY_COALITION_FLAGS.map((f) => {
      const wf = createDay8WavingFlag(f.country, f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    const indiaTanks: TankHandle[] = INDIA_TANKS.map((t) =>
      createIndianTank({ position: [t.x, getDay12GroundHeight(t.x, t.z), t.z], rotationY: t.rotY, showTiranga: true, headlightsOn: true, unitNumber: t.unit, baNumber: "INDIA-FAUJ", inkOutlines: true })
    );
    const enemyTanks: TankHandle[] = ENEMY_TANKS.map((t) =>
      createIndianTank({ position: [t.x, getDay12GroundHeight(t.x, t.z), t.z], rotationY: t.rotY, turretYaw: Math.PI, showTiranga: false, camoColors: t.camo, headlightsOn: true, unitNumber: t.unit, baNumber: "COALITION", scale: 0.9, inkOutlines: true })
    );
    const enemyLaunchers = ENEMY_LAUNCHERS.map((ln) => {
      const g = createEnemyHeavyMissileLauncher(ln.country);
      g.position.set(ln.x, getDay12GroundHeight(ln.x, ln.z), ln.z);
      g.rotation.y = ln.rotY;
      return g;
    });

    const watchtower = createCampWatchtower();
    watchtower.position.set(INDIA_WATCHTOWER_POS.x, getDay12GroundHeight(INDIA_WATCHTOWER_POS.x, INDIA_WATCHTOWER_POS.z), INDIA_WATCHTOWER_POS.z);
    const campTents = CAMP_TENTS.map((p) => { const g = createCamoCampTent(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campTrucks = CAMP_TRUCKS.map((p) => { const g = createMilitarySupplyTruck(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campRadars: RadarDishHandle[] = CAMP_RADARS.map((p) => { const r = createTacticalRadarDish(); r.group.position.set(p.x, p.y, p.z); r.group.rotation.y = p.rotY; return r; });
    const campSandbags = DAY12_CAMP_SANDBAGS.map((p) => { const g = createSandbagAndWirePost(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campCrates = CAMP_CRATES.map((p) => { const g = createAmmoCrateStack(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campDetails = createCampGroundDetails();

    // Day 12 Signature Modules
    const hypersonicStrike = createHypersonicStrikeFx();
    const russiaIdle = createRussiaIdleLaunchers();
    const gumnamBhai = createGumnamBhaiRig();
    const indianCommander = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "ready",
      facing: "front",
      brow: "proud",
      mouth: "closed",
      scale: 1.15,
      position: [INDIAN_COMMANDER_POS.x, INDIAN_COMMANDER_POS.y, INDIAN_COMMANDER_POS.z],
      blinkSeed: 9,
    });
    const iranFlank = createIranFlankReveal();
    const israelFlag = createIsraelFlagReveal();
    const agni5Silo = createAgni5SiloUnlock();
    const kali5000 = createKali5000Turret();

    const makeTagged = (slot: FeaturedFollowerSlot): TaggedSoldier => ({
      slot,
      soldier: createSoldier({ faction: "india", loadout: slot.loadout, pose: slot.pose, facing: "front", brow: "proud", mouth: "closed", scale: slot.scale, position: [slot.x, slot.y, slot.z], blinkSeed: slot.blinkSeed }),
      tag: createDogTagNameplate({ handle: slot.username, role: slot.role, width: slot.tagWidth, accent: slot.accent }),
    });
    const heroCommander = makeTagged(DAY12_HERO_SLOT);
    const rallyCommanders = DAY12_RALLY_SLOTS.map((s) => makeTagged(s));

    return {
      battlefield, groundGeo, groundMat, groundMesh, skyDome, mountains, searchlights, barricades, locBeacons,
      indiaArmy, enemyCrowd, indiaFlags, agniTiranga, russiaFlag, enemyFlags, indiaTanks, enemyTanks, enemyLaunchers,
      watchtower, campTents, campTrucks, campRadars, campSandbags, campCrates, campDetails,
      hypersonicStrike, russiaIdle, gumnamBhai, indianCommander, iranFlank, israelFlag, agni5Silo, kali5000,
      heroCommander, rallyCommanders,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;
    return () => {
      world.groundGeo.dispose(); world.groundMat.dispose(); world.skyDome.dispose();
      world.searchlights.dispose(); world.locBeacons.dispose(); world.indiaArmy.dispose(); world.enemyCrowd.dispose();
      world.hypersonicStrike.dispose(); world.gumnamBhai.dispose(); world.iranFlank.dispose();
      world.israelFlag.dispose(); world.agni5Silo.dispose(); world.kali5000.dispose();
      for (const e of [world.heroCommander, ...world.rallyCommanders]) e.tag.dispose();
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
    // ENFORCE dustIntensity = 0 everywhere!
    world.battlefield.setAtmosphere({ windPhase: timeSec * 1.9, dustIntensity: 0 });
    world.searchlights.update(frame, 0.86);
    world.locBeacons.update(frame);
    world.indiaArmy.update(camVec);
    world.enemyCrowd.update(camVec);

    world.indiaFlags.forEach((f, i) => f.updateWind(timeSec + i * 0.45));
    world.agniTiranga.updateWind(timeSec + 0.2);
    world.russiaFlag.updateWind(timeSec + 0.65);
    world.enemyFlags.forEach((f, i) => f.updateWind(timeSec + 0.9 + i * 0.4));
    world.campRadars.forEach((r, i) => r.update(timeSec * 1.25 + i));

    world.hypersonicStrike.update(frame, camVec);
    world.gumnamBhai.update(frame, camVec);
    world.iranFlank.update(frame, timeSec, camVec);
    world.israelFlag.update(frame, timeSec);
    world.agni5Silo.update(frame, camVec);
    world.kali5000.update(frame, camVec);

    // Beat 3 Indian Commander standing by receiving intel
    const showBeat3Cmdr = frame >= BEAT2_END - 10 && frame < BEAT3_END + 10;
    world.indianCommander.group.visible = showBeat3Cmdr;
    if (showBeat3Cmdr) {
      world.indianCommander.group.rotation.y = Math.atan2(camVec[0] - INDIAN_COMMANDER_POS.x, camVec[2] - INDIAN_COMMANDER_POS.z);
      world.indianCommander.update({
        faction: "india",
        loadout: "none",
        pose: "ready",
        facing: "front",
        brow: "proud",
        mouth: "closed",
        blink: periodicBlink(frame, DAY12_INDIA_FPS, 9),
        frame,
        fps: DAY12_INDIA_FPS,
        blinkSeed: 9,
        windPhase: timeSec * 1.9,
      });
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
          pose: e.slot.scene === "hero" && frame >= JAI_HIND_FRAME ? "salute" : e.slot.pose,
          facing: "front",
          brow: "proud",
          mouth: speaking && e.slot.scene === "hero" ? talk(voRms) : "closed",
          blink: periodicBlink(frame, DAY12_INDIA_FPS, e.slot.blinkSeed),
          frame,
          fps: DAY12_INDIA_FPS,
          blinkSeed: e.slot.blinkSeed,
          windPhase: timeSec * 1.9,
        });
        e.tag.group.position.set(e.slot.x, e.slot.y + e.slot.tagOffsetY + Math.sin(timeSec * 2.2 + e.slot.blinkSeed) * 0.05, e.slot.z + 0.15);
        e.tag.group.lookAt(camVec[0], camVec[1], camVec[2]);
      }
    };

    const isFinale = frame >= BEAT6_END;
    updateTaggedGroup([world.heroCommander], isFinale, true);
    updateTaggedGroup(world.rallyCommanders, isFinale, false);
  }

  // Dynamic localized point light intensities (kept on constant nodes -> zero shader recompiles!)
  let blastGlow = 0;
  for (const m of HYPERSONIC_MISSILES_5) {
    const age = frame - m.impactFrame;
    if (age >= 0 && age < 26) blastGlow = Math.max(blastGlow, (1 - age / 26) * 110);
  }
  const isAgniBeat = frame >= BEAT4_END && frame < BEAT5_END;
  const isKaliBeat = frame >= BEAT5_END && frame < BEAT6_END;
  const isLaserFiring = frame >= BEAT6_LASER_START && frame <= BEAT6_LASER_END;
  const isFinale = frame >= BEAT6_END;

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: ["#101C36"] }),
    React.createElement("fog", { attach: "fog", args: ["#25334F", 96, 300] }),
    // Crisp twilight-to-dusk desert lighting (HemisphereLight + warm sunset rim light)
    React.createElement("ambientLight", { intensity: 0.62, color: "#E2E8F0" }),
    React.createElement("hemisphereLight", { args: ["#60A5FA", "#7C5E44", 0.78] }),
    React.createElement("directionalLight", {
      position: [28, 38, 32],
      intensity: isFinale ? 2.15 : 1.78,
      color: "#FCD5A8",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -54,
      "shadow-camera-right": 54,
      "shadow-camera-top": 54,
      "shadow-camera-bottom": -54,
    }),
    // Warm sunset rim directional light across horizon
    React.createElement("directionalLight", { position: [-20, 14, -75], intensity: 1.55, color: "#FF9F5A" }),
    // Constant scene accent lights
    React.createElement("pointLight", { key: "us_blast", position: [US_FLANK_POS.x, 7.2, US_FLANK_POS.z + 2.0], intensity: blastGlow, distance: 60, decay: 1.2, color: "#FFB347" }),
    React.createElement("pointLight", { key: "iran_spot", position: [IRAN_RIDGE_POS.x, 9.5, IRAN_RIDGE_POS.z + 2.5], intensity: frame >= BEAT3_END ? 34 : 0, distance: 42, decay: 1.2, color: "#86EFAC" }),
    React.createElement("pointLight", { key: "agni_silo", position: [AGNI5_SILO_POS.x, 4.5, AGNI5_SILO_POS.z + 2.0], intensity: isAgniBeat && frame >= BEAT5_UNLOCK_FRAME ? 48 : 0, distance: 38, decay: 1.2, color: "#F59E0B" }),
    React.createElement("pointLight", { key: "kali_cyan", position: [KALI5000_POS.x, 4.5, KALI5000_POS.z + 2.5], intensity: isLaserFiring ? 72 : isKaliBeat ? 34 : 12, distance: 36, decay: 1.2, color: "#22D3EE" }),
    React.createElement("pointLight", { key: "rally_saffron", position: [-10, 9, -2], intensity: isFinale ? 42 : 0, distance: 48, decay: 1.2, color: "#FF9933" }),
    React.createElement("pointLight", { key: "rally_green", position: [10, 9, -2], intensity: isFinale ? 38 : 0, distance: 48, decay: 1.2, color: "#22C55E" }),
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
    React.createElement("primitive", { object: world.agniTiranga.group }),
    React.createElement("primitive", { object: world.russiaFlag.group }),
    ...world.enemyFlags.map((f, i) => React.createElement("primitive", { key: `ef_${i}`, object: f.group })),
    ...world.indiaTanks.map((t, i) => React.createElement("primitive", { key: `itk_${i}`, object: t.group })),
    ...world.enemyTanks.map((t, i) => React.createElement("primitive", { key: `etk_${i}`, object: t.group })),
    ...world.enemyLaunchers.map((g, i) => React.createElement("primitive", { key: `eln_${i}`, object: g })),
    React.createElement("primitive", { object: world.hypersonicStrike.group }),
    React.createElement("primitive", { object: world.russiaIdle }),
    React.createElement("primitive", { object: world.gumnamBhai.group }),
    React.createElement("primitive", { object: world.indianCommander.group }),
    React.createElement("primitive", { object: world.iranFlank.group }),
    React.createElement("primitive", { object: world.israelFlag.group }),
    React.createElement("primitive", { object: world.agni5Silo.group }),
    React.createElement("primitive", { object: world.kali5000.group }),
    React.createElement("primitive", { object: world.heroCommander.soldier.group }),
    React.createElement("primitive", { object: world.heroCommander.tag.group }),
    ...world.rallyCommanders.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat()
  );
};
