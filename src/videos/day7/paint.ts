// Procedural PBR Canvas2D textures + bump maps for Day 7 (zero flat plastic 3D).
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

export const workshopFloorHD = () => ctex("d7_wsFloor", 512, 512, (g, r) => {
  g.fillStyle = "#8f8578"; g.fillRect(0, 0, 512, 512);
  const cols = ["#b3a797", "#a89d8e", "#bcb1a1", "#9d9384"];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = jit(r, pick(r, cols), 0.08, 3, 0.08);
    g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
    g.fillStyle = "rgba(255,250,240,0.09)";
    g.fillRect(x * 128 + 5, y * 128 + 5, 118, 12);
    for (let k = 0; k < 28; k++) {
      g.fillStyle = r() < 0.5 ? "rgba(55,45,35,0.12)" : "rgba(255,255,255,0.08)";
      g.beginPath(); g.arc(x * 128 + 8 + r() * 112, y * 128 + 8 + r() * 112, 1.5 + r() * 4.5, 0, Math.PI * 2); g.fill();
    }
  }
  // concrete speckle + sawdust flecks
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.25 ? pick(r, ["#cfa76e", "#b98e55", "#dfc08b"]) : (r() < 0.5 ? "rgba(35,30,25,0.14)" : "rgba(255,255,255,0.10)");
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3);
  }
});

export const workshopFloorBump = () => ctex("d7_wsFloorB", 256, 256, (g, r) => {
  g.fillStyle = "#303030"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = "#b8b8b8"; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
  }
  for (let i = 0; i < 600; i++) {
    g.fillStyle = r() < 0.5 ? "#808080" : "#e5e5e5";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
}, true, true);

export const plasterWallHD = (key = "d7_wsWall", base = "#dfc7a7") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(175,140,100,0.13)" : "rgba(255,248,236,0.15)";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 16 + r() * 48, 12 + r() * 32, r() * 3, 0, Math.PI * 2); g.fill();
  }
  // plaster grain speckle
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(95,72,50,0.09)" : "rgba(255,250,240,0.09)";
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  g.fillStyle = "#b89572"; g.fillRect(0, 355, 512, 157);
  g.fillStyle = "#6c4e38"; g.fillRect(0, 352, 512, 7);
  g.strokeStyle = "rgba(85,62,42,0.24)"; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    let x = r() * 512, y = r() * 340;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 32; y += 8 + r() * 22; g.lineTo(x, y); }
    g.stroke();
  }
});

export const plasterWallBump = () => ctex("d7_wsWallB", 256, 256, (g, r) => {
  g.fillStyle = "#909090"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    g.fillStyle = r() < 0.5 ? "#707070" : "#b8b8b8";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
  }
  g.strokeStyle = "#404040"; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    let x = r() * 256, y = r() * 180;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 3; s++) { x += (r() - 0.5) * 20; y += 6 + r() * 14; g.lineTo(x, y); }
    g.stroke();
  }
}, true, true);

export const brickHD = (key = "d7_brick", cols = ["#b9674f", "#ad5c45", "#c4745a", "#9e513c"]) => ctex(key, 512, 512, (g, r) => {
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
      // rough clay pitting
      for (let p = 0; p < 10; p++) {
        g.fillStyle = "rgba(45,20,14,0.16)";
        g.fillRect(x + 6 + r() * (w - 14), row * h + 6 + r() * (h - 14), 3, 2);
      }
      x += w;
    }
  }
});

export const brickBump = () => ctex("d7_brickB", 256, 256, (g, r) => {
  g.fillStyle = "#353535"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 10; row++) {
    const h = 25.6;
    let x = (row % 2) * -22;
    while (x < 256) {
      const w = 44 + r() * 8;
      g.fillStyle = "#c8c8c8";
      g.fillRect(x + 2, row * h + 2, w - 4, h - 4);
      for (let p = 0; p < 8; p++) {
        g.fillStyle = r() < 0.5 ? "#959595" : "#e5e5e5";
        g.fillRect(x + 4 + r() * (w - 8), row * h + 4 + r() * (h - 8), 2, 2);
      }
      x += w;
    }
  }
}, true, true);

