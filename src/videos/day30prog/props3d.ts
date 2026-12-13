// All 3D/2.5D Stages using CC0 Kenney .glb models + procedural PBR textures
import * as THREE from "three";
import { mulberry32 } from "../../utils/motion3js/lib";
import { spawnModel, type LoadedModels } from "./models";

const texCache = new Map<string, THREE.CanvasTexture>();
export function mkTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repX = 1, repY = 1) {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d", { willReadFrequently: true })!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    texCache.set(key, t);
  }
  return t;
}

function softGlowTex(inner: string, outer: string) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const shadowAll = (o: THREE.Object3D) => {
  o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return o;
};

// ---------------- 1. SKILL CARD, REVIEW TICKETS & BROWSER PANELS ----------------
export function skillCardTex() {
  return mkTex("d30_skillCard", 512, 720, (g) => {
    g.fillStyle = "#10203a"; g.fillRect(0, 0, 512, 720);
    g.strokeStyle = "#FFD600"; g.lineWidth = 22; g.strokeRect(11, 11, 490, 698);
    g.fillStyle = "#FFD600"; g.strokeStyle = "#FFD600"; g.lineWidth = 6;
    g.strokeRect(58, 58, 72, 92);
    g.font = "900 40px sans-serif"; g.textAlign = "center"; g.fillText("</>", 94, 118);
    g.textAlign = "left"; g.font = "900 50px sans-serif";
    g.fillText("CODED", 152, 98); g.fillText("SHORTS", 152, 152);
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.font = "900 44px sans-serif";
    g.fillText("Segment Zero", 256, 305);
    g.fillText("style", 256, 358);
    g.fillStyle = "#c8d6ea"; g.font = "700 28px sans-serif";
    g.fillText("a skill for Claude Code", 256, 425);
    g.fillStyle = "#1e375e"; g.strokeStyle = "#FFD600"; g.lineWidth = 4;
    g.beginPath(); g.roundRect(70, 480, 372, 66, 33); g.fill(); g.stroke();
    g.fillStyle = "#FFD600"; g.font = "800 28px monospace";
    g.fillText("segment-zero-style", 256, 522);
    g.fillStyle = "#e2eaf6"; g.font = "700 26px monospace";
    g.fillText("/sz-start", 256, 610);
  });
}

export function reviewCardTex() {
  return mkTex("d30_revCard", 512, 192, (g) => {
    g.fillStyle = "#101c30"; g.fillRect(0, 0, 512, 192);
    g.strokeStyle = "#FFD600"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 184);
    g.fillStyle = "#FFD600"; g.font = "900 32px sans-serif"; g.textAlign = "left";
    g.fillText("★★★★★  4.8 / 5.0", 24, 52);
    g.fillStyle = "#FFFFFF"; g.font = "700 24px sans-serif";
    g.fillText('"The best and most complete skill', 24, 102);
    g.fillText('out there... completely unrivaled."', 24, 136);
    g.fillStyle = "#8ca4c4"; g.font = "600 18px sans-serif";
    g.fillText("Verified purchase on Gumroad", 24, 168);
  });
}

export function orderTicketTex() {
  return mkTex("d30_order", 256, 128, (g) => {
    g.fillStyle = "#f2c14e"; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#160C0E"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
    g.fillStyle = "#160C0E"; g.font = "900 42px sans-serif"; g.textAlign = "center";
    g.fillText("ORDER", 128, 62);
    g.font = "800 26px sans-serif"; g.fillText("✓ PAID", 128, 102);
  });
}

