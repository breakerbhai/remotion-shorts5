// DAY 13 MEGA BATTLE — UNIFIED 3D WORLD USING ALL REAL MILITARY KIT ASSETS
// Reuses:
//   - src/kit/military: createBattlefield (desert PBR textures), createIndianTank (tanks/artillery),
//     createFighterJet (enemy jets), createRafaleJet (IAF Rafales), createB2Bomber (US stealth bombers),
//     createMissile (via day12india createForwardMissile), createSoldier/renderSoldier2D (detailed soldier rigs)
//   - src/videos/day10india/fx + day7india/fx: createS400System, createEnemyHeavyMissileLauncher,
//     createCamoCampTent, createCampWatchtower, createMilitarySupplyTruck, createTacticalRadarDish,
//     createSandbagAndWirePost, createAmmoCrateStack, createDistantMountainHorizon, createNightToDawnSkyDome
// ZERO searchlight cone strips! dustIntensity = 0 everywhere! Bright twilight desert lighting across ALL 18 shots!

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import {
  createBattlefield,
  createIndianTank,
  updateB2Bomber,
  updateRafaleJet,
} from "../../kit/military";
import {
  createAmmoCrateStack,
  createCamoCampTent,
  createCampWatchtower,
  createDistantMountainHorizon,
  createEnemyHeavyMissileLauncher,
  createMilitarySupplyTruck,
  createNightToDawnSkyDome,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
} from "../day10india/fx";
import {
  AGNI5_SILO_POS,
  BUNKER_POS,
  BUNKER_SIREN_POS,
  CAMP_TENT_POSITIONS,
  CHINA_TANK_POSITIONS,
  ENEMY_DEPOT_POS,
  ENEMY_FLAG_SPECS,
  ENEMY_RADAR_POS,
  GUMNAM_POS,
  HERO_CMDR_POS,
  INDIA_FLAG_SPECS,
  INDIA_RADAR_POS,
  IRAN_FLAG_POS,
  IRAN_PAD_POSITIONS,
  KALI5000_POS,
  PARKED_TRUCK_POSITIONS,
  RUSSIA_FLAG_POS,
  RUSSIA_S400_POSITIONS,
  USA_ARTILLERY_POSITIONS,
  WATCHTOWER_POS,
  buildDay13SoldierPlacements,
  getDay13GroundHeight,
} from "./worldLayout";
import {
  createDetailedGumnamBhai,
  createDetailedSoldierCrowd,
  createForwardB2Bomber,
  createForwardFighterJet,
  createForwardRafaleJet,
  createHeroCommander,
  createRealisticAgni5,
  createRealisticFlag,
  createRealisticForwardMissile,
  createRealisticKali5000,
} from "./models";
import {
  createBlastCrater,
  createExplosionCluster,
  createInstancedSparkSystem,
  createPersistentFireSmoke,
  createPlasmaDome,
  createRadarArcs,
  createShockwaveRing,
  createSiloSteamRing,
  makeDarkConcreteBunkerTexture,
  makeEmberCracksTexture,
  makeGunmetalRadarGridTexture,
  makeScorchDecalTexture,
  makeSoftDiscTexture,
  makeSoftTwilightSkyTexture,
  type BlastImpactZone,
  type SparkBurstEvent,
} from "./fx";
import {
  DAY13_MEGA_FRAMES,
  S10_END,
  S11_END,
  S12A_END,
  S13_END,
  S13_IMPACT,
  S14_END,
  S15_END,
  S4_END,
  S5_END,
  S6_END,
  S7_END,
  S8A_END,
  S8_END,
  S9_END,
  day13Camera,
  evalAgni5Flight,
  evalIranMissilePos,
} from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const dustIntensity = 0; // ENFORCED GLOBAL RULE: dustIntensity = 0 everywhere!

