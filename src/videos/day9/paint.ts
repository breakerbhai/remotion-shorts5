// Procedural PBR Canvas2D textures + Day 9 UI prop textures (MAA CALLING, 5 MIN speech bubble, Fevicol tins, meter board)
import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};

const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, r: () => number) => void,
  repeat = true,
  isData = false,
) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = isData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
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

// 1. Corrugated galvanized tin/metal sheet walls (#7E8790 vertical ribs + subtle rust/patina)
export const corrugatedTinHD = () => ctex("d9_tinWall", 512, 512, (g, r) => {
  g.fillStyle = "#7E8790"; g.fillRect(0, 0, 512, 512);
  const ribs = 16;
  const w = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * w;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0.0, "#626b74");
    gr.addColorStop(0.28, "#98a2ac");
    gr.addColorStop(0.55, "#7E8790");
    gr.addColorStop(0.82, "#576069");
    gr.addColorStop(1.0, "#626b74");
    g.fillStyle = gr;
    g.fillRect(x, 0, w, 512);
  }
  // Horizontal sheet seam + subtle rust patina patches
  g.fillStyle = "rgba(40,45,52,0.40)";
  g.fillRect(0, 250, 512, 7);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = "rgba(138, 78, 42, 0.18)";
    g.beginPath(); g.ellipse(r() * 512, 245 + (r() - 0.5) * 220, 12 + r() * 24, 6 + r() * 14, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(35,38,44,0.09)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 6);
  }
});

export const corrugatedTinBump = () => ctex("d9_tinBump", 256, 256, (g) => {
  const ribs = 16;
  const w = 256 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * w;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0.0, "#404040");
    gr.addColorStop(0.35, "#e8e8e8");
    gr.addColorStop(0.75, "#505050");
    gr.addColorStop(1.0, "#404040");
    g.fillStyle = gr;
    g.fillRect(x, 0, w, 256);
  }
}, true, true);

// 2. Interlocking zigzag tan/terracotta paver tile floor (#B68E68 / #9E7652) + fine sawdust specks
export const zigzagPaverHD = () => ctex("d9_paverFloor", 512, 512, (g, r) => {
  g.fillStyle = "#7a5b3e"; g.fillRect(0, 0, 512, 512);
  const cols = ["#B68E68", "#9E7652", "#AC835D", "#C19B75"];
  const rw = 64, rh = 32;
  for (let row = -1; row < 18; row++) {
    for (let col = -1; col < 10; col++) {
      const x0 = col * rw + (row % 2) * (rw * 0.5);
      const y0 = row * rh;
      const z = (col % 2 === 0) ? 10 : -10;
      g.fillStyle = jit(r, pick(r, cols), 0.08, 3, 0.10);
      g.beginPath();
      g.moveTo(x0 + 2, y0 + 2);
      g.lineTo(x0 + rw * 0.5, y0 + 2 + z);
      g.lineTo(x0 + rw - 2, y0 + 2);
      g.lineTo(x0 + rw - 2, y0 + rh - 2);
      g.lineTo(x0 + rw * 0.5, y0 + rh - 2 + z);
      g.lineTo(x0 + 2, y0 + rh - 2);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(55,36,20,0.48)";
      g.lineWidth = 2.5;
      g.stroke();
    }
  }
  for (let i = 0; i < 480; i++) {
    g.fillStyle = r() < 0.42 ? pick(r, ["#e4c796", "#C48B5A", "#f0dbb0"]) : "rgba(45,30,18,0.14)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3);
  }
});

export const zigzagPaverBump = () => ctex("d9_paverBump", 256, 256, (g) => {
  g.fillStyle = "#303030"; g.fillRect(0, 0, 256, 256);
  const rw = 32, rh = 16;
  for (let row = -1; row < 18; row++) {
    for (let col = -1; col < 10; col++) {
      const x0 = col * rw + (row % 2) * (rw * 0.5);
      const y0 = row * rh;
      const z = (col % 2 === 0) ? 5 : -5;
      g.fillStyle = "#c8c8c8";
      g.beginPath();
      g.moveTo(x0 + 1.5, y0 + 1.5);
      g.lineTo(x0 + rw * 0.5, y0 + 1.5 + z);
      g.lineTo(x0 + rw - 1.5, y0 + 1.5);
      g.lineTo(x0 + rw - 1.5, y0 + rh - 1.5);
      g.lineTo(x0 + rw * 0.5, y0 + rh - 1.5 + z);
      g.lineTo(x0 + 1.5, y0 + rh - 1.5);
      g.closePath();
      g.fill();
    }
  }
}, true, true);

