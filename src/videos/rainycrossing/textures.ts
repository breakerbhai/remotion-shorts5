import * as THREE from "three";
import { createRng } from "./story";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeCanvas(
  w: number,
  h: number
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered metallic teal-blue delivery van paint (#2b4c5e) with brushed steel streaks,
 * wet gloss on upper panels (roughness 0.28) and mud-splashed lower rockers (roughness 0.62).
 */
export function createVanPaintTextures(): PBRTextureSet {
  const size = 512;
  const rng = createRng(91234);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  // Base faded teal-blue enamel
  ctxCol.fillStyle = "#2b4c5e";
  ctxCol.fillRect(0, 0, size, size);

  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);

  // Wet panel base roughness (~0.28 -> rgb(71,71,71))
  ctxRgh.fillStyle = "rgb(72,72,72)";
  ctxRgh.fillRect(0, 0, size, size);

  // Brushed horizontal metal grain & subtle faded weathering
  for (let i = 0; i < 900; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 18 + rng() * 64;
    ctxCol.fillStyle =
      rng() > 0.5 ? "rgba(62,98,118,0.12)" : "rgba(22,38,48,0.12)";
    ctxCol.fillRect(x, y, len, 1.5);
    ctxBmp.fillStyle =
      rng() > 0.5 ? "rgba(150,150,150,0.15)" : "rgba(105,105,105,0.15)";
    ctxBmp.fillRect(x, y, len, 1.5);
  }

  // Vertical rain-runoff streaks on body panels
  for (let i = 0; i < 110; i++) {
    const x = rng() * size;
    const y = rng() * (size * 0.7);
    const h = 40 + rng() * 160;
    ctxCol.fillStyle = "rgba(18,32,42,0.14)";
    ctxCol.fillRect(x, y, 2.5, h);
    ctxRgh.fillStyle = "rgb(54,54,54)"; // glossy wet streak
    ctxRgh.fillRect(x, y, 2.5, h);
  }

  // Mud-splashed lower rocker panels (bottom 24% -> roughness ~0.62 -> rgb(158,158,158))
  const mudGrad = ctxCol.createLinearGradient(0, size * 0.72, 0, size);
  mudGrad.addColorStop(0, "rgba(66,52,38,0)");
  mudGrad.addColorStop(1, "rgba(62,48,36,0.72)");
  ctxCol.fillStyle = mudGrad;
  ctxCol.fillRect(0, size * 0.72, size, size * 0.28);

  const mudRgh = ctxRgh.createLinearGradient(0, size * 0.72, 0, size);
  mudRgh.addColorStop(0, "rgba(158,158,158,0)");
  mudRgh.addColorStop(1, "rgba(158,158,158,0.92)");
  ctxRgh.fillStyle = mudRgh;
  ctxRgh.fillRect(0, size * 0.72, size, size * 0.28);

  for (let s = 0; s < 350; s++) {
    const sx = rng() * size;
    const sy = size * 0.68 + rng() * size * 0.32;
    const sr = 1.5 + rng() * 5.5;
    ctxCol.fillStyle = "rgba(58,45,32,0.52)";
    ctxCol.beginPath();
    ctxCol.arc(sx, sy, sr, 0, Math.PI * 2);
    ctxCol.fill();
    ctxBmp.fillStyle = "rgb(185,185,185)";
    ctxBmp.beginPath();
    ctxBmp.arc(sx, sy, sr, 0, Math.PI * 2);
    ctxBmp.fill();
  }

  // Rust/paint chip speckles along edges
  for (let r = 0; r < 95; r++) {
    const rx = rng() * size;
    const ry = rng() * size;
    ctxCol.fillStyle = "rgba(116,64,42,0.45)";
    ctxCol.fillRect(rx, ry, 2 + rng() * 6, 2 + rng() * 4);
  }

  return {
    map: finalizeTexture(cCol, true, 1, 1),
    bumpMap: finalizeTexture(cBmp, false, 1, 1),
    roughnessMap: finalizeTexture(cRgh, false, 1, 1),
  };
}

/**
 * Rain-drenched asphalt road with aggregate micro-bump and mirror-smooth rainwater puddles.
 */
export function createWetAsphaltTextures(): PBRTextureSet {
  const size = 512;
  const rng = createRng(65109);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = "#1c2026";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);
  // Damp asphalt baseline roughness (~0.36)
  ctxRgh.fillStyle = "rgb(95,95,95)";
  ctxRgh.fillRect(0, 0, size, size);

  // Asphalt pebble aggregate noise
  for (let i = 0; i < 6000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = 22 + Math.floor(rng() * 34);
    ctxCol.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctxCol.fillRect(x, y, 2, 2);

    const bv = rng() > 0.5 ? 190 : 70;
    ctxBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
    ctxBmp.fillRect(x, y, 2, 2);
  }

  // Mirror-smooth rainwater puddles (dark albedo, flat bump, very low roughness 0.05)
  for (let p = 0; p < 14; p++) {
    const px = 40 + rng() * (size - 80);
    const py = 40 + rng() * (size - 80);
    const rx = 28 + rng() * 62;
    const ry = 24 + rng() * 58;
    const ang = rng() * Math.PI;

    ctxCol.fillStyle = "rgba(12,16,22,0.55)";
    ctxCol.beginPath();
    ctxCol.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
    ctxCol.fill();

    ctxBmp.fillStyle = "rgba(128,128,128,0.85)";
    ctxBmp.beginPath();
    ctxBmp.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
    ctxBmp.fill();

    ctxRgh.fillStyle = "rgba(14,14,14,0.92)";
    ctxRgh.beginPath();
    ctxRgh.ellipse(px, py, rx, ry, ang, 0, Math.PI * 2);
    ctxRgh.fill();
  }

  return {
    map: finalizeTexture(cCol, true, 2, 6),
    bumpMap: finalizeTexture(cBmp, false, 2, 6),
    roughnessMap: finalizeTexture(cRgh, false, 2, 6),
  };
}

