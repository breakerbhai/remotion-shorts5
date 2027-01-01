// DAY 14 INDIA KI FAUJ — UNIFIED 3D WORLD (43.0s / 1290f @ 30fps)
// Reuses locked src/kit/military/ assets + shared persistent impact ledger + zero-cube micro-FX.

import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import {
  CHARACTER_REGISTRY,
  ENV_REGISTRY,
  FACTION_SOLDIER_REGISTRY,
  PAK_SECTOR_COLORS,
  PROP_REGISTRY,
  SKY_PRESETS,
  STYLE_LOCK,
} from "../../kit/gopal_border/MASTER_ASSETS";
import {
  createB2Bomber,
  createBattlefield,
  createIndianTank,
  createMissile,
  createSoldier,
  getBattlefieldGroundHeight,
  updateB2Bomber,
  type B2BomberController,
  type SoldierHandle,
  type SoldierMouthShape,
  type TankHandle,
} from "../../kit/military";
import { createRealisticFlag, createRealisticKali5000 } from "../day13mega/models";
import followersData from "../../data/followers.json";
import {
  CHINA_SECTOR_CENTER,
  CHUNKS,
  ENEMY_TANKS,
  HERO_POS,
  IMPACT_LEDGER,
  KALI_BARREL_PITCH,
  KALI_BAY_POS,
  KALI_EMITTER_WORLD,
  KALI_HEAD_YAW,
  PAK_SECTOR_CENTER,
  RADAR_MAST_POS,
  RUSSIA_LAUNCH_POS,
  SIM_B2_TARGET_POS,
  SIM_FIRE_FRAME,
  SIM_MISSILE_TARGET_POS,
  SIM_VAPOR_FRAME,
  b2PositionAt,
  day14Camera,
  salvoPosAt,
  simMissilePosAt,
} from "./timeline";
import {
  createDriftingAshField,
  createLaserDischargeFX,
  createPersistentBlastSystem,
  makeMicroFxTextures,
} from "./fx";
import { getDay14VoRms } from "./voRms";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function voMouth(frame: number): SoldierMouthShape {
  const r = getDay14VoRms(frame);
  if (r < 0.1) return "closed";
  if (r > 0.65) return frame % 4 < 2 ? "wide" : "open";
  if (r > 0.35) return "round";
  return "grin";
}

function makeSkyDomeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  for (const s of SKY_PRESETS.night_indigo.stops) {
    g.addColorStop(s.pos, s.color);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function applyScorchTint(root: THREE.Object3D, scorched: boolean): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mat = obj.material;
    if (!(mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial)) return;
    if (obj.userData.__origColor === undefined) {
      obj.userData.__origColor = mat.color.getHex();
    }
    if (scorched) {
      const c = new THREE.Color(obj.userData.__origColor as number);
      c.multiplyScalar(0.58);
      c.lerp(new THREE.Color(STYLE_LOCK.fxPalette.scorchBlend), 0.42);
      mat.color.copy(c);
    } else {
      mat.color.setHex(obj.userData.__origColor as number);
    }
  });
}

function createSectorShelter(colorHex: string, accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78, metalness: 0.18 });
  const roofMat = new THREE.MeshStandardMaterial({ color: PROP_REGISTRY.launch_bay_pad.shelterRoof, roughness: 0.65, metalness: 0.35 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45, metalness: 0.28 });
  const ink = new THREE.LineBasicMaterial({ color: STYLE_LOCK.inkColor });

  const wallGeo = new THREE.BoxGeometry(5.6, 1.35, 3.6);
  const wall = new THREE.Mesh(wallGeo, baseMat);
  wall.position.y = 0.68;
  wall.castShadow = true;
  wall.add(new THREE.LineSegments(new THREE.EdgesGeometry(wallGeo, 30), ink));
  g.add(wall);

  const postGeo = new THREE.CylinderGeometry(0.11, 0.11, 2.2, 8);
  for (const [px, pz] of [[-2.5, -1.55], [2.5, -1.55], [-2.5, 1.55], [2.5, 1.55]] as const) {
    const p = new THREE.Mesh(postGeo, roofMat);
    p.position.set(px, 2.1, pz);
    g.add(p);
  }

  const roofGeo = new THREE.BoxGeometry(6.4, 0.22, 4.4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.25;
  roof.rotation.x = 0.08;
  roof.add(new THREE.LineSegments(new THREE.EdgesGeometry(roofGeo, 30), ink));
  g.add(roof);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.72, 0.34, 3.72), accentMat);
  stripe.position.y = 1.1;
  g.add(stripe);
  return g;
}