export const woodHD = (key = "d9_wood", base = "#5C3419") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = jit(r, base, 0.11, 3, 0.1);
    g.fillRect(0, i * 64, 512, 62);
    g.fillStyle = "rgba(32,16,8,0.58)";
    g.fillRect(0, i * 64 + 61, 512, 3);
    g.strokeStyle = "rgba(45,22,10,0.28)"; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const y = i * 64 + 8 + r() * 48;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(160, y + 6, 340, y - 6, 512, y + (r() - 0.5) * 4); g.stroke();
    }
  }
});

export const woodBump = () => ctex("d9_woodB", 256, 256, (g, r) => {
  g.fillStyle = "#a0a0a0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = "#484848"; g.fillRect(0, i * 32 + 30, 256, 2);
    g.strokeStyle = "#787878"; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) {
      const y = i * 32 + 4 + r() * 22;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 3, 170, y - 3, 256, y); g.stroke();
    }
  }
}, true, true);

export const fabricHD = (key: string, hex: string) => ctex("d9_fab_" + key, 256, 256, (g, r) => {
  g.fillStyle = hex; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.11)"; g.lineWidth = 2;
  for (let i = 0; i < 256; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  g.strokeStyle = "rgba(25,20,30,0.12)";
  for (let i = 3; i < 256; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 7, 0, Math.PI * 2); g.fill();
  }
});

export const fabricBump = () => ctex("d9_fabB", 128, 128, (g) => {
  g.fillStyle = "#888888"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#c8c8c8"; g.lineWidth = 2;
  for (let i = 0; i < 128; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
}, true, true);

export const roadHD = (wet = false) => ctex("d9_road_" + (wet ? "wet" : "dry"), 512, 512, (g, r) => {
  g.fillStyle = wet ? "#3a404c" : "#545863"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(20,22,28,0.16)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  if (wet) {
    for (let i = 0; i < 10; i++) {
      g.fillStyle = "rgba(120, 165, 205, 0.25)";
      g.beginPath(); g.ellipse(r() * 512, r() * 512, 28 + r() * 48, 12 + r() * 22, r() * 0.4, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = "#e8c86c";
  for (let x = 24; x < 512; x += 128) g.fillRect(x, 248, 72, 16);
});

export const grassHD = () => ctex("d9_grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#5c9442"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    g.fillStyle = pick(r, ["rgba(70,126,46,0.35)", "rgba(116,178,76,0.28)"]);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 28 + r() * 55, 16 + r() * 28, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.lineCap = "round";
  for (let i = 0; i < 1400; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = pick(r, ["#4a7c32", "#75b04c", "#588d3c"]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 6 - r() * 7); g.stroke();
  }
});

export const clockDialTex = () => ctex("d9_clockDial", 512, 512, (g) => {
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
  g.fillStyle = "#241726"; g.font = "900 44px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("12", 256, 108); g.fillText("3", 404, 258);
  g.fillText("6", 256, 408); g.fillText("9", 108, 258);
}, false);

export const cloudHD = (k: number, pal: { lit: string; mid: string; shade: string }) => ctex(`d9_cloud_${k}_${pal.lit}`, 512, 256, (g, r) => {
  g.clearRect(0, 0, 512, 256);
  const bumps = Array.from({ length: 5 }, (_, i) => ({ x: 108 + i * 74 + (r() - 0.5) * 16, y: 146 - (i === 2 ? 32 : i === 1 || i === 3 ? 18 : 0), rx: 56 + r() * 20, ry: 44 + r() * 14 }));
  const puff = (dy: number, col: string) => {
    g.fillStyle = col; g.beginPath();
    bumps.forEach((b) => { g.moveTo(b.x + b.rx, b.y + dy); g.ellipse(b.x, b.y + dy, b.rx, b.ry, 0, 0, Math.PI * 2); });
    g.fillRect(92, 146 + dy, 328, 38); g.fill();
  };
  puff(10, pal.shade); puff(4, pal.mid); puff(0, pal.lit);
}, false);

export const signboardTex = (key: string, title: string, sub: string, bg: string, fg: string, border = "#0b0a0c") =>
  ctex("d9_sb_" + key, 768, 256, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 768, 256);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = "rgba(255,255,255,0.05)";
      g.fillRect(10, 12 + i * 40, 748, 34);
    }
    for (let i = 0; i < 100; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
      g.fillRect(r() * 768, r() * 256, 4 + r() * 8, 2);
    }
    g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, 750, 238);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.font = "900 54px sans-serif";
    g.fillText(title, 384, sub ? 92 : 128);
    if (sub) {
      g.fillStyle = "#ffd43b"; g.font = "900 40px sans-serif";
      g.fillText(sub, 384, 182);
    }
  }, false);

