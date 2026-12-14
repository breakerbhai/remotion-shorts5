import * as THREE from "three";
import { createRng } from "./story";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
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
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural olive-drab / gunmetal tank armor textures:
 * - Painted steel armor panels, weld seams, dome rivets, edge scratches, frost dusting.
 * - Calibrated roughnessMap centered so material roughness: 0.35 renders crisp metallic reflections.
 */
export function createTankArmorTextures(): PBRTextureSet {
  const size = 512;
  const rng = createRng(104729);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  // Base olive-drab / gunmetal armor coat
  ctxCol.fillStyle = "#3f4739";
  ctxCol.fillRect(0, 0, size, size);

  // Mid-height neutral bump
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);

  // Roughness base (~215/255 * 0.35 ≈ 0.30..0.38 with bright/dark variation)
  ctxRgh.fillStyle = "rgb(218,218,218)";
  ctxRgh.fillRect(0, 0, size, size);

  // Subtle rolled steel mottling & gunmetal shading
  for (let i = 0; i < 1800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 26;
    const dark = rng() > 0.48;
    ctxCol.fillStyle = dark ? "rgba(32,38,34,0.08)" : "rgba(92,102,88,0.07)";
    ctxCol.beginPath();
    ctxCol.arc(x, y, r, 0, Math.PI * 2);
    ctxCol.fill();

    ctxBmp.fillStyle = dark ? "rgba(110,110,110,0.09)" : "rgba(148,148,148,0.09)";
    ctxBmp.beginPath();
    ctxBmp.arc(x, y, r * 0.7, 0, Math.PI * 2);
    ctxBmp.fill();

    ctxRgh.fillStyle = dark ? "rgba(245,245,245,0.12)" : "rgba(175,175,175,0.12)";
    ctxRgh.beginPath();
    ctxRgh.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctxRgh.fill();
  }

  // Armor panel grid + dark weld seams + edge wear
  const panels = [0, 128, 256, 384, 512];
  for (let i = 0; i < panels.length - 1; i++) {
    for (let j = 0; j < panels.length - 1; j++) {
      const px = panels[i];
      const py = panels[j];
      const pw = panels[i + 1] - px;
      const ph = panels[j + 1] - py;

      // Slight per-plate tone variation
      const shade = Math.floor((rng() - 0.5) * 14);
      ctxCol.fillStyle =
        shade > 0 ? `rgba(110,118,104,0.09)` : `rgba(24,28,24,0.09)`;
      ctxCol.fillRect(px + 3, py + 3, pw - 6, ph - 6);

      // Recessed panel seam
      ctxCol.strokeStyle = "rgba(18,22,19,0.72)";
      ctxCol.lineWidth = 3;
      ctxCol.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);

      ctxBmp.strokeStyle = "rgb(45,45,45)";
      ctxBmp.lineWidth = 4;
      ctxBmp.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);

      // Raised weld bead beside seam
      ctxBmp.strokeStyle = "rgba(210,210,210,0.65)";
      ctxBmp.lineWidth = 2;
      ctxBmp.strokeRect(px + 5, py + 5, pw - 10, ph - 10);

      // Metallic rivets along plate perimeter
      const step = 22;
      for (let rx = px + 14; rx < px + pw - 10; rx += step) {
        drawRivet(ctxCol, ctxBmp, ctxRgh, rx, py + 10);
        drawRivet(ctxCol, ctxBmp, ctxRgh, rx, py + ph - 10);
      }
      for (let ry = py + 28; ry < py + ph - 18; ry += step) {
        drawRivet(ctxCol, ctxBmp, ctxRgh, px + 10, ry);
        drawRivet(ctxCol, ctxBmp, ctxRgh, px + pw - 10, ry);
      }
    }
  }

  // Weathered bare-steel edge scratches & battle chips
  for (let s = 0; s < 140; s++) {
    const x1 = rng() * size;
    const y1 = rng() * size;
    const len = 8 + rng() * 34;
    const ang = (rng() - 0.5) * 0.9;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;

    ctxCol.strokeStyle = "rgba(175,184,192,0.52)";
    ctxCol.lineWidth = 1 + rng() * 1.4;
    ctxCol.beginPath();
    ctxCol.moveTo(x1, y1);
    ctxCol.lineTo(x2, y2);
    ctxCol.stroke();

    ctxBmp.strokeStyle = "rgb(60,60,60)";
    ctxBmp.lineWidth = 1.6;
    ctxBmp.beginPath();
    ctxBmp.moveTo(x1, y1);
    ctxBmp.lineTo(x2, y2);
    ctxBmp.stroke();

    // Bare scratched steel is glossier (darker in roughness map)
    ctxRgh.strokeStyle = "rgb(95,95,95)";
    ctxRgh.lineWidth = 2;
    ctxRgh.beginPath();
    ctxRgh.moveTo(x1, y1);
    ctxRgh.lineTo(x2, y2);
    ctxRgh.stroke();
  }

  // Subtle frost & rime accumulation speckles
  for (let f = 0; f < 650; f++) {
    const fx = rng() * size;
    const fy = rng() * size;
    const fr = 1 + rng() * 4.5;
    ctxCol.fillStyle = `rgba(220,232,244,${0.06 + rng() * 0.14})`;
    ctxCol.beginPath();
    ctxCol.arc(fx, fy, fr, 0, Math.PI * 2);
    ctxCol.fill();

    ctxRgh.fillStyle = "rgba(255,255,255,0.22)";
    ctxRgh.beginPath();
    ctxRgh.arc(fx, fy, fr, 0, Math.PI * 2);
    ctxRgh.fill();
  }

  return {
    map: finalizeTexture(cCol, true, 2, 2),
    bumpMap: finalizeTexture(cBmp, false, 2, 2),
    roughnessMap: finalizeTexture(cRgh, false, 2, 2),
  };
}

