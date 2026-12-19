// 3D Procedural World for Day14ViewsShort: Set A (Studio Stage), Set B (Bedroom), Set C (Sofa Factory)
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { activeActorsForFrame } from "./acting";
import { CUTS, D_SCALE, SET_ORIGIN } from "./timeline";

export interface Day14WorldHandle {
  root: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

const INK_COLOR = "#111111";

function addInkOutline(mesh: THREE.Mesh, thickness = 0.03): THREE.Mesh {
  const geo = mesh.geometry.clone();
  const mat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });
  const outline = new THREE.Mesh(geo, mat);
  outline.scale.setScalar(1 + thickness);
  mesh.add(outline);
  return outline;
}

function makeConcreteTexture(baseHex: string, speckDark: string, speckLight: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  let s = 1337;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = rnd() > 0.5 ? speckDark : speckLight;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 4, 2 + rnd() * 4);
  }
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeBrickPlasterTexture(baseHex: string, mortarHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = mortarHex;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.35;
  const bh = 42;
  const bw = 96;
  for (let row = 0; row * bh < 512; row++) {
    const y = row * bh;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const off = (row % 2) * (bw / 2);
    for (let x = off; x < 512; x += bw) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + bh);
      ctx.stroke();
    }
  }
  let s = 4242;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "#000000" : "#ffffff";
    ctx.globalAlpha = 0.05;
    ctx.fillRect(rnd() * 512, rnd() * 512, 3, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1.5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeStudioBackdropTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(256, 210, 20, 256, 256, 360);
  grad.addColorStop(0, "#334155");
  grad.addColorStop(0.55, "#1E293B");
  grad.addColorStop(1, "#0B1120");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle halftone dots
  ctx.fillStyle = "#38BDF8";
  ctx.globalAlpha = 0.08;
  for (let y = 16; y < 512; y += 24) {
    for (let x = 16; x < 512; x += 24) {
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSocialBadgeTexture(kind: "ig" | "yt"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  if (kind === "ig") {
    const g = ctx.createLinearGradient(24, 232, 232, 24);
    g.addColorStop(0, "#F59E0B");
    g.addColorStop(0.5, "#EC4899");
    g.addColorStop(1, "#7C3AED");
    rr(24, 24, 208, 208, 52);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 14;
    rr(64, 64, 128, 128, 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 128, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(166, 90, 9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    rr(18, 44, 220, 168, 42);
    ctx.fillStyle = "#EF4444";
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(104, 88);
    ctx.lineTo(172, 128);
    ctx.lineTo(104, 168);
    ctx.closePath();
    ctx.fill();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makePhoneScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 224;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 128, 224);
  const g = ctx.createLinearGradient(0, 0, 0, 224);
  g.addColorStop(0, "#38BDF8");
  g.addColorStop(1, "#0284C7");
  ctx.fillStyle = g;
  ctx.fillRect(8, 16, 112, 192);
  // Mini viral spike bar graph + green arrow
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(18, 30, 92, 18);
  ctx.fillStyle = "#22C55E";
  ctx.fillRect(22, 130, 16, 54);
  ctx.fillRect(46, 108, 16, 76);
  ctx.fillRect(70, 82, 16, 102);
  ctx.fillRect(94, 58, 16, 126);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface WallClockHandle {
  group: THREE.Group;
  setHours: (hourFloat: number) => void;
  dispose: () => void;
}

function makeWallClock(radius = 0.42): WallClockHandle {
  const group = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.045, radius + 0.045, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.5 })
  );
  rim.rotation.x = Math.PI / 2;

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 28),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  face.position.z = 0.035;
  group.add(rim, face);

  let lastDrawn = -999;
  const setHours = (hourFloat: number) => {
    const quantized = Math.round(hourFloat * 60) / 60;
    if (Math.abs(quantized - lastDrawn) < 0.01) return;
    lastDrawn = quantized;

    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();

    // Hour tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r1 = i % 3 === 0 ? 86 : 96;
      const r2 = 108;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
      ctx.lineWidth = i % 3 === 0 ? 7 : 4;
      ctx.strokeStyle = INK_COLOR;
      ctx.stroke();
    }

    // Hour hand
    const hAng = ((quantized % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(hAng) * 58, 128 + Math.sin(hAng) * 58);
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();

    // Minute hand
    const mins = (quantized % 1) * 60;
    const mAng = (mins / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(mAng) * 86, 128 + Math.sin(mAng) * 86);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#EF4444";
    ctx.stroke();

    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(128, 128, 9, 0, Math.PI * 2);
    ctx.fill();

    tex.needsUpdate = true;
  };

  setHours(1.0);
  return {
    group,
    setHours,
    dispose: () => {
      tex.dispose();
    },
  };
}

function makeSmartphoneProp(screenTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.38, 0.04),
    new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.25, metalness: 0.6 })
  );
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.31),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.z = 0.022;
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.4, 0.025),
    new THREE.MeshBasicMaterial({ color: INK_COLOR })
  );
  bezel.position.z = -0.012;
  g.add(body, screen, bezel);
  return g;
}