// Cut 1: Vibrating Smartphone Screen ("MAA CALLING - KHANA")
export const maaCallPhoneTex = (ringPulse: boolean) => ctex("d9_maaPhone_" + (ringPulse ? "1" : "0"), 384, 680, (g) => {
  g.fillStyle = "#10202e"; g.fillRect(0, 0, 384, 680);
  // Green incoming call header glow
  const gr = g.createLinearGradient(0, 0, 0, 680);
  gr.addColorStop(0, ringPulse ? "#134e38" : "#0e3b2b");
  gr.addColorStop(1, "#0d1620");
  g.fillStyle = gr; g.fillRect(0, 0, 384, 680);
  // Avatar circle
  g.fillStyle = "#ffd43b";
  g.beginPath(); g.arc(192, 195, 76, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#0b0a0c"; g.font = "900 62px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("M", 192, 198);
  // Caller Title
  g.fillStyle = "#ffffff"; g.font = "900 40px sans-serif";
  g.fillText("MAA CALLING", 192, 330);
  g.fillStyle = "#69db7c"; g.font = "900 30px sans-serif";
  g.fillText("KHANA KHA LE!", 192, 386);
  // Accept / Vibrate pills
  g.fillStyle = "#2b8a3e";
  g.beginPath(); g.roundRect(48, 510, 128, 74, 37); g.fill();
  g.fillStyle = "#c92a2a";
  g.beginPath(); g.roundRect(208, 510, 128, 74, 37); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 24px sans-serif";
  g.fillText("PICK", 112, 548);
  g.fillText("WAIT", 272, 548);
}, false);

// 2 rows of sofa fabric catalogue folders inside Seth's cabin
export const fabricCatalogueWallTex = () => ctex("d9_catWall", 512, 256, (g) => {
  g.fillStyle = "#8a8f96"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#D9A7C7"; g.fillRect(0, 12, 512, 12); g.fillRect(0, 232, 512, 12);
  const cols = ["#d65c5c", "#4b8ec2", "#69a86b", "#e0b341", "#9b6bc2", "#d9823b", "#459e97", "#b85c8a"];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 8; i++) {
      const x = 24 + i * 60, y = 42 + row * 94;
      g.fillStyle = cols[(i + row * 3) % cols.length];
      g.fillRect(x, y, 44, 72);
      g.strokeStyle = "#181a20"; g.lineWidth = 4; g.strokeRect(x, y, 44, 72);
      g.fillStyle = "#ffffff"; g.fillRect(x + 8, y + 12, 28, 12);
    }
  }
}, false);

// Adhesive Tin Label ("FEVICOL / DENDRITE" workshop tin)
export const glueTinTex = (brand: string, bg: string, accent: string) => ctex("d9_tin_" + brand, 256, 128, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.fillStyle = accent; g.fillRect(0, 32, 256, 64);
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 5; g.strokeRect(3, 3, 250, 122);
  g.fillStyle = "#ffffff"; g.font = "900 28px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(brand, 128, 64);
}, false);

// Electrical Meter Board on right gate pillar
export const meterBoardTex = () => ctex("d9_meter", 192, 256, (g) => {
  g.fillStyle = "#dce2e8"; g.fillRect(0, 0, 192, 256);
  g.strokeStyle = "#2b303a"; g.lineWidth = 8; g.strokeRect(4, 4, 184, 248);
  g.fillStyle = "#1f2630"; g.fillRect(28, 28, 136, 86);
  g.fillStyle = "#9ae6b4"; g.font = "900 24px monospace"; g.textAlign = "center";
  g.fillText("0482 kW", 96, 78);
  g.fillStyle = "#e03131"; g.fillRect(38, 148, 44, 52);
  g.fillStyle = "#2b8a3e"; g.fillRect(110, 148, 44, 52);
}, false);
