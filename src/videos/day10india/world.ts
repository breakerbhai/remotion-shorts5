// DAY 10 ("BORDER FACE-OFF: 20K INDIA VS PAK/CHINA/USA, S-400 INTERCEPT, RAFALE & BRAHMOS")
// Composes ONE cohesive 3D battlefield directly from existing kit/military + day7/8/9 assets:
// - Textured rocky desert border terrain (createBattlefield PBR maps) + sculpted plateau + mountains
// - India side (z >= -24m): 20,300+ Indian soldiers, 2 Arjun MBTs, S-400 (+20,-5.5),
//   BrahMos (-20,-5.5), 3 waving Tirangas, watchtower, tents, trucks, sandbags, Agni-5 Silo (0,+21.5)
// - Center LOC gap (z = -24.5..-45.5m): barbed wire barricades, anti-tank traps, glowing border line
// - Enemy Coalition ridge (z = -46..-62m, y=+2.6m): Pakistan, China & USA flags, tanks, launchers, 600+ troops

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  createRafaleJet,
  createSoldier,
  periodicBlink,
  talk,
  updateRafaleJet,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import {
  AGNI5_POS,
  BRAHMOS_CREW,
  BRAHMOS_POS,
  CAMP_CRATES,
  CAMP_RADARS,
  CAMP_SANDBAGS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  ENEMY_COALITION_FLAGS,
  ENEMY_LAUNCHERS,
  ENEMY_TANKS,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  INDIA_TANKS,
  INDIA_WATCHTOWER_POS,
  RADAR_OPERATORS,
  RAFALE_PILOTS,
  RESERVE_SQUAD_SLOTS,
  S400_POS,
  getDay10GroundHeight,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import { createDogTagNameplate, type DogTagHandle } from "./dogTags";
import {
  createAgni5SiloAssembly,
  createAmmoCrateStack,
  createBrahMosLaserPad,
  createBrahMosTowerStrikeFx,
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
  createNightSearchlights,
  createNightToDawnSkyDome,
  createNoMansLandBarricades,
  createRafaleTrailAndClouds,
  createS400JetInterceptFx,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type RadarDishHandle,
  type WavingFlagHandle,
} from "./fx";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  BRAHMOS_LAUNCH_FRAME,
  DAY10_INDIA_FPS,
  INTERCEPT_END,
  JAI_HIND_FRAME,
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

export const Day10World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / DAY10_INDIA_FPS;
  const { camera, gl } = useThree();
  const camState = day10Camera(frame);
  const voRms = getDay10VoRms(frame);

  const world = useMemo(() => {
    // Reuse real textured desert border PBR ground maps from kit/military/battlefield.ts!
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

    // Sculpted rocky desert border terrain (India plain -> LOC -> elevated Pak/China/USA plateau!)
    const groundGeo = new THREE.PlaneGeometry(380, 380, 112, 112);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(0, -0.02, -16);
    const posAttr = groundGeo.getAttribute("position");
    for (let i = 0; i < posAttr.count; i++) {
      posAttr.setY(i, getDay10GroundHeight(posAttr.getX(i), posAttr.getZ(i)) - 0.015);
    }
    posAttr.needsUpdate = true;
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
    const searchlights = createNightSearchlights();
    const barricades = createNoMansLandBarricades();
    const locBeacons = createLocBorderBeacons();

    // 20,300+ layered Indian soldiers + Pakistan, China & USA coalition ridge crowd!
    const indiaArmy = createMassiveIndiaArmy20k();
    const enemyCrowd = createEnemyCoalitionCrowd();

    // Indian & Coalition Waving National Flags
    const indiaFlags: WavingFlagHandle[] = INDIA_FLAGS.map((f) => {
      const wf = createDay8WavingFlag("india", f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });
    const enemyFlags: WavingFlagHandle[] = ENEMY_COALITION_FLAGS.map((f) => {
      const wf = createDay8WavingFlag(f.country, f.poleHeight, f.flagWidth, f.flagHeight);
      wf.group.position.set(f.x, f.y, f.z);
      return wf;
    });

    // Armored Tanks (India Arjun MBTs + Pak/China/USA Coalition tanks!)
    const indiaTanks: TankHandle[] = INDIA_TANKS.map((t) =>
      createIndianTank({
        position: [t.x, getDay10GroundHeight(t.x, t.z), t.z],
        rotationY: t.rotY,
        turretYaw: 0.0,
        showTiranga: true,
        headlightsOn: true,
        unitNumber: t.unit,
        baNumber: "INDIA-FAUJ",
        inkOutlines: true,
      })
    );
    const enemyTanks: TankHandle[] = ENEMY_TANKS.map((t) =>
      createIndianTank({
        position: [t.x, getDay10GroundHeight(t.x, t.z), t.z],
        rotationY: t.rotY,
        turretYaw: Math.PI,
        showTiranga: false,
        camoColors: t.camo,
        headlightsOn: true,
        unitNumber: t.unit,
        baNumber: "COALITION",
        scale: 0.9,
        inkOutlines: true,
      })
    );

    // Enemy heavy missile launchers (Pakistan, China & USA)
    const enemyLaunchers = ENEMY_LAUNCHERS.map((ln) => {
      const g = createEnemyHeavyMissileLauncher(ln.country);
      g.position.set(ln.x, getDay10GroundHeight(ln.x, ln.z), ln.z);
      g.rotation.y = ln.rotY;
      return g;
    });

    // India Defense Batteries: Real S-400 & BrahMos Laser Pad!
    const s400 = createS400System();
    s400.group.position.set(S400_POS.x, getDay10GroundHeight(S400_POS.x, S400_POS.z), S400_POS.z);
    s400.group.rotation.y = -0.22;

    const brahmosPad = createBrahMosLaserPad();
    brahmosPad.group.position.set(BRAHMOS_POS.x, getDay10GroundHeight(BRAHMOS_POS.x, BRAHMOS_POS.z), BRAHMOS_POS.z);
    brahmosPad.group.rotation.y = 0.08;

    // Camp details reused from existing day6/7/9 modules
    const watchtower = createCampWatchtower();
    watchtower.position.set(INDIA_WATCHTOWER_POS.x, getDay10GroundHeight(INDIA_WATCHTOWER_POS.x, INDIA_WATCHTOWER_POS.z), INDIA_WATCHTOWER_POS.z);
    const campTents = CAMP_TENTS.map((p) => { const g = createCamoCampTent(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campTrucks = CAMP_TRUCKS.map((p) => { const g = createMilitarySupplyTruck(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campRadars: RadarDishHandle[] = CAMP_RADARS.map((p) => { const r = createTacticalRadarDish(); r.group.position.set(p.x, p.y, p.z); r.group.rotation.y = p.rotY; return r; });
    const campSandbags = CAMP_SANDBAGS.map((p) => { const g = createSandbagAndWirePost(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campCrates = CAMP_CRATES.map((p) => { const g = createAmmoCrateStack(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.rotY; return g; });
    const campDetails = createCampGroundDetails();

    // Real S-400 Mid-Air Interceptions of 6 Enemy Fighter Jets + BrahMos Tower Strike + Reinforced Agni-5 Silo
    const s400Intercepts = createS400JetInterceptFx();
    const brahmosStrike = createBrahMosTowerStrikeFx();
    const agni5Silo = createAgni5SiloAssembly();

    // Real IAF Twin Rafale Jets + Soft Layered Clouds & Gradient Trails + Pilot Dog-Tags
    const rafale1 = createRafaleJet({ scale: 1.5, afterburner: 1.6 });
    const rafale2 = createRafaleJet({ scale: 1.5, afterburner: 1.6 });
    const rafaleFx = createRafaleTrailAndClouds();
    const pilotTag1 = createDogTagNameplate({ handle: RAFALE_PILOTS[0].username, role: RAFALE_PILOTS[0].role, width: RAFALE_PILOTS[0].tagWidth, accent: RAFALE_PILOTS[0].accent });
    const pilotTag2 = createDogTagNameplate({ handle: RAFALE_PILOTS[1].username, role: RAFALE_PILOTS[1].role, width: RAFALE_PILOTS[1].tagWidth, accent: RAFALE_PILOTS[1].accent });

    // Featured Tagged Soldiers (using real soldier.ts rigs + ultra-readable Day 10 dog-tags!)
    const makeTagged = (slot: FeaturedFollowerSlot): TaggedSoldier => ({
      slot,
      soldier: createSoldier({
        faction: "india",
        loadout: slot.loadout,
        pose: slot.pose,
        facing: "front",
        brow: "proud",
        mouth: "closed",
        scale: slot.scale,
        position: [slot.x, slot.y, slot.z],
        blinkSeed: slot.blinkSeed,
      }),
      tag: createDogTagNameplate({
        handle: slot.username,
        role: slot.role,
        width: slot.tagWidth,
        accent: slot.accent,
      }),
    });

    const radarOps = RADAR_OPERATORS.map(makeTagged);
    const brahmosCrew = BRAHMOS_CREW.map(makeTagged);
    const heroCommander = makeTagged(HERO_COMMANDER_SLOT);
    const reserveSquad = RESERVE_SQUAD_SLOTS.map(makeTagged);

    return {
      battlefield, groundGeo, groundMat, groundMesh, skyDome, mountains, searchlights, barricades, locBeacons,
      indiaArmy, enemyCrowd, indiaFlags, enemyFlags, indiaTanks, enemyTanks, enemyLaunchers, s400, brahmosPad,
      watchtower, campTents, campTrucks, campRadars, campSandbags, campCrates, campDetails,
      s400Intercepts, brahmosStrike, agni5Silo,
      rafale1, rafale2, rafaleFx, pilotTag1, pilotTag2,
      radarOps, brahmosCrew, heroCommander, reserveSquad,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;
    return () => {
      world.groundGeo.dispose();
      world.groundMat.dispose();
      world.skyDome.dispose();
      world.searchlights.dispose();
      world.locBeacons.dispose();
      world.indiaArmy.dispose();
      world.enemyCrowd.dispose();
      world.brahmosPad.dispose();
      world.s400Intercepts.dispose();
      world.brahmosStrike.dispose();
      world.agni5Silo.dispose();
      world.rafaleFx.dispose();
      world.pilotTag1.dispose();
      world.pilotTag2.dispose();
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
    world.battlefield.setAtmosphere({ windPhase: timeSec * 1.9, dustIntensity: 0 });
    world.searchlights.update(frame, frame < SCENE1_END ? 1.0 : frame >= SCENE3_END ? 0.92 : 0.65);
    world.locBeacons.update(frame);
    world.indiaArmy.update(camVec);
    world.enemyCrowd.update(camVec);
    world.indiaFlags.forEach((f, i) => f.updateWind(timeSec + i * 0.45));
    world.enemyFlags.forEach((f, i) => f.updateWind(timeSec + 0.9 + i * 0.4));
    world.campRadars.forEach((r, i) => r.update(timeSec * (frame < INTERCEPT_END ? 2.8 : 1.3) + i));
    world.s400.update(frame, frame >= 150 && frame < INTERCEPT_END + 20);

    // Real S-400 Mid-Air Interceptions & diving enemy fighter jets
    world.s400Intercepts.update(frame, camVec);

    // Real BrahMos Laser Pad & Tower Strike FX
    const mp = getBrahMosMissilePose(frame);
    const brahmosTilt = Math.min(1, Math.max(0, (frame - RAFALE_END) / 28));
    world.brahmosPad.update(frame, frame >= RAFALE_END && frame < BRAHMOS_LAUNCH_FRAME, brahmosTilt);
    world.brahmosStrike.update(frame, mp.pos, mp.ahead, mp.inFlight, camVec);

    // Twin Rafale Jets + Pilot Dog-Tags
    const rp = getRafalePairPose(frame);
    const showRafales = frame >= RAFALE_START && frame < RAFALE_END;
    world.rafale1.visible = showRafales;
    world.rafale2.visible = showRafales;
    world.pilotTag1.group.visible = showRafales;
    world.pilotTag2.group.visible = showRafales;
    world.rafaleFx.update(frame, rp.jet1Pos, rp.jet2Pos, camVec, showRafales);
    if (showRafales) {
      world.rafale1.position.set(...rp.jet1Pos);
      world.rafale1.lookAt(...rp.jet1Look);
      updateRafaleJet(world.rafale1, timeSec, { afterburner: 1.65, bank: rp.bank });

      world.rafale2.position.set(...rp.jet2Pos);
      world.rafale2.lookAt(...rp.jet2Look);
      updateRafaleJet(world.rafale2, timeSec, { afterburner: 1.65, bank: -rp.bank });

      world.pilotTag1.group.position.set(rp.jet1Pos[0], rp.jet1Pos[1] + RAFALE_PILOTS[0].tagOffsetY, rp.jet1Pos[2]);
      world.pilotTag1.group.lookAt(camVec[0], camVec[1], camVec[2]);
      world.pilotTag2.group.position.set(rp.jet2Pos[0], rp.jet2Pos[1] + RAFALE_PILOTS[1].tagOffsetY, rp.jet2Pos[2]);
      world.pilotTag2.group.lookAt(camVec[0], camVec[1], camVec[2]);
    }

    // Agni-5 Silo ONLY revealed in Scene 3 so rear face-off stays clean!
    const showSilo = frame >= SILO_ENTRY_FRAME - 15 && frame < SCENE3_END + 4;
    world.agni5Silo.group.visible = showSilo;
    if (showSilo) world.agni5Silo.update(frame, camVec);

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
          blink: periodicBlink(frame, DAY10_INDIA_FPS, e.slot.blinkSeed),
          frame,
          fps: DAY10_INDIA_FPS,
          blinkSeed: e.slot.blinkSeed,
          windPhase: timeSec * 1.9,
        });
        e.tag.group.position.set(
          e.slot.x,
          e.slot.y + e.slot.tagOffsetY + Math.sin(timeSec * 2.4 + e.slot.blinkSeed) * 0.05,
          e.slot.z + 0.15
        );
        e.tag.group.lookAt(camVec[0], camVec[1], camVec[2]);
      }
    };

    updateGroup(world.radarOps, frame < SCENE1_END, false);
    updateGroup(world.brahmosCrew, frame >= RAFALE_END && frame < 515, false);
    updateGroup([world.heroCommander], frame >= SCENE3_END, true);
    updateGroup(world.reserveSquad, frame >= SCENE3_END, false);
  }

  const isFrame0Flash = frame < 8;
  const redPulse = 0.5 + 0.5 * Math.sin(frame * 0.45);
  const boomGlow =
    frame >= BRAHMOS_IMPACT_FRAME && frame < BRAHMOS_IMPACT_FRAME + 42
      ? (1 - (frame - BRAHMOS_IMPACT_FRAME) / 42) * 90
      : 0;
  const isSiloLit = frame >= SILO_ENTRY_FRAME && frame < SCENE3_END;
  const isBassDrop = frame >= AGNI5_BASSDROP_FRAME && frame < SCENE3_END;
  const isRally = frame >= SCENE3_END;

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { attach: "background", args: ["#0A142C"] }),
    React.createElement("fog", { attach: "fog", args: ["#222F48", 92, 290] }),
    React.createElement("ambientLight", {
      intensity: isFrame0Flash ? 1.25 : isSiloLit ? 0.52 : isRally ? 0.85 : 0.68,
      color: "#DDE5F0",
    }),
    React.createElement("hemisphereLight", {
      args: ["#60A5FA", "#6B523B", isRally ? 0.92 : 0.72],
    }),
    React.createElement("directionalLight", {
      position: [28, 42, 32],
      intensity: isRally ? 2.25 : 1.9,
      color: isRally ? "#FFE9C2" : "#F5CBA7",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -52,
      "shadow-camera-right": 52,
      "shadow-camera-top": 52,
      "shadow-camera-bottom": -52,
    }),
    // Dawn horizon back-rim illuminating coalition silhouettes across the LOC!
    React.createElement("directionalLight", {
      position: [0, 14, -75],
      intensity: 1.45,
      color: "#FF9F5A",
    }),
    // Scene 1 Red Alert Base Strobe
    React.createElement("pointLight", {
      key: "red_alert_pt",
      position: [0, 9.0, -8.0],
      intensity: frame < SCENE1_END ? 18 + redPulse * 26 : 0,
      distance: 52,
      decay: 1.2,
      color: "#FF3B30",
    }),
    // Scene 2 Enemy Forward Tower Explosion Glow
    React.createElement("pointLight", {
      key: "tower_boom_pt",
      position: [-15.8, 8.5, -50.0],
      intensity: boomGlow,
      distance: 72,
      decay: 1.15,
      color: "#FFA500",
    }),
    // Scene 3 Agni-5 Silo Red & Golden Rim Lights
    React.createElement("pointLight", {
      key: "silo_red_pt",
      position: [AGNI5_POS.x - 7, 10, AGNI5_POS.z + 7],
      intensity: isSiloLit ? (isBassDrop ? 58 : 24 + redPulse * 14) : 0,
      distance: 38,
      decay: 1.2,
      color: "#EF4444",
    }),
    React.createElement("pointLight", {
      key: "silo_gold_pt",
      position: [AGNI5_POS.x + 7, 8, AGNI5_POS.z + 8],
      intensity: isSiloLit ? (isBassDrop ? 76 : 18) : 0,
      distance: 40,
      decay: 1.2,
      color: "#FACC15",
    }),
    // Scene 4 Golden Saffron & Green Hero Rim Lights
    React.createElement("pointLight", {
      key: "rally_saffron_pt",
      position: [-11, 9, -2],
      intensity: isRally ? 46 : 0,
      distance: 46,
      decay: 1.2,
      color: "#FF9933",
    }),
    React.createElement("pointLight", {
      key: "rally_green_pt",
      position: [11, 9, -2],
      intensity: isRally ? 42 : 0,
      distance: 46,
      decay: 1.2,
      color: "#22C55E",
    }),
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
    ...world.enemyFlags.map((f, i) => React.createElement("primitive", { key: `ef_${i}`, object: f.group })),
    ...world.indiaTanks.map((t, i) => React.createElement("primitive", { key: `itk_${i}`, object: t.group })),
    ...world.enemyTanks.map((t, i) => React.createElement("primitive", { key: `etk_${i}`, object: t.group })),
    ...world.enemyLaunchers.map((g, i) => React.createElement("primitive", { key: `eln_${i}`, object: g })),
    React.createElement("primitive", { object: world.s400.group }),
    React.createElement("primitive", { object: world.brahmosPad.group }),
    React.createElement("primitive", { object: world.s400Intercepts.group }),
    React.createElement("primitive", { object: world.brahmosStrike.group }),
    React.createElement("primitive", { object: world.agni5Silo.group }),
    React.createElement("primitive", { object: world.rafale1 }),
    React.createElement("primitive", { object: world.rafale2 }),
    React.createElement("primitive", { object: world.rafaleFx.group }),
    React.createElement("primitive", { object: world.pilotTag1.group }),
    React.createElement("primitive", { object: world.pilotTag2.group }),
    ...world.radarOps.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat(),
    ...world.brahmosCrew.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat(),
    React.createElement("primitive", { object: world.heroCommander.soldier.group }),
    React.createElement("primitive", { object: world.heroCommander.tag.group }),
    ...world.reserveSquad.map((e) => [
      React.createElement("primitive", { key: `s_${e.slot.id}`, object: e.soldier.group }),
      React.createElement("primitive", { key: `t_${e.slot.id}`, object: e.tag.group }),
    ]).flat()
  );
};