function makeMalletProp(): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.56, 8),
    new THREE.MeshStandardMaterial({ color: "#B45309", roughness: 0.7 })
  );
  handle.position.y = 0.22;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.12),
    new THREE.MeshStandardMaterial({ color: "#8C6239", roughness: 0.6 })
  );
  head.position.y = 0.5;
  addInkOutline(head, 0.06);
  g.add(handle, head);
  return g;
}

function makeSweatTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.beginPath();
  ctx.moveTo(32, 8);
  ctx.bezierCurveTo(56, 44, 56, 84, 32, 86);
  ctx.bezierCurveTo(8, 84, 8, 44, 32, 8);
  ctx.fillStyle = "#7DD3FC";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK_COLOR;
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeMoteTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeHeldCushionProp(): THREE.Group {
  const g = new THREE.Group();
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.72 / D_SCALE, 0.18 / D_SCALE, 0.56 / D_SCALE),
    new THREE.MeshStandardMaterial({ color: "#E6C97A", roughness: 0.88 })
  );
  addInkOutline(cushion, 0.03);
  g.add(cushion);
  return g;
}

export function createDay14World(scene: THREE.Scene): Day14WorldHandle {
  const root = new THREE.Group();
  root.name = "Day14ViewsWorld";
  scene.add(root);

  const disposables: { dispose: () => void }[] = [];

  // Shared global ambient + directional lights (modulated per scene)
  const ambientLight = new THREE.AmbientLight("#ffffff", 0.75);
  const keyLight = new THREE.DirectionalLight("#fff8ed", 1.35);
  keyLight.position.set(3.5, 6.0, 5.0);
  const rimLight = new THREE.DirectionalLight("#bae6fd", 0.55);
  rimLight.position.set(-4.0, 4.0, -3.5);
  root.add(ambientLight, keyLight, rimLight);

  // =========================================================
  // SET A: STUDIO STAGE (x = 0)
  // =========================================================
  const setA = new THREE.Group();
  setA.position.set(...SET_ORIGIN.STUDIO);
  root.add(setA);

  const studioBgTex = makeStudioBackdropTexture();
  disposables.push(studioBgTex);
  const studioWall = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ map: studioBgTex })
  );
  studioWall.position.set(0, 3.2, -3.8);
  setA.add(studioWall);

  const stageFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.0, 0.2, 36),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.75 })
  );
  stageFloor.position.set(0, -0.1, 0);
  const stageRimMat = new THREE.MeshBasicMaterial({ color: "#38BDF8" });
  const stageRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.82, 0.05, 8, 48),
    stageRimMat
  );
  stageRim.rotation.x = Math.PI / 2;
  stageRim.position.y = 0.01;

  // Rotating subtle studio light halo rings behind hero
  const studioHalo = new THREE.Mesh(
    new THREE.RingGeometry(1.65, 1.82, 40),
    new THREE.MeshBasicMaterial({ color: "#38BDF8", transparent: true, opacity: 0.16, side: THREE.DoubleSide })
  );
  studioHalo.position.set(0, 1.85, -3.1);
  setA.add(stageFloor, stageRim, studioHalo);

  // Floating Instagram & YouTube 2D canvas icon badges behind character at z = -2.2
  const igTex = makeSocialBadgeTexture("ig");
  const ytTex = makeSocialBadgeTexture("yt");
  disposables.push(igTex, ytTex);

  const igBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: igTex, transparent: true })
  );
  igBadge.position.set(-1.15, 2.05, -2.2);

  const ytBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.MeshBasicMaterial({ map: ytTex, transparent: true })
  );
  ytBadge.position.set(1.15, 2.15, -2.2);
  setA.add(igBadge, ytBadge);

  // Confetti burst particles for Scene 2 jump
  const confettiGroup = new THREE.Group();
  const confettiColors = ["#22C55E", "#F59E0B", "#EC4899", "#38BDF8", "#FACC15"];
  const confettiGeo = new THREE.PlaneGeometry(0.11, 0.065);
  disposables.push(confettiGeo);
  interface ConfettiPiece {
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    spin: number;
  }
  const confettiPieces: ConfettiPiece[] = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const speed = 1.4 + (i % 5) * 0.42;
    const mat = new THREE.MeshBasicMaterial({
      color: confettiColors[i % confettiColors.length],
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(confettiGeo, mat);
    confettiGroup.add(m);
    confettiPieces.push({
      mesh: m,
      vx: Math.cos(a) * speed,
      vy: 1.8 + (i % 4) * 0.55,
      vz: Math.sin(a) * 0.6,
      spin: ((i % 2 === 0 ? 1 : -1) * (4 + (i % 5))) * 0.08,
    });
  }
  confettiGroup.visible = false;
  setA.add(confettiGroup);

  // =========================================================
  // SET B: BEDROOM (x = +28)
  // =========================================================
  const setB = new THREE.Group();
  setB.position.set(...SET_ORIGIN.BEDROOM);
  root.add(setB);

  const plasterTex = makeConcreteTexture("#D6CFC7", "#B8AEA2", "#EAE4DC");
  const woodFloorTex = makeConcreteTexture("#8C6239", "#6B4423", "#A67B51");
  disposables.push(plasterTex, woodFloorTex);

  const bedFloor = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.1, 10),
    new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.85 })
  );
  bedFloor.position.set(0, -0.05, 0);

  const bedBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(10, 5.2, 0.16),
    new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.92 })
  );
  bedBackWall.position.set(0, 2.55, -2.0);

  const bedLeftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 5.2, 8),
    new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.92 })
  );
  bedLeftWall.position.set(-2.6, 2.55, 0.8);

  // Baseboard ink line
  const baseboard = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.16, 0.2),
    new THREE.MeshStandardMaterial({ color: "#5C3D24", roughness: 0.8 })
  );
  baseboard.position.set(0, 0.08, -1.94);

  // Window on left plaster wall for morning sunlight
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.35, 1.4),
    new THREE.MeshStandardMaterial({ color: "#4B3222", roughness: 0.7 })
  );
  windowFrame.position.set(-2.5, 2.1, -0.4);
  const windowPaneMat = new THREE.MeshBasicMaterial({ color: "#0F172A" });
  const windowPane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.15), windowPaneMat);
  windowPane.rotation.y = Math.PI / 2;
  windowPane.position.set(-2.44, 2.1, -0.4);

  // Wooden Bed
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0, -0.35);
  const bedFrameMat = new THREE.MeshStandardMaterial({ color: "#7C4A27", roughness: 0.75 });
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.28, 0.14), bedFrameMat);
  headboard.position.set(0, 0.64, -1.05);
  addInkOutline(headboard, 0.03);

  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 2.2), bedFrameMat);
  bedBase.position.set(0, 0.21, 0);
  addInkOutline(bedBase, 0.025);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.24, 2.08),
    new THREE.MeshStandardMaterial({ color: "#F1F5F9", roughness: 0.85 })
  );
  mattress.position.set(0, 0.52, 0.02);
  addInkOutline(mattress, 0.025);

  const quilt = new THREE.Mesh(
    new THREE.BoxGeometry(1.76, 0.26, 1.3),
    new THREE.MeshStandardMaterial({ color: "#3B82F6", roughness: 0.88 })
  );
  quilt.position.set(0, 0.58, 0.45);
  addInkOutline(quilt, 0.025);

  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.22, 0.48),
    new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.8 })
  );
  pillow.position.set(0, 0.72, -0.72);
  pillow.rotation.x = 0.25;
  addInkOutline(pillow, 0.04);

  bedGroup.add(headboard, bedBase, mattress, quilt, pillow);

  // Nightstand + Bedroom Clock (1:00 AM -> 7:00 AM)
  const nightstand = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.64, 0.56),
    bedFrameMat
  );
  nightstand.position.set(-1.38, 0.32, -1.12);
  addInkOutline(nightstand, 0.04);

  const bedroomClock = makeWallClock(0.36);
  bedroomClock.group.position.set(0.95, 2.32, -1.9);
  disposables.push(bedroomClock);

  // Phone Cyan PointLight (#5cc8ff) for Night Bedroom scene
  const phoneCyanLight = new THREE.PointLight("#5CC8FF", 0, 5.5, 1.5);
  phoneCyanLight.position.set(SET_ORIGIN.BEDROOM[0] - 0.15, 1.48, 0.45);
  root.add(phoneCyanLight);

  // Bedroom Sun/Night local fill light
  const bedroomRoomLight = new THREE.DirectionalLight("#FFD8A8", 0);
  bedroomRoomLight.position.set(SET_ORIGIN.BEDROOM[0] - 4.0, 4.2, 2.5);
  bedroomRoomLight.target.position.set(SET_ORIGIN.BEDROOM[0], 1.0, -0.3);
  root.add(bedroomRoomLight, bedroomRoomLight.target);

  // Morning diagonal sunbeam shaft from left bedroom window
  const bedSunbeamMat = new THREE.MeshBasicMaterial({
    color: "#FDE68A",
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const bedSunbeam = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.45), bedSunbeamMat);
  bedSunbeam.position.set(-0.75, 1.45, -0.35);
  bedSunbeam.rotation.set(0.18, 0.28, -0.52);

  setB.add(bedFloor, bedBackWall, bedLeftWall, baseboard, windowFrame, windowPane, bedGroup, nightstand, bedroomClock.group, bedSunbeam);

  // =========================================================
  // SET C: SOFA FACTORY / KARKHANA (x = -28)
  // =========================================================
  const setC = new THREE.Group();
  setC.position.set(...SET_ORIGIN.KARKHANA);
  root.add(setC);

  const concreteTex = makeConcreteTexture("#7A7874", "#5C5A57", "#94928E");
  const brickTex = makeBrickPlasterTexture("#9E958A", "#6D655C");
  disposables.push(concreteTex, brickTex);

  const kFloor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.1, 12),
    new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.94 })
  );
  kFloor.position.set(0, -0.05, 0);

  const kBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(14, 5.6, 0.18),
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9 })
  );
  kBackWall.position.set(0, 2.75, -2.5);

  const kRightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 5.6, 12),
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9 })
  );
  kRightWall.position.set(3.8, 2.75, 0.5);

  // Wooden Sofa Frame (#8c6239) + Foam Cushions (#e6c97a) right in front/side of character
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(0.35, 0, 0.95);
  sofaGroup.rotation.y = -0.35;
  const woodMat = new THREE.MeshStandardMaterial({ color: "#8C6239", roughness: 0.78 });
  const foamMat = new THREE.MeshStandardMaterial({ color: "#E6C97A", roughness: 0.88 });

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.84), woodMat);
  sofaBase.position.set(0, 0.25, 0);
  addInkOutline(sofaBase, 0.025);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.16), woodMat);
  sofaBack.position.set(0, 0.67, -0.36);
  addInkOutline(sofaBack, 0.025);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.84), woodMat);
  armL.position.set(-0.8, 0.48, 0);
  addInkOutline(armL, 0.03);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.84), woodMat);
  armR.position.set(0.8, 0.48, 0);
  addInkOutline(armR, 0.03);

  const cushion1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.64), foamMat);
  cushion1.position.set(-0.36, 0.55, 0.08);
  addInkOutline(cushion1, 0.03);

  const cushion2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.64), foamMat);
  cushion2.position.set(0.36, 0.55, 0.08);
  addInkOutline(cushion2, 0.03);

  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.16), foamMat);
  backCushion.position.set(0, 0.865, -0.19);
  addInkOutline(backCushion, 0.03);

  sofaGroup.add(sofaBase, sofaBack, armL, armR, cushion1, cushion2, backCushion);

  // Stacked foam rolls & shelf props in workshop background
  const rollGeo = new THREE.CylinderGeometry(0.24, 0.24, 1.35, 16);
  disposables.push(rollGeo);
  const foamRolls: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r++) {
    const roll = new THREE.Mesh(rollGeo, foamMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(-1.85, 0.24 + r * 0.44, -1.75);
    addInkOutline(roll, 0.035);
    setC.add(roll);
    foamRolls.push(roll);
  }

  // Shifting factory window sunbeam shaft across back wall & sofa
  const karkhanaBeamMat = new THREE.MeshBasicMaterial({
    color: "#FFF0D6",
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const karkhanaBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), karkhanaBeamMat);
  karkhanaBeam.position.set(-0.8, 1.9, -1.3);
  karkhanaBeam.rotation.set(0.1, 0.22, -0.42);
  setC.add(karkhanaBeam);

  // Karkhana Wall Clock (10:00 AM -> 3:00 PM..7:00 PM spin)
  const karkhanaClock = makeWallClock(0.45);
  karkhanaClock.group.position.set(-0.9, 2.55, -2.38);
  disposables.push(karkhanaClock);

  const karkhanaSun = new THREE.DirectionalLight("#FFF0D6", 0);
  karkhanaSun.position.set(SET_ORIGIN.KARKHANA[0] - 4.0, 5.5, 4.0);
  karkhanaSun.target.position.set(SET_ORIGIN.KARKHANA[0], 1.0, 0);
  root.add(karkhanaSun, karkhanaSun.target);

  setC.add(kFloor, kBackWall, kRightWall, sofaGroup, karkhanaClock.group);

  // =========================================================
  // SHARED PROP TEXTURES + DRIFTING MOTES + DYNAMIC CHARACTER LAYER
  // =========================================================
  const phoneTex = makePhoneScreenTexture();
  const sweatTex = makeSweatTexture();
  const moteTex = makeMoteTexture();
  disposables.push(phoneTex, sweatTex, moteTex);

  // Drifting ambient dust / light motes pool (re-centered on active set)
  interface MoteSpec {
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    bx: number;
    by: number;
    bz: number;
    speed: number;
    phase: number;
    baseScale: number;
  }
  const motes: MoteSpec[] = [];
  for (let i = 0; i < 26; i++) {
    const mat = new THREE.SpriteMaterial({
      map: moteTex,
      color: "#FFFFFF",
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    disposables.push(mat);
    const sprite = new THREE.Sprite(mat);
    const s = 0.045 + (i % 5) * 0.018;
    sprite.scale.set(s, s, 1);
    root.add(sprite);
    motes.push({
      sprite,
      mat,
      bx: ((i * 73) % 100) / 100 * 4.4 - 2.2,
      by: 0.4 + ((i * 41) % 100) / 100 * 2.4,
      bz: ((i * 29) % 100) / 100 * 3.0 - 1.5,
      speed: 0.55 + (i % 4) * 0.22,
      phase: i * 1.17,
      baseScale: s,
    });
  }

  const sweatSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: sweatTex, transparent: true, depthWrite: false })
  );
  sweatSprite.scale.set(0.16, 0.24, 1);
  sweatSprite.visible = false;
  root.add(sweatSprite);

  const charLayer = new THREE.Group();
  charLayer.name = "Day14Characters";
  root.add(charLayer);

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

    const tSec = frame / 30;

    // 1. Floating social icon badges & studio halo in Studio Stage (Scene 1 & Scene 6)
    const showBadges = frame < CUTS.S2_START || frame >= CUTS.S6_START;
    igBadge.visible = showBadges;
    ytBadge.visible = showBadges;
    igBadge.position.set(
      -1.65 + Math.sin(tSec * 1.1) * 0.06,
      2.18 + Math.sin(frame * 0.09) * 0.12,
      -2.45 + Math.cos(tSec * 0.9) * 0.1
    );
    igBadge.rotation.z = Math.sin(frame * 0.06) * 0.1;
    ytBadge.position.set(
      1.65 + Math.cos(tSec * 1.05) * 0.06,
      2.22 + Math.cos(frame * 0.085) * 0.12,
      -2.45 + Math.sin(tSec * 0.95) * 0.1
    );
    ytBadge.rotation.z = Math.cos(frame * 0.06) * -0.1;

    studioHalo.scale.setScalar(1 + Math.sin(tSec * 2.4) * 0.08);
    studioHalo.rotation.z = tSec * 0.25;
    stageRim.scale.setScalar(1 + Math.sin(tSec * 3.0) * 0.015);

    // 2. Confetti burst particles in Scene 2 jump
    if (frame >= CUTS.S2_JUMP && frame < CUTS.S3_START) {
      confettiGroup.visible = true;
      const t = (frame - CUTS.S2_JUMP) / 30;
      for (const cp of confettiPieces) {
        cp.mesh.position.set(
          cp.vx * t,
          1.45 + cp.vy * t - 2.6 * t * t,
          cp.vz * t
        );
        cp.mesh.rotation.set(t * cp.spin * 6, t * cp.spin * 8, t * cp.spin * 5);
      }
    } else {
      confettiGroup.visible = false;
    }

    // 3. Per-Scene Lighting, Shifting Sunlight & Clock Control
    phoneCyanLight.intensity = 0;
    bedroomRoomLight.intensity = 0;
    bedSunbeamMat.opacity = 0;
    karkhanaSun.intensity = 0;
    karkhanaBeamMat.opacity = 0;
    backCushion.visible = true;
    cushion1.position.y = 0.55;
    cushion2.position.y = 0.55;

    let activeOrigin: readonly [number, number, number] = SET_ORIGIN.STUDIO;
    let moteColor = "#7DD3FC";
    let moteOpacity = 0.35;
    let shadowLen = 1.0;

    if (frame < CUTS.S3_START || frame >= CUTS.S6_START) {
      // Set A: Studio Stage
      activeOrigin = SET_ORIGIN.STUDIO;
      ambientLight.color.set("#FFFFFF");
      ambientLight.intensity = 0.8;
      keyLight.color.set("#FFF8ED");
      keyLight.intensity = 1.35;
      keyLight.position.set(3.2 + Math.sin(tSec * 0.7) * 0.4, 5.5, 4.8);
      rimLight.intensity = 0.55;
      moteColor = frame >= CUTS.S2_JUMP && frame < CUTS.S3_START ? "#FACC15" : "#38BDF8";
      moteOpacity = 0.42;
    } else if (frame < CUTS.S4_START) {
      // Set B: Bedroom
      activeOrigin = SET_ORIGIN.BEDROOM;
      const isMorning = frame >= CUTS.S3_MORNING;
      if (!isMorning) {
        ambientLight.color.set("#334155");
        ambientLight.intensity = 0.38;
        keyLight.color.set("#64748B");
        keyLight.intensity = 0.35;
        keyLight.position.set(SET_ORIGIN.BEDROOM[0] + 2.5, 4.5, 3.0);
        rimLight.intensity = 0.25;
        phoneCyanLight.intensity = 5.4 + Math.sin(frame * 0.28) * 0.7;
        windowPaneMat.color.set("#0F172A");
        bedroomClock.setHours(1.0);
        moteColor = "#5CC8FF";
        moteOpacity = 0.38;
      } else {
        const mU = Math.min(1, (frame - CUTS.S3_MORNING) / 15);
        ambientLight.color.set("#FFE8CC");
        ambientLight.intensity = 0.38 + mU * 0.52;
        keyLight.color.set("#FFD8A8");
        keyLight.intensity = 0.45 + mU * 1.15;
        keyLight.position.set(SET_ORIGIN.BEDROOM[0] - 2.0 + Math.sin(tSec) * 0.3, 5.0, 3.5);
        bedroomRoomLight.intensity = mU * 1.2;
        bedSunbeamMat.opacity = mU * 0.22;
        bedSunbeam.position.x = -0.75 + Math.sin(tSec * 0.8) * 0.12;
        windowPaneMat.color.set("#FDE68A");
        bedroomClock.setHours(7.0);
        moteColor = "#FDE68A";
        moteOpacity = 0.48;
      }
    } else {
      // Set C: Sofa Factory (Karkhana)
      activeOrigin = SET_ORIGIN.KARKHANA;
      if (frame < CUTS.S5_START) {
        const dt = frame - CUTS.S4_START;
        const tapBounce = Math.max(0, -Math.sin(dt * 0.28)) * 0.035;
        cushion1.position.y = 0.55 - tapBounce;
        cushion2.position.y = 0.55 - tapBounce * 0.5;
        foamRolls.forEach((roll, idx) => {
          roll.position.y = 0.24 + idx * 0.44 + tapBounce * 0.25;
        });

        ambientLight.color.set("#F8FAFC");
        ambientLight.intensity = 0.72;
        keyLight.color.set("#FFF4E0");
        keyLight.intensity = 1.2;
        keyLight.position.set(SET_ORIGIN.KARKHANA[0] - 3.0 + Math.sin(tSec * 0.6) * 0.4, 5.5, 4.5);
        karkhanaSun.color.set("#FFF0D6");
        karkhanaSun.intensity = 0.9;
        karkhanaBeamMat.color.set("#FFF0D6");
        karkhanaBeamMat.opacity = 0.14;
        karkhanaBeam.position.x = -0.8 + Math.sin(tSec * 0.5) * 0.18;
        karkhanaClock.setHours(10.0);
        backCushion.position.y = 0.865;
        moteColor = "#FEF08A";
        moteOpacity = 0.42;
      } else {
        const tlU = Math.min(1, (frame - CUTS.S5_START) / (CUTS.S6_START - CUTS.S5_START));
        karkhanaClock.setHours(3.0 + tlU * 4.0);
        shadowLen = 1.0 + tlU * 1.0;

        const cAf = new THREE.Color("#FFF0D6");
        const cSu = new THREE.Color("#FFB26B");
        const cEv = new THREE.Color("#8FA8D8");
        const curColor = tlU < 0.5 ? cAf.lerp(cSu, tlU * 2) : cSu.clone().lerp(cEv, (tlU - 0.5) * 2);

        keyLight.color.copy(curColor);
        keyLight.intensity = Math.max(0.95, 1.3 - tlU * 0.32);
        keyLight.position.set(SET_ORIGIN.KARKHANA[0] - 3.0 - tlU * 1.5, 5.5 - tlU * 1.2, 4.5);
        karkhanaSun.color.copy(curColor);
        karkhanaSun.intensity = Math.max(0.75, 1.05 - tlU * 0.25);
        karkhanaSun.position.set(SET_ORIGIN.KARKHANA[0] - 4.0 - tlU * 1.5, 5.5 - tlU * 1.4, 4.0);
        ambientLight.color.copy(curColor);
        ambientLight.intensity = Math.max(0.65, 0.78 - tlU * 0.12);
        rimLight.intensity = 0.55;

        karkhanaBeamMat.color.copy(curColor);
        karkhanaBeamMat.opacity = Math.max(0.08, 0.18 - tlU * 0.08);
        karkhanaBeam.position.x = -0.8 + tlU * 1.1;
        karkhanaBeam.rotation.z = -0.42 - tlU * 0.28;

        // Cushion seats flush onto sofa base when released at frame 1050 (0:35)
        const dropU = Math.min(1, Math.max(0, (frame - 1050) / 14));
        const settle = Math.sin(dropU * Math.PI) * 0.025;
        backCushion.position.y = 0.865 - settle;
        moteColor = tlU < 0.65 ? "#FDBA74" : "#BAE6FD";
        moteOpacity = 0.44 - tlU * 0.08;
      }
    }

    // Update drifting dust / light motes around active set
    for (const m of motes) {
      m.sprite.position.set(
        activeOrigin[0] + m.bx + Math.sin(tSec * m.speed + m.phase) * 0.26,
        activeOrigin[1] + m.by + Math.cos(tSec * m.speed * 0.8 + m.phase) * 0.18,
        activeOrigin[2] + m.bz + Math.sin(tSec * m.speed * 0.6 + m.phase * 1.3) * 0.2
      );
      m.mat.color.set(moteColor);
      m.mat.opacity = moteOpacity * (0.55 + 0.45 * Math.sin(tSec * 2.2 + m.phase));
      const sc = m.baseScale * (0.85 + 0.25 * Math.cos(tSec * 1.7 + m.phase));
      m.sprite.scale.set(sc, sc, 1);
    }

    // 4. Build & position character(s)
    const actors = activeActorsForFrame(frame);
    const keyDir: [number, number, number] = [0.45, 0.8, 0.4];
    sweatSprite.visible = false;

    for (const act of actors) {
      const wrapper = new THREE.Group();
      wrapper.position.set(act.at[0], act.at[1], act.at[2]);
      const [sx, sy, sz] = act.squash ?? [1, 1, 1];
      wrapper.scale.set(D_SCALE * sx, D_SCALE * sy, D_SCALE * sz);

      const env: Env = {
        cam: [
          (camPos[0] - act.at[0]) / (D_SCALE * sx),
          (camPos[1] - act.at[1]) / (D_SCALE * sy),
          (camPos[2] - act.at[2]) / (D_SCALE * sz),
        ],
        light: keyDir,
        ground: 0,
        shadowStrength: frame >= CUTS.S3_START && frame < CUTS.S4_START ? 0.15 : 0.35,
        shadowLength: shadowLen,
      };

      const charGroup = buildCharacter(act.pose, act.cast.style, env);
      wrapper.add(charGroup);

      const jt = charGroup.userData.joints as
        | { handR: THREE.Vector3; handL: THREE.Vector3; head: THREE.Vector3 }
        | undefined;

      if (jt && act.phoneHand) {
        const phone = makeSmartphoneProp(phoneTex);
        const hp = act.phoneHand === "R" ? jt.handR : jt.handL;
        phone.position.copy(hp);
        phone.position.y += 0.11;

        if (act.phoneMode === "view") {
          // Face screen cleanly back toward the character's eyes (great for OTS & Bedroom shots)
          phone.lookAt(jt.head.x, jt.head.y - 0.15, jt.head.z);
        } else if (act.phoneMode === "sneak") {
          phone.rotation.set(-0.62, act.phoneHand === "R" ? -0.55 : 0.55, 0.15);
        } else {
          phone.rotation.set(-0.18, act.phoneHand === "R" ? -0.22 : 0.22, Math.sin(tSec * 5) * 0.06);
        }
        charGroup.add(phone);

        if (act.phoneGlow && frame >= CUTS.S3_START && frame < CUTS.S4_START) {
          phoneCyanLight.position.set(
            act.at[0] + hp.x * D_SCALE * sx + 0.12,
            act.at[1] + hp.y * D_SCALE * sy + 0.12,
            act.at[2] + hp.z * D_SCALE * sz + 0.25
          );
        }
      }

      if (jt && act.toolHand === "L") {
        const mallet = makeMalletProp();
        mallet.position.copy(jt.handL);
        const swing = act.toolSwing ?? 0;
        mallet.rotation.set(0.45 - swing * 1.4, 0, 0.25);
        charGroup.add(mallet);
      }

      if (jt && act.cushionHeld) {
        // Single foam cushion carried cleanly between both hands with zero intersection
        backCushion.visible = false;
        const heldCushion = makeHeldCushionProp();
        const mid = jt.handR.clone().add(jt.handL).multiplyScalar(0.5);
        heldCushion.position.copy(mid);
        const span = jt.handL.clone().sub(jt.handR);
        heldCushion.rotation.y = Math.atan2(-span.z, span.x);
        heldCushion.rotation.x = 0.08;
        charGroup.add(heldCushion);
      }

      if (act.sweatVisible) {
        sweatSprite.visible = true;
        sweatSprite.position.set(
          act.at[0] + 0.22,
          act.at[1] + 1.56 - ((frame % 30) / 30) * 0.08,
          act.at[2] + 0.26
        );
      }

      charLayer.add(wrapper);
      builtChars.push(wrapper);
    }
  };

  return {
    root,
    update,
    dispose: () => {
      clearChars();
      for (const d of disposables) d.dispose();
    },
  };
}
