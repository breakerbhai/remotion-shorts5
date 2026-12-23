// CLEAN REBUILD: DAY 4 PROCEDURAL 3D FX & PROPS
// Includes: waving national flags (China, Pakistan, USA, India), standing enemy missiles,
// Agni-5 TEL launcher, incoming Scene 1 missile + crisp behind-hero explosion,
// Top Secret "?" intel dossier prop, and fast InstancedMesh silhouette textures.

import * as THREE from "three";
import { createMissile, type MissileHandle } from "../../kit/military";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points = 5,
  color = "#FFFFFF",
  rotOffset = -Math.PI / 2
): void {
  const innerR = outerR * 0.4;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotOffset + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function createFlagTexture(country: "china" | "pakistan" | "usa" | "india"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;

  if (country === "china") {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, w, h);
    drawStar(ctx, w * 0.16, h * 0.26, 40, 5, "#FFDE00");
    for (const [sx, sy] of [
      [0.3, 0.12],
      [0.35, 0.22],
      [0.35, 0.35],
      [0.3, 0.46],
    ] as const) {
      drawStar(ctx, w * sx, h * sy, 14, 5, "#FFDE00");
    }
  } else if (country === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w * 0.26, h);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(w * 0.26, 0, w * 0.74, h);
    const cx = w * 0.63;
    const cy = h * 0.5;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 12, 52, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, cx + 38, cy - 22, 22, 5, "#FFFFFF");
  } else if (country === "usa") {
    const stripeH = h / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(0, i * stripeH, w, stripeH + 1);
    }
    const cw = w * 0.42;
    const ch = stripeH * 7;
    ctx.fillStyle = "#0A3161";
    ctx.fillRect(0, 0, cw, ch);
    for (let row = 0; row < 9; row++) {
      const cols = row % 2 === 0 ? 6 : 5;
      const y = (row + 0.8) * (ch / 9.8);
      for (let col = 0; col < cols; col++) {
        const xOff = row % 2 === 0 ? 0.55 : 1.05;
        const x = (col + xOff) * (cw / 6.1);
        drawStar(ctx, x, y, 7.2, 5, "#FFFFFF");
      }
    }
  } else {
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(0, 0, w, h / 3);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, h / 3, w, h / 3);
    ctx.fillStyle = "#138808";
    ctx.fillRect(0, (h * 2) / 3, w, h / 3);
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, h * 0.135, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(w / 2 - Math.cos(a) * h * 0.135, h / 2 - Math.sin(a) * h * 0.135);
      ctx.lineTo(w / 2 + Math.cos(a) * h * 0.135, h / 2 + Math.sin(a) * h * 0.135);
      ctx.stroke();
    }
  }

  // Crisp #111111 ink border
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface WavingFlagHandle {
  group: THREE.Group;
  updateWind: (phase: number) => void;
}

export function createWavingNationalFlag(
  country: "china" | "pakistan" | "usa" | "india",
  poleHeight: number,
  flagWidth = 5.4,
  flagHeight = 3.35
): WavingFlagHandle {
  const group = new THREE.Group();
  group.name = `Flag_${country}`;

  const poleMat = new THREE.MeshStandardMaterial({ color: "#383D42", roughness: 0.55, metalness: 0.72 });
  const baseMat = new THREE.MeshStandardMaterial({ color: "#4E493F", roughness: 0.9, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.35, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.55, 10), baseMat);
  base.position.y = 0.275;
  base.castShadow = true;
  base.receiveShadow = true;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5;
  pole.castShadow = true;

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 8), goldMat);
  finial.position.y = poleHeight + 0.26;

  const clothGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 18, 6);
  clothGeo.translate(flagWidth * 0.5, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: createFlagTexture(country),
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.08, poleHeight - flagHeight * 0.5 - 0.18, 0);
  cloth.castShadow = true;

  group.add(base, pole, finial, cloth);

  const updateWind = (phase: number) => {
    const pos = clothGeo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const t = clamp(px / flagWidth, 0, 1);
      pos.setZ(i, Math.sin(px * 1.4 - phase * 4.2 + py * 0.4) * 0.42 * t);
    }
    pos.needsUpdate = true;
    clothGeo.computeVertexNormals();
  };

  return { group, updateWind };
}

