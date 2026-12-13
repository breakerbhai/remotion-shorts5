// Procedural PBR Canvas2D textures + bump maps for Day 8's Real Furniture Workshop Blueprint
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

// 1. Corrugated galvanized tin/metal sheet walls (#7E8790 vertical rib texture)
export const corrugatedTinHD = () => ctex("d8_tinWall", 512, 512, (g, r) => {
  g.fillStyle = "#7E8790"; g.fillRect(0, 0, 512, 512);
  const ribs = 16;
  const w = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * w;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0.0, "#646d76");
    gr.addColorStop(0.28, "#939ca6");
    gr.addColorStop(0.55, "#7E8790");
    gr.addColorStop(0.82, "#59626b");
    gr.addColorStop(1.0, "#646d76");
    g.fillStyle = gr;
    g.fillRect(x, 0, w, 512);
  }
  // Horizontal sheet seam + subtle weathering/dust
  g.fillStyle = "rgba(40,45,52,0.35)";
  g.fillRect(0, 252, 512, 6);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(35,38,44,0.09)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 6);
  }
});

export const corrugatedTinBump = () => ctex("d8_tinBump", 256, 256, (g) => {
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

// 2. Interlocking zigzag tan/terracotta concrete paver tile floor (#B68E68 / #9E7652)
export const zigzagPaverHD = () => ctex("d8_paverFloor", 512, 512, (g, r) => {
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
      g.strokeStyle = "rgba(55,36,20,0.45)";
      g.lineWidth = 2.5;
      g.stroke();
    }
  }
  // Wood shavings & concrete grit
  for (let i = 0; i < 380; i++) {
    g.fillStyle = r() < 0.35 ? pick(r, ["#e4c796", "#d2ad74", "#f0dbb0"]) : "rgba(45,30,18,0.14)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3);
  }
});

export const zigzagPaverBump = () => ctex("d8_paverBump", 256, 256, (g) => {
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

export const woodHD = (key = "d8_wood", base = "#5C3419") => ctex(key, 512, 512, (g, r) => {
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

export const woodBump = () => ctex("d8_woodB", 256, 256, (g, r) => {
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

export const fabricHD = (key: string, hex: string) => ctex("d8_fab_" + key, 256, 256, (g, r) => {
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

export const fabricBump = () => ctex("d8_fabB", 128, 128, (g) => {
  g.fillStyle = "#888888"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#c8c8c8"; g.lineWidth = 2;
  for (let i = 0; i < 128; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
}, true, true);

export const brickHD = (key = "d8_brick", cols = ["#b9674f", "#ad5c45", "#c4745a", "#9e513c"]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#8a7c6e"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 12; row++) {
    const h = 42.6;
    let x = (row % 2) * -45;
    while (x < 512) {
      const w = 88 + r() * 14;
      g.fillStyle = jit(r, pick(r, cols), 0.12, 4, 0.14);
      g.fillRect(x + 3, row * h + 3, w - 6, h - 6);
      g.fillStyle = "rgba(255,245,230,0.14)";
      g.fillRect(x + 3, row * h + 3, w - 6, 5);
      x += w;
    }
  }
});

export const brickBump = () => ctex("d8_brickB", 256, 256, (g) => {
  g.fillStyle = "#353535"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 10; row++) {
    const h = 25.6;
    let x = (row % 2) * -22;
    while (x < 256) {
      const w = 48;
      g.fillStyle = "#c8c8c8";
      g.fillRect(x + 2, row * h + 2, w - 4, h - 4);
      x += w;
    }
  }
}, true, true);

export const roadHD = () => ctex("d8_roadHD", 512, 512, (g, r) => {
  g.fillStyle = "#545863"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(20,22,28,0.14)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  g.fillStyle = "#f2d272";
  for (let x = 24; x < 512; x += 128) g.fillRect(x, 248, 72, 16);
});

export const grassHD = () => ctex("d8_grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#6ca84b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 65; i++) {
    g.fillStyle = pick(r, ["rgba(80,140,52,0.35)", "rgba(128,194,85,0.3)"]);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 28 + r() * 55, 16 + r() * 28, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.lineCap = "round";
  for (let i = 0; i < 1400; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = pick(r, ["#558e38", "#83c058", "#659e42"]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 6 - r() * 7); g.stroke();
  }
});

export const clockDialTex = () => ctex("d8_clockDial", 512, 512, (g) => {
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

export const cloudHD = (k: number, pal: { lit: string; mid: string; shade: string }) => ctex(`d8_cloud_${k}_${pal.lit}`, 512, 256, (g, r) => {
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
  ctex("d8_sb_" + key, 768, 256, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 768, 256);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = "rgba(255,255,255,0.05)";
      g.fillRect(10, 12 + i * 40, 748, 34);
    }
    for (let i = 0; i < 120; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
      g.fillRect(r() * 768, r() * 256, 4 + r() * 8, 2);
    }
    g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, 750, 238);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.font = "900 58px sans-serif";
    g.fillText(title, 384, sub ? 94 : 128);
    if (sub) {
      g.fillStyle = "#ffd43b"; g.font = "900 40px sans-serif";
      g.fillText(sub, 384, 182);
    }
  }, false);

// WhatsApp Customer Defect Video Phone Screen
export const whatsappPhoneTex = (alertPulse: boolean) => ctex("d8_waPhone_" + (alertPulse ? "1" : "0"), 384, 680, (g) => {
  g.fillStyle = "#0f1722"; g.fillRect(0, 0, 384, 680);
  // WhatsApp Header
  g.fillStyle = "#075e54"; g.fillRect(0, 0, 384, 86);
  g.fillStyle = "#ffffff"; g.font = "900 28px sans-serif"; g.textAlign = "left";
  g.fillText("Workshop Group", 24, 52);
  g.fillStyle = "#25d366"; g.font = "800 20px sans-serif";
  g.fillText("9:00 AM • Customer", 24, 76);
  // Video Bubble showing broken sofa joint
  g.fillStyle = "#1f2c3a"; g.fillRect(20, 110, 344, 340);
  g.fillStyle = "#c89b6e"; g.fillRect(34, 130, 316, 220); // customer floor
  g.fillStyle = "#5C3419"; g.fillRect(58, 210, 260, 56); // broken wooden sofa frame
  g.fillStyle = "#e6e4dc"; g.fillRect(66, 175, 240, 42); // cushion
  // Red Crack & Defect Alert Box
  g.strokeStyle = "#ff2e2e"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(188, 210); g.lineTo(174, 245); g.lineTo(202, 270); g.stroke();
  g.fillStyle = alertPulse ? "#ff2424" : "#c92a2a";
  g.fillRect(34, 366, 316, 68);
  g.fillStyle = "#ffffff"; g.font = "900 28px sans-serif"; g.textAlign = "center";
  g.fillText("DEFECT ALERT!", 192, 410);
  // Footer message
  g.fillStyle = "#2b3947"; g.fillRect(20, 480, 344, 150);
  g.fillStyle = "#ffd43b"; g.font = "900 26px sans-serif";
  g.fillText("BADI KHARABI HAI!", 192, 540);
  g.fillStyle = "#ff8787"; g.font = "800 22px sans-serif";
  g.fillText("Sofa Joint Broken", 192, 588);
}, false);

// 2 rows of sofa fabric catalogue folders inside Seth's cabin
export const fabricCatalogueWallTex = () => ctex("d8_catWall", 512, 256, (g) => {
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