function drawRivet(
  ctxCol: CanvasRenderingContext2D,
  ctxBmp: CanvasRenderingContext2D,
  ctxRgh: CanvasRenderingContext2D,
  x: number,
  y: number
) {
  ctxCol.fillStyle = "rgba(25,28,26,0.55)";
  ctxCol.beginPath();
  ctxCol.arc(x + 0.7, y + 0.7, 2.7, 0, Math.PI * 2);
  ctxCol.fill();

  ctxCol.fillStyle = "#5c645e";
  ctxCol.beginPath();
  ctxCol.arc(x, y, 2.3, 0, Math.PI * 2);
  ctxCol.fill();

  ctxBmp.fillStyle = "rgb(235,235,235)";
  ctxBmp.beginPath();
  ctxBmp.arc(x, y, 2.5, 0, Math.PI * 2);
  ctxBmp.fill();

  ctxRgh.fillStyle = "rgb(115,115,115)";
  ctxRgh.beginPath();
  ctxRgh.arc(x, y, 2.3, 0, Math.PI * 2);
  ctxRgh.fill();
}

/**
 * Steel/rubber caterpillar tread texture with packed snow in recesses.
 */
export function createTrackTextures(): PBRTextureSet {
  const size = 256;
  const rng = createRng(88211);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = "#222528";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(80,80,80)";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "rgb(200,200,200)";
  ctxRgh.fillRect(0, 0, size, size);

  // Horizontal grouser bars + center guide teeth
  for (let y = 0; y < size; y += 32) {
    ctxCol.fillStyle = "#34393e";
    ctxCol.fillRect(8, y + 4, size - 16, 18);
    ctxBmp.fillStyle = "rgb(225,225,225)";
    ctxBmp.fillRect(8, y + 4, size - 16, 18);

    // Snow packed in tread gaps
    ctxCol.fillStyle = "rgba(218,229,240,0.45)";
    ctxCol.fillRect(14, y + 23, size - 28, 7);

    // Metallic wear on top of grousers
    ctxCol.fillStyle = "rgba(155,165,172,0.42)";
    ctxCol.fillRect(16, y + 9, size - 32, 6);
    ctxRgh.fillStyle = "rgb(110,110,110)";
    ctxRgh.fillRect(16, y + 9, size - 32, 6);
  }

  for (let i = 0; i < 400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctxCol.fillStyle = `rgba(210,224,238,${rng() * 0.25})`;
    ctxCol.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(cCol, true, 1, 6),
    bumpMap: finalizeTexture(cBmp, false, 1, 6),
    roughnessMap: finalizeTexture(cRgh, false, 1, 6),
  };
}

/**
 * Packed arctic snow & ice-crystal sparkle bump/roughness textures.
 */