export function createStandingMissileLauncher(serial: string, scale = 3.0): THREE.Group {
  const root = new THREE.Group();
  root.name = `StandingMissile_${serial}`;

  const padMat = new THREE.MeshStandardMaterial({ color: "#2B302C", roughness: 0.85, metalness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({ color: "#4D544A", roughness: 0.8, metalness: 0.45 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.65 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 2.4), padMat);
  pad.position.y = 0.275;
  pad.castShadow = true;
  pad.receiveShadow = true;
  pad.add(new THREE.LineSegments(new THREE.EdgesGeometry(pad.geometry), inkLine));

  const erector = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.6, 0.52), accentMat);
  erector.position.set(0, 1.9, -0.78);
  erector.castShadow = true;
  erector.add(new THREE.LineSegments(new THREE.EdgesGeometry(erector.geometry), inkLine));

  const missile: MissileHandle = createMissile({
    serial,
    isFiring: false,
    inkOutlines: true,
    scale,
  });
  // Rotate +PI/2 around X so missile nose (-Z) points straight UP (+Y)
  missile.group.rotation.x = Math.PI / 2;
  missile.group.position.set(0, 1.2 * scale + 0.55, 0.08);

  root.add(pad, erector, missile.group);
  return root;
}

export interface Agni5Handle {
  group: THREE.Group;
  update: (frame: number) => void;
}

export function createAgni5Launcher(): Agni5Handle {
  const root = new THREE.Group();
  root.name = "Agni5Launcher";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.72 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: "#3C462A", roughness: 0.84, metalness: 0.38 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#272C26", roughness: 0.75, metalness: 0.65 });
  const saffronMat = new THREE.MeshStandardMaterial({
    color: "#FF9933",
    emissive: "#FF7A00",
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  // Heavy mobile TEL bed
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 5.2), chassisMat);
  bed.position.y = 0.65;
  bed.castShadow = true;
  bed.receiveShadow = true;
  bed.add(new THREE.LineSegments(new THREE.EdgesGeometry(bed.geometry), inkLine));

  // Heavy tires
  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.44, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.72, 1.72]) {
    for (const wz of [-1.8, 0, 1.8]) {
      const w = new THREE.Mesh(wheelGeo, steelMat);
      w.position.set(wx, 0.55, wz);
      w.castShadow = true;
      root.add(w);
    }
  }

  // Launch collar + glowing lock ring
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.9, 16), steelMat);
  collar.position.set(0, 1.4, 0);
  collar.add(new THREE.LineSegments(new THREE.EdgesGeometry(collar.geometry), inkLine));

  const lockRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.08, 10, 28), saffronMat);
  lockRing.rotation.x = Math.PI / 2;
  lockRing.position.set(0, 1.88, 0);

  // Towering Agni-5 ICBM
  const missile = createMissile({
    serial: "AGNI-5",
    isFiring: false,
    inkOutlines: true,
    scale: 3.7,
  });
  missile.group.rotation.x = Math.PI / 2;
  missile.group.position.set(0, 5.8, 0);

  // Support gantry crane arm
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), steelMat);
  gantry.position.set(-1.35, 3.8, -0.7);
  gantry.castShadow = true;
  gantry.add(new THREE.LineSegments(new THREE.EdgesGeometry(gantry.geometry), inkLine));

  root.add(bed, collar, lockRing, missile.group, gantry);

  return {
    group: root,
    update: (frame: number) => {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);
      saffronMat.emissiveIntensity = frame >= 1113 && frame <= 1390 ? 0.5 + pulse * 0.8 : 0.25;
      lockRing.scale.setScalar(1.0 + (frame >= 1113 ? pulse * 0.06 : 0));
    },
  };
}

