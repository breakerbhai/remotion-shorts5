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
    new THREE.BoxGeometry(0.18, 0.34, 0.04),
    new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.25, metalness: 0.65 })
  );
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.28, 0.012),
    new THREE.MeshBasicMaterial({ color: "#38BDF8" })
  );
  screen.position.z = 0.02;
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.35, 0.012),
    new THREE.MeshBasicMaterial({ color: "#111111" })
  );
  bezel.position.z = -0.018;
  g.add(body, screen, bezel);
  return g;
}

function makeHammerProp(): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.042, 0.62, 8),
    new THREE.MeshStandardMaterial({ color: "#B45309", roughness: 0.7 })
  );
  handle.position.y = 0.24;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.11),
    new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.35, metalness: 0.75 })
  );
  head.position.y = 0.54;
  g.add(handle, head);
  return g;
}

function buildOtherWorkshopBay(): THREE.Group {
  const g = new THREE.Group();
  g.position.set(AT.FRIEND_SITE[0], 0, AT.FRIEND_SITE[2]);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.08, 7.0),
    new THREE.MeshStandardMaterial({ color: "#574E44", roughness: 0.92 })
  );
  floor.position.y = -0.04;

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 4.2, 0.15),
    new THREE.MeshStandardMaterial({ color: "#7C4A33", roughness: 0.88 })
  );
  backWall.position.set(0, 2.1, -2.1);

  // Pegboard tool wall behind Friend
  const pegboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.35, 0.06),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 })
  );
  pegboard.position.set(0.1, 1.75, -1.98);

  // Hanging wrenches & hand saw on pegboard
  const toolSteel = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.35, metalness: 0.8 });
  for (const tx of [-0.65, -0.35, -0.05, 0.28]) {
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.03), toolSteel);
    wrench.position.set(tx, 1.82, -1.93);
    g.add(wrench);
  }
  const sawBlade = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 0.02), toolSteel);
  sawBlade.position.set(0.68, 1.82, -1.93);
  sawBlade.rotation.z = 0.18;

  // Timber workbench + bright orange toolbox + paint bucket
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.85, 0.85),
    new THREE.MeshStandardMaterial({ color: "#A16207", roughness: 0.75 })
  );
  bench.position.set(0.2, 0.425, -1.45);
  const toolbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.28, 0.32),
    new THREE.MeshStandardMaterial({ color: "#EA580C", roughness: 0.45 })
  );
  toolbox.position.set(-0.65, 0.99, -1.42);
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: "#2563EB", roughness: 0.5 })
  );
  bucket.position.set(0.75, 1.03, -1.42);
  const timber = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.16, 0.24),
    new THREE.MeshStandardMaterial({ color: "#D97706", roughness: 0.8 })
  );
  timber.position.set(0.1, 0.93, -1.45);

  const workLight = new THREE.PointLight("#FDBA74", 7.2, 12, 1.3);
  workLight.position.set(0, 3.0, 0.8);

  g.add(floor, backWall, pegboard, sawBlade, bench, toolbox, bucket, timber, workLight);
  return g;
}

function makeAngerVeinTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;

  const drawArcCorner = (cx: number, cy: number, startAng: number, endAng: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 26, startAng, endAng);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#111111";
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#EF4444";
    ctx.stroke();
  };

  // Stylized 4-quadrant anime anger cross-vein icon (💢)
  drawArcCorner(26, 26, 0, Math.PI * 0.5);
  drawArcCorner(102, 26, Math.PI * 0.5, Math.PI);
  drawArcCorner(102, 102, Math.PI, Math.PI * 1.5);
  drawArcCorner(26, 102, Math.PI * 1.5, Math.PI * 2);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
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

  // Identify front wooden sofa frames in workshop props so Scene 10 CTA pills stay unobstructed
  const frontWoodenFrames = karkhana.props.group.children.filter(
    (c) => c instanceof THREE.Group && c.position.z > 1.4 && c.position.z < 2.6 && Math.abs(c.position.x) < 2.2
  );

  // 2. Separate Other Workshop Site for Scene 7 Friend Reveal
  const otherSite = buildOtherWorkshopBay();
  root.add(otherSite);

  // 3. Dynamic Character Layer
  const charLayer = new THREE.Group();
  charLayer.name = "Day13Characters";
  root.add(charLayer);

  // Stylized anime anger vein icon (💢) for Scene 8
  const angerTex = makeAngerVeinTexture();
  const angerMat = new THREE.SpriteMaterial({ map: angerTex, transparent: true, depthWrite: false });
  const angerSprite = new THREE.Sprite(angerMat);
  angerSprite.visible = false;
  root.add(angerSprite);

  let builtChars: THREE.Group[] = [];

  const clearChars = () => {
    for (const g of builtChars) {
      charLayer.remove(g);
      g.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry) o.geometry.dispose();
      });
      for (const child of g.children) {
        if (child instanceof THREE.Group) disposeCharacter(child);
      }
    }
    builtChars = [];
  };

  const update = (frame: number, camPos: [number, number, number]) => {
    clearChars();

    // Hide foreground wooden frames during Scene 10 outro so bottom CTA buttons are clean
    const hideFrontFrames = frame >= CUTS.S10_START;
    for (const wf of frontWoodenFrames) {
      wf.visible = !hideFrontFrames;
    }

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

      const jt = charGroup.userData.joints as { handR: THREE.Vector3; handL: THREE.Vector3 } | undefined;
      if (jt && act.phoneHand) {
        const phone = makeSmartphoneProp();
        const hp = act.phoneHand === "R" ? jt.handR : jt.handL;
        phone.position.copy(hp);
        phone.position.y += 0.06;
        phone.rotation.set(0.12, act.phoneHand === "R" ? -0.3 : 0.3, act.phoneHand === "R" ? 0.22 : -0.22);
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

    // Scene 8 stylized anger cross-vein emblem cleanly offset above/outside Hero's right temple
    const showAnger = frame >= CUTS.S8_START && frame < CUTS.S8_ZOOM_OUT + 35;
    angerSprite.visible = showAnger;
    if (showAnger) {
      const pulse = 0.28 + Math.abs(Math.sin((frame - CUTS.S8_START) * 0.26)) * 0.06;
      angerSprite.position.set(AT.HERO_WORKSHOP[0] + 0.34, AT.HERO_WORKSHOP[1] + 1.82, AT.HERO_WORKSHOP[2] + 0.12);
      angerSprite.scale.set(pulse, pulse, 1);
    }
  };

  const dispose = () => {
    clearChars();
    scene.remove(root);
    angerTex.dispose();
    angerMat.dispose();
    karkhana.dispose();
  };

  return { root, karkhana, update, dispose };
}
