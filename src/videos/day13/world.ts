// 3D World builder for Day13KarkhanaShort using strictly locked src/kit/karkhana + src/kit/character
import * as THREE from "three";
import { createKarkhana, type KarkhanaHandle } from "../../kit/karkhana";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { activeActorsForFrame } from "./acting";
import { AT, CUTS, D_SCALE } from "./timeline";

export interface Day13WorldHandle {
  root: THREE.Group;
  karkhana: KarkhanaHandle;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

function makeSmartphoneProp(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.21, 0.024),
    new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.3, metalness: 0.6 })
  );
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.17, 0.008),
    new THREE.MeshBasicMaterial({ color: "#38BDF8" })
  );
  screen.position.z = 0.012;
  g.add(body, screen);
  return g;
}

function makeHammerProp(): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.58, 8),
    new THREE.MeshStandardMaterial({ color: "#B45309", roughness: 0.7 })
  );
  handle.position.y = 0.22;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.1, 0.1),
    new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.35, metalness: 0.75 })
  );
  head.position.y = 0.50;
  g.add(handle, head);
  return g;
}

function buildOtherWorkshopBay(): THREE.Group {
  const g = new THREE.Group();
  g.position.set(AT.FRIEND_SITE[0], 0, AT.FRIEND_SITE[2]);

  // Warm-lit separate construction/carpentry site backdrop for Scene 7 split-screen
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 0.08, 6.5),
    new THREE.MeshStandardMaterial({ color: "#645A4E", roughness: 0.92 })
  );
  floor.position.y = -0.04;
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 3.8, 0.15),
    new THREE.MeshStandardMaterial({ color: "#7C4A33", roughness: 0.88 })
  );
  backWall.position.set(0, 1.9, -2.4);
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.82, 0.8),
    new THREE.MeshStandardMaterial({ color: "#A16207", roughness: 0.75 })
  );
  bench.position.set(0.4, 0.41, -1.3);
  const timber = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.14, 0.22),
    new THREE.MeshStandardMaterial({ color: "#D97706", roughness: 0.8 })
  );
  timber.position.set(0.4, 0.89, -1.3);

  const workLight = new THREE.PointLight("#FDBA74", 6.5, 11, 1.3);
  workLight.position.set(0, 2.8, 0.6);

  g.add(floor, backWall, bench, timber, workLight);
  return g;
}

function buildAngerSteamPuffs(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: "#FCA5A5", transparent: true, opacity: 0.88 });
  const coreMat = new THREE.MeshBasicMaterial({ color: "#EF4444" });
  const puffGeo = new THREE.SphereGeometry(0.11, 10, 8);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(puffGeo, i % 2 === 0 ? mat : coreMat);
    m.userData.idx = i;
    g.add(m);
  }
  return g;
}

export function createDay13World(scene: THREE.Scene): Day13WorldHandle {
  const root = new THREE.Group();
  root.name = "Day13KarkhanaWorld";
  scene.add(root);

  // 1. Strictly Locked 360° Sofa Factory Environment Kit
  const karkhana = createKarkhana({
    includeExterior: true,
    includeOfficeInterior: true,
    lightingMode: "night",
    inkOutlines: true,
  });
  root.add(karkhana.group);

  // 2. Separate Other Workshop Site for Scene 7 Friend Reveal
  const otherSite = buildOtherWorkshopBay();
  root.add(otherSite);

  // 3. Dynamic Character Layer
  const charLayer = new THREE.Group();
  charLayer.name = "Day13Characters";
  root.add(charLayer);

  const steamGroup = buildAngerSteamPuffs();
  steamGroup.visible = false;
  root.add(steamGroup);

  let builtChars: THREE.Group[] = [];

  const clearChars = () => {
    for (const g of builtChars) {
      charLayer.remove(g);
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          if (o.geometry) o.geometry.dispose();
        }
      });
      // Dispose character meshes created by buildCharacter
      for (const child of g.children) {
        if (child instanceof THREE.Group) disposeCharacter(child);
      }
    }
    builtChars = [];
  };

  const update = (frame: number, camPos: [number, number, number]) => {
    clearChars();

    // Slightly warmer flashback atmosphere in Scene 2
    const isFlashback = frame >= CUTS.S2_START && frame < CUTS.S3_START;
    for (const l of karkhana.structure.ledLights) {
      l.color.set(isFlashback ? "#FFE0A3" : "#FFF8E8");
      l.intensity = isFlashback ? 5.6 : 5.2;
    }

    const actors = activeActorsForFrame(frame);
    const keyDir: [number, number, number] = [0.45, 0.8, 0.4];

    for (const act of actors) {
      const wrapper = new THREE.Group();
      wrapper.position.set(act.at[0], act.at[1], act.at[2]);
      wrapper.scale.setScalar(D_SCALE);

      const env: Env = {
        cam: [
          (camPos[0] - act.at[0]) / D_SCALE,
          (camPos[1] - act.at[1]) / D_SCALE,
          (camPos[2] - act.at[2]) / D_SCALE,
        ],
        light: keyDir,
        ground: 0,
        shadowStrength: 0.35,
        shadowLength: 1.0,
      };

      const charGroup = buildCharacter(act.pose, act.cast.style, env);
      wrapper.add(charGroup);

      // Attach smartphone or tool prop cleanly to character hand joint
      const jt = charGroup.userData.joints as { handR: THREE.Vector3; handL: THREE.Vector3 } | undefined;
      if (jt && act.phoneHand) {
        const phone = makeSmartphoneProp();
        const hp = act.phoneHand === "R" ? jt.handR : jt.handL;
        phone.position.copy(hp);
        phone.rotation.set(0.15, act.phoneHand === "R" ? -0.4 : 0.4, 0.25);
        charGroup.add(phone);
      }
      if (jt && act.toolHand === "R") {
        const hammer = makeHammerProp();
        hammer.position.copy(jt.handR);
        hammer.rotation.set(0.2, 0, -0.35);
        charGroup.add(hammer);
      }

      charLayer.add(wrapper);
      builtChars.push(wrapper);
    }

    // Scene 8 anger heat/steam puffs beside Hero's head
    const showSteam = frame >= CUTS.S8_START && frame < CUTS.S8_ZOOM_OUT + 45;
    steamGroup.visible = showSteam;
    if (showSteam) {
      const t = (frame - CUTS.S8_START) / 30;
      for (const child of steamGroup.children) {
        const idx = (child.userData.idx as number) ?? 0;
        const side = idx % 2 === 0 ? -1 : 1;
        const phase = (t * 1.4 + idx * 0.33) % 1;
        child.position.set(
          AT.HERO_WORKSHOP[0] + side * (0.36 + phase * 0.28),
          AT.HERO_WORKSHOP[1] + 1.45 + phase * 0.55,
          AT.HERO_WORKSHOP[2] + 0.05
        );
        child.scale.setScalar((1 - phase * 0.65) * 0.9);
      }
    }
  };

  const dispose = () => {
    clearChars();
    scene.remove(root);
    karkhana.dispose();
  };

  return { root, karkhana, update, dispose };
}
