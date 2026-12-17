// KIT · KARKHANA · WORKSHOP PROPS & FURNITURE (Sofas, Frames, Sewing Table, Tools, Tins, Fan)
import * as THREE from "three";
import { KARKHANA_PALETTE, addKitMesh, createWoodTexture, makeCanvas, toTex } from "./materials";

export interface PropsOptions {
  inkOutlines?: boolean;
}

export interface PropsHandle {
  group: THREE.Group;
  dispose: () => void;
}

function createQuiltedTexture(bgHex: string, lineHex: string): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = bgHex;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = lineHex;
  g.lineWidth = 3;
  for (let i = -256; i < 512; i += 32) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 256, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(i + 256, 0);
    g.lineTo(i, 256);
    g.stroke();
  }
  return toTex(c, true, 1, 1);
}

function createStrongTinTexture(labelColor = "#DC2626"): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "#FACC15";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = labelColor;
  g.fillRect(0, 48, 256, 120);
  g.fillStyle = "#FFFFFF";
  g.font = "900 38px sans-serif";
  g.fillText("STRONG", 34, 118);
  g.font = "bold 18px sans-serif";
  g.fillText("FOAM ADHESIVE", 38, 148);
  return toTex(c, true, 1, 1);
}

export function createWorkshopProps(options: PropsOptions = {}): PropsHandle {
  const group = new THREE.Group();
  group.name = "KarkhanaWorkshopProps";
  const ink = options.inkOutlines !== false;

  const inkLine = ink
    ? new THREE.LineBasicMaterial({ color: KARKHANA_PALETTE.ink, transparent: true, opacity: 0.78 })
    : null;

  const pineTex = createWoodTexture(KARKHANA_PALETTE.woodPine, "#966B3B");
  const darkWoodTex = createWoodTexture(KARKHANA_PALETTE.woodDark, "#281910");
  const quiltBlackTex = createQuiltedTexture("#1F2328", "#475569");
  const quiltRedTex = createQuiltedTexture("#991B1B", "#FCA5A5");
  const tinTex1 = createStrongTinTexture("#DC2626");
  const tinTex2 = createStrongTinTexture("#1D4ED8");

  const pineMat = new THREE.MeshStandardMaterial({ map: pineTex, roughness: 0.76 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.55 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.leatherBrown, roughness: 0.42, metalness: 0.08 });
  const buttonMat = new THREE.MeshStandardMaterial({ color: "#3A1E10", roughness: 0.35 });
  const pillowMat1 = new THREE.MeshStandardMaterial({ color: "#D97706", roughness: 0.8 });
  const pillowMat2 = new THREE.MeshStandardMaterial({ color: "#FDE68A", roughness: 0.8 });
  const foamMintMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.foamMint, roughness: 0.92 });
  const foamWhiteMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.foamWhite, roughness: 0.92 });
  const foamPurpleMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.foamPurple, roughness: 0.92 });
  const plasticWrapMat = new THREE.MeshStandardMaterial({
    color: "#E0F2FE",
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.5, metalness: 0.65 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.45 });
  const blueMat = new THREE.MeshStandardMaterial({ color: "#2563EB", roughness: 0.45 });

  // 1. Finished Brown Leather Tufted (Chesterfield) Sofa (x = -2.65, z = -3.15)
  const chester = new THREE.Group();
  chester.position.set(-2.65, 0.02, -3.15);
  chester.rotation.y = 0.25;
  // Base deck + 3 seat cushions
  addKitMesh(chester, new THREE.BoxGeometry(2.1, 0.26, 0.86), leatherMat, inkLine, [0, 0.25, 0]);
  for (const sx of [-0.62, 0, 0.62]) {
    addKitMesh(chester, new THREE.BoxGeometry(0.58, 0.15, 0.72), leatherMat, inkLine, [sx, 0.44, 0.05]);
  }
  // Tufted backrest + rolled arms
  addKitMesh(chester, new THREE.BoxGeometry(2.1, 0.58, 0.22), leatherMat, inkLine, [0, 0.62, -0.32]);
  for (const ax of [-0.95, 0.95]) {
    addKitMesh(chester, new THREE.CylinderGeometry(0.16, 0.16, 0.86, 12), leatherMat, inkLine, [ax, 0.56, 0], [Math.PI / 2, 0, 0]);
    addKitMesh(chester, new THREE.BoxGeometry(0.28, 0.32, 0.86), leatherMat, inkLine, [ax, 0.42, 0]);
  }
  // Tufted buttons on backrest
  for (let r = 0; r < 2; r++) {
    for (let c = -3; c <= 3; c++) {
      addKitMesh(chester, new THREE.SphereGeometry(0.022, 6, 6), buttonMat, null, [c * 0.24, 0.55 + r * 0.18, -0.20]);
    }
  }
  // Throw pillows & turned wooden legs
  addKitMesh(chester, new THREE.BoxGeometry(0.32, 0.32, 0.12), pillowMat1, inkLine, [-0.65, 0.64, -0.1], [0.2, 0.3, 0.15]);
  addKitMesh(chester, new THREE.BoxGeometry(0.32, 0.32, 0.12), pillowMat2, inkLine, [0.65, 0.64, -0.1], [0.2, -0.3, -0.15]);
  for (const lx of [-0.9, 0.9]) {
    for (const lz of [-0.34, 0.34]) {
      addKitMesh(chester, new THREE.CylinderGeometry(0.04, 0.025, 0.12, 8), darkWoodMat, inkLine, [lx, 0.06, lz]);
    }
  }
  group.add(chester);

  // 2. Mint-Green Foam Sofa Partially Wrapped in Clear Glossy Plastic Film (x = +0.15, z = -2.75)
  const mintSofa = new THREE.Group();
  mintSofa.position.set(0.15, 0.02, -2.75);
  mintSofa.rotation.y = -0.18;
  addKitMesh(mintSofa, new THREE.BoxGeometry(1.95, 0.36, 0.82), foamMintMat, inkLine, [0, 0.22, 0]);
  addKitMesh(mintSofa, new THREE.BoxGeometry(1.95, 0.52, 0.22), foamMintMat, inkLine, [0, 0.62, -0.30]);
  addKitMesh(mintSofa, new THREE.BoxGeometry(0.24, 0.42, 0.82), foamMintMat, inkLine, [-0.85, 0.48, 0]);
  addKitMesh(mintSofa, new THREE.BoxGeometry(0.24, 0.42, 0.82), foamMintMat, inkLine, [0.85, 0.48, 0]);
  // Glossy clear plastic film sleeve covering right 65% of the sofa
  addKitMesh(mintSofa, new THREE.BoxGeometry(1.32, 0.92, 0.92), plasticWrapMat, null, [0.34, 0.48, 0]);
  group.add(mintSofa);

  // 3. Standing Black & Red Quilted Sofa Panels Leaning on Right Wall (x = +5.15)
  const qBlackMat = new THREE.MeshStandardMaterial({ map: quiltBlackTex, roughness: 0.48 });
  const qRedMat = new THREE.MeshStandardMaterial({ map: quiltRedTex, roughness: 0.52 });
  for (let i = 0; i < 3; i++) {
    const pz = -0.4 + i * 1.15;
    addKitMesh(
      group,
      new THREE.BoxGeometry(0.18, 1.55, 0.98),
      i === 1 ? qRedMat : qBlackMat,
      inkLine,
      [5.18, 0.78, pz],
      [0, 0, -0.12]
    );
  }

  // 4. Bare Unfinished Wooden Sofa Frames (near front/center)
  const buildWoodenFrame = (fx: number, fz: number, ry: number) => {
    const wf = new THREE.Group();
    wf.position.set(fx, 0.02, fz);
    wf.rotation.y = ry;
    // Bottom rails & corner posts
    for (const px of [-0.88, 0.88]) {
      for (const pz of [-0.38, 0.38]) {
        addKitMesh(wf, new THREE.BoxGeometry(0.07, 0.46, 0.07), pineMat, inkLine, [px, 0.23, pz]);
      }
      addKitMesh(wf, new THREE.BoxGeometry(0.07, 0.07, 0.82), pineMat, inkLine, [px, 0.54, 0]); // armrest top
      addKitMesh(wf, new THREE.BoxGeometry(0.07, 0.06, 0.82), pineMat, inkLine, [px, 0.16, 0]);
    }
    addKitMesh(wf, new THREE.BoxGeometry(1.82, 0.08, 0.07), pineMat, inkLine, [0, 0.16, 0.38]);
    addKitMesh(wf, new THREE.BoxGeometry(1.82, 0.08, 0.07), pineMat, inkLine, [0, 0.16, -0.38]);
    addKitMesh(wf, new THREE.BoxGeometry(1.82, 0.08, 0.07), pineMat, inkLine, [0, 0.82, -0.38]); // top back rail
    // Slatted seat deck & back uprights
    for (let s = -3; s <= 3; s++) {
      addKitMesh(wf, new THREE.BoxGeometry(0.06, 0.03, 0.76), pineMat, inkLine, [s * 0.24, 0.21, 0]);
      addKitMesh(wf, new THREE.BoxGeometry(0.06, 0.65, 0.04), pineMat, inkLine, [s * 0.24, 0.5, -0.38]);
    }
    group.add(wf);
  };
  buildWoodenFrame(-1.05, 1.75, 0.35);
  buildWoodenFrame(1.85, 2.35, -0.45);

  // 5. Industrial Sewing Machine Table along Left Wall (x = -4.75, z = -0.75)
  const sew = new THREE.Group();
  sew.position.set(-4.75, 0.02, -0.75);
  sew.rotation.y = Math.PI / 2;
  addKitMesh(sew, new THREE.BoxGeometry(1.28, 0.05, 0.62), whiteMat, inkLine, [0, 0.76, 0]);
  for (const sx of [-0.55, 0.55]) {
    addKitMesh(sew, new THREE.BoxGeometry(0.05, 0.76, 0.52), steelMat, inkLine, [sx, 0.38, 0]);
  }
  // Sewing machine cast head & arm
  addKitMesh(sew, new THREE.BoxGeometry(0.42, 0.08, 0.20), whiteMat, inkLine, [0, 0.82, 0]);
  addKitMesh(sew, new THREE.BoxGeometry(0.11, 0.24, 0.12), whiteMat, inkLine, [0.16, 0.96, 0]);
  addKitMesh(sew, new THREE.BoxGeometry(0.36, 0.10, 0.12), whiteMat, inkLine, [0.02, 1.04, 0]);
  addKitMesh(sew, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), steelMat, inkLine, [0.24, 1.02, 0], [0, 0, Math.PI / 2]); // handwheel
  // Thread spool stand
  addKitMesh(sew, new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), steelMat, null, [-0.42, 1.0, -0.15]);
  addKitMesh(sew, new THREE.ConeGeometry(0.035, 0.1, 8), blueMat, inkLine, [-0.42, 0.86, -0.15]);
  group.add(sew);

  // Brown plastic worker chair by sewing table
  addKitMesh(group, new THREE.BoxGeometry(0.42, 0.05, 0.40), new THREE.MeshStandardMaterial({ color: "#6B442A", roughness: 0.6 }), inkLine, [-3.72, 0.46, -0.75]);
  for (const lx of [-0.16, 0.16]) {
    for (const lz of [-0.16, 0.16]) {
      addKitMesh(group, new THREE.BoxGeometry(0.045, 0.45, 0.045), new THREE.MeshStandardMaterial({ color: "#6B442A", roughness: 0.6 }), inkLine, [-3.72 + lx, 0.225, -0.75 + lz]);
    }
  }
  addKitMesh(group, new THREE.BoxGeometry(0.05, 0.42, 0.40), new THREE.MeshStandardMaterial({ color: "#6B442A", roughness: 0.6 }), inkLine, [-3.53, 0.67, -0.75]);

  // 6. Stacked White & Purple Foam Blocks (x = -4.65, z = +2.15)
  addKitMesh(group, new THREE.BoxGeometry(1.15, 0.34, 0.88), foamWhiteMat, inkLine, [-4.65, 0.19, 2.15]);
  addKitMesh(group, new THREE.BoxGeometry(1.10, 0.28, 0.84), foamPurpleMat, inkLine, [-4.62, 0.50, 2.18], [0, 0.08, 0]);
  addKitMesh(group, new THREE.BoxGeometry(0.95, 0.24, 0.78), foamWhiteMat, inkLine, [-4.68, 0.76, 2.12], [0, -0.06, 0]);

  // 7. Workbench with Circular Saw & Yellow Coiled Extension Cables (x = -4.65, z = -3.05)
  addKitMesh(group, new THREE.BoxGeometry(0.75, 0.08, 1.85), pineMat, inkLine, [-4.72, 0.78, -3.05]);
  for (const wz of [-3.85, -2.25]) {
    addKitMesh(group, new THREE.BoxGeometry(0.65, 0.76, 0.08), pineMat, inkLine, [-4.72, 0.38, wz]);
  }
  // Circular saw
  addKitMesh(group, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), steelMat, inkLine, [-4.68, 0.88, -2.7], [0, 0, Math.PI / 2]);
  addKitMesh(group, new THREE.BoxGeometry(0.24, 0.16, 0.18), blueMat, inkLine, [-4.68, 0.90, -2.7]);
  // Yellow coiled extension cables
  const cableMat = new THREE.MeshStandardMaterial({ color: "#FACC15", roughness: 0.45 });
  addKitMesh(group, new THREE.TorusGeometry(0.18, 0.026, 8, 18), cableMat, inkLine, [-4.65, 0.85, -3.45], [Math.PI / 2, 0, 0]);
  addKitMesh(group, new THREE.TorusGeometry(0.16, 0.024, 8, 18), cableMat, inkLine, [-4.65, 0.89, -3.45], [Math.PI / 2, 0, 0.2]);

  // 8. Adhesive/Glue Tins ("Strong" drums)
  const tinMat1 = new THREE.MeshStandardMaterial({ map: tinTex1, roughness: 0.35, metalness: 0.35 });
  const tinMat2 = new THREE.MeshStandardMaterial({ map: tinTex2, roughness: 0.35, metalness: 0.35 });
  addKitMesh(group, new THREE.CylinderGeometry(0.16, 0.16, 0.38, 16), tinMat1, inkLine, [0.95, 0.21, 0.35]);
  addKitMesh(group, new THREE.CylinderGeometry(0.13, 0.13, 0.30, 16), tinMat2, inkLine, [1.28, 0.17, 0.55]);
  addKitMesh(group, new THREE.CylinderGeometry(0.16, 0.16, 0.38, 16), tinMat1, inkLine, [-3.92, 0.21, -2.18]);

  // 9. Blue & White Pedestal Fan (x = -3.85, z = +0.78)
  const fan = new THREE.Group();
  fan.position.set(-3.85, 0.02, 0.78);
  fan.rotation.y = 0.75;
  addKitMesh(fan, new THREE.CylinderGeometry(0.24, 0.26, 0.06, 14), blueMat, inkLine, [0, 0.03, 0]);
  addKitMesh(fan, new THREE.CylinderGeometry(0.035, 0.045, 0.92, 10), whiteMat, inkLine, [0, 0.49, 0]);
  addKitMesh(fan, new THREE.TorusGeometry(0.28, 0.016, 8, 20), whiteMat, inkLine, [0, 1.05, 0.06]);
  for (let b = 0; b < 3; b++) {
    addKitMesh(fan, new THREE.BoxGeometry(0.06, 0.22, 0.015), blueMat, null, [0, 1.05, 0.06], [0, 0, (b / 3) * Math.PI * 2]);
  }
  group.add(fan);

  // 10. Wooden Storage Box + Safety Helmets near Front Door (x = +3.85, z = +4.45)
  addKitMesh(group, new THREE.BoxGeometry(0.85, 0.46, 0.56), pineMat, inkLine, [3.85, 0.25, 4.45]);
  addKitMesh(group, new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: "#FACC15", roughness: 0.35 }), inkLine, [3.68, 0.48, 4.45]);
  addKitMesh(group, new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), whiteMat, inkLine, [4.02, 0.48, 4.48]);

  // 11. Hanging Clothes/Towel Line across Back Wall (x in [-4.8, +1.2], z = -6.05, y = 2.15)
  addKitMesh(group, new THREE.CylinderGeometry(0.008, 0.008, 6.2, 6), steelMat, null, [-1.8, 2.15, -6.05], [0, 0, Math.PI / 2]);
  const clothColors = ["#EF4444", "#3B82F6", "#F8FAFC", "#10B981", "#F59E0B"];
  for (let i = 0; i < 5; i++) {
    const cMat = new THREE.MeshStandardMaterial({ color: clothColors[i], roughness: 0.88, side: THREE.DoubleSide });
    addKitMesh(group, new THREE.BoxGeometry(0.46, 0.62, 0.04), cMat, inkLine, [-4.1 + i * 1.15, 1.84, -6.05], [0.06, 0, (i % 2 - 0.5) * 0.05]);
  }

  const dispose = () => {
    pineTex.dispose();
    darkWoodTex.dispose();
    quiltBlackTex.dispose();
    quiltRedTex.dispose();
    tinTex1.dispose();
    tinTex2.dispose();
  };

  return { group, dispose };
}