function createMilitaryWatchtower(): THREE.Group {
  const wt = ENV_REGISTRY.watchtower_and_flags;
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: wt.steelColor, roughness: 0.62, metalness: 0.45 });
  const deckMat = new THREE.MeshStandardMaterial({ color: wt.deckWood, roughness: 0.85, metalness: 0.08 });
  const roofMat = new THREE.MeshStandardMaterial({ color: wt.roofOlive, roughness: 0.58, metalness: 0.38 });
  const bagMat = new THREE.MeshStandardMaterial({ color: wt.parapetBag, roughness: 0.9, metalness: 0.04 });

  const legGeo = new THREE.CylinderGeometry(0.13, 0.16, 7.6, 8);
  for (const [cx, cz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]] as const) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(cx, 3.8, cz);
    leg.rotation.z = cx > 0 ? 0.08 : -0.08;
    leg.rotation.x = cz > 0 ? -0.08 : 0.08;
    g.add(leg);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 3.2), deckMat);
  deck.position.y = 5.4;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.82, 3.0), bagMat);
  parapet.position.y = 5.95;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 3.8), roofMat);
  roof.position.y = 7.7;
  roof.rotation.x = 0.1;
  g.add(deck, parapet, roof);
  return g;
}

function createRadarDishMast(): { group: THREE.Group; dish: THREE.Group; alertMat: THREE.MeshBasicMaterial } {
  const rCfg = PROP_REGISTRY.radar_dish;
  const group = new THREE.Group();
  const mastMat = new THREE.MeshStandardMaterial({ color: rCfg.mastColor, metalness: 0.65, roughness: 0.42 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 9.5, 10), mastMat);
  mast.position.y = 4.75;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 1.2, 8), mastMat);
  base.position.y = 0.6;
  group.add(base, mast);

  const dish = new THREE.Group();
  dish.position.set(0, 9.8, 0);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), mastMat);
  bowl.rotation.x = Math.PI * 0.58;
  const alertMat = new THREE.MeshBasicMaterial({ color: rCfg.alertBlip });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), alertMat);
  beacon.position.set(0, 1.5, 0.6);
  dish.add(bowl, beacon);
  group.add(dish);
  return { group, dish, alertMat };
}