export interface IncomingExplosionHandle {
  group: THREE.Group;
  update: (frame: number) => void;
}

/**
 * Scene 1 incoming missile arcing down behind Hero @indiakifauj and detonating at frame 132.
 */
export function createIncomingExplosionRig(): IncomingExplosionHandle {
  const root = new THREE.Group();
  root.name = "BehindHeroExplosionRig";

  const incoming = createMissile({
    serial: "HOSTILE",
    isFiring: true,
    plumeIntensity: 1.3,
    inkOutlines: true,
    scale: 1.35,
  });
  root.add(incoming.group);

  const explosionGroup = new THREE.Group();
  explosionGroup.position.set(-1.6, 0.4, -0.5);
  root.add(explosionGroup);

  const coreMat = new THREE.MeshBasicMaterial({ color: "#FFF7CC", transparent: true, opacity: 1 });
  const fireMat = new THREE.MeshBasicMaterial({ color: "#FF6B1A", transparent: true, opacity: 0.85 });
  const redMat = new THREE.MeshBasicMaterial({ color: "#DC2626", transparent: true, opacity: 0.72 });
  const smokeMat = new THREE.MeshStandardMaterial({ color: "#342F2B", roughness: 0.95, transparent: true, opacity: 0.82 });
  const ringMat = new THREE.MeshBasicMaterial({ color: "#FDBA74", transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), coreMat);
  const fireMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), fireMat);
  const redMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), redMat);
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.45, 28), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;

  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), smokeMat);
    const a = (i / 8) * Math.PI * 2;
    puff.position.set(Math.cos(a) * 1.1, 0.8 + (i % 3) * 0.7, Math.sin(a) * 1.1);
    explosionGroup.add(puff);
    smokePuffs.push(puff);
  }

  explosionGroup.add(coreMesh, fireMesh, redMesh, ringMesh);

  const update = (frame: number) => {
    // Incoming missile flight: frames 62..132
    if (frame >= 62 && frame < 132) {
      incoming.group.visible = true;
      const u = (frame - 62) / 70;
      const sx = -10.5;
      const sy = 15.0;
      const sz = -25.0;
      const ex = -1.6;
      const ey = 0.55;
      const ez = -0.5;
      const px = sx + (ex - sx) * u;
      const py = sy + (ey - sy) * (u * u * 0.7 + u * 0.3);
      const pz = sz + (ez - sz) * u;
      incoming.group.position.set(px, py, pz);
      incoming.group.lookAt(ex, ey, ez);
      incoming.setState({ isFiring: true, plumeIntensity: 1.4, plumePhase: frame * 0.3 });
    } else {
      incoming.group.visible = false;
    }

    // Crisp explosion behind Hero: frames 132..205
    if (frame >= 132 && frame <= 205) {
      explosionGroup.visible = true;
      const dt = (frame - 132) / 73;
      const pop = dt < 0.14 ? dt / 0.14 : 1.0;
      const fade = clamp(1 - Math.max(0, dt - 0.35) / 0.65, 0, 1);

      coreMesh.scale.setScalar((0.6 + pop * 1.5) * fade);
      coreMat.opacity = clamp(1.0 - dt * 1.8, 0, 1);

      fireMesh.scale.setScalar(0.7 + pop * 1.85 + dt * 0.6);
      fireMat.opacity = fade * 0.95;

      redMesh.scale.setScalar(0.8 + pop * 2.1 + dt * 0.8);
      redMesh.position.y = dt * 2.2;
      redMat.opacity = fade * 0.88;

      ringMesh.scale.setScalar(0.8 + dt * 6.5);
      ringMat.opacity = clamp(1.0 - dt * 2.2, 0, 1);

      smokeMat.opacity = fade * 0.88;
      for (let i = 0; i < smokePuffs.length; i++) {
        const a = (i / smokePuffs.length) * Math.PI * 2;
        smokePuffs[i].position.set(
          Math.cos(a) * (1.0 + dt * 3.4),
          0.7 + dt * (3.2 + (i % 3) * 1.1),
          Math.sin(a) * (1.0 + dt * 3.4)
        );
        smokePuffs[i].scale.setScalar((0.8 + dt * 1.6) * Math.max(0.2, fade));
      }
    } else {
      explosionGroup.visible = false;
    }
  };

  update(0);
  return { group: root, update };
}

