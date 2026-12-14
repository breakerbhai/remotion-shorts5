// Procedural PBR Canvas2D textures for Day 10: re-exports Day 9 workshop textures + adds Manager Call, Night Window, Berhampore, Hotel, Food Plate, and 18x18 Cushion textures.
import { ctex } from "../day9/paint";
export {
  ctex, rep,
  corrugatedTinHD, corrugatedTinBump,
  zigzagPaverHD, zigzagPaverBump,
  woodHD, woodBump,
  fabricHD, fabricBump,
  roadHD, grassHD,
  clockDialTex, cloudHD, signboardTex,
  fabricCatalogueWallTex, glueTinTex, meterBoardTex,
} from "../day9/paint";

// Beat 1: Vibrating Smartphone Screen ("MANAGER CALLING - 9:30 PM KARKHAANA")
export const managerCallPhoneTex = (ringPulse: boolean) => ctex("d10_mgrPhone_" + (ringPulse ? "1" : "0"), 384, 680, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 680);
  gr.addColorStop(0, ringPulse ? "#5c2612" : "#3b170b");
  gr.addColorStop(1, "#0d1620");
  g.fillStyle = gr; g.fillRect(0, 0, 384, 680);

  g.fillStyle = "#ff922b";
  g.beginPath(); g.arc(192, 185, 76, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#0b0a0c"; g.font = "900 56px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("M", 192, 188);

  g.fillStyle = "#ffffff"; g.font = "900 34px sans-serif";
  g.fillText("MANAGER CALLING", 192, 315);
  g.fillStyle = "#ffd43b"; g.font = "900 28px sans-serif";
  g.fillText("SETH BULA RAHE HAIN!", 192, 368);
  g.fillStyle = "#ff8787"; g.font = "900 26px sans-serif";
  g.fillText("9:30 PM", 192, 420);

  g.fillStyle = "#2b8a3e";
  g.beginPath(); g.roundRect(48, 510, 128, 74, 37); g.fill();
  g.fillStyle = "#c92a2a";
  g.beginPath(); g.roundRect(208, 510, 128, 74, 37); g.fill();
  g.fillStyle = "#ffffff"; g.font = "900 24px sans-serif";
  g.fillText("PICK", 112, 548);
  g.fillText("WAIT", 272, 548);
}, false);

// Beat 1: Starry night window pane inside home room
export const nightWindowTex = () => ctex("d10_nightWin", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#0b1430");
  gr.addColorStop(1, "#1e2e5c");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  // Crescent moon
  g.fillStyle = "#fff3bf";
  g.beginPath(); g.arc(190, 62, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0f1938";
  g.beginPath(); g.arc(202, 56, 22, 0, Math.PI * 2); g.fill();
  // Twinkling stars
  g.fillStyle = "#ffffff";
  for (let i = 0; i < 24; i++) {
    g.beginPath(); g.arc(16 + r() * 224, 16 + r() * 200, 1.5 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
  // Window mullions
  g.strokeStyle = "#5c3419"; g.lineWidth = 14;
  g.strokeRect(7, 7, 242, 242);
  g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
}, false);

// Beat 4: Berhampore Street Signboard
export const berhamporeSignTex = () => ctex("d10_berhamporeSign", 512, 192, (g) => {
  g.fillStyle = "#1971c2"; g.fillRect(0, 0, 512, 192);
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 172);
  g.fillStyle = "#ffffff"; g.font = "900 46px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BERHAMPORE", 256, 76);
  g.fillStyle = "#ffd43b"; g.font = "900 28px sans-serif";
  g.fillText("NIGHT TOWN • 11:15 PM", 256, 136);
}, false);

// Beat 4: Glowing Shahi Hotel Signboard
export const hotelSignTex = (pulse: boolean) => ctex("d10_hotelSign_" + (pulse ? "1" : "0"), 640, 224, (g) => {
  g.fillStyle = "#3b1518"; g.fillRect(0, 0, 640, 224);
  g.strokeStyle = pulse ? "#ffd43b" : "#ffa94d"; g.lineWidth = 14; g.strokeRect(10, 10, 620, 204);
  g.fillStyle = "#ffe066"; g.font = "900 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("SHAHI HOTEL", 320, 86);
  g.fillStyle = "#ff922b"; g.font = "900 32px sans-serif";
  g.fillText("★ MAST KHANA • OPEN NIGHT ★", 320, 158);
}, false);

// Beat 4: Comic Dinner Plate (Biryani / Curry / Naan)
export const plateFoodTex = () => ctex("d10_plateFood", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  // Steel plate rim
  g.fillStyle = "#dee2e6";
  g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#f8f9fa";
  g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
  // Rice / Biryani mound
  g.fillStyle = "#ffd43b";
  g.beginPath(); g.ellipse(105, 135, 58, 48, 0.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ff922b";
  g.beginPath(); g.arc(92, 122, 16, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(122, 148, 14, 0, Math.PI * 2); g.fill();
  // Curry bowl + Naan
  g.fillStyle = "#c92a2a";
  g.beginPath(); g.arc(172, 92, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#e8c888";
  g.beginPath(); g.ellipse(166, 166, 36, 24, -0.4, 0, Math.PI * 2); g.fill();
  g.stroke();
}, false);

// Beat 6: 18x18 Cushion Size Tag Texture
export const cushion18Tex = () => ctex("d10_cush18", 256, 128, (g) => {
  g.fillStyle = "#fff9db"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#0b0a0c"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118);
  g.fillStyle = "#d9480f"; g.font = "900 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText('18×18"', 128, 48);
  g.fillStyle = "#1864ab"; g.font = "900 28px sans-serif";
  g.fillText("10 PCS", 128, 92);
}, false);