export function createSnowTextures(): PBRTextureSet {
  const size = 512;
  const rng = createRng(44197);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = "#eef4fa";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "rgb(208,208,208)";
  ctxRgh.fillRect(0, 0, size, size);

  // Soft wind-blown snow grain & subtle blue shadow pockets
  for (let i = 0; i < 2400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 6 + rng() * 24;
    const ry = 2 + rng() * 8;
    const cool = rng() > 0.5;
    ctxCol.fillStyle = cool
      ? "rgba(205,222,240,0.16)"
      : "rgba(252,254,255,0.22)";
    ctxCol.beginPath();
    ctxCol.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
    ctxCol.fill();

    ctxBmp.fillStyle = cool
      ? "rgba(95,95,95,0.18)"
      : "rgba(175,175,175,0.18)";
    ctxBmp.beginPath();
    ctxBmp.ellipse(x, y, rx * 0.7, ry * 0.7, 0.25, 0, Math.PI * 2);
    ctxBmp.fill();
  }

  // Micro ice-crystal sparkle facets (low roughness pinpoints)
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctxRgh.fillStyle = rng() > 0.75 ? "rgb(35,35,35)" : "rgb(230,230,230)";
    ctxRgh.fillRect(x, y, 1.5, 1.5);
  }

  return {
    map: finalizeTexture(cCol, true, 12, 12),
    bumpMap: finalizeTexture(cBmp, false, 12, 12),
    roughnessMap: finalizeTexture(cRgh, false, 12, 12),
  };
}

/**
 * Knitted wool scarf texture (crimson & cream stripes with yarn ribs).
 */
export function createScarfTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);

  for (let y = 0; y < size; y += 32) {
    const isCream = (y / 32) % 4 === 0;
    ctxCol.fillStyle = isCream ? "#e8dfd2" : "#9c1d24";
    ctxCol.fillRect(0, y, size, 32);
  }
  ctxBmp.fillStyle = "rgb(110,110,110)";
  ctxBmp.fillRect(0, 0, size, size);

  // Wool knit ribs
  for (let x = 0; x < size; x += 8) {
    for (let y = 0; y < size; y += 8) {
      ctxCol.fillStyle = "rgba(0,0,0,0.14)";
      ctxCol.fillRect(x, y, 3, 6);
      ctxBmp.fillStyle = "rgb(220,220,220)";
      ctxBmp.fillRect(x + 2, y + 1, 4, 6);
    }
  }

  return {
    map: finalizeTexture(cCol, true, 3, 1),
    bumpMap: finalizeTexture(cBmp, false, 3, 1),
  };
}

/**
 * Soft multi-lobe volumetric smoke / snow mist billboard texture.
 */
export function createSmokeSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const rng = createRng(9931);
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  // Soft cloudy lobes so particle puffs read volumetrically
  for (let i = 0; i < 16; i++) {
    const ang = rng() * Math.PI * 2;
    const dist = rng() * 20;
    const cx = size * 0.5 + Math.cos(ang) * dist;
    const cy = size * 0.5 + Math.sin(ang) * dist;
    const r = 24 + rng() * 24;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    grad.addColorStop(0, "rgba(255,255,255,0.28)");
    grad.addColorStop(0.55, "rgba(240,245,252,0.12)");
    grad.addColorStop(1, "rgba(240,245,252,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Offline procedural equirectangular PMREM reflection map for photorealistic metallic armor.
 */
export function createArcticEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);

  // Sky -> horizon -> snow bounce gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#385a82");
  grad.addColorStop(0.38, "#8bb0d4");
  grad.addColorStop(0.49, "#e6eef6");
  grad.addColorStop(0.52, "#d8e3ed");
  grad.addColorStop(1.0, "#506072");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Low-angle golden arctic sun disk for sharp metallic specular highlights
  const sunGrad = ctx.createRadialGradient(360, 108, 2, 360, 108, 64);
  sunGrad.addColorStop(0, "#ffffff");
  sunGrad.addColorStop(0.18, "#ffe3b8");
  sunGrad.addColorStop(0.55, "rgba(255,212,158,0.35)");
  sunGrad.addColorStop(1, "rgba(255,212,158,0)");
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(360, 108, 64, 0, Math.PI * 2);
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
