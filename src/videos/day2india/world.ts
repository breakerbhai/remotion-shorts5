// 3D World builder for Day2IndiaKiFauj using strictly locked src/kit/military modules.
import * as THREE from "three";
import {
  createBattlefield,
  createFighterJet,
  createIndianTank,
  getBattlefieldGroundHeight,
  periodicBlink,
  renderSoldier,
  talk,
  type FighterJetHandle,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import { createDay2Fx, type Day2FxHandle } from "./fx";
import {
  CHINA_TAUNT_POS,
  CUTS,
  HERO_POS,
  PAK_TAUNT_POS,
  SQUAD_SPAWNS,
  TANK_REST_POS,
} from "./timeline";
import { VO_RMS } from "./voRms";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function springPop(dt: number): number {
  if (dt <= 0) return 0;
  if (dt >= 14) return 1;
  const u = dt / 14;
  return 1 + Math.sin(u * Math.PI * 1.5) * 0.16 * (1 - u);
}

function makeEnemyFlagTexture(kind: "china" | "pakistan"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d")!;

  const drawStar = (sx: number, sy: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = sy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (kind === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 66, 160);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(66, 0, 190, 160);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(162, 80, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(174, 72, 30, 0, Math.PI * 2);
    ctx.fill();
    drawStar(184, 65, 13, "#FFFFFF");
  } else {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, 256, 160);
    drawStar(48, 44, 22, "#FFDE00");
    for (const [sx, sy] of [
      [84, 22],
      [96, 40],
      [96, 62],
      [82, 80],
    ] as const) {
      drawStar(sx, sy, 8.5, "#FFDE00");
    }
  }
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 156);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Day2WorldHandle {
  root: THREE.Group;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createDay2World(scene: THREE.Scene): Day2WorldHandle {
  const root = new THREE.Group();
  root.name = "Day2IndiaKiFaujWorld";
  scene.add(root);

  const hemi = new THREE.HemisphereLight("#FFF3D6", "#6D5B42", 0.95);
  root.add(hemi);

  const sun = new THREE.DirectionalLight("#FFE7BA", 1.85);
  sun.position.set(16, 24, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  root.add(sun);

  const rimLight = new THREE.DirectionalLight("#FFB74D", 0.6);
  rimLight.position.set(6, 5, -10);
  root.add(rimLight);

  // 1. Locked Arid Border Battlefield (Tiranga stands strictly on India side at x=-7.8, z=-9.4)
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    dustIntensity: 0.45,
    inkOutlines: true,
  });
  root.add(battlefield.group);

  // 2. Enemy Side Waving Pakistan (Left) & China (Right) Flagpoles — ZERO Indian flags on enemy side!
  const enemyFlagsGroup = new THREE.Group();
  enemyFlagsGroup.name = "EnemyFactionFlagpoles";
  root.add(enemyFlagsGroup);

  const chinaFlagTex = makeEnemyFlagTexture("china");
  const pakFlagTex = makeEnemyFlagTexture("pakistan");
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2D3136", roughness: 0.65, metalness: 0.5 });
  const enemyFlagMeshes: Array<{ mesh: THREE.Mesh; phaseOffset: number }> = [];

  const enemyFlagSpecs: ReadonlyArray<{ kind: "china" | "pakistan"; x: number; z: number }> = [
    // Left enemy ranks -> Pakistan flags ONLY
    { kind: "pakistan", x: -4.2, z: -18.8 },
    { kind: "pakistan", x: -1.4, z: -19.2 },
    { kind: "pakistan", x: -8.6, z: -22.2 },
    // Right enemy ranks -> China flags ONLY
    { kind: "china", x: 1.5, z: -19.2 },
    { kind: "china", x: 4.1, z: -18.8 },
    { kind: "china", x: 8.6, z: -22.2 },
  ];

  const poleGeo = new THREE.CylinderGeometry(0.045, 0.065, 5.4, 8);
  const flagGeoTemplate = new THREE.PlaneGeometry(2.1, 1.32, 12, 4);
  flagGeoTemplate.translate(1.05, 0, 0);

  for (let i = 0; i < enemyFlagSpecs.length; i++) {
    const spec = enemyFlagSpecs[i];
    const fy = getBattlefieldGroundHeight(spec.x, spec.z);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(spec.x, fy + 2.7, spec.z);
    enemyFlagsGroup.add(pole);

    const fGeo = flagGeoTemplate.clone();
    const fMat = new THREE.MeshStandardMaterial({
      map: spec.kind === "china" ? chinaFlagTex : pakFlagTex,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const fMesh = new THREE.Mesh(fGeo, fMat);
    fMesh.position.set(spec.x, fy + 4.7, spec.z);
    fMesh.rotation.y = 0.25;
    enemyFlagsGroup.add(fMesh);
    enemyFlagMeshes.push({ mesh: fMesh, phaseOffset: i * 1.1 });
  }

  // 3. Enemy Army Ranks behind fence (Pakistan strictly Left x < -0.4, China strictly Right x > 0.4)
  const enemyCrowdGroup = new THREE.Group();
  enemyCrowdGroup.name = "EnemyArmyCrowd";
  root.add(enemyCrowdGroup);

  const enemyTemplates: SoldierHandle[] = [
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "flag", pose: "ready", brow: "laughing", mouth: "grin" }),
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "flag", pose: "ready", brow: "proud", mouth: "closed" }),
  ];

  const crowdPlaneGeo = new THREE.PlaneGeometry(1.6, 2.0);
  crowdPlaneGeo.translate(0, 1.0, 0);
  const enemyCrowdMats = enemyTemplates.map(
    (h) =>
      new THREE.MeshBasicMaterial({
        map: h.texture,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
      })
  );

  for (let row = 0; row < 5; row++) {
    const zBase = -18.4 - row * 2.5;
    const cols = 14 + row;
    const spanX = 22 + row * 2.0;
    for (let c = 0; c < cols; c++) {
      const idx = row * 23 + c;
      const x = -spanX * 0.5 + (c / Math.max(1, cols - 1)) * spanX + (seeded(idx, 1) - 0.5) * 0.7;
      const z = zBase + (seeded(idx, 2) - 0.5) * 0.7;
      // Keep Scene 1 & Scene 2 close-up foreground lanes unobstructed
      if (z > -18.8 && Math.abs(x - PAK_TAUNT_POS[0]) < 1.8) continue;
      if (z > -18.8 && Math.abs(x - CHINA_TAUNT_POS[0]) < 1.8) continue;
      const y = getBattlefieldGroundHeight(x, z);
      const isPak = x < 0;
      const matIdx = isPak ? (idx % 4 === 0 ? 1 : 0) : idx % 4 === 0 ? 3 : 2;
      const m = new THREE.Mesh(crowdPlaneGeo, enemyCrowdMats[matIdx]);
      const sc = 0.94 + seeded(idx, 4) * 0.1;
      m.position.set(x, y, z);
      m.scale.setScalar(sc);
      enemyCrowdGroup.add(m);
    }
  }

  // Dedicated Scene 1 Laughing Pakistan Taunt Soldier + Wingman with Pakistan Flag
  const pakY = getBattlefieldGroundHeight(PAK_TAUNT_POS[0], PAK_TAUNT_POS[1]);
  const pakTaunt = renderSoldier(root, {
    faction: "pakistan",
    loadout: "none",
    pose: "laugh",
    brow: "laughing",
    mouth: "laugh",
    position: [PAK_TAUNT_POS[0], pakY, PAK_TAUNT_POS[1]],
  });
  const pakWing = renderSoldier(root, {
    faction: "pakistan",
    loadout: "flag",
    pose: "point",
    brow: "laughing",
    mouth: "grin",
    position: [-3.65, getBattlefieldGroundHeight(-3.65, -17.6), -17.6],
  });

  // Dedicated Scene 2 Arrogant China Taunt Soldier + Wingman with China Flag & Shoulder Badge
  const chinaY = getBattlefieldGroundHeight(CHINA_TAUNT_POS[0], CHINA_TAUNT_POS[1]);
  const chinaTaunt = renderSoldier(root, {
    faction: "china",
    loadout: "none",
    pose: "point",
    brow: "laughing",
    mouth: "laugh",
    position: [CHINA_TAUNT_POS[0], chinaY, CHINA_TAUNT_POS[1]],
  });
  const chinaWing = renderSoldier(root, {
    faction: "china",
    loadout: "flag",
    pose: "ready",
    brow: "proud",
    mouth: "grin",
    position: [3.85, getBattlefieldGroundHeight(3.85, -17.6), -17.6],
  });

  // 4. Lone Indian Hero Soldier (@indiakifauj)
  const heroY = getBattlefieldGroundHeight(HERO_POS[0], HERO_POS[1]);
  const hero = renderSoldier(root, {
    faction: "india",
    loadout: "rifle",
    pose: "idle",
    brow: "shocked",
    mouth: "closed",
    username: "@indiakifauj",
    position: [HERO_POS[0], heroY, HERO_POS[1]],
  });

  // 5. Scene 4 Phase A: 11 Main Named Spawned Indian Soldiers on Clear Ground (both sides of Hero)
  const squadHandles: Array<{
    handle: SoldierHandle;
    x: number;
    y: number;
    z: number;
    slot: (typeof SQUAD_SPAWNS)[number];
  }> = [];
  for (const slot of SQUAD_SPAWNS) {
    const sy = getBattlefieldGroundHeight(slot.x, slot.z);
    const h = renderSoldier(root, {
      faction: "india",
      loadout: slot.loadout,
      pose: "ready",
      brow: slot.brow,
      mouth: "closed",
      username: slot.username,
      position: [slot.x, sy, slot.z],
    });
    h.group.visible = false;
    squadHandles.push({ handle: h, x: slot.x, y: sy, z: slot.z, slot });
  }

  // 6. Scene 4 Phase B & Scene 5: Indian Battalion Ranks (standing behind squad for 105-army bird's-eye view)
  const indiaRanksGroup = new THREE.Group();
  indiaRanksGroup.name = "IndiaBattalionRanks";
  root.add(indiaRanksGroup);

  const indiaTemplates: SoldierHandle[] = [
    renderSoldier(new THREE.Group(), { faction: "india", loadout: "rifle", pose: "ready", brow: "proud", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "india", loadout: "flag", pose: "ready", brow: "proud", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "india", loadout: "shield_grenade", pose: "ready", brow: "angry", mouth: "closed" }),
  ];
  const indiaRankMats = indiaTemplates.map(
    (h) =>
      new THREE.MeshBasicMaterial({
        map: h.texture,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
      })
  );

  const indiaRankUnits: Array<{ mesh: THREE.Mesh; spawnFrame: number; baseScale: number }> = [];
  for (let row = 0; row < 4; row++) {
    const zBase = -3.8 - row * 1.9;
    const cols = 12 + row * 2;
    const spanX = 16 + row * 2.5;
    for (let c = 0; c < cols; c++) {
      const idx = row * 19 + c;
      const x = -spanX * 0.5 + (c / Math.max(1, cols - 1)) * spanX + (seeded(idx, 31) - 0.5) * 0.5;
      const z = zBase + (seeded(idx, 32) - 0.5) * 0.45;
      // Leave generous clearance around Tank rest footprint
      if (Math.abs(x - TANK_REST_POS[0]) < 2.3 && Math.abs(z - TANK_REST_POS[1]) < 2.8) continue;
      const y = getBattlefieldGroundHeight(x, z);
      const matIdx = idx % 5 === 0 ? 1 : idx % 3 === 0 ? 2 : 0;
      const m = new THREE.Mesh(crowdPlaneGeo, indiaRankMats[matIdx]);
      const baseScale = 0.94 + seeded(idx, 34) * 0.08;
      m.position.set(x, y, z);
      m.visible = false;
      indiaRanksGroup.add(m);
      indiaRankUnits.push({
        mesh: m,
        spawnFrame: CUTS.S4_PHASE_B + 10 + Math.floor((idx / 58) * 125),
        baseScale,
      });
    }
  }

  // 7. First Heavy Battle Tank (rolls in during Scene 3, full silhouette in Scene 4 & 5)
  const tank: TankHandle = createIndianTank({
    unitNumber: "02",
    baNumber: "↑ 04B 21902X",
    showTiranga: true,
    headlightsOn: true,
    position: [6.4, getBattlefieldGroundHeight(6.4, 0.8), 0.8],
    rotationY: 0.85,
    scale: 0.92,
  });
  tank.group.visible = false;
  root.add(tank.group);

  // 8. Scene 5 Stealth Fighter Jet (`createFighterJet`) flying across upper sky with afterburner & smoke trail
  const finaleJet: FighterJetHandle = createFighterJet({
    unitCode: "IAF-02",
    scale: 0.68,
    afterburner: 1.45,
  });
  finaleJet.group.visible = false;
  root.add(finaleJet.group);

  // 9. Procedural VFX (spawn dust poofs + tank tread dust + Fighter Jet smoke trail)
  const fx: Day2FxHandle = createDay2Fx();
  root.add(fx.group);

  const spawnFxPoints = squadHandles.map((s) => ({
    x: s.x,
    y: s.y,
    z: s.z,
    spawnFrame: s.slot.spawnFrame,
  }));

  const prevJetPos = new THREE.Vector3();
  const curJetPos = new THREE.Vector3();
  const dirVec = new THREE.Vector3();
  const lookVec = new THREE.Vector3();
  const tankDustPos = new THREE.Vector3();

  const jetPathAtFrame = (f: number): THREE.Vector3 | null => {
    if (f < CUTS.S5_START - 20 || f > CUTS.S5_END + 10) return null;
    const ju = clamp((f - (CUTS.S5_START - 20)) / (CUTS.S5_END - CUTS.S5_START + 20), 0, 1);
    return new THREE.Vector3(
      -5.8 + ju * 12.6,
      7.9 + Math.sin(ju * Math.PI) * 1.15,
      -8.5 - ju * 3.8
    );
  };

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / 30;
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;

    battlefield.setAtmosphere({
      windPhase: t * 2.2,
      dustIntensity: frame >= CUTS.S3_TANK ? 0.56 : 0.45,
    });
    rimLight.intensity = frame >= CUTS.S3_PROUD ? 1.25 : 0.65;

    // Animate Enemy Pakistan & China Flagpoles
    for (const ef of enemyFlagMeshes) {
      const posAttr = ef.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const waveZ = Math.sin(vx * 3.1 - t * 4.4 + ef.phaseOffset + vy * 0.8) * 0.14 * (vx / 2.1);
        posAttr.setZ(i, waveZ);
      }
      posAttr.needsUpdate = true;
    }

    // Enemy Army Crowd (visible in Scene 1, Scene 2, and distant background in Scene 5)
    const showEnemyCrowd = frame < CUTS.S3_START || frame >= CUTS.S4_PHASE_B;
    enemyCrowdGroup.visible = showEnemyCrowd;
    if (showEnemyCrowd) {
      for (const child of enemyCrowdGroup.children) {
        child.lookAt(camera.position.x, child.position.y, camera.position.z);
      }
    }

    // Scene 1: Pakistan Taunt Soldier (talking/laughing mockingly toward India)
    pakTaunt.group.lookAt(camera.position.x, pakTaunt.group.position.y, camera.position.z);
    pakWing.group.lookAt(camera.position.x, pakWing.group.position.y, camera.position.z);
    if (frame < CUTS.S2_START + 25) {
      const isLaughBurst = (frame >= 205 && frame < 265) || frame < 15;
      const laughBounce = isLaughBurst ? Math.abs(Math.sin(frame * 0.34)) * 0.04 : 0;
      pakTaunt.group.position.y = pakY + laughBounce;
      pakTaunt.update({
        faction: "pakistan",
        loadout: "none",
        pose: frame % 95 < 52 ? "point" : "laugh",
        brow: "laughing",
        mouth: isLaughBurst ? (frame % 10 < 5 ? "laugh" : "wide") : talk(rms),
        blink: periodicBlink(frame, 30, 11),
        frame,
        windPhase: t * 2.2,
      });
      pakWing.update({
        faction: "pakistan",
        loadout: "flag",
        pose: "laugh",
        brow: "laughing",
        mouth: "grin",
        blink: periodicBlink(frame, 30, 29),
        frame,
        windPhase: t * 2.2,
      });
    }

    // Scene 2: China Taunt Soldier (laughing & gesturing dismissively toward India)
    chinaTaunt.group.lookAt(camera.position.x, chinaTaunt.group.position.y, camera.position.z);
    chinaWing.group.lookAt(camera.position.x, chinaWing.group.position.y, camera.position.z);
    if (frame >= CUTS.S2_START - 20 && frame < CUTS.S3_START + 25) {
      const isChinaLaugh = frame >= 360 && frame < 415;
      const cBounce = isChinaLaugh ? Math.abs(Math.sin(frame * 0.32)) * 0.04 : 0;
      chinaTaunt.group.position.y = chinaY + cBounce;
      chinaTaunt.update({
        faction: "china",
        loadout: "none",
        pose: (frame - CUTS.S2_START) % 90 < 44 ? "laugh" : "point",
        brow: "laughing",
        mouth: isChinaLaugh ? (frame % 10 < 5 ? "laugh" : "wide") : talk(rms),
        blink: periodicBlink(frame, 30, 17),
        frame,
        windPhase: t * 2.2,
      });
      chinaWing.update({
        faction: "china",
        loadout: "flag",
        pose: "ready",
        brow: "proud",
        mouth: "grin",
        blink: periodicBlink(frame, 30, 31),
        frame,
        windPhase: t * 2.2,
      });
    }

    // Indian Hero (@indiakifauj): Emotional -> Proud -> Salute
    hero.group.lookAt(camera.position.x, hero.group.position.y, camera.position.z);
    const heroBlink = periodicBlink(frame, 30, 7);
    if (frame >= CUTS.S3_START && frame < CUTS.S3_PROUD) {
      // Emotional / alone beat ("Mujhe laga tha ki main akela hoon...")
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "idle",
        brow: "shocked",
        mouth: talk(rms),
        lookY: 0.42,
        blink: heroBlink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else if (frame >= CUTS.S3_PROUD && frame < CUTS.S4_START) {
      // Proud & determined ("Lekin aaj mere 105 asli bhai...")
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        brow: "proud",
        mouth: talk(rms),
        lookY: 0,
        blink: heroBlink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else if (frame >= CUTS.S4_START && frame < CUTS.S4_PHASE_B) {
      // Scene 4 Phase A: Crisp Hero Salute ("In sabhi ko dil se salute!")
      hero.update({
        faction: "india",
        loadout: "none",
        pose: "salute",
        brow: "proud",
        mouth: talk(rms),
        blink: heroBlink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else {
      // Scene 4 Phase B & Scene 5 Finale
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        brow: "proud",
        mouth: frame >= CUTS.S5_START ? talk(rms) : "closed",
        blink: heroBlink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    }

    // Scene 3 Tank Unlock & Roll-In -> Scene 5 125mm Cannon Rotation
    let activeTankDust: THREE.Vector3 | null = null;
    if (frame >= CUTS.S3_TANK) {
      tank.group.visible = true;
      const rollU = smooth((frame - CUTS.S3_TANK) / 165);
      const tx = THREE.MathUtils.lerp(6.4, TANK_REST_POS[0], rollU);
      const tz = THREE.MathUtils.lerp(0.8, TANK_REST_POS[1], rollU);
      const ty = getBattlefieldGroundHeight(tx, tz);
      tank.group.position.set(tx, ty, tz);
      tank.group.rotation.y = THREE.MathUtils.lerp(0.85, 0.16, rollU);
      tankDustPos.set(tx, ty, tz);
      activeTankDust = tankDustPos;

      const finaleSweep =
        frame >= CUTS.S5_START
          ? Math.sin(((frame - CUTS.S5_START) / (CUTS.S5_END - CUTS.S5_START)) * Math.PI * 1.4) * 0.16
          : 0;
      tank.setPose({
        trackPhase: rollU * 20,
        turretYaw: THREE.MathUtils.lerp(-0.28, -0.06, rollU) + finaleSweep,
        gunElevation: frame >= CUTS.S5_START ? 0.08 : 0.04,
      });
    } else {
      tank.group.visible = false;
    }

    // Scene 4 Phase A & Scene 5: 11 Tagged Indian Squad Soldiers
    for (let i = 0; i < squadHandles.length; i++) {
      const s = squadHandles[i];
      if (frame < s.slot.spawnFrame) {
        s.handle.group.visible = false;
        continue;
      }
      s.handle.group.visible = true;
      const sc = springPop(frame - s.slot.spawnFrame);
      s.handle.group.scale.setScalar(sc);
      s.handle.group.lookAt(camera.position.x, s.y, camera.position.z);
      s.handle.update({
        faction: "india",
        loadout: s.slot.loadout,
        pose: "ready",
        brow: s.slot.brow,
        mouth: "closed",
        blink: periodicBlink(frame, 30, 17 + i * 11),
        frame,
        windPhase: t * 2.2,
        username: s.slot.username,
      });
    }

    // Scene 4 Phase B & Scene 5: Indian Battalion Ranks behind squad
    for (const u of indiaRankUnits) {
      if (frame < u.spawnFrame) {
        u.mesh.visible = false;
        continue;
      }
      u.mesh.visible = true;
      const pop = springPop(frame - u.spawnFrame);
      u.mesh.scale.setScalar(u.baseScale * pop);
      u.mesh.lookAt(camera.position.x, u.mesh.position.y, camera.position.z);
    }

    // Scene 5 Upper-Sky Stealth Fighter Jet Flyover with Afterburner & Smoke Trail
    const curJ = jetPathAtFrame(frame);
    const prevJ = jetPathAtFrame(frame - 2);
    if (curJ && prevJ && frame >= CUTS.S5_START - 10) {
      finaleJet.group.visible = true;
      curJetPos.copy(curJ);
      prevJetPos.copy(prevJ);
      dirVec.subVectors(curJetPos, prevJetPos).normalize();
      finaleJet.group.position.copy(curJetPos);
      lookVec.subVectors(curJetPos, dirVec);
      finaleJet.group.lookAt(lookVec);
      finaleJet.group.rotateZ(-0.18);
      finaleJet.setFlightState({
        throttle: 1.0,
        afterburner: 1.45,
        canardDeflection: 0.12,
        time: t,
      });
    } else {
      finaleJet.group.visible = false;
    }

    fx.update(frame, spawnFxPoints, jetPathAtFrame, activeTankDust);
  };

  const dispose = () => {
    scene.remove(root);
    crowdPlaneGeo.dispose();
    poleGeo.dispose();
    flagGeoTemplate.dispose();
    chinaFlagTex.dispose();
    pakFlagTex.dispose();
    for (const ef of enemyFlagMeshes) {
      ef.mesh.geometry.dispose();
      (ef.mesh.material as THREE.Material).dispose();
    }
    for (const m of enemyCrowdMats) m.dispose();
    for (const m of indiaRankMats) m.dispose();
    fx.dispose();
  };

  return { root, update, dispose };
}
