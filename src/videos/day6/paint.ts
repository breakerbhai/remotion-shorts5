// Hand-painted Canvas2D textures for Day 6 (workshop walls, floor tiles, timber, upholstery fabric,
// asphalt street, shutters, clock dial, JANIPUR signboard, 3D scale plaques, and clouds).
import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};

const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, repeat = true) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};

export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};

const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const _jc = new THREE.Color(), _hsl = { h: 0, s: 0, l: 0 };
const jit = (r: () => number, hex: string, dv = 0.09, dh = 4, ds = 0.12) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.95, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};

export const workshopFloorHD = () => ctex("wsFloor", 512, 512, (g, r) => {
  g.fillStyle = "#9d9284"; g.fillRect(0, 0, 512, 512);
  const cols = ["#b8ad9d", "#aea394", "#c2b7a7", "#a59b8c"];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = jit(r, pick(r, cols), 0.08, 3, 0.08);
    g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
    g.fillStyle = "rgba(255,250,240,0.08)";
    g.fillRect(x * 128 + 5, y * 128 + 5, 118, 12);
    for (let k = 0; k < 14; k++) {
      g.fillStyle = r() < 0.5 ? "rgba(60,50,40,0.08)" : "rgba(255,255,255,0.06)";
      g.beginPath(); g.arc(x * 128 + 10 + r() * 108, y * 128 + 10 + r() * 108, 2 + r() * 5, 0, Math.PI * 2); g.fill();
    }
  }
  // sawdust flecks near workshop center
  for (let i = 0; i < 90; i++) {
    g.fillStyle = pick(r, ["#cfa76e", "#b98e55", "#dfc08b"]);
    g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 2);
  }
});

export const plasterWallHD = (key = "wsWall", base = "#dfc7a7") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(180,145,105,0.12)" : "rgba(255,248,236,0.14)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 48, 12 + r() * 32, r() * 3, 0, Math.PI * 2); g.fill();
  }
  // lower painted dado band
  g.fillStyle = "#b89572"; g.fillRect(0, 355, 512, 157);
  g.fillStyle = "#6c4e38"; g.fillRect(0, 352, 512, 7);
  // subtle cracks / plaster wear
  g.strokeStyle = "rgba(85,62,42,0.22)"; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    let x = r() * 512, y = r() * 340;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 32; y += 8 + r() * 22; g.lineTo(x, y); }
    g.stroke();
  }
});

export const brickHD = (key = "brick", cols = ["#b9674f", "#ad5c45", "#c4745a", "#9e513c"]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#8a7c6e"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 12; row++) {
    const h = 42.6;
    let x = (row % 2) * -45;
    while (x < 512) {
      const w = 88 + r() * 14;
      g.fillStyle = jit(r, pick(r, cols), 0.1, 4, 0.12);
      g.fillRect(x + 3, row * h + 3, w - 6, h - 6);
      g.fillStyle = "rgba(255,245,230,0.12)";
      g.fillRect(x + 3, row * h + 3, w - 6, 5);
      x += w;
    }
  }
});

export const woodHD = (key = "wood", base = "#b97b45") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = jit(r, base, 0.1, 3, 0.1);
    g.fillRect(0, i * 64, 512, 62);
    g.fillStyle = "rgba(55,32,16,0.55)";
    g.fillRect(0, i * 64 + 61, 512, 3);
    g.strokeStyle = "rgba(75,42,18,0.24)"; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const y = i * 64 + 10 + r() * 44;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(160, y + 5, 340, y - 5, 512, y + (r() - 0.5) * 4); g.stroke();
    }
  }
});

export const fabricHD = (key: string, hex: string) => ctex("fab_" + key, 256, 256, (g, r) => {
  g.fillStyle = hex; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  g.strokeStyle = "rgba(25,20,30,0.10)";
  for (let i = 4; i < 256; i += 8) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 8, 0, Math.PI * 2); g.fill();
  }
});

export const roadHD = () => ctex("roadHD", 512, 512, (g, r) => {
  g.fillStyle = "#545863"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(20,22,28,0.14)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  // dashed center road line
  g.fillStyle = "#f2d272";
  for (let x = 24; x < 512; x += 128) g.fillRect(x, 248, 72, 16);
});