function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export const Day13World: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / 30;
  const { camera, gl } = useThree();
  const camState = day13Camera(frame);

  // Constant lighting nodes for zero WebGL shader recompiles — bright crisp twilight across ALL 18 shots!
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const fillRef = useRef<THREE.DirectionalLight | null>(null);
  const sirenLightRef = useRef<THREE.PointLight | null>(null);
  const depotFlareRef = useRef<THREE.PointLight | null>(null);
  const fogRef = useRef<THREE.Fog | null>(null);
  const bgRef = useRef<THREE.Color | null>(null);

  const world = useMemo(() => {
    const root = new THREE.Group();
    const smokeTex = makeSoftDiscTexture("smoke");
    const steamTex = makeSoftDiscTexture("steam");
    const flashTex = makeSoftDiscTexture("flash");
    const scorchTex = makeScorchDecalTexture();
    const emberTex = makeEmberCracksTexture();
    const concreteTex = makeDarkConcreteBunkerTexture();
    const radarGridTex = makeGunmetalRadarGridTexture();
    const softSkyTex = makeSoftTwilightSkyTexture();

    // 1. Real Desert Battlefield Texture Bundle + Softened Twilight Desert Sky Dome (NO snow-like dots!)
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
    battlefield.group.visible = false;

    const skyDome = createNightToDawnSkyDome();
    const skyMat = skyDome.mesh.material as THREE.MeshBasicMaterial;
    const oldSkyMap = skyMat.map;
    skyMat.map = softSkyTex;
    skyMat.needsUpdate = true;
    oldSkyMap?.dispose();

    const mountains = createDistantMountainHorizon();
    mountains.position.set(0, 0, 200); // flipped to sit behind +Z enemy ridge!
    mountains.rotation.y = Math.PI;

    // 2. Sculpted Real PBR Desert Terrain using battlefield.textures
    const groundGeo = new THREE.PlaneGeometry(320, 280, 108, 100);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(-10, 0, 4);
    const gp = groundGeo.getAttribute("position");
    for (let i = 0; i < gp.count; i++) {
      gp.setY(i, getDay13GroundHeight(gp.getX(i), gp.getZ(i)));
    }
    gp.needsUpdate = true;
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#C9B496"),
      map: battlefield.textures.groundMap,
      bumpMap: battlefield.textures.groundBump,
      bumpScale: 0.08,
      roughnessMap: battlefield.textures.groundRoughness,
      roughness: 0.88,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;

    // 3. Real Military Kit Camp Props positioned well clear of ALL camera corridors
    const watchtower = createCampWatchtower();
    watchtower.position.set(WATCHTOWER_POS.x, getDay13GroundHeight(WATCHTOWER_POS.x, WATCHTOWER_POS.z), WATCHTOWER_POS.z);
    root.add(watchtower);
    for (const [tx, tz, ry] of CAMP_TENT_POSITIONS) {
      const tent = createCamoCampTent(); tent.position.set(tx, getDay13GroundHeight(tx, tz), tz); tent.rotation.y = ry; root.add(tent);
    }
    for (const [tx, tz, ry] of PARKED_TRUCK_POSITIONS) {
      const truck = createMilitarySupplyTruck(); truck.position.set(tx, getDay13GroundHeight(tx, tz), tz); truck.rotation.y = ry; root.add(truck);
    }
    for (const [cx, cz, ry] of [[-8, -48, 0.25], [10, -50, -0.2], [18, -40, 0.4]] as const) {
      const crate = createAmmoCrateStack(); crate.position.set(cx, getDay13GroundHeight(cx, cz), cz); crate.rotation.y = ry; root.add(crate);
    }
    // Concertina wire & sandbags shifted 4m back along -Z (-25.8 -> -29.8) & center x=0 cleared!
    for (let x = -24; x <= 24; x += 6) {
      if (x === 0) continue; // Keep center hero corridor clear of barb-wire clipping!
      const sb = createSandbagAndWirePost();
      const sz = -29.8;
      sb.position.set(x, getDay13GroundHeight(x, sz), sz);
      root.add(sb);
    }

    // Command Bunker relocated to z = -59.5 (ZERO wall blocking Shot 4 or Shot 1!)
    const concMat = new THREE.MeshStandardMaterial({ color: "#4d535c", roughness: 0.86, metalness: 0.12 });
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 6.2), concMat);
    bunker.position.set(BUNKER_POS.x, 2.1, BUNKER_POS.z); bunker.receiveShadow = true; bunker.castShadow = true;
    const beaconPivot = new THREE.Group();
    beaconPivot.position.set(BUNKER_SIREN_POS.x, BUNKER_SIREN_POS.y, BUNKER_SIREN_POS.z);
    beaconPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshBasicMaterial({ color: "#ff2a2a" })));

    // 4. REAL Detailed Soldiers + Distinct Hero Characters (Gumnam Bhai in Shot 4, Lead Commander in Shot 7)
    const army = createDetailedSoldierCrowd(buildDay13SoldierPlacements());
    const gumnam = createDetailedGumnamBhai();
    gumnam.group.position.set(GUMNAM_POS.x, getDay13GroundHeight(GUMNAM_POS.x, GUMNAM_POS.z), GUMNAM_POS.z);
    const heroCmdr = createHeroCommander();
    heroCmdr.group.position.set(HERO_CMDR_POS.x, getDay13GroundHeight(HERO_CMDR_POS.x, HERO_CMDR_POS.z), HERO_CMDR_POS.z);

    // 5. Realistic Waving Flags (India, Russia, Iran, USA, Israel, China, Pakistan)
    const flags = [
      ...INDIA_FLAG_SPECS.map((s) => ({ f: createRealisticFlag(s.country, s.poleHeight), pos: [s.x, getDay13GroundHeight(s.x, s.z), s.z] as const })),
      { f: createRealisticFlag("russia", 12.2), pos: [RUSSIA_FLAG_POS.x, getDay13GroundHeight(RUSSIA_FLAG_POS.x, RUSSIA_FLAG_POS.z), RUSSIA_FLAG_POS.z] as const },
      { f: createRealisticFlag("iran", 12.5), pos: [IRAN_FLAG_POS.x, getDay13GroundHeight(IRAN_FLAG_POS.x, IRAN_FLAG_POS.z), IRAN_FLAG_POS.z] as const },
      ...ENEMY_FLAG_SPECS.map((s) => ({ f: createRealisticFlag(s.country, s.poleHeight), pos: [s.x, getDay13GroundHeight(s.x, s.z), s.z] as const })),
    ];
    flags.forEach(({ f, pos }) => f.group.position.set(pos[0], pos[1], pos[2]));

    // 6. REAL S-400 Air Defence Launchers (hide ALL floating signs & replace blank white radar box face!)
    const s400RadarFaceMat = new THREE.MeshStandardMaterial({
      map: radarGridTex,
      color: "#6b7d93",
      metalness: 0.78,
      roughness: 0.36,
    });
    const s400Batteries = RUSSIA_S400_POSITIONS.map((p) => {
      const s = createS400System();
      s.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry instanceof THREE.PlaneGeometry || obj.geometry.type === "PlaneGeometry") {
            obj.visible = false; // Remove floating "S-400 AIR DEFENCE" blank white/card billboard sign!
          } else if (
            obj.geometry instanceof THREE.BoxGeometry &&
            obj.material instanceof THREE.MeshStandardMaterial &&
            obj.material.color.getHexString() === "cbd5e1"
          ) {
            obj.material = s400RadarFaceMat; // Replace blank flat white radar face with dark gunmetal grid!
          }
        }
      });
      s.group.position.set(p.x, getDay13GroundHeight(p.x, p.z), p.z);
      s.group.rotation.y = 0.1;
      return s;
    });
    const indiaTanks = [
      createIndianTank({ position: [-8.5, getDay13GroundHeight(-8.5, -34), -34], rotationY: Math.PI, showTiranga: true, headlightsOn: true, unitNumber: "ARJUN-01", baNumber: "INDIA-FAUJ", inkOutlines: true }),
      createIndianTank({ position: [8.5, getDay13GroundHeight(8.5, -34), -34], rotationY: Math.PI, showTiranga: true, headlightsOn: true, unitNumber: "ARJUN-02", baNumber: "INDIA-FAUJ", inkOutlines: true }),
    ];
    const chinaTanks = CHINA_TANK_POSITIONS.map((p, i) =>
      createIndianTank({
        position: [p.x, getDay13GroundHeight(p.x, p.z), p.z],
        rotationY: 0, // facing South (-Z) toward India!
        showTiranga: false,
        camoColors: ["#525C4F", "#343B32", "#6F786B"],
        headlightsOn: true,
        unitNumber: `PLA-0${i + 1}`,
        baNumber: "COALITION",
        scale: 0.94,
        inkOutlines: true,
      })
    );
    const usArtillery = USA_ARTILLERY_POSITIONS.map((p, i) => {
      const tank = createIndianTank({
        position: [p.x, getDay13GroundHeight(p.x, p.z), p.z],
        rotationY: 0, // facing South (-Z)!
        gunElevation: 0.24,
        showTiranga: false,
        camoColors: ["#8A7F64", "#5E5542", "#AFA382"],
        headlightsOn: true,
        unitNumber: `USA-0${i + 1}`,
        baNumber: "COALITION",
        scale: 0.96,
        inkOutlines: true,
      });
      // Shrunk 50% (r=0.475, len=1.8) & attached flush to recoiling barrelTube tip (-4.56m)!
      const flashGeo = new THREE.ConeGeometry(0.475, 1.8, 12, 1, true);
      flashGeo.rotateX(-Math.PI / 2);
      flashGeo.translate(0, 0, -0.9);
      const flash = new THREE.Mesh(
        flashGeo,
        new THREE.MeshBasicMaterial({ color: "#FFAE42", transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      flash.position.set(0, 0, -4.56);
      flash.visible = false;
      tank.barrelTube.add(flash);
      return { tank, flash, p };
    });

    // Enemy heavy missile launchers on far ridge (using day7india/day10india real launcher models!)
    const enemyLaunchers: Array<{ obj: THREE.Group; x: number; y: number; z: number; baseRotY: number }> = [];
    for (const [country, lx, lz] of [["pakistan", 16, 66], ["china", 4, 62], ["usa", -18, 66]] as const) {
      const ln = createEnemyHeavyMissileLauncher(country);
      const ly = getDay13GroundHeight(lx, lz);
      ln.position.set(lx, ly, lz);
      ln.rotation.y = Math.PI;
      root.add(ln);
      enemyLaunchers.push({ obj: ln, x: lx, y: ly, z: lz, baseRotY: Math.PI });
    }

    // Real Tactical Radar Dishes upgraded to metallic gunmetal grid (no flat white polygon!)
    const gunmetalDishMat = new THREE.MeshStandardMaterial({
      map: radarGridTex,
      color: "#8fa2b8",
      roughness: 0.34,
      metalness: 0.82,
      side: THREE.DoubleSide,
    });
    const upgradeRadarDish = (radarGroup: THREE.Group) => {
      radarGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.CylinderGeometry) {
          const params = (obj.geometry as THREE.CylinderGeometry).parameters;
          if (params.radiusTop > 0.8) {
            obj.material = gunmetalDishMat;
          }
        }
      });
    };
    const indiaRadar = createTacticalRadarDish();
    upgradeRadarDish(indiaRadar.group);
    indiaRadar.group.position.set(INDIA_RADAR_POS.x, 3.55, INDIA_RADAR_POS.z);
    const enemyRadarY = getDay13GroundHeight(ENEMY_RADAR_POS.x, ENEMY_RADAR_POS.z);
    const enemyRadar = createTacticalRadarDish();
    upgradeRadarDish(enemyRadar.group);
    enemyRadar.group.position.set(ENEMY_RADAR_POS.x, enemyRadarY, ENEMY_RADAR_POS.z);
    const enemyRadarArcs = createRadarArcs([ENEMY_RADAR_POS.x, enemyRadarY + 2.9, ENEMY_RADAR_POS.z]);
    const enemyRadarFire = createPersistentFireSmoke(
      [ENEMY_RADAR_POS.x, enemyRadarY + 2.5, ENEMY_RADAR_POS.z],
      smokeTex,
      S9_END + 90,
      1.15
    );
    root.add(enemyRadarArcs.group, enemyRadarFire.group);

    // 7. Iran 5 Scorched Pads + Faint Smoke Wisps + 5 REAL Forward Missiles
    const padMat = new THREE.MeshStandardMaterial({ color: "#394048", roughness: 0.88, metalness: 0.2 });
    const scorchMat = new THREE.MeshStandardMaterial({ color: "#14171a", roughness: 0.98 });
    const iranIdleSmoke = IRAN_PAD_POSITIONS.map((p, i) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 3.2), padMat);
      pad.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.18, p.z);
      const scorch = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.2, 12), scorchMat);
      scorch.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.38, p.z);
      root.add(pad, scorch);
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 2.6),
        new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
      );
      root.add(m);
      return { m, p, ph: i * 0.21 };
    });
    const iranMissiles = IRAN_PAD_POSITIONS.map((_, i) => {
      const rm = createRealisticForwardMissile(`IRN-${i + 1}`, 1.25, false);
      root.add(rm.wrapper);
      return rm;
    });
    const iranRearExplosions = IRAN_PAD_POSITIONS.map((_, i) => {
      const tx = 10 + i * 3.8;
      const tz = 54 + (i % 2) * 3.5;
      return createExplosionCluster(root, [tx, getDay13GroundHeight(tx, tz) + 0.6, tz], smokeTex, flashTex, 1.35, true);
    });

    // 8. Dark Textured Concrete Enemy Command & Ammo Bunker (replaces plain grey untextured block behind DF-21!)
    const depotGroundY = getDay13GroundHeight(ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.z);
    const depotGroup = new THREE.Group();
    depotGroup.name = "EnemyConcreteBunker";
    depotGroup.position.set(ENEMY_DEPOT_POS.x, depotGroundY, ENEMY_DEPOT_POS.z);
    const bunkerInk = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.85 });
    const depotIntactMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: "#505863",
      roughness: 0.9,
      metalness: 0.14,
    });
    const depotTrimMat = new THREE.MeshStandardMaterial({ color: "#262b33", roughness: 0.78, metalness: 0.45 });
    const addBunkerBox = (geo: THREE.BoxGeometry, mat: THREE.Material, pos: [number, number, number]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...pos);
      m.castShadow = true;
      m.receiveShadow = true;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), bunkerInk));
      depotGroup.add(m);
      return m;
    };
    addBunkerBox(new THREE.BoxGeometry(9.0, 4.1, 6.2), depotIntactMat, [-1.8, 2.05, 0]);
    addBunkerBox(new THREE.BoxGeometry(9.8, 0.55, 7.0), depotTrimMat, [-1.8, 4.28, 0]); // overhang roof slab
    addBunkerBox(new THREE.BoxGeometry(6.2, 3.2, 5.2), depotIntactMat, [4.6, 1.6, 1.0]);
    addBunkerBox(new THREE.BoxGeometry(6.8, 0.45, 5.8), depotTrimMat, [4.6, 3.35, 1.0]);
    // Concrete buttress ribs facing South toward camera
    for (const bx of [-5.2, -3.0, -0.6, 1.6]) {
      addBunkerBox(new THREE.BoxGeometry(0.55, 3.9, 0.65), depotTrimMat, [bx, 1.95, -3.25]);
    }
    // Recessed reinforced blast-door embrasure & ventilation louvers
    addBunkerBox(new THREE.BoxGeometry(2.6, 2.3, 0.35), depotTrimMat, [-1.8, 1.25, -3.12]);
    addBunkerBox(new THREE.BoxGeometry(1.4, 0.55, 0.25), depotTrimMat, [4.6, 2.2, -1.66]);
    addBunkerBox(new THREE.BoxGeometry(1.8, 0.9, 1.6), depotTrimMat, [-3.4, 4.95, 0.8]); // rooftop AC/vent box

    // 9. AGNI-5 Silo + Twin Steel Blast Doors + Realistic 16.4m ICBM + Pressurized Steam (NO floating yellow corner strobes!)
    const siloGroup = new THREE.Group();
    siloGroup.position.set(AGNI5_SILO_POS.x, getDay13GroundHeight(AGNI5_SILO_POS.x, AGNI5_SILO_POS.z), AGNI5_SILO_POS.z);
    const doorMat = new THREE.MeshStandardMaterial({ color: "#3d4650", metalness: 0.65, roughness: 0.44 });
    const siloCollar = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 10.5), concMat); siloCollar.position.y = 0.275;
    const siloPit = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.6, 28), scorchMat); siloPit.position.y = 0.31;
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorL.position.set(-2.22, 0.72, 0);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorR.position.set(2.22, 0.72, 0);
    siloGroup.add(siloCollar, siloPit, doorL, doorR);

    const agni5 = createRealisticAgni5();
    const siloSteam = createSiloSteamRing(steamTex, 18);
    siloSteam.group.position.set(AGNI5_SILO_POS.x, 0.35, AGNI5_SILO_POS.z);
    const launchShockRing = createShockwaveRing(22, "#dce6f0");
    launchShockRing.mesh.position.set(AGNI5_SILO_POS.x, 0.5, AGNI5_SILO_POS.z);

    const depotPlasmaDome = createPlasmaDome();
    depotPlasmaDome.mesh.position.set(ENEMY_DEPOT_POS.x, depotGroundY + 0.5, ENEMY_DEPOT_POS.z);
    const depotShockRing = createShockwaveRing(48, "#ffe2b0");
    depotShockRing.mesh.position.set(ENEMY_DEPOT_POS.x, depotGroundY + 0.6, ENEMY_DEPOT_POS.z);
    const depotSmoke = createExplosionCluster(root, [ENEMY_DEPOT_POS.x, depotGroundY + 1.4, ENEMY_DEPOT_POS.z], smokeTex, flashTex, 3.2, true);

    // 9B. PERSISTENT BLAST CRATERS (Iran 5.2m, Artillery 4.2m, Agni-5 19.0m @ exact f6000!)
    const blastZones: BlastImpactZone[] = [
      ...USA_ARTILLERY_POSITIONS.map((p, i) => ({
        id: `arty_${i}`,
        x: p.x,
        y: getDay13GroundHeight(p.x, -8),
        z: -8,
        radius: 4.2,
        impactFrame: S5_END + 24 + i * 6,
      })),
      ...IRAN_PAD_POSITIONS.map((_, i) => {
        const tx = 10 + i * 3.8;
        const tz = 54 + (i % 2) * 3.5;
        return {
          id: `iran_${i}`,
          x: tx,
          y: getDay13GroundHeight(tx, tz),
          z: tz,
          radius: 5.2,
          impactFrame: 4780 + i * 24,
        };
      }),
      {
        id: "agni5_depot",
        x: ENEMY_DEPOT_POS.x,
        y: depotGroundY,
        z: ENEMY_DEPOT_POS.z,
        radius: 19.0,
        impactFrame: S13_IMPACT,
      },
    ];
    const blastCraters = blastZones.map((z) => {
      const c = createBlastCrater(z, scorchTex, emberTex);
      root.add(c.group);
      return c;
    });

    // 9C. DAMAGEABLE VEHICLES / STRUCTURES (d < blastRadius * 1.4 -> char #1e1e1e, tilt & burn permanently!)
    interface DamageTarget {
      obj: THREE.Object3D;
      hitFrame: number;
      baseY: number;
      tiltX: number;
      tiltZ: number;
      mats: Array<{ mat: THREE.MeshStandardMaterial; origColor: THREE.Color; origRough: number }>;
      fires: ReturnType<typeof createPersistentFireSmoke>[];
    }
    const registerDamageTarget = (
      obj: THREE.Object3D,
      wx: number,
      wy: number,
      wz: number,
      tiltX: number,
      tiltZ: number,
      fireScale: number,
      extraFireOffsets: Array<[number, number, number]> = [[0, 1.4, 0]]
    ): DamageTarget | null => {
      let minHit = Infinity;
      for (const b of blastZones) {
        if (Math.hypot(wx - b.x, wz - b.z) < b.radius * 1.4) {
          if (b.impactFrame < minHit) minHit = b.impactFrame;
        }
      }
      if (!Number.isFinite(minHit)) return null;
      const seen = new Set<THREE.Material>();
      const mats: DamageTarget["mats"] = [];
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial && !seen.has(child.material)) {
          // Clone so charring this vehicle never darkens untouched vehicles sharing a material!
          const cloned = child.material.clone();
          child.material = cloned;
          seen.add(cloned);
          mats.push({ mat: cloned, origColor: cloned.color.clone(), origRough: cloned.roughness });
        }
      });
      const fires = extraFireOffsets.map(([ox, oy, oz]) => {
        const pf = createPersistentFireSmoke([wx + ox, wy + oy, wz + oz], smokeTex, minHit, fireScale);
        root.add(pf.group);
        return pf;
      });
      return { obj, hitFrame: minHit, baseY: obj.position.y, tiltX, tiltZ, mats, fires };
    };
    const damageTargets: DamageTarget[] = [];
    chinaTanks.forEach((t, i) => {
      const p = CHINA_TANK_POSITIONS[i];
      const dt = registerDamageTarget(t.group, p.x, getDay13GroundHeight(p.x, p.z), p.z, i % 2 === 0 ? 0.14 : -0.12, i % 2 === 0 ? -0.18 : 0.16, 1.05);
      if (dt) damageTargets.push(dt);
    });
    usArtillery.forEach(({ tank, p }, i) => {
      const dt = registerDamageTarget(tank.group, p.x, getDay13GroundHeight(p.x, p.z), p.z, 0.1, i % 2 === 0 ? 0.15 : -0.15, 0.95);
      if (dt) damageTargets.push(dt);
    });
    enemyLaunchers.forEach((el, i) => {
      const dt = registerDamageTarget(el.obj, el.x, el.y, el.z, -0.12, i % 2 === 0 ? 0.17 : -0.17, 1.15);
      if (dt) damageTargets.push(dt);
    });
    const depotDt = registerDamageTarget(
      depotGroup,
      ENEMY_DEPOT_POS.x,
      depotGroundY,
      ENEMY_DEPOT_POS.z,
      0.06,
      -0.08,
      2.1,
      [[-2.0, 3.8, 0], [3.6, 2.9, 0.8]]
    );
    if (depotDt) damageTargets.push(depotDt);

    // 10. KALI-5000 Armored Bunker & Turret
    const kali = createRealisticKali5000();
    kali.group.position.set(KALI5000_POS.x, getDay13GroundHeight(KALI5000_POS.x, KALI5000_POS.z), KALI5000_POS.z);

    // 11. REAL AIRCRAFT:
    //   - 4 Pakistan/China Stealth Fighter Jets (fighterJet.ts)
    //   - 2 High-Altitude US B-2 Spirit Stealth Bombers (b2Bomber.ts)
    //   - 2 Indian Air Force Rafale Escort/Strike Jets (rafaleJet.ts)
    //   - 8 Real Missile Wave-1 attackers + 8 Real S-400 Interceptors (missile.ts)
    const enemyJets = Array.from({ length: 4 }, (_, i) => {
      const ej = createForwardFighterJet(`PAK-${i + 1}`, 0.42, i % 2 === 0 ? ["#465048", "#2d352f", "#606a62", "#1f2420"] : ["#525c66", "#353d46", "#6b7682", "#22272c"]);
      root.add(ej.wrapper);
      return { ej, sx: -18 + i * 12, sy: 30 + (i % 2) * 7, sz: 74 + i * 5 };
    });
    const b2Bombers = [
      { b2: createForwardB2Bomber(2.6), sx: -16, sy: 44, sz: 82 },
      { b2: createForwardB2Bomber(2.6), sx: 16, sy: 48, sz: 90 },
    ];
    b2Bombers.forEach(({ b2 }) => root.add(b2.wrapper));

    const iafRafales = [
      { rf: createForwardRafaleJet(2.1, "RB-001"), sx: -14, sy: 24, sz: -62 },
      { rf: createForwardRafaleJet(2.1, "RB-008"), sx: 14, sy: 26, sz: -66 },
    ];
    iafRafales.forEach(({ rf }) => root.add(rf.wrapper));

    const wave1Attackers = Array.from({ length: 8 }, (_, i) => {
      const rm = createRealisticForwardMissile(`ATK-${i + 1}`, 1.05, false);
      root.add(rm.wrapper);
      return { rm, sx: -22 + (i / 7) * 44, sy: 26 + seeded(i, 41) * 12, sz: 68 + seeded(i, 42) * 16, killFrame: S8A_END + 24 + i * 24 };
    });
    const s400Interceptors = Array.from({ length: 8 }, (_, i) => {
      const rm = createRealisticForwardMissile(`S400-${i + 1}`, 0.96, true);
      root.add(rm.wrapper);
      const tx = -22 + (i / 7) * 44;
      const ty = 24 + (i % 3) * 6;
      const tz = 10 + (i % 4) * 7.5;
      const killF = S8A_END + 24 + i * 24;
      const launchF = S7_END + 14 + i * 12;
      const ex = createExplosionCluster(root, [tx, ty, tz], smokeTex, flashTex, 1.45, false);
      const ring = createShockwaveRing(6.5, "#f1f5f9");
      ring.mesh.position.set(tx, ty, tz);
      ring.mesh.rotation.x = Math.PI * 0.2;
      root.add(ring.mesh);
      return { rm, launchF, killF, target: [tx, ty, tz] as [number, number, number], telIdx: i % 4, ex, ring };
    });

    // 12. Wave 2 Night/Twilight Enemy Swarm: 20 REAL missiles (missile.ts) + 2 B-2 bombers + 4 Fighter Jets overhead!
    const wave2Missiles = Array.from({ length: 20 }, (_, i) => {
      const rm = createRealisticForwardMissile(`W2-${i + 1}`, 0.92, false);
      root.add(rm.wrapper);
      return {
        rm,
        sx: -36 + seeded(i, 61) * 72,
        sy: 46 + seeded(i, 62) * 28,
        sz: 62 + seeded(i, 63) * 28,
        ex: -28 + seeded(i, 64) * 56,
        ez: -34 + seeded(i, 65) * 18,
        speed: 0.0014 + seeded(i, 66) * 0.0011,
        ph: seeded(i, 67) * 1.1,
      };
    });

    // 13. Artillery Tracers (Shot 6) + Instanced Spark System (NO floating embers12 near Indian flag!)
    const tracerGeo = new THREE.BoxGeometry(0.16, 0.16, 2.4);
    const tracerMat = new THREE.MeshBasicMaterial({ color: "#ffae42" });
    const tracers = USA_ARTILLERY_POSITIONS.map(() => { const m = new THREE.Mesh(tracerGeo, tracerMat); m.visible = false; root.add(m); return m; });
    const artyRings = USA_ARTILLERY_POSITIONS.map((p) => { const r = createShockwaveRing(5.5, "#e2d6c4"); r.mesh.position.set(p.x, p.y + 0.5, p.z - 6.5); root.add(r.mesh); return r; });
    const sparks = createInstancedSparkSystem(280);

    return {
      root, skyDome, mountains, battlefield, groundGeo, groundMat, groundMesh, bunker, beaconPivot, army, gumnam, heroCmdr,
      flags, s400Batteries, indiaTanks, chinaTanks, usArtillery, indiaRadar, enemyRadar, enemyRadarY, enemyRadarArcs, enemyRadarFire,
      iranIdleSmoke, iranMissiles, iranRearExplosions, depotGroup, depotIntactMat, depotGroundY,
      siloGroup, doorL, doorR, agni5, siloSteam, launchShockRing,
      depotPlasmaDome, depotShockRing, depotSmoke, blastZones, blastCraters, damageTargets, kali,
      enemyJets, b2Bombers, iafRafales, wave1Attackers, s400Interceptors, wave2Missiles, tracers, artyRings, sparks,
      smokeTex, steamTex, flashTex, scorchTex, emberTex, concreteTex, radarGridTex, softSkyTex, s400RadarFaceMat, gunmetalDishMat,
    };
  }, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.2;
    return () => {
      world.skyDome.dispose(); world.groundGeo.dispose(); world.groundMat.dispose();
      world.army.dispose(); world.gumnam.dispose(); world.flags.forEach(({ f }) => f.dispose());
      world.agni5.dispose(); world.siloSteam.dispose(); world.launchShockRing.dispose();
      world.depotPlasmaDome.dispose(); world.depotShockRing.dispose(); world.kali.dispose();
      world.blastCraters.forEach((c) => c.dispose());
      world.damageTargets.forEach((dt) => dt.fires.forEach((f) => f.dispose()));
      world.enemyRadarArcs.dispose(); world.enemyRadarFire.dispose();
      world.sparks.dispose(); world.smokeTex.dispose(); world.steamTex.dispose(); world.flashTex.dispose();
      world.scorchTex.dispose(); world.emberTex.dispose(); world.concreteTex.dispose(); world.radarGridTex.dispose();
      world.softSkyTex.dispose(); world.s400RadarFaceMat.dispose(); world.gunmetalDishMat.dispose();
    };
  }, [gl, world]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);
  const sparkEvents = useMemo<SparkBurstEvent[]>(() => [], []);

  const prevFrame = useRef(-1);
  if (prevFrame.current !== frame) {
    prevFrame.current = frame;

    camera.position.set(...camState.position);
    camera.lookAt(...camState.lookAt);
    if (camera instanceof THREE.PerspectiveCamera) { camera.fov = camState.fov; camera.updateProjectionMatrix(); }
    camera.rotateZ(camState.roll);

    // BRIGHT TWILIGHT DESERT LIGHTING ACROSS ALL 18 SHOTS — NEVER PITCH BLACK!
    // HemisphereLight >= 1.85 | Warm sunset DirectionalLight >= 2.2 | Cool fill >= 1.1
    const isAct45 = frame >= S13_END;
    if (bgRef.current) bgRef.current.set(isAct45 ? "#2e3d5b" : "#4b5062");
    if (fogRef.current) fogRef.current.color.set(isAct45 ? "#4a5875" : "#806e65");
    if (hemiRef.current) hemiRef.current.intensity = isAct45 ? 1.85 : 2.05;
    if (sunRef.current) sunRef.current.intensity = isAct45 ? 2.2 : 2.45;
    if (fillRef.current) fillRef.current.intensity = isAct45 ? 1.15 : 1.25;

    // Bunker rotating red siren beacon
    world.beaconPivot.rotation.y = frame * 0.18;
    if (sirenLightRef.current) {
      sirenLightRef.current.position.set(Math.sin(frame * 0.18) * 1.4, BUNKER_SIREN_POS.y, BUNKER_SIREN_POS.z + Math.cos(frame * 0.18) * 1.4);
      sirenLightRef.current.intensity = frame < S4_END ? 9.5 : 4.0;
    }

    // Dynamic Agni-5 depot impact flare peaking at intensity = 14
    const boomAge = frame - S13_IMPACT;
    if (depotFlareRef.current) {
      depotFlareRef.current.intensity = boomAge >= 0 && boomAge < 45 ? 14.0 * Math.pow(1 - boomAge / 45, 1.5) : 0;
    }

    // Detailed billboard soldiers face active camera + get flung outward/upward if inside blast crater!
    world.army.updateBillboards(camState.position, frame, world.blastZones);
    const showGumnam = frame < S5_END;
    world.gumnam.group.visible = showGumnam;
    if (showGumnam) world.gumnam.update(frame, camState.position);
    const showHeroCmdr = frame >= S6_END && frame < S7_END;
    world.heroCmdr.group.visible = showHeroCmdr;
    if (showHeroCmdr) world.heroCmdr.update(frame, camState.position);
    world.flags.forEach(({ f }, i) => f.updateWave(frame + i * 9));

    // Real S-400 active shield rings during Shot 8 & Shot 15
    const s400Active = (frame >= S7_END && frame < S8_END + 20) || (frame >= S14_END && frame < S15_END);
    world.s400Batteries.forEach((s) => s.update(frame, s400Active));

    // Radars: real tactical dish rotation + enemy radar blinded with red spark arcs & smoke!
    world.indiaRadar.update(timeSec * 1.4);
    const radarDamaged = frame >= S9_END + 90;
    if (!radarDamaged) {
      world.enemyRadar.update(timeSec * 1.3);
      world.enemyRadar.group.rotation.z = 0;
    } else {
      world.enemyRadar.group.rotation.z = lerp(0, 0.25, clamp((frame - (S9_END + 90)) / 30, 0, 1));
    }
    world.enemyRadarArcs.update(frame, radarDamaged && frame < S13_END);
    world.enemyRadarFire.update(frame, camState.position);

    world.kali.update(frame, camState.position);

    // US armored artillery staggered recoil firing every 18 frames (Shot 6) with 50% barrel-tip flash cones!
    world.usArtillery.forEach(({ tank, flash, p }, i) => {
      const active = frame >= S5_END && frame < S6_END;
      const firePhase = ((frame - S5_END) - i * 4.5 + 1800) % 18;
      const firing = active && firePhase < 5;
      tank.setPose({ gunElevation: 0.24, recoil: firing ? (1 - firePhase / 5) * 0.9 : 0 });
      flash.visible = firing;
      if (firing) flash.scale.setScalar(Math.sin((firePhase / 5) * Math.PI) * 1.0);
      world.artyRings[i].update(active ? firePhase : -1, 14);
      const tr = world.tracers[i];
      tr.visible = active && firePhase < 16;
      if (tr.visible) {
        const u = firePhase / 16;
        tr.position.set(p.x, p.y + 3.0 + Math.sin(u * Math.PI) * 8.0, p.z - 6.5 - u * 72);
      }
    });

    // Wave 1 & Wave 2 real Fighter Jets (fighterJet.ts) + real B-2 Spirit Bombers (b2Bomber.ts) + IAF Rafales (rafaleJet.ts)
    const showWaveAir = (frame >= S4_END - 20 && frame < S8_END + 20) || (frame >= S13_END && frame < DAY13_MEGA_FRAMES);
    world.enemyJets.forEach(({ ej }, i) => {
      ej.wrapper.visible = showWaveAir;
      if (!showWaveAir) return;
      const u = frame >= S13_END ? ((frame - S13_END) * 0.002 + i * 0.25) % 1 : clamp((frame - S4_END) / Math.max(1, S8_END - S4_END), 0, 1);
      const px = -22 + i * 14 + Math.sin(timeSec + i) * 2.5;
      const py = 26 + (i % 2) * 8;
      const pz = lerp(78, -42, u);
      ej.wrapper.position.set(px, py, pz);
      ej.wrapper.lookAt(px, py - 1.5, pz - 10);
      ej.handle.setFlightState({ afterburner: 1.15, throttle: 1.0, time: timeSec + i * 0.3 });
    });

    world.b2Bombers.forEach(({ b2, sx, sy, sz }, i) => {
      b2.wrapper.visible = showWaveAir;
      if (!showWaveAir) return;
      const u = frame >= S13_END ? ((frame - S13_END) * 0.0011 + i * 0.4) % 1 : clamp((frame - S4_END) / Math.max(1, S8_END - S4_END), 0, 1);
      const pz = lerp(sz, -52, u);
      b2.wrapper.position.set(sx, sy, pz);
      b2.wrapper.lookAt(sx, sy - 0.5, pz - 12);
      updateB2Bomber(b2.bomber, timeSec + i, { flying: true, bank: Math.sin(timeSec * 0.4 + i) * 0.08 });
    });

    // IAF Rafale escort/strike jets flying North (+Z) during air-defence & grand finale!
    const showRafales = (frame >= S6_END && frame < S8_END + 60) || frame >= S14_END;
    world.iafRafales.forEach(({ rf, sx, sy, sz }, i) => {
      rf.wrapper.visible = showRafales;
      if (!showRafales) return;
      const u = frame >= S14_END ? ((frame - S14_END) * 0.0015 + i * 0.35) % 1 : clamp((frame - S6_END) / Math.max(1, S8_END - S6_END), 0, 1);
      const pz = lerp(sz, 68, u);
      rf.wrapper.position.set(sx + Math.sin(timeSec * 0.5 + i) * 3.0, sy, pz);
      rf.wrapper.lookAt(sx + Math.cos(timeSec * 0.5 + i) * 3.0, sy + 1.0, pz + 14);
      updateRafaleJet(rf.jet, timeSec + i, { afterburner: 1.0, tricolorSmoke: true, bank: Math.sin(timeSec * 0.6 + i) * 0.14 });
    });

    // Wave 1 Real Missile Attackers (killed by S-400)
    const w1Active = frame >= S4_END - 20 && frame < S8_END + 20;
    world.wave1Attackers.forEach((wa, i) => {
      const alive = w1Active && frame < wa.killFrame;
      wa.rm.wrapper.visible = alive;
      if (!alive) return;
      const u = clamp((frame - S4_END) / Math.max(1, S8_END - S4_END), 0, 1);
      const px = wa.sx; const py = wa.sy - u * 6.0; const pz = wa.sz - u * 72.0;
      wa.rm.wrapper.position.set(px, py, pz);
      wa.rm.wrapper.lookAt(px, py - 1.0, pz - 8.0);
      wa.rm.updateOsc(frame, i + 40);
    });

    sparkEvents.length = 0;

    // 8 S-400 Interceptors (Shot 8) + mid-air explosions
    world.s400Interceptors.forEach((it, i) => {
      const alive = frame >= it.launchF && frame < it.killF;
      it.rm.wrapper.visible = alive;
      if (alive) {
        const dur = Math.max(1, it.killF - it.launchF);
        const u = clamp((frame - it.launchF) / dur, 0, 1);
        const origin = RUSSIA_S400_POSITIONS[it.telIdx];
        tmpPos.set(lerp(origin.x, it.target[0], u), lerp(origin.y + 4.8, it.target[1], Math.pow(u, 0.85)), lerp(origin.z, it.target[2], u));
        tmpNext.set(lerp(origin.x, it.target[0], Math.min(1, u + 0.04)), lerp(origin.y + 4.8, it.target[1], Math.pow(Math.min(1, u + 0.04), 0.85)), lerp(origin.z, it.target[2], Math.min(1, u + 0.04)));
        it.rm.wrapper.position.copy(tmpPos);
        it.rm.wrapper.lookAt(tmpNext);
        it.rm.updateOsc(frame, i);
      }
      const kAge = frame - it.killF;
      it.ex.update(kAge, camState.position);
      it.ring.update(kAge, 28);
      if (kAge >= 0 && kAge <= 30) sparkEvents.push({ frame: it.killF, pos: it.target, count: 28, lifeFrames: 28, speedMult: 0.8 });
    });

    // Iran pads smoke + 5 real hypersonic missiles visible loaded on pads until staggered launch (f4260..f4620)!
    world.iranIdleSmoke.forEach(({ m, p, ph }) => {
      const cyc = (frame * 0.012 + ph) % 1;
      m.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.6 + cyc * 4.5, p.z);
      m.scale.setScalar(0.8 + cyc * 1.4);
      m.lookAt(...camState.position);
    });
    world.iranMissiles.forEach((rm, i) => {
      const tr = evalIranMissilePos(i, frame);
      rm.wrapper.visible = !tr.impacted;
      if (!tr.impacted) {
        rm.wrapper.position.set(...tr.pos);
        rm.wrapper.lookAt(...tr.next);
        rm.updateOsc(frame, i + 20, tr.active ? 1.0 : 0.001);
      }
      const lAge = frame - tr.launchFrame;
      if (lAge >= 0 && lAge <= 20) {
        const pad = IRAN_PAD_POSITIONS[i];
        sparkEvents.push({ frame: tr.launchFrame, pos: [pad.x, pad.y + 0.8, pad.z], count: 16, lifeFrames: 20, speedMult: 0.55 });
      }
      const rAge = frame - tr.impactFrame;
      world.iranRearExplosions[i].update(rAge, camState.position);
      if (rAge >= 0 && rAge <= 30) sparkEvents.push({ frame: tr.impactFrame, pos: tr.pos, count: 24, lifeFrames: 30, speedMult: 0.9 });
    });

    // Enemy blinded radar vivid crimson-orange sparks during Shot 10 (02:41-02:55)
    if (radarDamaged && frame < S10_END + 45) {
      const slot = Math.floor((frame - (S9_END + 90)) / 14);
      sparkEvents.push({
        frame: S9_END + 90 + slot * 14,
        pos: [ENEMY_RADAR_POS.x, world.enemyRadarY + 2.9, ENEMY_RADAR_POS.z],
        count: 20,
        lifeFrames: 22,
        speedMult: 0.55,
        colorStart: "#ff1e1e",
        colorEnd: "#ff6600",
      });
    }

    // AGNI-5 Silo + blast doors + realistic 16.4m ICBM + steam + EXACT f6000 depot detonation!
    const doorU = clamp((frame - S10_END) / 55, 0, 1);
    const slide = doorU * doorU * (3 - 2 * doorU) * 4.5;
    world.doorL.position.x = -2.22 - slide;
    world.doorR.position.x = 2.22 + slide;

    const agniFlight = evalAgni5Flight(frame);
    world.agni5.group.visible = !agniFlight.impacted;
    if (world.agni5.group.visible) {
      world.agni5.group.position.set(...agniFlight.pos);
      if (agniFlight.inFlight) {
        tmpPos.set(...agniFlight.forward).normalize();
        world.agni5.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmpPos);
      } else {
        world.agni5.group.quaternion.identity();
      }
      world.agni5.updateFlame(frame, agniFlight.inFlight ? 1.0 : 0.0);
    }
    world.siloSteam.update(frame, frame >= S10_END + 20 && frame < S12A_END + 40, camState.position);
    world.launchShockRing.update(frame - S11_END, 30);

    world.depotPlasmaDome.update(boomAge);
    world.depotShockRing.update(boomAge, 38);
    world.depotSmoke.update(boomAge, camState.position);
    if (boomAge >= 0 && boomAge <= 34) {
      sparkEvents.push({ frame: S13_IMPACT, pos: [ENEMY_DEPOT_POS.x, world.depotGroundY + 2.0, ENEMY_DEPOT_POS.z], count: 160, lifeFrames: 34, speedMult: 1.15 });
    }

    // Update ALL permanent scorched blast craters (visible forever after impact!)
    world.blastCraters.forEach((c) => c.update(frame));

    // Deterministically char (#1e1e1e), tilt off-axis, and ignite every tank/bunker/launcher inside d < blastRadius * 1.4!
    world.damageTargets.forEach((dt) => {
      const damaged = frame >= dt.hitFrame;
      if (damaged) {
        dt.obj.rotation.x = dt.tiltX;
        dt.obj.rotation.z = dt.tiltZ;
        dt.obj.position.y = dt.baseY - 0.14;
        dt.mats.forEach((m) => { m.mat.color.set("#1e1e1e"); m.mat.roughness = 0.95; });
      } else {
        dt.obj.rotation.x = 0;
        dt.obj.rotation.z = 0;
        dt.obj.position.y = dt.baseY;
        dt.mats.forEach((m) => { m.mat.color.copy(m.origColor); m.mat.roughness = m.origRough; });
      }
      dt.fires.forEach((f) => f.update(frame, camState.position));
    });

    // Wave 2 High-Altitude Real Missile Swarm (Act 4-5)
    const w2Active = frame >= S13_END && frame < DAY13_MEGA_FRAMES;
    world.wave2Missiles.forEach((w, i) => {
      w.rm.wrapper.visible = w2Active;
      if (!w2Active) return;
      const u = ((frame - S13_END) * w.speed + w.ph) % 1;
      const px = lerp(w.sx, w.ex, u);
      const py = lerp(w.sy, 10.0, u * u);
      const pz = lerp(w.sz, w.ez, u);
      w.rm.wrapper.position.set(px, py, pz);
      w.rm.wrapper.lookAt(w.ex, 8.0, w.ez);
      w.rm.updateOsc(frame, i + 60);
    });

    if (frame >= S14_END && frame < S15_END) {
      const slot = Math.floor((frame - S14_END) / 18);
      sparkEvents.push({ frame: S14_END + slot * 18, pos: [-14 + ((slot * 11) % 28), 24 + (slot % 3) * 5, 6 + (slot % 4) * 6], count: 22, lifeFrames: 18, speedMult: 0.7 });
    }

    world.sparks.update(frame, sparkEvents);
  }

  return React.createElement(
    React.Fragment,
    null,
    React.createElement("color", { ref: bgRef, attach: "background", args: ["#4b5062"] }),
    React.createElement("fog", { ref: fogRef, attach: "fog", args: ["#806e65", 160 + dustIntensity, 420] }),
    // BRIGHT TWILIGHT DESERT LIGHTING: HemisphereLight >= 1.85, sunset Directional >= 2.2, cool fill >= 1.1
    React.createElement("hemisphereLight", { ref: hemiRef, args: ["#a8c8f0", "#8c7252", 2.05] }),
    React.createElement("directionalLight", {
      ref: sunRef,
      position: [-40, 28, 60],
      intensity: 2.45,
      color: "#ffd2a0",
      castShadow: true,
      "shadow-mapSize-width": 1024,
      "shadow-mapSize-height": 1024,
      "shadow-camera-left": -68,
      "shadow-camera-right": 68,
      "shadow-camera-top": 68,
      "shadow-camera-bottom": -68,
    }),
    React.createElement("directionalLight", { ref: fillRef, position: [42, 32, -52], intensity: 1.25, color: "#9ec5f8" }),
    React.createElement("pointLight", { ref: sirenLightRef, position: [0, 5.2, -46], intensity: 9.5, distance: 28, decay: 1.5, color: "#ff2222" }),
    React.createElement("pointLight", { ref: depotFlareRef, position: [ENEMY_DEPOT_POS.x, 12, ENEMY_DEPOT_POS.z], intensity: 0, distance: 180, decay: 1.1, color: "#ff9f43" }),
    React.createElement("primitive", { object: world.skyDome.mesh }),
    React.createElement("primitive", { object: world.mountains }),
    React.createElement("primitive", { object: world.groundMesh }),
    React.createElement("primitive", { object: world.battlefield.group }),
    React.createElement("primitive", { object: world.bunker }),
    React.createElement("primitive", { object: world.beaconPivot }),
    React.createElement("primitive", { object: world.army.group }),
    React.createElement("primitive", { object: world.gumnam.group }),
    React.createElement("primitive", { object: world.heroCmdr.group }),
    ...world.flags.map(({ f }, i) => React.createElement("primitive", { key: `flg_${i}`, object: f.group })),
    ...world.s400Batteries.map((s, i) => React.createElement("primitive", { key: `s400_${i}`, object: s.group })),
    ...world.indiaTanks.map((t, i) => React.createElement("primitive", { key: `itk_${i}`, object: t.group })),
    ...world.chinaTanks.map((t, i) => React.createElement("primitive", { key: `ctk_${i}`, object: t.group })),
    ...world.usArtillery.map((a, i) => React.createElement("primitive", { key: `uart_${i}`, object: a.tank.group })),
    React.createElement("primitive", { object: world.indiaRadar.group }),
    React.createElement("primitive", { object: world.enemyRadar.group }),
    React.createElement("primitive", { object: world.depotGroup }),
    React.createElement("primitive", { object: world.siloGroup }),
    React.createElement("primitive", { object: world.agni5.group }),
    React.createElement("primitive", { object: world.siloSteam.group }),
    React.createElement("primitive", { object: world.launchShockRing.mesh }),
    React.createElement("primitive", { object: world.depotPlasmaDome.mesh }),
    React.createElement("primitive", { object: world.depotShockRing.mesh }),
    React.createElement("primitive", { object: world.kali.group }),
    React.createElement("primitive", { object: world.sparks.mesh }),
    React.createElement("primitive", { object: world.root })
  );
};
