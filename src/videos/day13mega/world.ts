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
  createExplosionCluster,
  createInstancedSparkSystem,
  createPlasmaDome,
  createShockwaveRing,
  createSiloSteamRing,
  makeSoftDiscTexture,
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

    // 1. Real Desert Battlefield Texture Bundle + Bright Twilight Desert Sky Dome (NO pitch black, NO searchlight cones!)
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
    for (let x = -24; x <= 24; x += 6) {
      const sb = createSandbagAndWirePost();
      const sz = -25.8;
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

    // 6. REAL S-400 Air Defence Launchers (strip floating AIR DEFENCE card signs so Shot 3 never clips!)
    const s400Batteries = RUSSIA_S400_POSITIONS.map((p) => {
      const s = createS400System();
      s.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.PlaneGeometry) {
          obj.visible = false; // Remove floating "S-400 AIR DEFENCE" billboard sign!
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
      const flash = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 3.6, 12, 1, true).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: "#FFAE42", transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      flash.position.set(0, 2.75, -5.8);
      flash.visible = false;
      tank.group.add(flash);
      return { tank, flash, p };
    });

    // Enemy heavy missile launchers on far ridge (using day7india/day10india real launcher models!)
    for (const [country, lx, lz] of [["pakistan", 16, 66], ["china", 4, 62], ["usa", -18, 66]] as const) {
      const ln = createEnemyHeavyMissileLauncher(country);
      ln.position.set(lx, getDay13GroundHeight(lx, lz), lz);
      ln.rotation.y = Math.PI;
      root.add(ln);
    }

    // Real Tactical Radar Dishes (India + Enemy)
    const indiaRadar = createTacticalRadarDish();
    indiaRadar.group.position.set(INDIA_RADAR_POS.x, 3.55, INDIA_RADAR_POS.z);
    const enemyRadar = createTacticalRadarDish();
    enemyRadar.group.position.set(ENEMY_RADAR_POS.x, getDay13GroundHeight(ENEMY_RADAR_POS.x, ENEMY_RADAR_POS.z), ENEMY_RADAR_POS.z);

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
    const iranRearExplosions = IRAN_PAD_POSITIONS.map((_, i) =>
      createExplosionCluster(root, [10 + i * 3.8, 4.4, 54 + (i % 2) * 3.5], smokeTex, flashTex, 1.35, true)
    );

    // 8. Enemy Ammo Depot Target (4, 4, 68)
    const depotGroup = new THREE.Group();
    const depotIntactMat = new THREE.MeshStandardMaterial({ color: "#686256", roughness: 0.85, metalness: 0.2 });
    const d0 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, 6.0), depotIntactMat); d0.position.set(ENEMY_DEPOT_POS.x - 2.2, ENEMY_DEPOT_POS.y + 2.1, ENEMY_DEPOT_POS.z);
    const d1 = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.4, 5.2), depotIntactMat); d1.position.set(ENEMY_DEPOT_POS.x + 4.4, ENEMY_DEPOT_POS.y + 1.7, ENEMY_DEPOT_POS.z + 1.2);
    depotGroup.add(d0, d1);

    // 9. AGNI-5 Silo + Twin Steel Blast Doors + Realistic 16.4m ICBM + Pressurized Steam
    const siloGroup = new THREE.Group();
    siloGroup.position.set(AGNI5_SILO_POS.x, getDay13GroundHeight(AGNI5_SILO_POS.x, AGNI5_SILO_POS.z), AGNI5_SILO_POS.z);
    const doorMat = new THREE.MeshStandardMaterial({ color: "#3d4650", metalness: 0.65, roughness: 0.44 });
    const siloCollar = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.55, 10.5), concMat); siloCollar.position.y = 0.275;
    const siloPit = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.6, 28), scorchMat); siloPit.position.y = 0.31;
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorL.position.set(-2.22, 0.72, 0);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.6), doorMat); doorR.position.set(2.22, 0.72, 0);
    const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: "#ff9e22" })); strobeL.position.set(-4.6, 1.0, 4.6);
    const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: "#ff9e22" })); strobeR.position.set(4.6, 1.0, 4.6);
    siloGroup.add(siloCollar, siloPit, doorL, doorR, strobeL, strobeR);

    const agni5 = createRealisticAgni5();
    const siloSteam = createSiloSteamRing(steamTex, 18);
    siloSteam.group.position.set(AGNI5_SILO_POS.x, 0.35, AGNI5_SILO_POS.z);
    const launchShockRing = createShockwaveRing(22, "#dce6f0");
    launchShockRing.mesh.position.set(AGNI5_SILO_POS.x, 0.5, AGNI5_SILO_POS.z);

    const depotPlasmaDome = createPlasmaDome();
    depotPlasmaDome.mesh.position.set(ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 0.5, ENEMY_DEPOT_POS.z);
    const depotShockRing = createShockwaveRing(48, "#ffe2b0");
    depotShockRing.mesh.position.set(ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 0.6, ENEMY_DEPOT_POS.z);
    const depotSmoke = createExplosionCluster(root, [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 1.2, ENEMY_DEPOT_POS.z], smokeTex, flashTex, 3.2, true);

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

    // 13. Artillery Tracers (Shot 6) + Embers (Shot 1) + Instanced Spark System
    const tracerGeo = new THREE.BoxGeometry(0.16, 0.16, 2.4);
    const tracerMat = new THREE.MeshBasicMaterial({ color: "#ffae42" });
    const tracers = USA_ARTILLERY_POSITIONS.map(() => { const m = new THREE.Mesh(tracerGeo, tracerMat); m.visible = false; root.add(m); return m; });
    const artyRings = USA_ARTILLERY_POSITIONS.map((p) => { const r = createShockwaveRing(5.5, "#e2d6c4"); r.mesh.position.set(p.x, p.y + 0.5, p.z - 6.5); root.add(r.mesh); return r; });
    const emberGeo = new THREE.OctahedronGeometry(0.08, 0);
    const emberMat = new THREE.MeshBasicMaterial({ color: "#ff8c2b" });
    const embers12 = Array.from({ length: 12 }, (_, i) => {
      const m = new THREE.Mesh(emberGeo, emberMat);
      root.add(m);
      return { m, ox: -16 + seeded(i, 71) * 32, oy: 0.8 + seeded(i, 72) * 4.2, oz: -62 + seeded(i, 73) * 26 };
    });
    const sparks = createInstancedSparkSystem(240);

    return {
      root, skyDome, mountains, battlefield, groundGeo, groundMat, groundMesh, bunker, beaconPivot, army, gumnam, heroCmdr,
      flags, s400Batteries, indiaTanks, chinaTanks, usArtillery, indiaRadar, enemyRadar,
      iranIdleSmoke, iranMissiles, iranRearExplosions, depotGroup, depotIntactMat,
      siloGroup, doorL, doorR, strobeL, strobeR, agni5, siloSteam, launchShockRing,
      depotPlasmaDome, depotShockRing, depotSmoke, kali,
      enemyJets, b2Bombers, iafRafales, wave1Attackers, s400Interceptors, wave2Missiles, tracers, artyRings, embers12, sparks,
      smokeTex, steamTex, flashTex,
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
      world.sparks.dispose(); world.smokeTex.dispose(); world.steamTex.dispose(); world.flashTex.dispose();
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

    // Detailed billboard soldiers face active camera; 1 centered Hero per character shot
    world.army.updateBillboards(camState.position);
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

    // Radars: real tactical dish rotation + enemy radar tilts offline in Shot 10!
    world.indiaRadar.update(timeSec * 1.4);
    if (frame < S9_END + 90) {
      world.enemyRadar.update(timeSec * 1.3);
      world.enemyRadar.group.rotation.z = 0;
    } else {
      world.enemyRadar.group.rotation.z = lerp(0, 0.25, clamp((frame - (S9_END + 90)) / 30, 0, 1));
    }

    world.kali.update(frame, camState.position);

    world.embers12.forEach((e, i) => {
      e.m.visible = frame < S4_END;
      if (!e.m.visible) return;
      e.m.position.set(e.ox + ((frame * 0.04 + i) % 8), ((e.oy + frame * 0.025) % 5.5) + 0.5, e.oz);
    });

    // US armored artillery staggered recoil firing every 18 frames (Shot 6)
    world.usArtillery.forEach(({ tank, flash, p }, i) => {
      const active = frame >= S5_END && frame < S6_END;
      const firePhase = ((frame - S5_END) - i * 4.5 + 1800) % 18;
      const firing = active && firePhase < 5;
      tank.setPose({ gunElevation: 0.24, recoil: firing ? (1 - firePhase / 5) * 0.9 : 0 });
      flash.visible = firing;
      if (firing) flash.scale.setScalar(Math.sin((firePhase / 5) * Math.PI) * 2.2);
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

    // Iran pads smoke + 5 real hypersonic missiles
    world.iranIdleSmoke.forEach(({ m, p, ph }) => {
      const cyc = (frame * 0.012 + ph) % 1;
      m.position.set(p.x, getDay13GroundHeight(p.x, p.z) + 0.6 + cyc * 4.5, p.z);
      m.scale.setScalar(0.8 + cyc * 1.4);
      m.lookAt(...camState.position);
    });
    world.iranMissiles.forEach((rm, i) => {
      const tr = evalIranMissilePos(i, frame);
      rm.wrapper.visible = tr.active;
      if (tr.active) {
        rm.wrapper.position.set(...tr.pos);
        rm.wrapper.lookAt(...tr.next);
        rm.updateOsc(frame, i + 20);
      }
      const rAge = frame - tr.impactFrame;
      world.iranRearExplosions[i].update(rAge, camState.position);
      if (rAge >= 0 && rAge <= 30) sparkEvents.push({ frame: tr.impactFrame, pos: tr.pos, count: 24, lifeFrames: 30, speedMult: 0.9 });
    });

    // AGNI-5 Silo + blast doors + realistic 16.4m ICBM + steam + depot detonation
    const doorU = clamp((frame - S10_END) / 55, 0, 1);
    const slide = doorU * doorU * (3 - 2 * doorU) * 4.5;
    world.doorL.position.x = -2.22 - slide;
    world.doorR.position.x = 2.22 + slide;
    const strobeOn = frame >= S10_END && frame < S12A_END && Math.floor(frame / 6) % 2 === 0;
    world.strobeL.visible = strobeOn; world.strobeR.visible = strobeOn;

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

    world.depotIntactMat.color.set(frame >= S13_IMPACT ? "#1c1c1e" : "#686256");
    world.depotPlasmaDome.update(boomAge);
    world.depotShockRing.update(boomAge, 34);
    world.depotSmoke.update(boomAge, camState.position);
    if (boomAge >= 0 && boomAge <= 34) {
      sparkEvents.push({ frame: S13_IMPACT, pos: [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 2.0, ENEMY_DEPOT_POS.z], count: 160, lifeFrames: 34, speedMult: 1.15 });
    }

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