export const clayBrickTex = () => ctex("d7_clayBrick", 256, 256, (g, r) => {
  g.fillStyle = "#b84e38"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(70,22,12,0.22)" : "rgba(235,140,105,0.18)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4);
  }
  g.strokeStyle = "rgba(55,18,10,0.28)"; g.lineWidth = 3;
  g.strokeRect(18, 28, 220, 200);
});

export const woodHD = (key = "d7_wood", base = "#b97b45") => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = jit(r, base, 0.11, 3, 0.1);
    g.fillRect(0, i * 64, 512, 62);
    g.fillStyle = "rgba(55,32,16,0.58)";
    g.fillRect(0, i * 64 + 61, 512, 3);
    g.strokeStyle = "rgba(75,42,18,0.28)"; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const y = i * 64 + 8 + r() * 48;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(160, y + 6, 340, y - 6, 512, y + (r() - 0.5) * 4); g.stroke();
    }
    if (r() < 0.45) {
      g.strokeStyle = "rgba(55,28,12,0.3)"; g.lineWidth = 2;
      g.beginPath(); g.ellipse(80 + r() * 350, i * 64 + 32, 14, 7, 0, 0, Math.PI * 2); g.stroke();
    }
  }
});

export const woodBump = () => ctex("d7_woodB", 256, 256, (g, r) => {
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

export const fabricHD = (key: string, hex: string) => ctex("d7_fab_" + key, 256, 256, (g, r) => {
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
  for (let i = 0; i < 50; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 7, 0, Math.PI * 2); g.fill();
  }
});

export const fabricBump = () => ctex("d7_fabB", 128, 128, (g) => {
  g.fillStyle = "#888888"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#c8c8c8"; g.lineWidth = 2;
  for (let i = 0; i < 128; i += 6) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
}, true, true);

export const roadHD = () => ctex("d7_roadHD", 512, 512, (g, r) => {
  g.fillStyle = "#545863"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(20,22,28,0.14)";
    g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);
  }
  g.fillStyle = "#f2d272";
  for (let x = 24; x < 512; x += 128) g.fillRect(x, 248, 72, 16);
});

export const grassHD = () => ctex("d7_grassHD", 512, 512, (g, r) => {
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

export const shutterHD = (col = "#4f7fa3") => ctex("d7_shutter_" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(0, y, 256, 4);
    g.fillStyle = "rgba(20,18,28,0.35)"; g.fillRect(0, y + 14, 256, 4);
  }
});