export const grassHD = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#6ca84b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    g.fillStyle = pick(r, ["rgba(80,140,52,0.35)", "rgba(128,194,85,0.3)"]);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 28 + r() * 55, 16 + r() * 28, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.lineCap = "round";
  for (let i = 0; i < 1600; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = pick(r, ["#558e38", "#83c058", "#659e42"]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 6 - r() * 7); g.stroke();
  }
});

export const shutterHD = (col = "#4f7fa3") => ctex("shutter_" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(0, y, 256, 4);
    g.fillStyle = "rgba(20,18,28,0.35)"; g.fillRect(0, y + 14, 256, 4);
  }
});

export const clockDialTex = () => ctex("clockDial", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = "#fbf6ea";
  g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 18; g.stroke();
  g.strokeStyle = "#5c4a3d"; g.lineWidth = 4;
  g.beginPath(); g.arc(256, 256, 212, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const major = i % 3 === 0;
    const r0 = major ? 172 : 186, r1 = 204;
    g.strokeStyle = "#241726"; g.lineWidth = major ? 10 : 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    g.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); g.stroke();
  }
  g.fillStyle = "#241726";
  g.font = "900 44px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12", 256, 108);
  g.fillText("3", 404, 258);
  g.fillText("6", 256, 408);
  g.fillText("9", 108, 258);
}, false);

export const janipurSignTex = () => ctex("janipurSign", 768, 320, (g, r) => {
  // wooden arrow-plank painted sign: unlit material so always legible
  g.fillStyle = "#8a562e"; g.fillRect(0, 0, 768, 320);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = jit(r, "#a96e3b", 0.08, 3, 0.08);
    g.fillRect(10, 10 + i * 76, 748, 72);
    g.fillStyle = "#543018";
    g.fillRect(10, 80 + i * 76, 748, 4);
  }
  g.strokeStyle = "#241726"; g.lineWidth = 14;
  g.strokeRect(7, 7, 754, 306);
  // cream painted inner band
  g.fillStyle = "#f7ebd2";
  g.fillRect(36, 42, 696, 236);
  g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.strokeRect(36, 42, 696, 236);
  // bold lettering + arrow
  g.fillStyle = "#1d1c24";
  g.font = "900 92px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("JANGIPUR", 312, 162);
  // bold red/orange arrow
  g.fillStyle = "#d93d32";
  g.beginPath();
  g.moveTo(560, 136); g.lineTo(635, 136); g.lineTo(635, 102);
  g.lineTo(705, 160); g.lineTo(635, 218); g.lineTo(635, 184); g.lineTo(560, 184);
  g.closePath(); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.stroke();
}, false);

export const scalePlaqueTex = (key: string, line1: string, line2: string, bg: string, fg: string) =>
  ctex(key, 512, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#241726"; g.lineWidth = 16;
    g.strokeRect(8, 8, 496, 240);
    g.fillStyle = fg;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 54px 'Noto Sans Devanagari', sans-serif";
    g.fillText(line1, 256, 86);
    g.font = "900 78px sans-serif";
    g.fillText(line2, 256, 178);
  }, false);

export const cloudHD = (k: number, pal: { lit: string; mid: string; shade: string }) => ctex(`cloud_${k}_${pal.lit}`, 512, 256, (g, r) => {
  g.clearRect(0, 0, 512, 256);
  const bumps = Array.from({ length: 5 }, (_, i) => ({ x: 108 + i * 74 + (r() - 0.5) * 16, y: 146 - (i === 2 ? 32 : i === 1 || i === 3 ? 18 : 0), rx: 56 + r() * 20, ry: 44 + r() * 14 }));
  const puff = (dy: number, col: string) => {
    g.fillStyle = col; g.beginPath();
    bumps.forEach((b) => { g.moveTo(b.x + b.rx, b.y + dy); g.ellipse(b.x, b.y + dy, b.rx, b.ry, 0, 0, Math.PI * 2); });
    g.fillRect(92, 146 + dy, 328, 38); g.fill();
  };
  puff(10, pal.shade); puff(4, pal.mid); puff(0, pal.lit);
}, false);
