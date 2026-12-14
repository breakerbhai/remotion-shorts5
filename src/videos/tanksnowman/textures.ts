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
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1024x1024 procedural weathered metallic tank armor textures:
 * - Multi-layered olive-drab & gunmetal tactical camouflage wear
 * - Crisp panel borders, weld beads, dome rivets/hex bolts
 * - Metallic bare-steel edge scratches (roughness ~0.25) & dark oil grime / frost (roughness ~0.65)
 */
export function createTankArmorTextures(): PBRTextureSet {
  const size = 1024;
  const rng = createRng(104729);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  // Base olive-drab / gunmetal armor coat
  ctxCol.fillStyle = "#3c4538";
  ctxCol.fillRect(0, 0, size, size);

  // Neutral bump baseline
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);

  // Base painted steel roughness (~0.42 -> 107/255)
  ctxRgh.fillStyle = "rgb(108,108,108)";
  ctxRgh.fillRect(0, 0, size, size);

  // Broad multi-layered olive-drab / dark gunmetal tactical wear mottling
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 28 + rng() * 95;
    const ry = 20 + rng() * 75;
    const ang = rng() * Math.PI;
    const mode = rng();
    ctxCol.fillStyle =
      mode < 0.36
        ? "rgba(46,54,48,0.22)"
        : mode < 0.72
          ? "rgba(74,82,66,0.18)"
          : "rgba(32,37,40,0.2)";
    ctxCol.beginPath();
    ctxCol.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    ctxCol.fill();

    // Dirty/worn paint raises roughness slightly toward 0.56
    ctxRgh.fillStyle = mode < 0.5 ? "rgba(145,145,145,0.24)" : "rgba(92,92,92,0.24)";
    ctxRgh.beginPath();
    ctxRgh.ellipse(x, y, rx * 0.9, ry * 0.9, ang, 0, Math.PI * 2);
    ctxRgh.fill();
  }

  // Fine rolled-steel micro-grain
  for (let i = 0; i < 3200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 3 + rng() * 14;
    const dark = rng() > 0.5;
    ctxBmp.fillStyle = dark ? "rgba(104,104,104,0.11)" : "rgba(154,154,154,0.11)";
    ctxBmp.beginPath();
    ctxBmp.arc(x, y, r, 0, Math.PI * 2);
    ctxBmp.fill();
  }

  // Armor panel grid + dark weld seams + edge wear + crisp bolts/rivets
  const panels = [0, 256, 512, 768, 1024];
  for (let i = 0; i < panels.length - 1; i++) {
    for (let j = 0; j < panels.length - 1; j++) {
      const px = panels[i];
      const py = panels[j];
      const pw = panels[i + 1] - px;
      const ph = panels[j + 1] - py;

      const shade = rng() > 0.5;
      ctxCol.fillStyle = shade
        ? "rgba(105,114,96,0.09)"
        : "rgba(24,28,25,0.11)";
      ctxCol.fillRect(px + 4, py + 4, pw - 8, ph - 8);

      // Dark oil grime pooling along lower seam of each panel
      const grimeGrad = ctxCol.createLinearGradient(0, py + ph - 48, 0, py + ph);
      grimeGrad.addColorStop(0, "rgba(16,18,17,0)");
      grimeGrad.addColorStop(1, "rgba(16,18,17,0.44)");
      ctxCol.fillStyle = grimeGrad;
      ctxCol.fillRect(px + 4, py + ph - 48, pw - 8, 44);

      const grimeRgh = ctxRgh.createLinearGradient(0, py + ph - 48, 0, py + ph);
      grimeRgh.addColorStop(0, "rgba(166,166,166,0)");
      grimeRgh.addColorStop(1, "rgba(166,166,166,0.55)"); // ~0.65 roughness in grime
      ctxRgh.fillStyle = grimeRgh;
      ctxRgh.fillRect(px + 4, py + ph - 48, pw - 8, 44);

      // Recessed panel seam
      ctxCol.strokeStyle = "rgba(14,17,15,0.84)";
      ctxCol.lineWidth = 4;
      ctxCol.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

      ctxBmp.strokeStyle = "rgb(32,32,32)";
      ctxBmp.lineWidth = 6;
      ctxBmp.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

      // Raised weld bead + bare metallic edge glint
      ctxBmp.strokeStyle = "rgba(220,220,220,0.75)";
      ctxBmp.lineWidth = 3;
      ctxBmp.strokeRect(px + 8, py + 8, pw - 16, ph - 16);

      ctxCol.strokeStyle = "rgba(155,166,174,0.34)";
      ctxCol.lineWidth = 2;
      ctxCol.strokeRect(px + 7, py + 7, pw - 14, ph - 14);

      ctxRgh.strokeStyle = "rgb(66,66,66)"; // ~0.26 bare metal along panel edge
      ctxRgh.lineWidth = 3;
      ctxRgh.strokeRect(px + 7, py + 7, pw - 14, ph - 14);

      // Metallic rivets & hex bolts around panel perimeter
      const step = 36;
      for (let rx = px + 24; rx < px + pw - 18; rx += step) {
        drawBoltOrRivet(ctxCol, ctxBmp, ctxRgh, rx, py + 18);
        drawBoltOrRivet(ctxCol, ctxBmp, ctxRgh, rx, py + ph - 18);
      }
      for (let ry = py + 54; ry < py + ph - 36; ry += step) {
        drawBoltOrRivet(ctxCol, ctxBmp, ctxRgh, px + 18, ry);
        drawBoltOrRivet(ctxCol, ctxBmp, ctxRgh, px + pw - 18, ry);
      }
    }
  }

  // Sharp bare-steel battle scratches (roughness ~0.25 -> rgb(64,64,64))
  for (let s = 0; s < 320; s++) {
    const x1 = rng() * size;
    const y1 = rng() * size;
    const len = 12 + rng() * 56;
    const ang = (rng() - 0.5) * 1.1;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;

    ctxCol.strokeStyle =
      rng() > 0.35 ? "rgba(192,202,212,0.68)" : "rgba(25,28,27,0.52)";
    ctxCol.lineWidth = 1.2 + rng() * 2.0;
    ctxCol.beginPath();
    ctxCol.moveTo(x1, y1);
    ctxCol.lineTo(x2, y2);
    ctxCol.stroke();

    ctxBmp.strokeStyle = "rgb(45,45,45)";
    ctxBmp.lineWidth = 2.4;
    ctxBmp.beginPath();
    ctxBmp.moveTo(x1, y1);
    ctxBmp.lineTo(x2, y2);
    ctxBmp.stroke();

    ctxRgh.strokeStyle = "rgb(64,64,64)"; // 0.25 bare steel
    ctxRgh.lineWidth = 2.6;
    ctxRgh.beginPath();
    ctxRgh.moveTo(x1, y1);
    ctxRgh.lineTo(x2, y2);
    ctxRgh.stroke();
  }

  // White frost & rime accumulation patches (roughness ~0.65 -> rgb(166,166,166))
  for (let f = 0; f < 950; f++) {
    const fx = rng() * size;
    const fy = rng() * size;
    const fr = 2 + rng() * 9;
    ctxCol.fillStyle = `rgba(226,238,248,${0.08 + rng() * 0.2})`;
    ctxCol.beginPath();
    ctxCol.arc(fx, fy, fr, 0, Math.PI * 2);
    ctxCol.fill();

    ctxRgh.fillStyle = "rgba(166,166,166,0.4)";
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

function drawBoltOrRivet(
  ctxCol: CanvasRenderingContext2D,
  ctxBmp: CanvasRenderingContext2D,
  ctxRgh: CanvasRenderingContext2D,
  x: number,
  y: number
) {
  ctxCol.fillStyle = "rgba(14,17,16,0.72)";
  ctxCol.beginPath();
  ctxCol.arc(x + 1.2, y + 1.2, 4.4, 0, Math.PI * 2);
  ctxCol.fill();

  ctxCol.fillStyle = "#6c7578";
  ctxCol.beginPath();
  ctxCol.arc(x, y, 3.8, 0, Math.PI * 2);
  ctxCol.fill();

  ctxBmp.fillStyle = "rgb(245,245,245)";
  ctxBmp.beginPath();
  ctxBmp.arc(x, y, 4.0, 0, Math.PI * 2);
  ctxBmp.fill();

  ctxRgh.fillStyle = "rgb(64,64,64)"; // shiny metallic rivet head
  ctxRgh.beginPath();
  ctxRgh.arc(x, y, 3.8, 0, Math.PI * 2);
  ctxRgh.fill();
}

/**
 * 512x512 high-contrast metallic steel track links with packed snow & mud in recesses.
 */
export function createTrackTextures(): PBRTextureSet {
  const size = 512;
  const rng = createRng(88211);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = "#1d2023";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(60,60,60)";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "rgb(175,175,175)";
  ctxRgh.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 64) {
    // Raised steel track shoe
    ctxCol.fillStyle = "#31363c";
    ctxCol.fillRect(14, y + 8, size - 28, 36);
    ctxBmp.fillStyle = "rgb(235,235,235)";
    ctxBmp.fillRect(14, y + 8, size - 28, 36);

    // High-contrast polished steel grouser bar & teeth glint
    ctxCol.fillStyle = "#95a0aa";
    ctxCol.fillRect(24, y + 20, size - 48, 12);
    ctxRgh.fillStyle = "rgb(68,68,68)"; // shiny worn steel teeth
    ctxRgh.fillRect(24, y + 20, size - 48, 12);

    // Packed snow & frozen mud in link hinge gaps
    ctxCol.fillStyle = "rgba(222,234,246,0.58)";
    ctxCol.fillRect(22, y + 46, size - 44, 13);
    ctxCol.fillStyle = "rgba(58,48,38,0.38)";
    ctxCol.fillRect(36, y + 49, size - 72, 7);
    ctxRgh.fillStyle = "rgb(195,195,195)";
    ctxRgh.fillRect(22, y + 46, size - 44, 13);
  }

  for (let i = 0; i < 800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    ctxCol.fillStyle = `rgba(218,232,244,${rng() * 0.3})`;
    ctxCol.fillRect(x, y, 2.5, 2.5);
  }

  return {
    map: finalizeTexture(cCol, true, 1, 6),
    bumpMap: finalizeTexture(cBmp, false, 1, 6),
    roughnessMap: finalizeTexture(cRgh, false, 1, 6),
  };
}

