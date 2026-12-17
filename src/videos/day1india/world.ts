// 3D World builder for Day1IndiaKiFauj using strictly locked src/kit/military modules.
import * as THREE from "three";
import {
  createBattlefield,
  createFighterJet,
  createIndianTank,
  createMissile,
  getBattlefieldGroundHeight,
  periodicBlink,
  renderSoldier,
  talk,
  type FighterJetHandle,
  type MissileHandle,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import { createBattlefieldFx, type BattlefieldFxHandle } from "./fx";
import { CUTS, HERO_POS, IMPACT_POS, SQUAD_SPAWNS } from "./timeline";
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

export interface Day1WorldHandle {
  root: THREE.Group;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createDay1World(scene: THREE.Scene): Day1WorldHandle {
  const root = new THREE.Group();
  root.name = "Day1IndiaKiFaujWorld";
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

  const rimLight = new THREE.DirectionalLight("#FFB74D", 0.55);
  rimLight.position.set(6, 5, -10);
  root.add(rimLight);

  // 1. Locked Arid Border Battlefield (Tiranga stands on Indian side at x=-7.8, z=-9.4)
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    dustIntensity: 0.45,
    inkOutlines: true,
  });
  root.add(battlefield.group);

  // 2. Enemy Side Waving China & Pakistan Flagpoles (ZERO Indian flags on enemy side!)
  const enemyFlagsGroup = new THREE.Group();
  enemyFlagsGroup.name = "EnemyFactionFlagpoles";
  root.add(enemyFlagsGroup);

  const chinaFlagTex = makeEnemyFlagTexture("china");
  const pakFlagTex = makeEnemyFlagTexture("pakistan");
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2D3136", roughness: 0.65, metalness: 0.5 });
  const enemyFlagMeshes: Array<{ mesh: THREE.Mesh; phaseOffset: number }> = [];

  const enemyFlagSpecs: ReadonlyArray<{ kind: "china" | "pakistan"; x: number; z: number }> = [
    { kind: "china", x: -7.5, z: -18.5 },
    { kind: "china", x: -3.2, z: -18.0 },
    { kind: "china", x: -13.5, z: -23.5 },
    { kind: "pakistan", x: 2.3, z: -17.8 },
    { kind: "pakistan", x: 7.4, z: -18.8 },
    { kind: "pakistan", x: 13.0, z: -23.5 },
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

  // 3. Frustum-Trimmed Enemy Army (China left-center, Pakistan center-right) behind fence (z < -13.5)
  const crowdGroup = new THREE.Group();
  crowdGroup.name = "EnemyArmyCrowd";
  root.add(crowdGroup);

  const crowdTemplates: SoldierHandle[] = [
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "flag", pose: "ready", brow: "proud", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "flag", pose: "ready", brow: "laughing", mouth: "grin" }),
  ];

  const crowdPlaneGeo = new THREE.PlaneGeometry(1.6, 2.0);
  crowdPlaneGeo.translate(0, 1.0, 0);
  const crowdMats = crowdTemplates.map(
    (h) =>
      new THREE.MeshBasicMaterial({
        map: h.texture,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
      })
  );

  // Compact frustum-focused enemy ranks (6 rows x 16 cols = ~96 meshes)
  for (let row = 0; row < 6; row++) {
    const zBase = -17.8 - row * 2.7;
    const cols = 15 + Math.floor(row * 1.2);
    const spanX = 24 + row * 2.2;
    for (let c = 0; c < cols; c++) {
      const idx = row * 23 + c;
      const x = -spanX * 0.5 + (c / Math.max(1, cols - 1)) * spanX + (seeded(idx, 1) - 0.5) * 0.9;
      const z = zBase + (seeded(idx, 2) - 0.5) * 0.95;
      if (Math.abs(x) < 2.2 && z > -18.2) continue; // Keep Scene 3 close-up duo clean
      const y = getBattlefieldGroundHeight(x, z);
      const isChina = x < -0.4;
      const matIdx = isChina ? (idx % 5 === 0 ? 1 : 0) : idx % 5 === 0 ? 3 : 2;
      const m = new THREE.Mesh(crowdPlaneGeo, crowdMats[matIdx]);
      const sc = 0.95 + seeded(idx, 4) * 0.1;
      m.position.set(x, y, z);
      m.scale.setScalar(sc);
      crowdGroup.add(m);
    }
  }

  // Dedicated Scene 3 Close-up Laughing & Pointing Pakistan Soldiers (unobstructed past fence)
  const pakLaugher = renderSoldier(root, {
    faction: "pakistan",
    loadout: "none",
    pose: "laugh",
    brow: "laughing",
    mouth: "laugh",
    position: [-0.55, getBattlefieldGroundHeight(-0.55, -16.2), -16.2],
  });
  const pakPointer = renderSoldier(root, {
    faction: "pakistan",
    loadout: "rifle",
    pose: "point",
    brow: "laughing",
    mouth: "grin",
    position: [0.68, getBattlefieldGroundHeight(0.68, -16.5), -16.5],
  });

  // 4. Lone Indian Hero Soldier (@indiakifauj)
  const heroY = getBattlefieldGroundHeight(HERO_POS[0], HERO_POS[1]);
  const hero = renderSoldier(root, {
    faction: "india",
    loadout: "rifle",
    pose: "ready",
    brow: "proud",
    mouth: "closed",
    username: "@indiakifauj",
    position: [HERO_POS[0], heroY, HERO_POS[1]],
  });

  // 5. Scene 7 Newly Spawned Tagged Indian Soldiers (all on clear ground in front of crater)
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

  // 6. Indian Battle Tank (enters in Scene 7, holds full silhouette in Scene 8)
  const tank: TankHandle = createIndianTank({
    unitNumber: "01",
    baNumber: "↑ 04B 21901X",
    showTiranga: true,
    headlightsOn: true,
    position: [5.4, getBattlefieldGroundHeight(5.4, 3.6), 3.6],
    rotationY: 0.72,
    scale: 0.9,
  });
  tank.group.visible = false;
  root.add(tank.group);

  // 7. Stealth Fighter Jets (Scene 4 threat jets + Scene 7-8 upper-sky finale jet)
  const jets: FighterJetHandle[] = [
    createFighterJet({ unitCode: "J-20A", scale: 0.65, afterburner: 1.35 }),
    createFighterJet({ unitCode: "J-20B", scale: 0.62, afterburner: 1.3 }),
    createFighterJet({ unitCode: "J-20C", scale: 0.62, afterburner: 1.3 }),
  ];
  for (const j of jets) {
    j.group.visible = false;
    root.add(j.group);
  }

  const finaleJet: FighterJetHandle = createFighterJet({
    unitCode: "IAF-01",
    scale: 0.62,
    afterburner: 1.4,
  });
  finaleJet.group.visible = false;
  root.add(finaleJet.group);

  const missile: MissileHandle = createMissile({
    serial: "AGM-88",
    scale: 1.25,
    isFiring: true,
    dropPhase: 1,
    plumeIntensity: 1.35,
  });
  missile.group.visible = false;
  root.add(missile.group);

  // 8. Explosion, Mitti Dust, Soft Layered Flames, Smoke & Spawn Poofs
  const fx: BattlefieldFxHandle = createBattlefieldFx();
  root.add(fx.group);

  const impactY = getBattlefieldGroundHeight(IMPACT_POS[0], IMPACT_POS[1]);
  const impactPoint: [number, number, number] = [IMPACT_POS[0], impactY, IMPACT_POS[1]];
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

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / 30;
    const isBlastWindow = frame >= CUTS.S4_IMPACT && frame < CUTS.S5_START;
    battlefield.setAtmosphere({
      windPhase: t * 2.2,
      dustIntensity: isBlastWindow ? 0.85 : frame >= CUTS.S5_START ? 0.56 : 0.45,
    });

    rimLight.intensity = frame >= CUTS.S5_START && frame < CUTS.S6_START ? 1.85 : 0.6;

    // Animate enemy China & Pakistan flagpoles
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

    // Frustum optimization: show distant enemy crowd only in wide/enemy-facing scenes (1, 3, 4a, 8)
    const showEnemyCrowd =
      frame < CUTS.S2_START ||
      (frame >= CUTS.S3_START && frame < CUTS.S4_IMPACT) ||
      frame >= CUTS.S8_START;
    crowdGroup.visible = showEnemyCrowd;
    if (showEnemyCrowd) {
      for (const child of crowdGroup.children) {
        child.lookAt(camera.position.x, child.position.y, camera.position.z);
      }
    }

    // Scene 3 Laughing & Pointing Pakistan Soldiers
    const laughPulse = frame >= CUTS.S3_START && frame < CUTS.S4_START;
    pakLaugher.group.lookAt(camera.position.x, pakLaugher.group.position.y, camera.position.z);
    pakPointer.group.lookAt(camera.position.x, pakPointer.group.position.y, camera.position.z);
    if (laughPulse || frame < CUTS.S2_START || frame >= CUTS.S8_START) {
      const laughBounce = laughPulse ? Math.abs(Math.sin(frame * 0.36)) * 0.045 : 0;
      pakLaugher.group.position.y = getBattlefieldGroundHeight(-0.55, -16.2) + laughBounce;
      pakLaugher.update({
        faction: "pakistan",
        loadout: "none",
        pose: "laugh",
        brow: "laughing",
        mouth: frame % 12 < 6 ? "laugh" : "wide",
        blink: periodicBlink(frame, 30, 13),
        frame,
      });
      pakPointer.update({
        faction: "pakistan",
        loadout: "rifle",
        pose: "point",
        brow: "laughing",
        mouth: frame % 14 < 7 ? "grin" : "laugh",
        blink: periodicBlink(frame, 30, 29),
        frame,
      });
    }

    // Lone Indian Hero (@indiakifauj)
    hero.group.lookAt(camera.position.x, hero.group.position.y, camera.position.z);
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;
    const blink = periodicBlink(frame, 30, 7);

    if (frame >= CUTS.S6_START && frame < CUTS.S7_START) {
      hero.update({
        faction: "india",
        loadout: "none",
        pose: (frame - CUTS.S6_START) % 80 < 48 ? "point" : "wave",
        brow: "proud",
        mouth: talk(rms),
        blink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else if (frame >= CUTS.S5_START && frame < CUTS.S6_START) {
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        brow: frame < 855 ? "proud" : "angry",
        mouth: talk(rms * 0.85),
        blink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else if (frame >= CUTS.S4_START && frame < CUTS.S5_START) {
      const shocked = frame >= CUTS.S4_IMPACT && frame < CUTS.S4_IMPACT + 22;
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        brow: shocked ? "shocked" : "angry",
        mouth: shocked ? "open" : "closed",
        blink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    } else {
      hero.update({
        faction: "india",
        loadout: "rifle",
        pose: "ready",
        brow: "proud",
        mouth: "closed",
        blink,
        frame,
        windPhase: t * 2.2,
        username: "@indiakifauj",
      });
    }

    // Scene 4 Fighter Jets (frames 535..665)
    const jetsActive = frame >= 535 && frame <= 665;
    const jetOffsets: ReadonlyArray<readonly [number, number, number]> = [
      [0, 0, 0],
      [-7.5, 1.4, 5.5],
      [7.8, 1.8, 6.2],
    ];
    for (let i = 0; i < jets.length; i++) {
      const j = jets[i];
      j.group.visible = jetsActive;
      if (!jetsActive) continue;
      const u = (frame - 535) / 130;
      const uPrev = u - 0.015;
      const [ox, oy, oz] = jetOffsets[i];
      const posAt = (p: number, out: THREE.Vector3) =>
        out.set(-14 + p * 30 + ox, 15.5 + Math.sin(p * Math.PI) * 2.2 + oy, -32 + p * 44 + oz);

      posAt(u, curJetPos);
      posAt(uPrev, prevJetPos);
      dirVec.subVectors(curJetPos, prevJetPos).normalize();
      j.group.position.copy(curJetPos);
      lookVec.subVectors(curJetPos, dirVec);
      j.group.lookAt(lookVec);
      j.group.rotateZ(-0.22);
      j.setFlightState({ throttle: 1.0, afterburner: 1.45, canardDeflection: 0.14, time: t });
    }

    // Scene 4 AGM Missile Drop onto IMPACT_POS BEHIND Hero (frames 572..630)
    const missileActive = frame >= 572 && frame < CUTS.S4_IMPACT;
    missile.group.visible = missileActive;
    if (missileActive) {
      const mu = clamp((frame - 572) / (CUTS.S4_IMPACT - 572), 0, 1);
      const startPos = new THREE.Vector3(-4.2, 16.0, -16.8);
      const endPos = new THREE.Vector3(impactPoint[0], impactPoint[1] + 0.3, impactPoint[2]);
      const posAtM = (p: number) =>
        new THREE.Vector3(
          THREE.MathUtils.lerp(startPos.x, endPos.x, p),
          THREE.MathUtils.lerp(startPos.y, endPos.y, Math.pow(p, 1.38)),
          THREE.MathUtils.lerp(startPos.z, endPos.z, p)
        );
      const mCur = posAtM(mu);
      const mPrev = posAtM(Math.max(0, mu - 0.02));
      dirVec.subVectors(mCur, mPrev).normalize();
      missile.group.position.copy(mCur);
      lookVec.subVectors(mCur, dirVec);
      missile.group.lookAt(lookVec);
      missile.setState({ isFiring: true, dropPhase: 1, plumeIntensity: 1.4, plumePhase: frame * 0.45 });
    }

    // Scene 7 & 8 Squad Spawns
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

    // Scene 7 & 8 Indian Battle Tank Rolling In (full silhouette visible inside frame)
    if (frame >= 1225) {
      tank.group.visible = true;
      const tu = smooth((frame - 1225) / 145);
      const tx = THREE.MathUtils.lerp(5.6, 2.25, tu);
      const tz = THREE.MathUtils.lerp(3.8, 0.95, tu);
      const ty = getBattlefieldGroundHeight(tx, tz);
      tank.group.position.set(tx, ty, tz);
      tank.group.rotation.y = THREE.MathUtils.lerp(0.9, 0.42, tu);
      tank.setPose({
        trackPhase: tu * 18,
        turretYaw: THREE.MathUtils.lerp(-0.22, -0.28, tu),
        gunElevation: 0.06,
      });
    } else {
      tank.group.visible = false;
    }

    // Scene 7 & 8 Upper-Sky Fighter Jet Flyover (clearly visible above Tank & Squad!)
    const finaleJetActive = frame >= 1250;
    finaleJet.group.visible = finaleJetActive;
    if (finaleJetActive) {
      const ju = (frame - 1250) / 340;
      const jPos = (p: number, out: THREE.Vector3) =>
        out.set(-6.5 + p * 11.5, 7.6 + Math.sin(p * Math.PI) * 1.1, -9.5 - p * 4.0);
      jPos(ju, curJetPos);
      jPos(ju - 0.02, prevJetPos);
      dirVec.subVectors(curJetPos, prevJetPos).normalize();
      finaleJet.group.position.copy(curJetPos);
      lookVec.subVectors(curJetPos, dirVec);
      finaleJet.group.lookAt(lookVec);
      finaleJet.group.rotateZ(-0.18);
      finaleJet.setFlightState({ throttle: 1.0, afterburner: 1.4, canardDeflection: 0.1, time: t });
    }

    fx.update(frame, impactPoint, spawnFxPoints);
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
    for (const m of crowdMats) m.dispose();
    fx.dispose();
  };

  return { root, update, dispose };
}