export function browserPanelTex(kind: 0 | 1 | 2) {
  return mkTex("d30_panel_" + kind, 768, 440, (g) => {
    g.fillStyle = "#111622"; g.fillRect(0, 0, 768, 440);
    g.fillStyle = "#1e2638"; g.fillRect(0, 0, 768, 44);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ["#ff5f56", "#ffbd2e", "#27c93f"][i];
      g.beginPath(); g.arc(24 + i * 24, 22, 7, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#e2eaf6"; g.font = "800 20px sans-serif"; g.textAlign = "left";
    const titles = ["Remotion Studio — Video Timeline Editor", "Costume & Expression Sprite Grid", "Multi-Scene Storyboard Viewport"];
    g.fillText(titles[kind], 96, 29);

    if (kind === 0) {
      g.fillStyle = "#182032"; g.fillRect(18, 60, 230, 190);
      g.fillStyle = "#2f7f94"; g.fillRect(68, 86, 130, 140);
      g.fillStyle = "#202b42"; g.fillRect(264, 60, 486, 190);
      for (let r = 0; r < 4; r++) {
        g.fillStyle = ["#3b82f6", "#eab308", "#10b981", "#f43f5e"][r];
        g.fillRect(28 + r * 35, 270 + r * 38, 660 - r * 40, 26);
      }
    } else if (kind === 1) {
      const cols = ["#2f7f94", "#a83232", "#3b7a4a", "#7848a8", "#d49428", "#485870"];
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) {
          const x = 28 + col * 144, y = 72 + row * 172;
          g.fillStyle = "#1d2638"; g.fillRect(x, y, 128, 152);
          g.fillStyle = "#FCF9F4"; g.beginPath(); g.arc(x + 64, y + 54, 30, 0, Math.PI * 2); g.fill();
          g.fillStyle = cols[(row * 5 + col) % cols.length]; g.fillRect(x + 36, y + 84, 56, 56);
        }
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const x = 26 + (i % 3) * 244, y = 66 + Math.floor(i / 3) * 180;
        g.fillStyle = i % 2 ? "#2b4668" : "#4a6b48"; g.fillRect(x, y, 226, 156);
        g.strokeStyle = "#FFD600"; g.lineWidth = 4; g.strokeRect(x, y, 226, 156);
        g.fillStyle = "#FFFFFF"; g.font = "900 22px sans-serif";
        g.fillText(`SHOT ${i + 1}`, x + 16, y + 32);
      }
    }
    g.strokeStyle = "#FFD600"; g.lineWidth = 8; g.strokeRect(4, 4, 760, 432);
  });
}

// ---------------- 2. WORLD BUILDERS ----------------
export type Day30WorldHandles = {
  group: THREE.Group;
  day30Road: THREE.Group;
  tankGroup: THREE.Group;
  shellGroup: THREE.Group;
  muzzleGlow: THREE.Sprite;
  hookTrainGroup: THREE.Group;
  hilltopTrain: THREE.Group;
  trainSmokePuffs: THREE.Mesh[];
  nightStationGroup: THREE.Group;
  stationLanternLight: THREE.PointLight;
  stationHeadlight: THREE.PointLight;
  day1FlatGroup: THREE.Group;
  day1Crowd: THREE.Group;
  day9CheapGroup: THREE.Group;
  day9Train: THREE.Group;
  day20SnowGroup: THREE.Group;
  snowHeadlightLight: THREE.PointLight;
  snowFlakes: THREE.Points;
  skillCardMesh: THREE.Mesh;
  reviewsGroup: THREE.Group;
  reviewItems: { mesh: THREE.Mesh; x0: number; y0: number; z0: number; speed: number; spin: number }[];
  panelsGroup: THREE.Group;
  panelMeshes: THREE.Mesh[];
};