/**
 * 1024x1024 sparkling packed arctic snow & high-frequency crystalline ice bump/roughness textures.
 */
export function createSnowTextures(): PBRTextureSet {
  const size = 1024;
  const rng = createRng(44197);
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = "#edf4fb";
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = "rgb(128,128,128)";
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = "rgb(175,175,175)";
  ctxRgh.fillRect(0, 0, size, size);

  // Subsurface cool-blue snow pockets + bright wind-blown crests
  for (let i = 0; i < 4200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 8 + rng() * 34;
    const ry = 3 + rng() * 11;
    const cool = rng() > 0.48;
    ctxCol.fillStyle = cool
      ? "rgba(182,209,238,0.20)"
      : "rgba(255,255,255,0.28)";
    ctxCol.beginPath();
    ctxCol.ellipse(x, y, rx, ry, 0.24, 0, Math.PI * 2);
    ctxCol.fill();

    ctxBmp.fillStyle = cool
      ? "rgba(76,76,76,0.22)"
      : "rgba(195,195,195,0.22)";
    ctxBmp.beginPath();
    ctxBmp.ellipse(x, y, rx * 0.72, ry * 0.72, 0.24, 0, Math.PI * 2);
    ctxBmp.fill();
  }

  // High-frequency granular ice crust bump noise
  for (let i = 0; i < 9000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng() > 0.5 ? 215 : 65;
    ctxBmp.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctxBmp.fillRect(x, y, 2, 2);
  }

  // Micro crystalline ice-sparkle facets (sharp low roughness glints)
  for (let i = 0; i < 5200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const sparkle = rng() > 0.72;
    ctxRgh.fillStyle = sparkle ? "rgb(20,20,20)" : "rgb(210,210,210)";
    ctxRgh.fillRect(x, y, sparkle ? 2.5 : 2, sparkle ? 2.5 : 2);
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
 * Offline procedural equirectangular PMREM reflection map for metallic tank & ice reflections.
 */
export function createArcticEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#2c4c76");
  grad.addColorStop(0.36, "#7aa8d8");
  grad.addColorStop(0.49, "#e6eef8");
  grad.addColorStop(0.52, "#d4e1ef");
  grad.addColorStop(1.0, "#344658");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Low-angle golden-amber arctic sun reflection disk
  const sunGrad = ctx.createRadialGradient(360, 108, 2, 360, 108, 72);
  sunGrad.addColorStop(0, "#ffffff");
  sunGrad.addColorStop(0.2, "#ffd59c");
  sunGrad.addColorStop(0.58, "rgba(255,204,138,0.38)");
  sunGrad.addColorStop(1, "rgba(255,204,138,0)");
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(360, 108, 72, 0, Math.PI * 2);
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
