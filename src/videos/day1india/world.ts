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

export interface Day1WorldHandle {
  root: THREE.Group;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createDay1World(scene: THREE.Scene): Day1WorldHandle {
  const root = new THREE.Group();
  root.name = "Day1IndiaKiFaujWorld";
  scene.add(root);

  // Warm golden-hour directional sunlight + sky hemisphere fill + Scene 5 rim light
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

  // 1. Locked Arid Border Battlefield
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    dustIntensity: 0.45,
    inkOutlines: true,
  });
  root.add(battlefield.group);

  // 2. Massive Enemy Army (China + Pakistan) behind the border fence (z < -13.5)
  const crowdGroup = new THREE.Group();
  crowdGroup.name = "EnemyArmyCrowd";
  root.add(crowdGroup);

  const crowdTemplates: SoldierHandle[] = [
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "rifle", pose: "march", brow: "neutral", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "flag", pose: "wave", brow: "laughing", mouth: "grin" }),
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

  // Dense staggered ranks behind fenceZ(x) = -12.5 - x * 0.14
  for (let row = 0; row < 10; row++) {
    const zBase = -16.8 - row * 2.85;
    const cols = 20 + Math.floor(row * 1.4);
    const spanX = 34 + row * 2.8;
    for (let c = 0; c < cols; c++) {
      const idx = row * 31 + c;
      const x = -spanX * 0.5 + (c / Math.max(1, cols - 1)) * spanX + (seeded(idx, 1) - 0.5) * 1.1;
      const z = zBase + (seeded(idx, 2) - 0.5) * 1.25;
      // Leave small center stage clear for the Scene 3 close-up duo
      if (Math.abs(x) < 2.2 && z > -17.2) continue;
      const y = getBattlefieldGroundHeight(x, z);
      const isChina = x < -0.5 || (row % 2 === 1 && seeded(idx, 3) > 0.42);
      const matIdx = isChina ? (idx % 2 === 0 ? 0 : 1) : (idx % 3 === 0 ? 3 : 2);
      const m = new THREE.Mesh(crowdPlaneGeo, crowdMats[matIdx]);
      const sc = 0.94 + seeded(idx, 4) * 0.12;
      m.position.set(x, y, z);
      m.scale.setScalar(sc);
      crowdGroup.add(m);
    }
  }

  // Dedicated Scene 3 Close-up Laughing & Pointing Pakistan Soldiers
  const pakLaugher = renderSoldier(root, {
    faction: "pakistan",
    loadout: "none",
    pose: "laugh",
    brow: "laughing",
    mouth: "laugh",
    position: [-0.58, getBattlefieldGroundHeight(-0.58, -15.4), -15.4],
  });
  const pakPointer = renderSoldier(root, {
    faction: "pakistan",
    loadout: "rifle",
    pose: "point",
    brow: "laughing",
    mouth: "grin",
    position: [0.62, getBattlefieldGroundHeight(0.62, -15.9), -15.9],
  });

  // 3. Lone Indian Hero Soldier (@indiakifauj)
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

  // 4. Scene 7 Newly Spawned Tagged Indian Soldiers
  const squadHandles: Array<{ handle: SoldierHandle; x: number; y: number; z: number; slot: (typeof SQUAD_SPAWNS)[number] }> = [];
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

  // 5. Indian Battle Tank (enters in Scene 7, holds in Scene 8)
  const tank: TankHandle = createIndianTank({
    unitNumber: "01",
    baNumber: "↑ 04B 21901X",
    showTiranga: true,
    headlightsOn: true,
    position: [6.4, getBattlefieldGroundHeight(6.4, 3.8), 3.8],
    rotationY: 0.78,
    scale: 1.0,
  });
  tank.group.visible = false;
  root.add(tank.group);

  // 6. Scene 4 Stealth Fighter Jets + Guided AGM Missile
  const jets: FighterJetHandle[] = [
    createFighterJet({ unitCode: "J-20A", scale: 0.65, afterburner: 1.35 }),
    createFighterJet({ unitCode: "J-20B", scale: 0.62, afterburner: 1.3 }),
    createFighterJet({ unitCode: "J-20C", scale: 0.62, afterburner: 1.3 }),
  ];
  for (const j of jets) {
    j.group.visible = false;
    root.add(j.group);
  }

  const missile: MissileHandle = createMissile({
    serial: "AGM-88",
    scale: 1.25,
    isFiring: true,
    dropPhase: 1,
    plumeIntensity: 1.35,
  });
  missile.group.visible = false;
  root.add(missile.group);

  // 7. Explosion, Mitti Dust, Persistent Fire & Spawn Poof VFX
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
      dustIntensity: isBlastWindow ? 0.85 : frame >= CUTS.S5_START ? 0.62 : 0.45,
    });

    // Rim light intensity boost during Scene 5 hero push-in
    rimLight.intensity = frame >= CUTS.S5_START && frame < CUTS.S6_START ? 1.85 : 0.6;

    // Billboard crowd slightly toward camera X/Z
    for (const child of crowdGroup.children) {
      child.lookAt(camera.position.x, child.position.y, camera.position.z);
    }

    // Scene 3 Laughing & Pointing Pakistan Soldiers
    const laughPulse = frame >= CUTS.S3_START && frame < CUTS.S4_START;
    pakLaugher.group.lookAt(camera.position.x, pakLaugher.group.position.y, camera.position.z);
    pakPointer.group.lookAt(camera.position.x, pakPointer.group.position.y, camera.position.z);
    if (laughPulse || frame < CUTS.S2_START || frame >= CUTS.S8_START) {
      const laughBounce = laughPulse ? Math.abs(Math.sin(frame * 0.42)) * 0.06 : 0;
      pakLaugher.group.position.y = getBattlefieldGroundHeight(-0.58, -15.4) + laughBounce;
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

    // Lone Indian Hero (@indiakifauj) state across scenes
    hero.group.lookAt(camera.position.x, hero.group.position.y, camera.position.z);
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;
    const blink = periodicBlink(frame, 30, 7);

    if (frame >= CUTS.S6_START && frame < CUTS.S7_START) {
      // Scene 6: Soldier faces viewer, gestures forward, lip-syncs CTA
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
      // Scene 5: Extreme hero push-in with fiery backdrop & proud/angry eyes + lip-sync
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
      // Scene 4: Flinches briefly at impact shock, stands resolute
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
      // Jet nose points along -Z, so looking at (curPos - dir) aligns nose along dir
      lookVec.subVectors(curJetPos, dirVec);
      j.group.lookAt(lookVec);
      j.group.rotateZ(-0.22);
      j.setFlightState({ throttle: 1.0, afterburner: 1.45, canardDeflection: 0.14, time: t });
    }

    // Scene 4 AGM Missile Drop (frames 572..630)
    const missileActive = frame >= 572 && frame < CUTS.S4_IMPACT;
    missile.group.visible = missileActive;
    if (missileActive) {
      const mu = clamp((frame - 572) / (CUTS.S4_IMPACT - 572), 0, 1);
      const startPos = new THREE.Vector3(-4.2, 16.0, -16.2);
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

    // Scene 7 & 8 Indian Battle Tank Rolling In
    if (frame >= 1225) {
      tank.group.visible = true;
      const tu = smooth((frame - 1225) / 145);
      const tx = THREE.MathUtils.lerp(6.8, 2.85, tu);
      const tz = THREE.MathUtils.lerp(4.2, 0.35, tu);
      const ty = getBattlefieldGroundHeight(tx, tz);
      tank.group.position.set(tx, ty, tz);
      tank.group.rotation.y = THREE.MathUtils.lerp(0.95, 0.36, tu);
      tank.setPose({
        trackPhase: tu * 18,
        turretYaw: THREE.MathUtils.lerp(-0.25, -0.32, tu),
        gunElevation: 0.06,
      });
    } else {
      tank.group.visible = false;
    }

    // Update Explosions, Flames, Smoke, Embers & Spawn Dust-Poofs
    fx.update(frame, impactPoint, spawnFxPoints);
  };

  const dispose = () => {
    scene.remove(root);
    crowdPlaneGeo.dispose();
    for (const m of crowdMats) m.dispose();
    fx.dispose();
  };

  return { root, update, dispose };
}
