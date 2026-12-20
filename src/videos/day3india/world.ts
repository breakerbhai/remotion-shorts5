// 3D World builder for Day3IndiaKiFauj ("10,406 Jawans Military Standoff")
// Strictly uses src/kit/military assets + high-performance InstancedMesh armies + FogExp2.
import * as THREE from "three";
import followersData from "../../data/followers.json";
import {
  createB2Bomber,
  createBattlefieldTextureBundle,
  createIndianTank,
  createMissile,
  createRafaleJet,
  updateB2Bomber,
  updateRafaleJet,
  type MissileHandle,
  type TankHandle,
} from "../../kit/military";
import {
  computeBattlefieldArmyPlan,
  createInstancedArmies,
  getDay3GroundHeight,
  type BattlefieldArmyPlan,
} from "./crowdLayout";
import { createDay3Fx, type Day3FxHandle } from "./fx";
import { CUTS } from "./timeline";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function makeHorizonSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#2B3A4B");   // Upper zenith dusk steel blue
  g.addColorStop(0.32, "#5D6B78");  // Mid sky slate
  g.addColorStop(0.50, "#B89D76");  // Warm dusty haze band
  g.addColorStop(0.56, "#CBB38B");  // Horizon fog match (#CBB38B)
  g.addColorStop(1.0, "#7C6A50");   // Ground nadir bounce
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTirangaTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 300;
  c.height = 200;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FF9933";
  ctx.fillRect(0, 0, 300, 67);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 67, 300, 66);
  ctx.fillStyle = "#138808";
  ctx.fillRect(0, 133, 300, 67);
  ctx.strokeStyle = "#000080";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(150, 100, 24, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(150, 100);
    ctx.lineTo(150 + Math.cos(a) * 23, 100 + Math.sin(a) * 23);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Procedural S-400 Sudarshan Chakra Air Defense TEL Launcher (quad vertical canisters + radar mast).
 */
function createS400Launcher(
  position: [number, number, number],
  rotationY: number,
  scale = 1.0
): { group: THREE.Group; radarDish: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  group.position.set(...position);
  group.rotation.y = rotationY;
  group.scale.setScalar(scale);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const hullMat = new THREE.MeshStandardMaterial({ color: "#3A4222", roughness: 0.78, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#1C1F22", roughness: 0.65, metalness: 0.55 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: "#4A522C", roughness: 0.72, metalness: 0.28 });
  const capMat = new THREE.MeshStandardMaterial({ color: "#B91C1C", roughness: 0.6, metalness: 0.2 });
  mats.push(hullMat, darkMat, tubeMat, capMat);

  const chassisGeo = new THREE.BoxGeometry(2.6, 1.1, 7.6);
  geos.push(chassisGeo);
  const chassis = new THREE.Mesh(chassisGeo, hullMat);
  chassis.position.set(0, 1.05, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const cabGeo = new THREE.BoxGeometry(2.45, 1.35, 2.0);
  geos.push(cabGeo);
  const cab = new THREE.Mesh(cabGeo, hullMat);
  cab.position.set(0, 1.85, -2.5);
  cab.castShadow = true;
  group.add(cab);

  const wheelGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.44, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  geos.push(wheelGeo);
  for (const wz of [-2.7, -0.9, 0.9, 2.7]) {
    for (const wx of [-1.25, 1.25]) {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.position.set(wx, 0.56, wz);
      w.castShadow = true;
      group.add(w);
    }
  }

  // Quad elevated S-400 launch canisters
  const tubeGeo = new THREE.CylinderGeometry(0.32, 0.34, 5.4, 12);
  const capGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.14, 12);
  geos.push(tubeGeo, capGeo);
  const rack = new THREE.Group();
  rack.position.set(0, 2.1, 1.2);
  rack.rotation.x = -0.35; // Elevated ~70 deg launch posture
  group.add(rack);

  for (const [tx, ty] of [
    [-0.72, 0.36],
    [-0.24, 0.36],
    [0.24, 0.36],
    [0.72, 0.36],
  ]) {
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.position.set(tx, ty + 2.2, 0);
    tube.castShadow = true;
    rack.add(tube);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(tx, ty + 4.92, 0);
    rack.add(cap);
  }

  // Rotating 91N6E Acquisition Radar Dish beside the launcher
  const radarDish = new THREE.Group();
  radarDish.position.set(0, 2.9, -1.2);
  group.add(radarDish);

  const mastGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.3, 8);
  const dishGeo = new THREE.BoxGeometry(1.8, 0.95, 0.22);
  geos.push(mastGeo, dishGeo);
  const mast = new THREE.Mesh(mastGeo, darkMat);
  mast.position.y = -0.45;
  const dish = new THREE.Mesh(dishGeo, hullMat);
  dish.position.y = 0.25;
  radarDish.add(mast, dish);

  return {
    group,
    radarDish,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

export interface Day3WorldHandle {
  root: THREE.Group;
  plan: BattlefieldArmyPlan;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

let loggedPlan = false;

export function createDay3World(scene: THREE.Scene): Day3WorldHandle {
  // Dynamically load ALL usernames from src/data/followers.json without truncation or sampling
  const usernames = followersData as string[];
  const plan = computeBattlefieldArmyPlan(usernames);

  if (!loggedPlan) {
    loggedPlan = true;
    console.log(
      `[Day3IndiaKiFauj] Mapped ${plan.totalFollowers} followers (${plan.friendlyRows}x${plan.friendlyCols}) vs ${plan.totalEnemies} opponents | No-Man's-Land=${plan.noMansLandDepth}m | Ground=${plan.groundWidth}x${plan.groundDepth} | minDist=${plan.minFriendlyDistance.toFixed(2)}m`
    );
  }

  const root = new THREE.Group();
  root.name = "Day3StandoffWorld";
  scene.add(root);

  // Exponential horizon fog matched to sky horizon (#CBB38B) for seamless giant terrain blend
  scene.fog = new THREE.FogExp2("#CBB38B", 0.00095);

  // Warm golden-hour directional sunlight on our Indian Army side vs darker cool/crimson rim on Opponent side
  const hemi = new THREE.HemisphereLight("#FFE8C6", "#4B3F2E", 0.92);
  root.add(hemi);

  const goldenSun = new THREE.DirectionalLight("#FFDFAA", 2.25);
  goldenSun.position.set(130, 145, 200);
  goldenSun.castShadow = true;
  goldenSun.shadow.mapSize.set(1024, 1024);
  goldenSun.shadow.camera.near = 10;
  goldenSun.shadow.camera.far = 650;
  goldenSun.shadow.camera.left = -165;
  goldenSun.shadow.camera.right = 165;
  goldenSun.shadow.camera.top = 165;
  goldenSun.shadow.camera.bottom = -165;
  root.add(goldenSun);

  // Cool atmospheric fill + crimson enemy horizon rim light for instant visual separation
  const coolFill = new THREE.DirectionalLight("#7E97B8", 0.65);
  coolFill.position.set(-140, 85, -180);
  root.add(coolFill);

  const crimsonRim = new THREE.DirectionalLight("#DC2626", 2.8);
  crimsonRim.position.set(45, 65, -340);
  crimsonRim.target.position.set(0, 0, -90);
  root.add(crimsonRim, crimsonRim.target);

  // 1. Expanded 540x840+ Ground Plane using locked battlefield PBR textures
  const bfTex = createBattlefieldTextureBundle();
  bfTex.groundMap.repeat.set(28, 42);
  bfTex.groundBump.repeat.set(28, 42);
  bfTex.groundRoughness.repeat.set(28, 42);
  bfTex.groundMap.needsUpdate = true;
  bfTex.groundBump.needsUpdate = true;
  bfTex.groundRoughness.needsUpdate = true;

  const groundGeo = new THREE.PlaneGeometry(plan.groundWidth, plan.groundDepth, 128, 128);
  groundGeo.rotateX(-Math.PI / 2);
  groundGeo.translate(0, 0, plan.groundCenterZ);
  const gPos = groundGeo.getAttribute("position");
  for (let i = 0; i < gPos.count; i++) {
    const px = gPos.getX(i);
    const pz = gPos.getZ(i);
    gPos.setY(i, getDay3GroundHeight(px, pz));
  }
  gPos.needsUpdate = true;
  groundGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    map: bfTex.groundMap,
    bumpMap: bfTex.groundBump,
    bumpScale: 0.08,
    roughnessMap: bfTex.groundRoughness,
    roughness: 0.94,
    metalness: 0.04,
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  root.add(groundMesh);

  // Horizon Sky Dome matching FogExp2 (#CBB38B)
  const skyTex = makeHorizonSkyTexture();
  const skyGeo = new THREE.SphereGeometry(1450, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyMesh);

  // 2. No-Man's-Land Trench Barriers, Anti-Tank Hedgehogs & Blinking Red Warning Beacons (Z = -26..+26)
  const barrierGeo = new THREE.BoxGeometry(4.2, 1.35, 1.1);
  const barrierMat = new THREE.MeshStandardMaterial({ color: "#6E6556", roughness: 0.92, metalness: 0.08 });
  const barrierCoords: Array<[number, number]> = [];
  for (let x = -132; x <= 132; x += 6.0) {
    barrierCoords.push([x, 21.5]);
    barrierCoords.push([x, -23.0]);
  }
  const barrierInst = new THREE.InstancedMesh(barrierGeo, barrierMat, barrierCoords.length);
  barrierInst.receiveShadow = true;
  barrierInst.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < barrierCoords.length; i++) {
    const [bx, bz] = barrierCoords[i];
    dummy.position.set(bx, getDay3GroundHeight(bx, bz) + 0.65, bz);
    dummy.rotation.set(0, ((i % 3) - 1) * 0.06, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    barrierInst.setMatrixAt(i, dummy.matrix);
  }
  barrierInst.instanceMatrix.needsUpdate = true;
  root.add(barrierInst);

  // Border warning beacons spanning No-Man's-Land
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2A2A" });
  const beaconPostMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.65, metalness: 0.55 });
  const beaconPostGeo = new THREE.CylinderGeometry(0.08, 0.11, 2.2, 8);
  const beaconBulbGeo = new THREE.SphereGeometry(0.28, 10, 8);
  const beaconBulbs: THREE.Mesh[] = [];
  for (let x = -120; x <= 120; x += 10) {
    const bz = 20.5;
    const by = getDay3GroundHeight(x, bz);
    const post = new THREE.Mesh(beaconPostGeo, beaconPostMat);
    post.position.set(x, by + 1.1, bz);
    const bulb = new THREE.Mesh(beaconBulbGeo, beaconMat);
    bulb.position.set(x, by + 2.25, bz);
    root.add(post, bulb);
    beaconBulbs.push(bulb);
  }

  // Indian Tiranga Flagstaff anchored prominently at our frontline center-left
  const tirangaTex = makeTirangaTexture();
  const flagPoleGeo = new THREE.CylinderGeometry(0.11, 0.15, 11.5, 10);
  const flagPole = new THREE.Mesh(flagPoleGeo, beaconPostMat);
  const flagBaseY = getDay3GroundHeight(-9.5, 23.2);
  flagPole.position.set(-9.5, flagBaseY + 5.75, 23.2);
  root.add(flagPole);

  const flagClothGeo = new THREE.PlaneGeometry(5.4, 3.4, 16, 6);
  flagClothGeo.translate(2.7, 0, 0);
  const flagClothMat = new THREE.MeshStandardMaterial({ map: tirangaTex, roughness: 0.8, side: THREE.DoubleSide });
  const flagCloth = new THREE.Mesh(flagClothGeo, flagClothMat);
  flagCloth.position.set(-9.5, flagBaseY + 9.6, 23.2);
  root.add(flagCloth);

  // 3. Instanced Armies (10,406 Friendly Followers + 9,000 Opponents)
  const armies = createInstancedArmies(plan);
  root.add(armies.group);

  // 4. Indian Heavy Armor, S-400 Sudarshan Chakra Launchers & BrahMos Pad
  const indiaTanks: TankHandle[] = [];
  for (const [idx, tx] of [-36, -14, 14, 36].entries()) {
    const tz = 18.0;
    const tHandle = createIndianTank({
      unitNumber: `0${idx + 1}`,
      baNumber: `↑ 04B 2190${idx + 1}X`,
      showTiranga: true,
      headlightsOn: true,
      position: [tx, getDay3GroundHeight(tx, tz), tz],
      rotationY: 0,
      scale: 1.3,
    });
    root.add(tHandle.group);
    indiaTanks.push(tHandle);
  }

  const s400Left = createS400Launcher([-24, getDay3GroundHeight(-24, 36), 36], 0.14, 1.35);
  const s400Right = createS400Launcher([24, getDay3GroundHeight(24, 36), 36], -0.14, 1.35);
  root.add(s400Left.group, s400Right.group);

  const brahmosPad = new THREE.Group();
  brahmosPad.position.set(0, getDay3GroundHeight(0, 17.5), 17.5);
  root.add(brahmosPad);
  const brahmosMissile: MissileHandle = createMissile({
    serial: "BRAHMOS-NG",
    isFiring: false,
    position: [0, 2.2, 0],
    rotation: [0.42, 0, 0],
    scale: 2.1,
  });
  brahmosPad.add(brahmosMissile.group);

  // 5. Opponent Heavy Armor & Crimson Beacons across No-Man's-Land
  const enemyTanks: TankHandle[] = [];
  for (const [idx, tx] of [-44, -18, 18, 44].entries()) {
    const tz = -25.0;
    const eTank = createIndianTank({
      unitNumber: `H-${idx + 1}`,
      baNumber: `HOSTILE-${idx + 1}`,
      showTiranga: false,
      camoColors: ["#22262B", "#14171A", "#32373E"],
      headlightsOn: true,
      position: [tx, getDay3GroundHeight(tx, tz), tz],
      rotationY: Math.PI,
      scale: 1.3,
    });
    root.add(eTank.group);
    enemyTanks.push(eTank);
  }

  // 6. Air Power: 3 IAF Rafale Fighter Jets (Scene 2) + B-2 Spirit Stealth Bomber Threat (Scene 3)
  const rafales = [
    createRafaleJet({ scale: 3.2, afterburner: 1.15, tricolorSmoke: true, attachRimLight: true }),
    createRafaleJet({ scale: 2.9, afterburner: 1.1, tricolorSmoke: true, attachRimLight: false }),
    createRafaleJet({ scale: 2.9, afterburner: 1.1, tricolorSmoke: true, attachRimLight: false }),
  ];
  for (const r of rafales) root.add(r);

  const b2Bomber = createB2Bomber({
    scale: 7.5,
    flying: true,
    attachRimLight: true,
    showContrails: true,
  });
  root.add(b2Bomber);

  // 7. Battlefield VFX (No-Man's-Land smoke/dust + Rafale contrails)
  const fx: Day3FxHandle = createDay3Fx();
  root.add(fx.group);

  const rafalePosFns = [
    (f: number): THREE.Vector3 | null => {
      if (f < 210 || f > 540) return null;
      const u = clamp((f - 210) / 310, 0, 1);
      return new THREE.Vector3(lerp(-18, 22, u), 28 + Math.sin(u * Math.PI) * 18, lerp(210, -85, u));
    },
    (f: number): THREE.Vector3 | null => {
      if (f < 225 || f > 540) return null;
      const u = clamp((f - 225) / 300, 0, 1);
      return new THREE.Vector3(lerp(-34, 6, u), 24 + Math.sin(u * Math.PI) * 16, lerp(225, -75, u));
    },
    (f: number): THREE.Vector3 | null => {
      if (f < 225 || f > 540) return null;
      const u = clamp((f - 225) / 300, 0, 1);
      return new THREE.Vector3(lerp(-2, 38, u), 24 + Math.sin(u * Math.PI) * 16, lerp(225, -75, u));
    },
  ];

  const jetLookVec = new THREE.Vector3();

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / 30;

    // Update 19,406 soldiers + dynamic LOD front-row nameplates
    armies.update(camera, frame);

    // Blinking border alert beacons (most intense in Scene 1 & Scene 3 B-2 threat)
    const alertActive = frame < CUTS.S2_START || (frame >= CUTS.S3_START && frame < CUTS.S4_START);
    const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.52));
    beaconMat.color.setRGB(alertActive ? 1.0 * pulse : 0.45, 0.08, 0.08);
    for (const b of beaconBulbs) {
      b.scale.setScalar(alertActive ? 0.9 + pulse * 0.45 : 0.8);
    }

    // Waving Tiranga flag
    const fPos = flagCloth.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < fPos.count; i++) {
      const vx = fPos.getX(i);
      const vy = fPos.getY(i);
      fPos.setZ(i, Math.sin(vx * 1.4 - t * 4.5 + vy * 0.5) * 0.35 * (vx / 5.4));
    }
    fPos.needsUpdate = true;

    // Indian Armor subtle scan + S-400 radar rotation
    for (let i = 0; i < indiaTanks.length; i++) {
      indiaTanks[i].setPose({
        trackPhase: 0,
        turretYaw: Math.sin(t * 0.4 + i) * 0.08,
        gunElevation: 0.06,
      });
    }
    s400Left.radarDish.rotation.y = t * 1.6;
    s400Right.radarDish.rotation.y = -t * 1.6;

    // Enemy tanks menacing barrel elevation
    for (let i = 0; i < enemyTanks.length; i++) {
      enemyTanks[i].setPose({
        trackPhase: 0,
        turretYaw: Math.sin(t * 0.35 + i * 1.3) * 0.06,
        gunElevation: 0.05,
      });
    }

    // Rafale 3-ship flyover in Scene 2 (frames 210..540)
    for (let j = 0; j < rafales.length; j++) {
      const jet = rafales[j];
      const cur = rafalePosFns[j](frame);
      const prev = rafalePosFns[j](frame - 2);
      if (cur && prev) {
        jet.visible = true;
        jet.position.copy(cur);
        const dir = cur.clone().sub(prev).normalize();
        jetLookVec.copy(cur).sub(dir);
        jet.lookAt(jetLookVec);
        updateRafaleJet(jet, t, {
          afterburner: 1.2,
          tricolorSmoke: true,
          bank: Math.sin(t * 1.2 + j) * 0.08,
        });
      } else {
        jet.visible = false;
      }
    }

    // B-2 Spirit Stealth Bomber cruising high over opponent horizon in Scene 3 (frames 560..955)
    if (frame >= 560 && frame <= 955) {
      const u = smooth((frame - 560) / 395);
      b2Bomber.visible = true;
      b2Bomber.position.set(lerp(-145, 145, u), 88 + Math.sin(u * Math.PI) * 18, lerp(-95, -55, u));
      b2Bomber.rotation.set(0.05, -Math.PI * 0.56, -0.09);
      updateB2Bomber(b2Bomber, t, { flying: true, bank: -0.06, pitch: 0.04 });
    } else {
      b2Bomber.visible = false;
    }

    fx.update(frame, rafalePosFns);
  };

  const dispose = () => {
    scene.remove(root);
    scene.fog = null;
    groundGeo.dispose();
    groundMat.dispose();
    skyGeo.dispose();
    skyMat.dispose();
    skyTex.dispose();
    barrierGeo.dispose();
    barrierMat.dispose();
    beaconPostGeo.dispose();
    beaconBulbGeo.dispose();
    beaconPostMat.dispose();
    beaconMat.dispose();
    flagPoleGeo.dispose();
    flagClothGeo.dispose();
    flagClothMat.dispose();
    tirangaTex.dispose();
    s400Left.dispose();
    s400Right.dispose();
    armies.dispose();
    fx.dispose();
  };

  return { root, plan, update, dispose };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