function createDay14World(scene: THREE.Scene) {
  const root = new THREE.Group();
  scene.add(root);

  // Atmosphere & lighting from MASTER_ASSETS SKY_PRESETS.night_indigo
  const sky = SKY_PRESETS.night_indigo;
  scene.background = new THREE.Color(sky.background);
  scene.fog = new THREE.FogExp2(sky.fogColor, sky.fogDensity);

  const hemi = new THREE.HemisphereLight(sky.hemiSky, sky.hemiGround, 0.92);
  const sun = new THREE.DirectionalLight(sky.sunLight, 1.55);
  sun.position.set(-45, 62, 48);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const rim = new THREE.DirectionalLight(sky.rimLight, 0.72);
  rim.position.set(38, 34, -68);
  const sectorFireLight = new THREE.PointLight(sky.fireBounce, 0.0, 90, 1.3);
  sectorFireLight.position.set(12, 8, -46);
  root.add(hemi, sun, rim, sectorFireLight);

  // Ash-tinted sky dome
  const skyTex = makeSkyDomeTexture();
  const skyGeo = new THREE.SphereGeometry(260, 28, 16);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false });
  root.add(new THREE.Mesh(skyGeo, skyMat));

  // Shared Battlefield Terrain
  const bf = createBattlefield({
    position: [0, 0, -10],
    scale: 2.2,
    showWatchtower: false,
    showTiranga: false,
    showOutpostTents: false,
    dustIntensity: 0,
  });
  root.add(bf.group);

  const watchtower = createMilitaryWatchtower();
  watchtower.position.set(-22, getBattlefieldGroundHeight(-22, 20), 20);
  root.add(watchtower);

  // Extended flat horizon plane so camera orbits never reveal edge gaps
  const extGeo = new THREE.CircleGeometry(240, 48);
  extGeo.rotateX(-Math.PI / 2);
  const extMat = new THREE.MeshStandardMaterial({ color: STYLE_LOCK.fxPalette.groundHorizonFill, roughness: 0.96, metalness: 0.02 });
  const extGround = new THREE.Mesh(extGeo, extMat);
  extGround.position.y = -0.18;
  root.add(extGround);

  // Micro-FX textures & persistent blast engine
  const fxTex = makeMicroFxTextures();
  const blasts = createPersistentBlastSystem(IMPACT_LEDGER, fxTex);
  root.add(blasts.group);
  const ashField = createDriftingAshField(280);
  root.add(ashField.group);

  // === RUSSIA LAUNCH SECTOR (Northwest ridge) ===
  const ruTanks: TankHandle[] = [];
  const ruRails: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const px = RUSSIA_LAUNCH_POS[0] + (i - 1) * 9.5;
    const pz = RUSSIA_LAUNCH_POS[2] + (i % 2) * 3.5;
    const gy = getBattlefieldGroundHeight(px, pz);
    const t = createIndianTank({
      position: [px, gy, pz],
      rotationY: 0.72,
      scale: 0.92,
      camoColors: [...FACTION_SOLDIER_REGISTRY.rus.tankCamo] as [string, string, string],
      unitNumber: `RU-0${i + 1}`,
      showTiranga: false,
      inkOutlines: true,
    });
    t.setPose({ gunElevation: 0.35, turretYaw: 0.12 });
    ruTanks.push(t);
    root.add(t.group);

    // Quad launch rail prop angled toward Pakistan/China
    const rail = new THREE.Group();
    rail.position.set(px + 2.0, gy, pz - 4.2);
    rail.rotation.y = 0.78;
    const sled = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 4.6), new THREE.MeshStandardMaterial({ color: PROP_REGISTRY.launch_rail.sledColor, roughness: 0.65, metalness: 0.45 }));
    sled.position.y = 0.5;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 4.8, 12), new THREE.MeshStandardMaterial({ color: PROP_REGISTRY.launch_rail.tubeColor, roughness: 0.52, metalness: 0.55 }));
    tube.rotation.x = -0.78;
    tube.position.set(0, 2.5, 0.4);
    rail.add(sled, tube);
    ruRails.push(rail);
    root.add(rail);
  }
  const ruFlag = createRealisticFlag("russia", 13.5);
  ruFlag.group.position.set(RUSSIA_LAUNCH_POS[0] - 12, getBattlefieldGroundHeight(RUSSIA_LAUNCH_POS[0] - 12, RUSSIA_LAUNCH_POS[2]), RUSSIA_LAUNCH_POS[2]);
  root.add(ruFlag.group);

  // === PAKISTAN & CHINA SECTORS (Persistent target structures & tanks) ===
  const enemyTanks: { handle: TankHandle; idx: number; hitFrame: number; baseYaw: number; basePos: [number, number, number] }[] = ENEMY_TANKS.map((cfg, idx) => {
    const gy = getBattlefieldGroundHeight(cfg.pos[0], cfg.pos[2]);
    const isPak = cfg.faction === "pakistan";
    const handle = createIndianTank({
      position: [cfg.pos[0], gy, cfg.pos[2]],
      rotationY: cfg.yaw,
      scale: 0.94,
      camoColors: (isPak ? [...PAK_SECTOR_COLORS.tankCamo] : [...FACTION_SOLDIER_REGISTRY.chn.tankCamo]) as [string, string, string],
      unitNumber: cfg.unitNumber,
      showTiranga: false,
      inkOutlines: true,
    });
    root.add(handle.group);
    const hitFrames = IMPACT_LEDGER.filter((imp) => imp.targetTankIndices?.includes(idx)).map((imp) => imp.frame);
    return {
      handle,
      idx,
      hitFrame: hitFrames.length ? Math.min(...hitFrames) : 99999,
      baseYaw: cfg.yaw,
      basePos: [cfg.pos[0], gy, cfg.pos[2]],
    };
  });

  const structures: { id: string; group: THREE.Group; hitFrame: number }[] = [];
  const pakBunker = createSectorShelter(PAK_SECTOR_COLORS.shelterBase, PAK_SECTOR_COLORS.shelterAccent);
  pakBunker.position.set(PAK_SECTOR_CENTER[0] - 4, getBattlefieldGroundHeight(PAK_SECTOR_CENTER[0] - 4, PAK_SECTOR_CENTER[2] - 12), PAK_SECTOR_CENTER[2] - 12);
  root.add(pakBunker);
  structures.push({ id: "pak_bunker_0", group: pakBunker, hitFrame: 142 });

  const chnHq = createSectorShelter(FACTION_SOLDIER_REGISTRY.chn.shelterBase, FACTION_SOLDIER_REGISTRY.chn.shelterAccent);
  chnHq.position.set(CHINA_SECTOR_CENTER[0] - 2, getBattlefieldGroundHeight(CHINA_SECTOR_CENTER[0] - 2, CHINA_SECTOR_CENTER[2] - 12), CHINA_SECTOR_CENTER[2] - 12);
  root.add(chnHq);
  structures.push({ id: "chn_hq_0", group: chnHq, hitFrame: 158 });

  const chnRadar = createRadarDishMast();
  chnRadar.group.position.set(CHINA_SECTOR_CENTER[0] + 10, getBattlefieldGroundHeight(CHINA_SECTOR_CENTER[0] + 10, CHINA_SECTOR_CENTER[2] - 4), CHINA_SECTOR_CENTER[2] - 4);
  root.add(chnRadar.group);
  structures.push({ id: "chn_radar_0", group: chnRadar.group, hitFrame: 194 });

  const pakFlag = createRealisticFlag("pakistan", 12.0);
  pakFlag.group.position.set(PAK_SECTOR_CENTER[0] + 8, getBattlefieldGroundHeight(PAK_SECTOR_CENTER[0] + 8, PAK_SECTOR_CENTER[2] - 6), PAK_SECTOR_CENTER[2] - 6);
  root.add(pakFlag.group);

  const chnFlag = createRealisticFlag("china", 12.5);
  chnFlag.group.position.set(CHINA_SECTOR_CENTER[0] - 12, getBattlefieldGroundHeight(CHINA_SECTOR_CENTER[0] - 12, CHINA_SECTOR_CENTER[2] - 2), CHINA_SECTOR_CENTER[2] - 2);
  root.add(chnFlag.group);

  // Russian missile salvos + exhaust plasma cones & condensation rings
  const salvos = IMPACT_LEDGER.map((imp) => {
    const m = createMissile({ scale: 1.55, isFiring: true, plumeIntensity: 1.35 });
    const ringGeo = new THREE.TorusGeometry(0.65, 0.08, 8, 22);
    const ringMat = new THREE.MeshBasicMaterial({ color: STYLE_LOCK.fxPalette.condensationRing, transparent: true, opacity: 0.65, depthWrite: false });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    const glowMat = new THREE.SpriteMaterial({ map: fxTex.fire, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(2.4, 2.4, 1);
    const wrap = new THREE.Group();
    wrap.add(m.group, glow, ring);
    wrap.visible = false;
    root.add(wrap);
    return { imp, m, ring, ringMat, glow, wrap };
  });

  // === USA B-2 SPIRIT STEALTH BOMBER ===
  const b2 = createB2Bomber({ scale: 1.85, flying: true, attachRimLight: true, showContrails: true });
  root.add(b2);

  // Heavy simulated incoming missile for Chunk 09 laser discharge test
  const simMissile = createMissile({ scale: 2.4, isFiring: true, plumeIntensity: 1.6 });
  root.add(simMissile.group);

  // === INDIAN FORTIFIED LAUNCH BAY, RADAR & KAALI-5000 ===
  const borderRadar = createRadarDishMast();
  borderRadar.group.position.set(RADAR_MAST_POS[0], getBattlefieldGroundHeight(RADAR_MAST_POS[0], RADAR_MAST_POS[2]), RADAR_MAST_POS[2]);
  root.add(borderRadar.group);

  const bayPad = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 12.6, 0.5, 16),
    new THREE.MeshStandardMaterial({ color: PROP_REGISTRY.launch_bay_pad.padColor, roughness: 0.65, metalness: 0.52 })
  );
  bayPad.position.set(KALI_BAY_POS[0], 0.22, KALI_BAY_POS[2]);
  root.add(bayPad);

  // Volumetric bay light cones framing Kaali-5000 cleanly (never blocking sightlines!)
  const volMat = new THREE.MeshBasicMaterial({ color: PROP_REGISTRY.launch_bay_pad.beamVolumetric, transparent: true, opacity: 0.085, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const sx of [-7.5, 7.5]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 16, 18, 1, true), volMat);
    cone.position.set(sx, 8.0, KALI_BAY_POS[2] + 2);
    cone.rotation.z = sx > 0 ? 0.22 : -0.22;
    root.add(cone);
  }

  const kali = createRealisticKali5000();
  kali.group.position.set(KALI_BAY_POS[0], 0.45, KALI_BAY_POS[2]);
  root.add(kali.group);

  // Aperture containment lock ring anchored 100% FLUSH to Kaali-5000 barrel!
  const arcGeo = new THREE.TorusGeometry(0.76, 0.055, 10, 36);
  const arcMat = new THREE.MeshBasicMaterial({ color: STYLE_LOCK.fxPalette.arcBlue, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending });
  const arcRing = new THREE.Mesh(arcGeo, arcMat);
  arcRing.position.set(...KALI_EMITTER_WORLD);
  arcRing.rotation.order = "YXZ";
  arcRing.rotation.y = KALI_HEAD_YAW;
  arcRing.rotation.x = KALI_BARREL_PITCH;
  root.add(arcRing);

  const laserFX = createLaserDischargeFX(KALI_EMITTER_WORLD, fxTex);
  root.add(laserFX.group);

  const indFlag = createRealisticFlag("india", 15.0);
  indFlag.group.position.set(13.5, 0, 24);
  root.add(indFlag.group);

  const followers = followersData as string[];
  const hero = createSoldier({
    faction: "india",
    loadout: "none",
    pose: "ready",
    brow: "proud",
    mouth: "closed",
    username: "@indiakifauj",
    glowIntensity: 0.9,
    glowColor: STYLE_LOCK.hudPalette.accentGold,
    position: [HERO_POS[0], 0, HERO_POS[2]],
    scale: CHARACTER_REGISTRY.havildar_gopal.proportions.scaleInWorld,
  });
  root.add(hero.group);

  const formationOffsets: [number, number, string][] = [
    [-4.6, 39.2, followers[0] ?? "rahul_pvt_160"],
    [4.6, 39.2, followers[1] ?? "shivansh_king__143"],
    [-8.4, 37.0, followers[2] ?? "annandaleboro"],
    [8.4, 37.0, followers[3] ?? "xerox.74"],
    [-6.6, 33.6, followers[4] ?? "mosahil5859"],
    [6.6, 33.6, followers[5] ?? "tthakrrr01"],
    [-11.2, 34.4, followers[6] ?? "jawan_07"],
    [11.2, 34.4, followers[7] ?? "jawan_08"],
  ];
  const jawans: { h: SoldierHandle; uname: string; pos: [number, number, number]; seed: number }[] = formationOffsets.map(([fx, fz, uname], idx) => {
    const h = createSoldier({
      faction: "india",
      loadout: idx % 3 === 0 ? "flag" : "rifle",
      pose: "ready",
      brow: "proud",
      username: uname,
      glowIntensity: 0.35,
      glowColor: STYLE_LOCK.hudPalette.accentCyan,
      position: [fx, 0, fz],
      scale: 1.25,
    });
    root.add(h.group);
    return { h, uname, pos: [fx, 0, fz], seed: idx + 1 };
  });

  // Update per-frame
  const upVec = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();

  return {
    update: (frame: number, camPos: [number, number, number]) => {
      bf.setAtmosphere({ windPhase: frame * 0.04, dustIntensity: 0 });
      ruFlag.updateWave(frame);
      pakFlag.updateWave(frame);
      chnFlag.updateWave(frame);
      indFlag.updateWave(frame);
      kali.update(frame, camPos);
      blasts.update(frame, camPos);
      ashField.update(frame);
      const liveB2 = b2PositionAt(frame);
      const liveSimM = simMissilePosAt(frame);
      laserFX.update(
        frame,
        SIM_FIRE_FRAME,
        SIM_VAPOR_FRAME,
        camPos,
        KALI_EMITTER_WORLD,
        liveB2.visible ? liveB2.pos : SIM_B2_TARGET_POS,
        liveSimM.visible ? liveSimM.pos : SIM_MISSILE_TARGET_POS
      );

      // Sector ambient orange bounce intensifies once strikes begin
      const fireActive = frame >= 142 ? 1.0 : 0.0;
      sectorFireLight.intensity = fireActive * (5.5 + 1.8 * Math.sin(frame * 0.25));

      // Border radar sweeps continuously and flashes crimson during Chunk 05
      borderRadar.dish.rotation.y = frame * 0.065;
      borderRadar.alertMat.color.set(frame >= CHUNKS.C5_START && frame < CHUNKS.C6_START ? (frame % 12 < 6 ? PROP_REGISTRY.radar_dish.alertFlash : PROP_REGISTRY.radar_dish.alertDim) : PROP_REGISTRY.radar_dish.alertBlip);
      chnRadar.dish.rotation.y = frame < 194 ? frame * 0.045 : 0.85;

      // Russian launch recoil micro-jitter in Chunk 01
      ruTanks.forEach((t, i) => t.setPose({ gunElevation: 0.35 + Math.sin(frame * 0.05 + i) * 0.04 }));
      ruRails.forEach((r, i) => {
        r.position.y = getBattlefieldGroundHeight(r.position.x, r.position.z) + (frame < 120 ? Math.sin(frame * 0.9 + i) * 0.04 : 0);
      });

      // Update flying Russian salvos
      salvos.forEach((s) => {
        const st = salvoPosAt(s.imp, frame);
        s.wrap.visible = st.visible;
        if (!st.visible) return;
        s.wrap.position.set(...st.pos);
        tmpDir.set(...st.tangent).normalize();
        s.m.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmpDir);
        s.m.setState({ isFiring: true, plumeIntensity: 1.35 + Math.sin(frame * 0.9) * 0.25, plumePhase: frame * 0.3 });
        s.glow.position.copy(tmpDir).multiplyScalar(-2.4);
        s.ring.position.copy(tmpDir).multiplyScalar(-3.2 - (frame % 6) * 0.35);
        s.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmpDir);
        s.ringMat.opacity = 0.55 * (1 - ((frame % 6) / 6));
      });

      // Persistent scorched armor tint on struck enemy tanks & structures!
      enemyTanks.forEach((et) => {
        const scorched = frame >= et.hitFrame;
        applyScorchTint(et.handle.group, scorched);
        et.handle.group.rotation.y = et.baseYaw + (scorched ? 0.14 : 0);
        et.handle.group.rotation.z = scorched ? (et.idx % 2 === 0 ? 0.09 : -0.08) : 0;
        et.handle.group.position.y = et.basePos[1] - (scorched ? 0.16 : 0);
      });
      structures.forEach((st) => {
        const scorched = frame >= st.hitFrame;
        applyScorchTint(st.group, scorched);
        st.group.rotation.z = scorched ? 0.065 : 0;
      });

      // USA B-2 Spirit path + vaporization vanish in Chunk 09
      const b2s = b2PositionAt(frame);
      b2.visible = b2s.visible;
      if (b2s.visible) {
        b2.position.set(...b2s.pos);
        b2.rotation.set(...b2s.rot);
        updateB2Bomber(b2, frame / 30, { flying: true, bank: b2s.rot[2], pitch: b2s.rot[0] });
      }

      // Simulated incoming heavy missile synced to exact raycast beam path in Chunk 09
      const showSimM = liveSimM.visible;
      simMissile.group.visible = showSimM;
      if (showSimM) {
        simMissile.group.position.set(...liveSimM.pos);
        simMissile.group.lookAt(...KALI_EMITTER_WORLD);
        simMissile.setState({ isFiring: true, plumeIntensity: 1.5, plumePhase: frame * 0.4 });
      }

      // Aperture containment lock ring flush around barrel (pulses red/gold during Chunk 07)
      arcRing.visible = frame >= CHUNKS.C6_START && frame < CHUNKS.C9_START + 20;
      if (arcRing.visible) {
        arcRing.rotation.set(KALI_BARREL_PITCH, KALI_HEAD_YAW, frame * 0.08);
        arcRing.scale.setScalar(0.98 + 0.08 * Math.sin(frame * 0.35));
        arcMat.color.set(frame >= CHUNKS.C7_START && frame < CHUNKS.C8_START ? (frame % 10 < 5 ? PROP_REGISTRY.radar_dish.alertBlip : STYLE_LOCK.hudPalette.accentAmber) : STYLE_LOCK.fxPalette.arcBlue);
      }

      // Hero & jawans face camera cleanly with live VO lip-sync & salute in Chunk 10!
      const isSalute = frame >= CHUNKS.C10_START;
      hero.update({
        faction: "india",
        loadout: "none",
        pose: isSalute ? "salute" : "ready",
        brow: "proud",
        mouth: voMouth(frame),
        frame,
        fps: 30,
        username: "@indiakifauj",
        glowIntensity: isSalute ? 1.0 : 0.8,
        glowColor: STYLE_LOCK.hudPalette.accentGold,
      });
      hero.group.lookAt(camPos[0], 0, camPos[2]);

      jawans.forEach((j, idx) => {
        j.h.update({
          faction: "india",
          loadout: idx % 3 === 0 ? "flag" : "rifle",
          pose: isSalute && idx % 3 !== 0 ? "cheer" : "ready",
          brow: "proud",
          frame,
          fps: 30,
          blinkSeed: j.seed * 7,
          windPhase: frame * 0.08 + idx,
          username: j.uname,
          glowIntensity: 0.35,
          glowColor: STYLE_LOCK.hudPalette.accentCyan,
        });
        j.h.group.lookAt(camPos[0], 0, camPos[2]);
      });

      void upVec;
    },
    dispose: () => {
      root.removeFromParent();
      skyGeo.dispose();
      skyMat.dispose();
      skyTex.dispose();
      extGeo.dispose();
      extMat.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      volMat.dispose();
      fxTex.dispose();
      blasts.dispose();
      ashField.dispose();
      laserFX.dispose();
      kali.dispose();
      ruFlag.dispose();
      pakFlag.dispose();
      chnFlag.dispose();
      indFlag.dispose();
      (b2.userData.b2Controller as B2BomberController | undefined)?.dispose();
    },
  };
}

export const Day14World: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay14World(scene), [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.06;
    return () => world.dispose();
  }, [gl, world]);

  const cs = day14Camera(frame);
  const cp = new THREE.Vector3(...cs.pos);
  const tp = new THREE.Vector3(...cs.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(cs.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = cs.fov;
  cam.near = 0.1;
  cam.far = 420;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cs.pos);
  invalidate();

  return null;
};
