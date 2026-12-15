// Day11Short · WORLD: Painted 3D Indian Workshop (x = 0) & Evening Outdoor Chai Tapri (x = 200 m).
// Uses cartoon-shorts-kit light/paint/ink shaders + procedural CanvasTextures.
import * as THREE from "three";
import { mountLight, paintedSky, palette, fog, worldMat, type Light } from "../../kit/light";
import { paintMat, inkMat, INK, applySiteLight, type SiteLight } from "../../kit/character/paint";
import {
  BEATS,
  BENCH,
  CRATE,
  CUT_EVENING_TAPRI,
  D_SCALE,
  GAUGE_POS,
  PIN_POS,
  TAPRI_COUNTER,
  TAPRI_X,
} from "./layout";

const INK_DARK = "#111111";

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function brickWallTex(base: string, stripe: string): THREE.Texture {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle brick lines + lower teal workshop dado band
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    ctx.fillRect(0, y, 512, 2);
    const off = (row % 2) * 32;
    for (let col = 0; col < 8; col++) {
      ctx.fillRect((col * 64 + off) % 512, y, 2, 32);
    }
  }
  // Workshop dado paint band on bottom 38%
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 320, 512, 192);
  ctx.fillStyle = INK_DARK;
  ctx.fillRect(0, 316, 512, 6);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function floorTex(bg: string, line: string): THREE.Texture {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = line;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function signTex(title: string, sub: string, bg: string, fg: string): THREE.Texture {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = fg;
  ctx.font = "900 38px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 72);
  ctx.font = "700 26px Arial, sans-serif";
  ctx.fillStyle = "#FFE033";
  ctx.fillText(sub, 256, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function gaugeFaceTex(): THREE.Texture {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FDF7E6";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 12;
  ctx.stroke();
  // Red danger arc
  ctx.strokeStyle = "#E03A24";
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(128, 128, 88, -0.4, 0.9);
  ctx.stroke();
  // Tick marks
  ctx.strokeStyle = INK_DARK;
  ctx.lineWidth = 5;
  for (let i = 0; i <= 10; i++) {
    const a = -2.4 + (i / 10) * 3.3;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
    ctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function addInkedBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  ink: THREE.Material,
  x: number,
  y: number,
  z: number,
  pad = 0.025
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(w + pad, h + pad, d + pad), ink);
  shell.position.copy(mesh.position);
  parent.add(mesh, shell);
  return mesh;
}

export interface Day11World {
  chars: THREE.Group;
  update: (frame: number, cam: THREE.PerspectiveCamera) => {
    keyDir: [number, number, number];
    site: SiteLight;
    shadow: string;
    shadowStrength: number;
    shadowLength: number;
  };
  siteLight: (obj: THREE.Object3D, site: SiteLight) => void;
  dispose: () => void;
}

export function mountDay11World(scene: THREE.Scene, gl: THREE.WebGLRenderer): Day11World {
  const PAL = palette("#F8F1E4", "#4A5A70", "#E89B2D");
  const light: Light = mountLight(scene, gl, PAL, {
    sun: [-0.55, 0.65, 0.52],
    strength: 2.9,
    fill: 0.42,
    warm: "#FFD7A0",
    skyCol: "#8AB6F4",
    groundCol: "#D6C5B0",
  });
  const sky = paintedSky(scene, PAL, light.sunDir, { halo: 1.0 });
  fog(scene, PAL, 24, 150);

  const inkBack = inkMat(INK_DARK, THREE.BackSide);
  const inkFront = inkMat(INK_DARK);
  const workshopSun: [number, number, number] = [-0.55, 0.68, 0.5];
  const tapriSun: [number, number, number] = [-0.65, 0.25, 0.72];

  // =========================================================================
  // PLACE 1: INDIAN WORKSHOP / FACTORY (x = 0)
  // =========================================================================
  const workshop = new THREE.Group();
  scene.add(workshop);

  const floorMat1 = worldMat("#B7B2A8", { map: floorTex("#C8C2B6", "#9D978B") });
  const floor1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat1);
  floor1.rotation.x = -Math.PI / 2;
  floor1.receiveShadow = true;
  workshop.add(floor1);

  const wallMat = worldMat("#EFE3CE", { map: brickWallTex("#EEDEC2", "#2D6A7A") });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 5.2, 0.3), wallMat);
  backWall.position.set(0, 2.6, -2.5);
  backWall.receiveShadow = true;
  workshop.add(backWall);

  // Corrugated tin workshop side wall (left) & open rolling shutter bay (right)
  const tinMat = paintMat({ color: "#557188", shade: [0.55, 0.62, 0.78], light: workshopSun });
  addInkedBox(workshop, 0.28, 5.2, 10, tinMat, inkBack, -4.4, 2.6, 1.5);
  // Roof beams
  const beamMat = paintMat({ color: "#444954", shade: [0.55, 0.58, 0.7], light: workshopSun });
  for (const bz of [-1.2, 1.2]) {
    addInkedBox(workshop, 12, 0.22, 0.22, beamMat, inkBack, 0, 4.4, bz);
  }

  // Painted Workshop Wall Sign ("SHARMA ENGINEERING WORKS")
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.96),
    new THREE.MeshBasicMaterial({ map: signTex("SHARMA ENGG. WORKS", "सावधानी · SAFETY FIRST", "#1F487E", "#FFFFFF") })
  );
  signMesh.position.set(-0.2, 2.75, -2.33);
  workshop.add(signMesh);

  // Hanging Tungsten Workshop Bulbs
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#FFF2B2" });
  for (const bx of [-1.4, 1.3]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 8), inkFront);
    cord.position.set(bx, 3.75, -0.7);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 16, 1, true), beamMat);
    shade.position.set(bx, 3.08, -0.7);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), bulbMat);
    bulb.position.set(bx, 2.98, -0.7);
    workshop.add(cord, shade, bulb);
  }

  // Heavy Steel Workbench / Lathe (exact dimensions from BENCH in layout.ts)
  const benchSteel = paintMat({ color: "#3A5F7D", shade: [0.55, 0.62, 0.78], bright: 0.06, rim: 0.12, light: workshopSun });
  const benchTopMat = paintMat({ color: "#687482", shade: [0.6, 0.65, 0.75], bright: 0.08, light: workshopSun });
  addInkedBox(workshop, BENCH.w, BENCH.h - 0.12, BENCH.d, benchSteel, inkBack, BENCH.at[0], (BENCH.h - 0.12) / 2, BENCH.at[1]);
  addInkedBox(workshop, BENCH.w + 0.08, 0.12, BENCH.d + 0.08, benchTopMat, inkBack, BENCH.at[0], BENCH.h - 0.06, BENCH.at[1]);

  // Machine motor housing + rattling brass pressure gauge + brass release pin
  const motorMat = paintMat({ color: "#2D7A6E", shade: [0.55, 0.65, 0.75], light: workshopSun });
  const brassMat = paintMat({ color: "#E6B43A", shade: [0.75, 0.58, 0.42], bright: 0.1, rim: 0.16, light: workshopSun });
  const machineGroup = new THREE.Group();
  workshop.add(machineGroup);
  addInkedBox(machineGroup, 0.72, 0.46, 0.52, motorMat, inkBack, BENCH.at[0] - 0.15, BENCH.h + 0.23, BENCH.at[1] - 0.1);

  // Pressure Gauge dial at GAUGE_POS
  const gaugeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 24).rotateX(Math.PI / 2), brassMat);
  gaugeRim.position.set(GAUGE_POS[0], GAUGE_POS[1], GAUGE_POS[2] + 0.12);
  const gaugeDial = new THREE.Mesh(
    new THREE.CircleGeometry(0.135, 24),
    new THREE.MeshBasicMaterial({ map: gaugeFaceTex() })
  );
  gaugeDial.position.set(GAUGE_POS[0], GAUGE_POS[1], GAUGE_POS[2] + 0.162);
  const needlePivot = new THREE.Group();
  needlePivot.position.set(GAUGE_POS[0], GAUGE_POS[1], GAUGE_POS[2] + 0.168);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.01), inkFront);
  needle.position.y = 0.04;
  needlePivot.add(needle);
  workshop.add(gaugeRim, gaugeDial, needlePivot);

  // Brass release pin at PIN_POS
  const pinGroup = new THREE.Group();
  pinGroup.position.set(PIN_POS[0], PIN_POS[1], PIN_POS[2]);
  const pinRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16), brassMat);
  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), brassMat);
  pinHead.position.y = 0.08;
  pinGroup.add(pinRod, pinHead);
  workshop.add(pinGroup);

  // Stacked Wooden Crate (exact CRATE bounds from layout.ts)
  const crateMat = paintMat({ color: "#B87E46", shade: [0.7, 0.6, 0.65], light: workshopSun });
  addInkedBox(workshop, CRATE.w, CRATE.h, CRATE.d, crateMat, inkBack, CRATE.at[0], CRATE.h / 2, CRATE.at[1]);
  // Decorative crate slats
  for (const sy of [0.2, 0.56]) {
    addInkedBox(workshop, CRATE.w + 0.03, 0.08, CRATE.d + 0.03, crateMat, inkBack, CRATE.at[0], sy, CRATE.at[1], 0.015);
  }

  // =========================================================================
  // PLACE 2: EVENING OUTDOOR CHAI TAPRI (x = TAPRI_X = 200 m)
  // =========================================================================
  const tapri = new THREE.Group();
  tapri.position.x = TAPRI_X;
  scene.add(tapri);

  const ground2 = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    worldMat("#7D6B5A", { map: floorTex("#867360", "#6A5A4A") })
  );
  ground2.rotation.x = -Math.PI / 2;
  ground2.receiveShadow = true;
  tapri.add(ground2);

  // Compound brick wall & factory gate in background
  const duskWall = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.8, 0.35),
    worldMat("#C99E78", { map: brickWallTex("#CE9F76", "#8B5A3C") })
  );
  duskWall.position.set(0, 1.4, -3.2);
  duskWall.receiveShadow = true;
  tapri.add(duskWall);

  // Chai Tapri Wooden Counter (exact TAPRI_COUNTER bounds relative to TAPRI_X)
  const tapriWood = paintMat({ color: "#9C5B32", shade: [0.68, 0.55, 0.65], light: tapriSun });
  const steelMat = paintMat({ color: "#B5C0CC", shade: [0.6, 0.64, 0.78], bright: 0.12, light: tapriSun });
  addInkedBox(
    tapri,
    TAPRI_COUNTER.w,
    TAPRI_COUNTER.h,
    TAPRI_COUNTER.d,
    tapriWood,
    inkBack,
    TAPRI_COUNTER.at[0] - TAPRI_X,
    TAPRI_COUNTER.h / 2,
    TAPRI_COUNTER.at[1]
  );
  // Tapri awning roof & posts
  const awningMat = paintMat({ color: "#C93B2B", shade: [0.65, 0.5, 0.62], light: tapriSun });
  for (const px of [-0.95, 0.95]) {
    addInkedBox(tapri, 0.09, 2.35, 0.09, tapriWood, inkBack, px, 1.175, TAPRI_COUNTER.at[1] + 0.32);
  }
  addInkedBox(tapri, 2.35, 0.14, 1.25, awningMat, inkBack, 0, 2.38, TAPRI_COUNTER.at[1] + 0.15);

  // Steel Chai Kettle & Kulhad Stack on counter
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.24, 20), steelMat);
  kettle.position.set(0.25, TAPRI_COUNTER.h + 0.12, TAPRI_COUNTER.at[1] + 0.1);
  const tapriSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.52),
    new THREE.MeshBasicMaterial({ map: signTex("BABLU CHAI TAPRI", "गरमा-गरम मसाला चाय", "#7A2018", "#FFF7E0") })
  );
  tapriSign.position.set(0, 2.02, TAPRI_COUNTER.at[1] + 0.38);
  tapri.add(kettle, tapriSign);

  // Warm Glowing Hanging Lantern at Tapri
  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshBasicMaterial({ color: "#FFE27A" }));
  lanternBulb.position.set(-0.65, 2.1, TAPRI_COUNTER.at[1] + 0.52);
  tapri.add(lanternBulb);

  // Stylized Neem Tree silhouette on the right of Tapri
  const trunkMat = paintMat({ color: "#5C3D28", shade: [0.6, 0.52, 0.64], light: tapriSun });
  const leafMat = paintMat({ color: "#3D6E3E", shade: [0.55, 0.58, 0.68], light: tapriSun });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.6, 12), trunkMat);
  trunk.position.set(2.4, 1.3, -1.8);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 14), leafMat);
  canopy.position.set(2.3, 3.0, -1.8);
  tapri.add(trunk, canopy);

  // Characters group (world-space metres; characters inside are in D * D_SCALE)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const isTapri = frame >= CUT_EVENING_TAPRI;

    if (!isTapri) {
      // Workshop afternoon sun + machine vibration
      const fixed = frame >= BEATS.machineFixed;
      const amp = fixed ? 0.002 : frame >= BEATS.wrenchSlam ? 0.025 : 0.012;
      machineGroup.position.x = amp * Math.sin(frame * 1.8);
      machineGroup.position.y = amp * 0.5 * Math.cos(frame * 2.3);
      needlePivot.rotation.z = fixed ? 0.45 : -0.6 + 0.55 * Math.sin(frame * 1.7);
      pinGroup.position.y = PIN_POS[1] - (fixed ? 0.045 : 0);

      PAL.skyTop.set("#4C82C9");
      PAL.horizon.set("#D9E4F0");
      light.sun.color.set("#FFDAA8");
      light.sun.intensity = 2.8;
      light.sky.intensity = 0.45;
      light.move(new THREE.Vector3(...workshopSun));
      light.fit(cam, 36, 10);

      return {
        keyDir: workshopSun,
        site: {
          color: "#FFF4E2",
          ambient: "#B5C3DA",
          lamps: [{ pos: [1.3, 2.9, -0.7], color: "#FFCF70", strength: 0.45, reach: 4.5 }],
        } as SiteLight,
        shadow: "#363D52",
        shadowStrength: 0.38,
        shadowLength: 1.0,
      };
    }

    // Evening Outdoor Chai Tapri dusk atmosphere
    PAL.skyTop.set("#2E4A84");
    PAL.horizon.set("#F4A46A");
    light.sun.color.set("#FFAE62");
    light.sun.intensity = 2.1;
    light.sky.intensity = 0.38;
    light.move(new THREE.Vector3(...tapriSun));
    light.fit(cam, 36, 10);

    return {
      keyDir: tapriSun,
      site: {
        color: "#FFD29D",
        ambient: "#95A4C8",
        lamps: [
          {
            pos: [TAPRI_X - 0.65, 2.1, TAPRI_COUNTER.at[1] + 0.52],
            color: "#FFC258",
            strength: 0.85,
            reach: 4.0,
          },
        ],
      } as SiteLight,
      shadow: "#2A2438",
      shadowStrength: 0.44,
      shadowLength: 1.5,
    };
  };

  return {
    chars,
    update,
    siteLight: applySiteLight,
    dispose: () => {
      sky.geometry.dispose();
    },
  };
}