export function createSecretFileProp(): THREE.Group {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1E2228";
  ctx.fillRect(0, 0, 256, 320);

  // Manila-gold inner file card
  ctx.fillStyle = "#F5E1A4";
  ctx.fillRect(14, 16, 228, 288);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 16, 228, 288);

  // Red TOP SECRET header banner
  ctx.fillStyle = "#DC2626";
  ctx.fillRect(28, 34, 200, 44);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 34, 200, 44);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TOP SECRET", 128, 56);

  // Bold Golden "?" emblem
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(128, 178, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#FACC15";
  ctx.font = "bold 92px sans-serif";
  ctx.fillText("?", 128, 186);

  ctx.fillStyle = "#111111";
  ctx.font = "bold 18px monospace";
  ctx.fillText("FILE #333-G", 128, 276);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.58, 0.04),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.15, emissive: "#422A00", emissiveIntensity: 0.35 })
  );
  box.add(new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: "#111111" })));
  group.add(box);
  return group;
}

export function createCrowdSilhouetteTexture(side: "india" | "enemy"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const uniform = side === "india" ? "#6C7D52" : "#5D6657";
  const gear = side === "india" ? "#465532" : "#3E453B";
  const ink = "#1C1E1B";

  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";

  ctx.fillStyle = uniform;
  ctx.fillRect(38, 146, 18, 88);
  ctx.strokeRect(38, 146, 18, 88);
  ctx.fillRect(72, 146, 18, 88);
  ctx.strokeRect(72, 146, 18, 88);

  ctx.fillRect(32, 76, 64, 74);
  ctx.strokeRect(32, 76, 64, 74);

  ctx.fillStyle = gear;
  ctx.beginPath();
  ctx.arc(64, 48, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#242723";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(22, 118);
  ctx.lineTo(106, 82);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Enhances Golden Jasoos (@gumnaam_a_333) Soldier canvas with a distinct
 * golden/amber tactical stealth vest, glowing beret trim, gold sash, and rim halo.
 */
export function decorateGoldenJasoosCanvas(
  canvas: HTMLCanvasElement,
  texture: THREE.CanvasTexture
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const cx = canvas.width * 0.5;
  const cy = canvas.height * 0.92;
  const sc = 1.12;
  const torsoTop = cy - 232 * sc;

  ctx.save();
  // Soft crisp golden tactical vest plate & shoulder straps
  ctx.fillStyle = "#F59E0B";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(cx - 38 * sc, torsoTop + 14 * sc, 76 * sc, 80 * sc, 10);
  ctx.fill();
  ctx.stroke();

  // Bright gold chest chevron & pockets
  ctx.fillStyle = "#FDE047";
  for (const px of [-28, -8, 12]) {
    ctx.beginPath();
    ctx.roundRect(cx + px * sc, torsoTop + 56 * sc, 16 * sc, 26 * sc, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Distinct "JASOOS" gold chest tag
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(cx - 28 * sc, torsoTop + 21 * sc, 56 * sc, 18 * sc, 4);
  ctx.fill();
  ctx.fillStyle = "#FDE047";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JASOOS", cx, torsoTop + 30 * sc);

  // Golden stealth beret crown trim & star glow
  const headY = torsoTop - 64 * sc;
  ctx.fillStyle = "#FACC15";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx - 28 * sc, headY - 46 * sc, 15 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#B45309";
  ctx.beginPath();
  ctx.arc(cx - 28 * sc, headY - 46 * sc, 7 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  texture.needsUpdate = true;
}