export const clockDialTex = () => ctex("d7_clockDial", 512, 512, (g) => {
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

export const monitorScreenTex = (mode: "stuck" | "render8am" | "tokens" | "uploaded" | "rec915") =>
  ctex("d7_scr2_" + mode, 512, 320, (g) => {
    g.fillStyle = "#10141f"; g.fillRect(0, 0, 512, 320);
    g.fillStyle = "#1b2236"; g.fillRect(18, 18, 476, 284);
    g.textAlign = "center"; g.textBaseline = "middle";
    if (mode === "stuck") {
      g.fillStyle = "#e03131"; g.fillRect(48, 52, 416, 68);
      g.fillStyle = "#ffffff"; g.font = "900 36px sans-serif";
      g.fillText("RENDER STUCK!", 256, 86);
      g.fillStyle = "#2d354d"; g.fillRect(48, 155, 416, 38);
      g.fillStyle = "#ff4d4d"; g.fillRect(48, 155, 175, 38);
      g.fillStyle = "#ffd43b"; g.font = "900 30px sans-serif";
      g.fillText("ERROR 42% • FROZEN", 256, 232);
    } else if (mode === "render8am") {
      g.fillStyle = "#2b6cb0"; g.fillRect(48, 52, 416, 60);
      g.fillStyle = "#ffffff"; g.font = "900 34px sans-serif";
      g.fillText("DAY 6 RENDERING...", 256, 82);
      g.fillStyle = "#2d354d"; g.fillRect(48, 150, 416, 38);
      g.fillStyle = "#48bb78"; g.fillRect(48, 150, 260, 38);
      g.fillStyle = "#e2e8f0"; g.font = "800 28px sans-serif";
      g.fillText("8:00 AM • EXPORTING", 256, 232);
    } else if (mode === "tokens") {
      g.fillStyle = "#c92a2a"; g.fillRect(40, 44, 432, 92);
      g.fillStyle = "#ffd43b"; g.font = "900 36px sans-serif";
      g.fillText("TOKENS EXHAUSTED!", 256, 90);
      g.fillStyle = "#ffffff"; g.font = "800 28px sans-serif";
      g.fillText("RENDER FAILED • 0 LEFT", 256, 185);
      g.fillStyle = "#ff8787"; g.font = "700 24px sans-serif";
      g.fillText("REFILL TO CONTINUE", 256, 240);
    } else if (mode === "uploaded") {
      g.fillStyle = "#2f9e44"; g.fillRect(48, 48, 416, 82);
      g.fillStyle = "#ffffff"; g.font = "900 36px sans-serif";
      g.fillText("UPLOADED 8:30 PM", 256, 89);
      g.fillStyle = "#ffd43b"; g.font = "900 30px sans-serif";
      g.fillText("IG REELS + YT SHORTS", 256, 182);
      g.fillStyle = "#8ce99a"; g.font = "800 26px sans-serif";
      g.fillText("DAY 6 LIVE!", 256, 240);
    } else {
      g.fillStyle = "#182238"; g.fillRect(36, 44, 440, 82);
      g.fillStyle = "#ff3b3b";
      g.beginPath(); g.arc(76, 85, 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.font = "900 30px sans-serif";
      g.fillText("RECORDING DAY 7", 274, 85);
      g.fillStyle = "#ffd43b"; g.font = "900 38px sans-serif";
      g.fillText("9:15 PM • LIVE MIC", 256, 178);
      // audio waveform bars
      g.fillStyle = "#4dabf7";
      for (let i = 0; i < 16; i++) {
        const h = 16 + ((i * 37) % 34);
        g.fillRect(72 + i * 24, 256 - h / 2, 14, h);
      }
    }
  }, false);

export const cloudHD = (k: number, pal: { lit: string; mid: string; shade: string }) => ctex(`d7_cloud_${k}_${pal.lit}`, 512, 256, (g, r) => {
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
  ctex("d7_sb_" + key, 768, 256, (g, r) => {
    g.fillStyle = bg; g.fillRect(0, 0, 768, 256);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = "rgba(255,255,255,0.05)";
      g.fillRect(10, 12 + i * 40, 748, 34);
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
      g.fillRect(r() * 768, r() * 256, 4 + r() * 8, 2);
    }
    g.strokeStyle = border; g.lineWidth = 18; g.strokeRect(9, 9, 750, 238);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = fg; g.font = "900 66px sans-serif";
    g.fillText(title, 384, sub ? 96 : 128);
    if (sub) {
      g.fillStyle = "#ffd43b"; g.font = "800 38px sans-serif";
      g.fillText(sub, 384, 182);
    }
  }, false);

export const wallPosterTex = (key: string, title: string, accent: string) =>
  ctex("d7_post_" + key, 256, 320, (g) => {
    g.fillStyle = "#f4efe4"; g.fillRect(0, 0, 256, 320);
    g.strokeStyle = "#18141c"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 306);
    g.fillStyle = accent; g.fillRect(26, 28, 204, 165);
    g.fillStyle = "#ffffff"; g.font = "900 32px sans-serif"; g.textAlign = "center";
    g.fillText(title, 128, 120);
    g.fillStyle = "#2b2832"; g.fillRect(34, 220, 188, 16);
    g.fillRect(48, 252, 160, 14);
  }, false);

export const cobbleTex = () => ctex("d7_cobble", 512, 512, (g, r) => {
  g.fillStyle = "#7a756c"; g.fillRect(0, 0, 512, 512);
  const cols = ["#9a948a", "#8d877d", "#a69f94", "#817b72"];
  for (let row = 0; row < 8; row++) {
    const h = 64; let x = (row % 2) * -36;
    while (x < 512) {
      const w = 68 + r() * 24;
      g.fillStyle = jit(r, pick(r, cols), 0.1, 3, 0.1);
      g.beginPath(); g.roundRect(x + 4, row * h + 4, w - 8, h - 8, 10); g.fill();
      g.fillStyle = "rgba(255,250,240,0.10)";
      g.fillRect(x + 8, row * h + 6, w - 16, 6);
      x += w;
    }
  }
});