export function buildAllStages(models: LoadedModels): Day30WorldHandles {
  const rng = mulberry32(202630);
  const group = new THREE.Group();

  const dirtTex = mkTex("d30_dirt", 256, 256, (g) => {
    g.fillStyle = "#8a7659"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = i % 2 ? "rgba(255,245,220,0.14)" : "rgba(40,30,18,0.20)";
      g.fillRect((i * 97) % 256, (i * 53) % 256, 3, 3);
    }
  }, 6, 14);
  const dirtM = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.94 });
  const grassM = new THREE.MeshStandardMaterial({ color: "#587836", roughness: 0.96 });
  const tankSteelM = new THREE.MeshStandardMaterial({ color: "#4b5744", roughness: 0.52, metalness: 0.38 });
  const darkIronM = new THREE.MeshStandardMaterial({ color: "#222730", roughness: 0.45, metalness: 0.58 });
  const brassM = new THREE.MeshStandardMaterial({ color: "#e5b64d", roughness: 0.28, metalness: 0.78 });
  const goldM = new THREE.MeshStandardMaterial({ color: "#ffbf36", roughness: 0.32, metalness: 0.52 });

  // ==================== STAGE A: DAY 30 AUTUMN COUNTRY ROAD + CC0 MODELS + WWII TANK ====================
  const day30Road = new THREE.Group();
  const roadPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 90), dirtM);
  roadPlane.rotation.x = -Math.PI / 2; roadPlane.receiveShadow = true;
  const fieldL = new THREE.Mesh(new THREE.PlaneGeometry(45, 90), grassM);
  fieldL.rotation.x = -Math.PI / 2; fieldL.position.set(-25.3, -0.02, 0); fieldL.receiveShadow = true;
  const fieldR = new THREE.Mesh(new THREE.PlaneGeometry(45, 90), grassM);
  fieldR.rotation.x = -Math.PI / 2; fieldR.position.set(25.3, -0.02, 0); fieldR.receiveShadow = true;
  day30Road.add(roadPlane, fieldL, fieldR);

  // CC0 Autumn & Pine Trees + Rocks + Wooden Fences lining countryside road
  const treePlacements: [number, number, number, "treeFall" | "treeFatFall" | "treePine"][] = [
    [-4.6, -10.5, 3.0, "treeFall"], [4.8, -11.2, 2.9, "treeFatFall"],
    [-6.2, -18.0, 3.4, "treePine"], [6.2, -17.5, 3.2, "treeFall"],
    [-5.0, -4.5, 2.8, "treeFatFall"], [5.2, -5.2, 2.7, "treeFall"],
    [-8.5, -14.0, 3.5, "treeFall"], [8.4, -14.5, 3.3, "treePine"],
  ];
  for (const [tx, tz, sc, kind] of treePlacements) {
    day30Road.add(spawnModel(models, kind, { x: tx, z: tz, scale: sc, ry: rng() * Math.PI * 2 }));
  }

  for (const fx of [-2.85, 2.85]) {
    for (let fz = -12; fz <= 0; fz += 2.2) {
      day30Road.add(spawnModel(models, "fencePlanks", { x: fx, z: fz, scale: 2.1, ry: Math.PI / 2 }));
    }
  }
  day30Road.add(spawnModel(models, "rockLarge", { x: -3.4, z: -3.2, scale: 1.5, ry: 0.6 }));
  day30Road.add(spawnModel(models, "rockLarge", { x: 3.5, z: -7.5, scale: 1.8, ry: 2.1 }));
  day30Road.add(spawnModel(models, "truck", { x: -4.4, z: -13.5, scale: 1.15, ry: 0.35 }));

  // Utility poles + Czech Flag
  for (const pz of [-12, -4, 4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 8), new THREE.MeshStandardMaterial({ color: "#5c422c", roughness: 0.9 }));
    pole.position.set(3.45, 2.7, pz);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.09), new THREE.MeshStandardMaterial({ color: "#5c422c" }));
    cross.position.set(3.45, 5.0, pz);
    day30Road.add(shadowAll(pole), shadowAll(cross));
  }

  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.4, 8), darkIronM);
  fPole.position.set(-2.4, 2.2, -7.2);
  const flagTex = mkTex("d30_cz", 256, 160, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 80);
    g.fillStyle = "#d7141a"; g.fillRect(0, 80, 256, 80);
    g.fillStyle = "#11457e"; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 80); g.lineTo(0, 160); g.closePath(); g.fill();
  });
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.08), new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 }));
  flagMesh.position.set(-1.52, 3.75, -7.2);
  day30Road.add(shadowAll(fPole), flagMesh);

  // Stylized WWII Tank combining Kenney CC0 turret & cannon with armored treads/hull
  const tankGroup = new THREE.Group(); tankGroup.position.set(0.65, 0, -5.0);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.85, 3.45), tankSteelM); hull.position.y = 0.72;
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.48, 0.95), tankSteelM);
  glacis.rotation.x = 0.52; glacis.position.set(0, 0.78, 1.62);
  const trackL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 3.65), darkIronM); trackL.position.set(-1.18, 0.36, 0);
  const trackR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 3.65), darkIronM); trackR.position.set(1.18, 0.36, 0);
  tankGroup.add(hull, glacis, trackL, trackR);
  for (let wi = -1.3; wi <= 1.35; wi += 0.65) {
    for (const sx of [-1.2, 1.2]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 12), tankSteelM);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(sx, 0.30, wi);
      tankGroup.add(wheel);
    }
  }
  const kenneyTurret = spawnModel(models, "turret", { x: 0, y: 1.14, z: 0.05, scale: 2.35 });
  const kenneyCannon = spawnModel(models, "cannon", { x: 0, y: 1.25, z: 0.22, scale: 1.85 });
  const mainBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.35, 12), tankSteelM);
  mainBarrel.rotation.x = Math.PI / 2; mainBarrel.position.set(0, 1.56, 1.65);
  const muzzleBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.34, 12), darkIronM);
  muzzleBrake.rotation.x = Math.PI / 2; muzzleBrake.position.set(0, 1.56, 2.85);
  tankGroup.add(kenneyTurret, kenneyCannon, mainBarrel, muzzleBrake);
  day30Road.add(shadowAll(tankGroup));

  const muzzleGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softGlowTex("rgba(255,245,170,1)", "rgba(255,140,20,0.65)"),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  muzzleGlow.position.set(0.65, 1.56, -1.9);
  muzzleGlow.scale.set(2.5, 2.5, 1);
  day30Road.add(muzzleGlow);

  // Oversized Artillery Shell frozen mid-air beside protagonist + smoke wake
  const shellGroup = new THREE.Group(); shellGroup.position.set(0.38, 1.52, -0.25);
  const shellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.65, 14), darkIronM);
  shellBody.rotation.x = Math.PI / 2;
  const shellBand = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.10, 14), brassM);
  shellBand.rotation.x = Math.PI / 2; shellBand.position.z = 0.14;
  const shellTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 14), brassM);
  shellTip.rotation.x = Math.PI / 2; shellTip.position.z = 0.48;
  shellGroup.add(shellBody, shellBand, shellTip);
  for (let s = 1; s <= 5; s++) {
    const smoke = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.13 + s * 0.03, 1),
      new THREE.MeshStandardMaterial({ color: "#e6e2dc", roughness: 0.95, transparent: true, opacity: 0.72 - s * 0.1 }),
    );
    smoke.position.set(0.05 * Math.sin(s * 2), 0.03 * s, -0.42 - s * 0.36);
    shellGroup.add(smoke);
  }
  day30Road.add(shadowAll(shellGroup));
  group.add(day30Road);

  // ==================== STAGE B: MOVING GREEN STEAM TRAIN ("HILLTOP LINE") ====================
  const hookTrainGroup = new THREE.Group(); hookTrainGroup.visible = false;
  const sunsetGround = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), grassM);
  sunsetGround.rotation.x = -Math.PI / 2; sunsetGround.receiveShadow = true;
  hookTrainGroup.add(sunsetGround);

  // Continuous Kenney railway rails beneath train (along X)
  for (let rx = -18; rx <= 18; rx += 3.6) {
    hookTrainGroup.add(spawnModel(models, "railStraight", { x: rx, z: 0, scale: 1.15, ry: Math.PI / 2 }));
  }
  // Background sunset autumn trees
  for (let i = 0; i < 14; i++) {
    hookTrainGroup.add(spawnModel(models, i % 2 ? "treeFatFall" : "treeFall", {
      x: -20 + i * 3.1,
      z: -7.5 - (i % 3) * 2.2,
      scale: 2.9 + (i % 3) * 0.4,
      ry: i * 1.1,
    }));
  }

  const hilltopTrain = new THREE.Group();
  const trScale = 1.42;
  // Locomotive leading at +X, followed by coal car and passenger/box car along -X
  hilltopTrain.add(spawnModel(models, "locoPass", { x: 3.85, z: 0, scale: trScale, ry: Math.PI / 2 }));
  hilltopTrain.add(spawnModel(models, "coalCar", { x: 0.0, z: 0, scale: trScale, ry: Math.PI / 2 }));
  hilltopTrain.add(spawnModel(models, "boxCar", { x: -3.85, z: 0, scale: trScale, ry: Math.PI / 2 }));

  // Classic "HILLTOP LINE" banner plaque along the train side
  const hilltopPlateTex = mkTex("d30_hilltopPlate", 768, 160, (g) => {
    g.fillStyle = "#1d583e"; g.fillRect(0, 0, 768, 160);
    g.strokeStyle = "#f2c952"; g.lineWidth = 10; g.strokeRect(8, 8, 752, 144);
    g.fillStyle = "#f7eed2"; g.font = "900 58px sans-serif"; g.textAlign = "center";
    g.fillText("HILLTOP LINE", 384, 102);
  });
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.85, 0.56),
    new THREE.MeshStandardMaterial({ map: hilltopPlateTex, roughness: 0.5 }),
  );
  plateMesh.position.set(0.0, 1.38, 0.90);
  hilltopTrain.add(plateMesh);

  // Steam smoke plumes above chimney
  const trainSmokePuffs: THREE.Mesh[] = [];
  const smokeMat = new THREE.MeshStandardMaterial({ color: "#f5efe6", roughness: 0.95, transparent: true, opacity: 0.78 });
  for (let p = 0; p < 7; p++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + p * 0.06, 1), smokeMat);
    puff.position.set(4.5 - p * 0.65, 3.05 + p * 0.14, 0);
    hilltopTrain.add(puff);
    trainSmokePuffs.push(puff);
  }
  hookTrainGroup.add(hilltopTrain);
  group.add(hookTrainGroup);

  // ==================== STAGE C: NIGHT STATION PLATFORM + LANTERNS (CLEAN FRAMING) ====================
  const nightStationGroup = new THREE.Group(); nightStationGroup.visible = false;
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#1d2433", roughness: 0.95 }));
  ballast.rotation.x = -Math.PI / 2; ballast.receiveShadow = true;
  nightStationGroup.add(ballast);

  // Stone platform along X = [-4.2, +0.25], height = 0.45
  const platSlab = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.45, 22),
    new THREE.MeshStandardMaterial({ color: "#4e5668", roughness: 0.8 }),
  );
  platSlab.position.set(-2.0, 0.225, -2.5); platSlab.receiveShadow = true; platSlab.castShadow = true;
  nightStationGroup.add(platSlab);

  for (let sz = -9; sz <= 4; sz += 2.2) {
    nightStationGroup.add(spawnModel(models, "stationFloor", { x: -1.1, y: 0.45, z: sz, scale: 1.6 }));
    nightStationGroup.add(spawnModel(models, "stationFence", { x: -3.4, y: 0.45, z: sz, scale: 1.4, ry: Math.PI / 2 }));
  }
  // Railway tracks on right side of platform (X = +1.75) + CC0 Locomotive cleanly visible beside platform
  for (let tz = -14; tz <= 10; tz += 3.8) {
    nightStationGroup.add(spawnModel(models, "railStraight", { x: 1.75, z: tz, scale: 1.25 }));
  }
  nightStationGroup.add(spawnModel(models, "locoA", { x: 1.75, z: -2.2, scale: 1.42 }));
  nightStationGroup.add(spawnModel(models, "coalCar", { x: 1.75, z: -6.1, scale: 1.42 }));

  // Benches & ornate street lanterns on the platform
  nightStationGroup.add(spawnModel(models, "bench", { x: -1.65, y: 0.45, z: -1.8, scale: 1.25, ry: Math.PI / 2 }));
  nightStationGroup.add(spawnModel(models, "lightpostSingle", { x: -0.95, y: 0.45, z: -0.9, scale: 2.2, ry: Math.PI / 2 }));
  nightStationGroup.add(spawnModel(models, "holidayLantern", { x: -1.55, y: 0.45, z: -4.2, scale: 1.65 }));

  const stationLanternLight = new THREE.PointLight("#ffad48", 0, 14, 1.5);
  stationLanternLight.position.set(-0.95, 2.85, -0.8);
  const stationHeadlight = new THREE.PointLight("#ffe6a8", 0, 18, 1.3);
  stationHeadlight.position.set(1.75, 1.65, 0.25);

  const lanternSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softGlowTex("rgba(255,240,180,1)", "rgba(255,165,60,0.52)"),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  lanternSprite.position.set(-0.95, 2.9, -0.8); lanternSprite.scale.set(2.1, 2.1, 1);

  const stHeadlightGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softGlowTex("rgba(255,248,200,1)", "rgba(255,205,110,0.48)"),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  stHeadlightGlow.position.set(1.75, 1.55, -0.35); stHeadlightGlow.scale.set(2.0, 2.0, 1);

  nightStationGroup.add(stationLanternLight, stationHeadlight, lanternSprite, stHeadlightGlow);
  group.add(nightStationGroup);

  // ==================== STAGE D: DAY 1 FLAT 2D VECTOR PLANE + CROWD ====================
  const day1FlatGroup = new THREE.Group(); day1FlatGroup.visible = false;
  const flatTex = mkTex("d30_flat2d", 1080, 1920, (g) => {
    g.fillStyle = "#78c8ff"; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = "#ffd43b"; g.strokeStyle = "#160C0E"; g.lineWidth = 8;
    g.beginPath(); g.arc(820, 440, 110, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#160C0E";
    g.beginPath(); g.arc(785, 420, 10, 0, Math.PI * 2); g.arc(855, 420, 10, 0, Math.PI * 2); g.fill();
    g.lineWidth = 7; g.beginPath(); g.arc(820, 448, 42, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = "#62b548"; g.beginPath(); g.ellipse(320, 1120, 480, 220, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#52a33a"; g.beginPath(); g.ellipse(820, 1140, 520, 240, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#6ec24f"; g.fillRect(0, 1120, 1080, 800);
    g.fillStyle = "#d9c298"; g.fillRect(0, 1260, 1080, 220);
    g.strokeStyle = "#160C0E"; g.lineWidth = 6; g.strokeRect(0, 1260, 1080, 220);
    g.fillStyle = "#4d6b42"; g.fillRect(540, 1180, 320, 120); g.strokeRect(540, 1180, 320, 120);
    g.fillRect(620, 1110, 160, 70); g.strokeRect(620, 1110, 160, 70);
    g.fillRect(460, 1135, 160, 22); g.strokeRect(460, 1135, 160, 22);
  });
  const flatBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 12.0), new THREE.MeshBasicMaterial({ map: flatTex }));
  flatBackdrop.position.set(0, 1.5, -2.5);
  day1FlatGroup.add(flatBackdrop);
  const day1Crowd = new THREE.Group();
  day1FlatGroup.add(day1Crowd);
  group.add(day1FlatGroup);

  // ==================== STAGE E: DAY 9 CHEAP UNLIT 3D ====================
  const day9CheapGroup = new THREE.Group(); day9CheapGroup.visible = false;
  const cheapGround = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: "#3d7a2c" }));
  cheapGround.rotation.x = -Math.PI / 2;
  const blurryTex = mkTex("d30_cheapTrain", 64, 32, (g) => {
    g.fillStyle = "#a32828"; g.fillRect(0, 0, 64, 32);
    g.fillStyle = "#d4b23c"; g.fillRect(0, 12, 64, 6);
    g.fillStyle = "#222"; g.fillRect(8, 4, 10, 8); g.fillRect(28, 4, 10, 8); g.fillRect(48, 4, 10, 8);
  });
  blurryTex.magFilter = THREE.LinearFilter;
  const day9Train = new THREE.Group(); day9Train.position.set(0, 0, -2.8);
  const d9Box = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.2, 2.0), new THREE.MeshBasicMaterial({ map: blurryTex }));
  d9Box.position.y = 1.25;
  day9Train.add(d9Box);
  day9CheapGroup.add(cheapGround, day9Train);
  group.add(day9CheapGroup);

  // ==================== STAGE F: DAY 20 SNOWY MOUNTAIN TUNNEL (CC0 UPGRADE) ====================
  const day20SnowGroup = new THREE.Group(); day20SnowGroup.visible = false;
  const snowM = new THREE.MeshStandardMaterial({ color: "#eef6ff", roughness: 0.88 });
  const stoneM = new THREE.MeshStandardMaterial({ color: "#4d5c70", roughness: 0.86 });
  const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), snowM);
  snowGround.rotation.x = -Math.PI / 2; snowGround.receiveShadow = true;
  day20SnowGroup.add(snowGround);

  // Railway tracks running out of mountain tunnel
  for (let tz = -10; tz <= 6; tz += 3.8) {
    day20SnowGroup.add(spawnModel(models, "railStraight", { x: -1.1, z: tz, scale: 1.25 }));
  }
  // Vaulted stone tunnel + flanking cliff caves
  const tunnelArch = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.72, 12, 20, Math.PI), stoneM);
  tunnelArch.position.set(-1.1, 0.2, -5.8);
  const tunnelVoid = new THREE.Mesh(new THREE.CircleGeometry(2.15, 20), new THREE.MeshBasicMaterial({ color: "#09101d" }));
  tunnelVoid.position.set(-1.1, 0.9, -5.9);
  day20SnowGroup.add(shadowAll(tunnelArch), tunnelVoid);
  day20SnowGroup.add(spawnModel(models, "cliffCave", { x: -4.2, z: -6.2, scale: 3.6 }));
  day20SnowGroup.add(spawnModel(models, "cliffCave", { x: 2.2, z: -6.2, scale: 3.6 }));

  // Snowdrifts & CC0 snowy pine trees
  day20SnowGroup.add(spawnModel(models, "snowFlatLarge", { x: 2.6, z: -2.2, scale: 1.3 }));
  day20SnowGroup.add(spawnModel(models, "snowFlatLarge", { x: -3.5, z: -2.0, scale: 1.3 }));
  for (const [tx, tz, sc, k] of [
    [-4.3, -4.2, 2.3, "treeSnowA"],
    [3.5, -4.0, 2.5, "treeSnowB"],
    [-3.9, -8.5, 2.8, "treeSnowB"],
    [4.4, -7.8, 2.6, "treeSnowA"],
    [2.1, -1.8, 1.6, "snowPile"],
    [-3.1, -1.4, 1.5, "snowPile"],
  ] as const) {
    day20SnowGroup.add(spawnModel(models, k, { x: tx, z: tz, scale: sc, ry: rng() * Math.PI }));
  }

  // CC0 Steam Locomotive emerging from tunnel + warm headlight
  day20SnowGroup.add(spawnModel(models, "locoA", { x: -1.1, z: -3.1, scale: 1.35 }));
  const snowHeadlightLight = new THREE.PointLight("#ffe49e", 0, 16, 1.3);
  snowHeadlightLight.position.set(-1.1, 1.65, -1.0);
  const snowHeadlight = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softGlowTex("rgba(255,245,190,1)", "rgba(255,200,100,0.5)"),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  snowHeadlight.position.set(-1.1, 1.55, -1.3); snowHeadlight.scale.set(2.2, 2.2, 1);

  // Atmospheric falling snow particles (Points)
  const flakeCount = 260;
  const flakePos = new Float32Array(flakeCount * 3);
  for (let i = 0; i < flakeCount; i++) {
    flakePos[i * 3] = (rng() - 0.5) * 12;
    flakePos[i * 3 + 1] = rng() * 7;
    flakePos[i * 3 + 2] = (rng() - 0.5) * 14 - 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(flakePos, 3));
  const snowFlakes = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: "#ffffff", size: 0.065, transparent: true, opacity: 0.82 }),
  );
  day20SnowGroup.add(snowHeadlightLight, snowHeadlight, snowFlakes);
  group.add(day20SnowGroup);

  // ==================== STAGE G: SKILL CARD + REVIEW RAIN + BROWSER PANELS ====================
  const skillCardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.62, 0.06),
    new THREE.MeshStandardMaterial({ map: skillCardTex(), roughness: 0.35 }),
  );
  skillCardMesh.visible = false;
  group.add(skillCardMesh);

  const reviewsGroup = new THREE.Group(); reviewsGroup.visible = false;
  const reviewItems: Day30WorldHandles["reviewItems"] = [];
  const revMat = new THREE.MeshBasicMaterial({ map: reviewCardTex(), side: THREE.DoubleSide });
  const ordMat = new THREE.MeshBasicMaterial({ map: orderTicketTex(), side: THREE.DoubleSide });

  for (let i = 0; i < 24; i++) {
    const isCard = i % 5 === 0;
    const isOrder = i % 3 === 1;
    const mesh = isCard
      ? new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.66), revMat)
      : isOrder
        ? new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.33), ordMat)
        : new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldM);
    const x0 = -2.1 + ((i * 1.37) % 4.2);
    const y0 = 3.2 + (i % 6) * 0.9;
    const z0 = -1.2 + (i % 4) * 0.6;
    mesh.position.set(x0, y0, z0);
    reviewsGroup.add(mesh);
    reviewItems.push({ mesh, x0, y0, z0, speed: 1.4 + (i % 4) * 0.45, spin: (i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.7) });
  }
  group.add(reviewsGroup);

  const panelsGroup = new THREE.Group(); panelsGroup.visible = false;
  const panelMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const pm = new THREE.Mesh(
      new THREE.PlaneGeometry(2.75, 1.58),
      new THREE.MeshBasicMaterial({ map: browserPanelTex(i as 0 | 1 | 2), side: THREE.DoubleSide }),
    );
    pm.position.set((i - 1) * 0.14, 2.38 + i * 0.05, -0.35 + i * 0.15);
    pm.rotation.z = (i - 1) * -0.04;
    pm.visible = false;
    panelsGroup.add(pm);
    panelMeshes.push(pm);
  }
  group.add(panelsGroup);

  return {
    group, day30Road, tankGroup, shellGroup, muzzleGlow,
    hookTrainGroup, hilltopTrain, trainSmokePuffs,
    nightStationGroup, stationLanternLight, stationHeadlight,
    day1FlatGroup, day1Crowd, day9CheapGroup, day9Train,
    day20SnowGroup, snowHeadlightLight, snowFlakes,
    skillCardMesh, reviewsGroup, reviewItems,
    panelsGroup, panelMeshes,
  };
}