/**
 * Glass raindrop streaks bump/roughness texture for windshield & open door drop-glass.
 */
export function createGlassRainTextures(): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const rng = createRng(31415);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "rgb(20,20,20)"; // clean wet glass roughness ~0.08
  ctxRgh.fillRect(0, 0, size, size);

  // Slanted raindrop rivulets & micro droplets
  for (let i = 0; i < 160; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1.2 + rng() * 2.8;
    ctxBmp.fillStyle = "rgb(215,215,215)";
    ctxBmp.beginPath();
    ctxBmp.arc(x, y, r, 0, Math.PI * 2);
    ctxBmp.fill();

    ctxRgh.fillStyle = "rgb(65,65,65)";
    ctxRgh.beginPath();
    ctxRgh.arc(x, y, r, 0, Math.PI * 2);
    ctxRgh.fill();
  }
  for (let s = 0; s < 35; s++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 18 + rng() * 44;
    ctxBmp.strokeStyle = "rgba(195,195,195,0.7)";
    ctxBmp.lineWidth = 1.6;
    ctxBmp.beginPath();
    ctxBmp.moveTo(x, y);
    ctxBmp.lineTo(x - 4, y + len);
    ctxBmp.stroke();
  }

  return {
    bumpMap: finalizeTexture(cBmp, false, 1, 1),
    roughnessMap: finalizeTexture(cRgh, false, 1, 1),
  };
}

/**
 * Weathered wooden sleeper & fabric weave bump texture.
 */
export function createWoodSleeperTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const rng = createRng(78123);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);

  ctxCol.fillStyle = "#36271d";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const y = rng() * size;
    ctxCol.fillStyle =
      rng() > 0.5 ? "rgba(22,14,10,0.45)" : "rgba(74,56,42,0.32)";
    ctxCol.fillRect(0, y, size, 1.5 + rng() * 3);
    ctxBmp.fillStyle =
      rng() > 0.5 ? "rgba(70,70,70,0.5)" : "rgba(190,190,190,0.45)";
    ctxBmp.fillRect(0, y, size, 1.5 + rng() * 3);
  }

  return {
    map: finalizeTexture(cCol, true, 1, 1),
    bumpMap: finalizeTexture(cBmp, false, 1, 1),
  };
}

/**
 * Offline PMREMGenerator rainy night sky + sodium streetlamp + moonlight reflection environment map.
 */
export function createNightCrossingEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#0a1322");
  grad.addColorStop(0.42, "#1c304d");
  grad.addColorStop(0.5, "#25384d");
  grad.addColorStop(0.55, "#151d26");
  grad.addColorStop(1.0, "#090d14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Cold moon glow in upper sky
  const moon = ctx.createRadialGradient(350, 62, 2, 350, 62, 58);
  moon.addColorStop(0, "#d4e8ff");
  moon.addColorStop(0.35, "rgba(130,180,235,0.42)");
  moon.addColorStop(1, "rgba(130,180,235,0)");
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(350, 62, 58, 0, Math.PI * 2);
  ctx.fill();

  // Warm sodium-vapor streetlamp & crossing red reflection spots for wet metal glints
  const lamp = ctx.createRadialGradient(145, 112, 2, 145, 112, 42);
  lamp.addColorStop(0, "#ffcf85");
  lamp.addColorStop(0.45, "rgba(255,170,68,0.38)");
  lamp.addColorStop(1, "rgba(255,170,68,0)");
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(145, 112, 42, 0, Math.PI * 2);
  ctx.fill();

  const redSig = ctx.createRadialGradient(185, 120, 2, 185, 120, 24);
  redSig.addColorStop(0, "rgba(255,50,50,0.75)");
  redSig.addColorStop(1, "rgba(255,50,50,0)");
  ctx.fillStyle = redSig;
  ctx.beginPath();
  ctx.arc(185, 120, 24, 0, Math.PI * 2);
  ctx.fill();

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;
  equirect.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT.texture;
}
