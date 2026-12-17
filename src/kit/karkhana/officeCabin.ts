// KIT · KARKHANA · MANAGER'S OFFICE CABIN (Exterior Teal+Pink Trim & Detailed Interior)
import * as THREE from "three";
import {
  KARKHANA_PALETTE,
  addKitMesh,
  createMarbleTileTexture,
  createWoodTexture,
  makeCanvas,
  makeRng,
  toTex,
} from "./materials";

export interface OfficeCabinOptions {
  includeInterior?: boolean;
  inkOutlines?: boolean;
}

export interface OfficeCabinHandle {
  group: THREE.Group;
  tubeLight: THREE.PointLight | null;
  dispose: () => void;
}

function createCatalogueTexture(seed: number, accentHex: string): THREE.CanvasTexture {
  const [c, g] = makeCanvas(128, 160);
  const rng = makeRng(seed);
  g.fillStyle = "#F8FAFC";
  g.fillRect(0, 0, 128, 160);
  g.fillStyle = accentHex;
  g.fillRect(0, 0, 128, 36);
  g.fillStyle = "#FFFFFF";
  g.font = "900 16px sans-serif";
  g.fillText("SOFA SWATCH", 10, 24);
  // 3x3 fabric color chips
  const swatches = ["#7C2D12", "#1E3A8A", "#065F46", "#B45309", "#6D28D9", "#BE123C", "#334155", "#0F766E", "#A16207"];
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 3; col++) {
      g.fillStyle = swatches[Math.floor(rng() * swatches.length)];
      g.fillRect(14 + col * 34, 48 + r * 34, 28, 26);
      g.strokeStyle = "#111111";
      g.lineWidth = 2;
      g.strokeRect(14 + col * 34, 48 + r * 34, 28, 26);
    }
  }
  return toTex(c, true, 1, 1);
}

function createLedgerTexture(): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 192);
  g.fillStyle = "#FFFBEB";
  g.fillRect(0, 0, 256, 192);
  g.strokeStyle = "#94A3B8";
  g.lineWidth = 2;
  for (let y = 24; y < 180; y += 18) {
    g.beginPath();
    g.moveTo(12, y);
    g.lineTo(244, y);
    g.stroke();
  }
  g.strokeStyle = "#DC2626";
  g.beginPath();
  g.moveTo(128, 0);
  g.lineTo(128, 192);
  g.stroke();
  g.fillStyle = "#1E293B";
  g.font = "bold 14px monospace";
  g.fillText("BILL #104", 18, 20);
  g.fillText("PAID: 4500", 138, 20);
  return toTex(c, true, 1, 1);
}

function buildSlattedPlasticChair(
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null
): THREE.Group {
  const g = new THREE.Group();
  // Seat
  addKitMesh(g, new THREE.BoxGeometry(0.46, 0.05, 0.44), mat, inkLine, [0, 0.45, 0]);
  // 4 legs
  for (const lx of [-0.19, 0.19]) {
    for (const lz of [-0.18, 0.18]) {
      addKitMesh(g, new THREE.BoxGeometry(0.05, 0.45, 0.05), mat, inkLine, [lx, 0.225, lz]);
    }
  }
  // Backrest posts + slatted ribs
  addKitMesh(g, new THREE.BoxGeometry(0.05, 0.46, 0.05), mat, inkLine, [-0.19, 0.68, -0.19]);
  addKitMesh(g, new THREE.BoxGeometry(0.05, 0.46, 0.05), mat, inkLine, [0.19, 0.68, -0.19]);
  for (let s = 0; s < 4; s++) {
    addKitMesh(g, new THREE.BoxGeometry(0.40, 0.055, 0.03), mat, inkLine, [0, 0.56 + s * 0.095, -0.19]);
  }
  // Armrests
  addKitMesh(g, new THREE.BoxGeometry(0.05, 0.04, 0.42), mat, inkLine, [-0.22, 0.62, 0]);
  addKitMesh(g, new THREE.BoxGeometry(0.05, 0.04, 0.42), mat, inkLine, [0.22, 0.62, 0]);
  addKitMesh(g, new THREE.BoxGeometry(0.04, 0.18, 0.04), mat, inkLine, [-0.22, 0.54, 0.17]);
  addKitMesh(g, new THREE.BoxGeometry(0.04, 0.18, 0.04), mat, inkLine, [0.22, 0.54, 0.17]);
  return g;
}

export function createOfficeCabin(options: OfficeCabinOptions = {}): OfficeCabinHandle {
  const group = new THREE.Group();
  group.name = "ManagerOfficeCabin";
  const ink = options.inkOutlines !== false;
  const includeInterior = options.includeInterior !== false;

  const inkLine = ink
    ? new THREE.LineBasicMaterial({ color: KARKHANA_PALETTE.ink, transparent: true, opacity: 0.78 })
    : null;

  // Cabin occupies x in [+2.0, +5.4], z in [-6.4, -2.8], height = 2.65
  const cx = 3.7;
  const cz = -4.6;
  const W = 3.4;
  const D = 3.6;
  const H = 2.65;

  const marbleTex = createMarbleTileTexture();
  const darkWoodTex = createWoodTexture(KARKHANA_PALETTE.woodDark, "#2A1B12");
  const ledgerTex = createLedgerTexture();
  const catTextures = [
    createCatalogueTexture(101, "#DC2626"),
    createCatalogueTexture(202, "#2563EB"),
    createCatalogueTexture(303, "#059669"),
    createCatalogueTexture(404, "#D97706"),
  ];

  const extTealMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.cabinTeal, roughness: 0.65, metalness: 0.1 });
  const intWallMat = new THREE.MeshStandardMaterial({ color: "#688294", roughness: 0.75, metalness: 0.05 });
  const pinkTrimMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.cabinPink, roughness: 0.55, metalness: 0.08 });
  const tintGlassMat = new THREE.MeshStandardMaterial({
    color: "#1B2E38",
    roughness: 0.15,
    metalness: 0.35,
    transparent: true,
    opacity: 0.42,
  });
  const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.32, metalness: 0.06 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.48, metalness: 0.08 });
  const chairMat = new THREE.MeshStandardMaterial({ color: "#6B442A", roughness: 0.58, metalness: 0.05 });
  const deskGlassMat = new THREE.MeshStandardMaterial({
    color: "#9AD0DC",
    roughness: 0.12,
    metalness: 0.2,
    transparent: true,
    opacity: 0.52,
  });
  const almirahTealMat = new THREE.MeshStandardMaterial({ color: "#2D7A8A", roughness: 0.45, metalness: 0.35 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#F1F5F9", roughness: 0.5 });

  // 1. Marble Floor Slab & Cabin Roof Ceiling (subdivided for clean interior 360 camera clipping)
  addKitMesh(group, new THREE.BoxGeometry(W, 0.06, D, 6, 1, 6), marbleMat, inkLine, [cx, 0.04, cz], [0, 0, 0], [1, 1, 1], false, true);
  addKitMesh(group, new THREE.BoxGeometry(W + 0.12, 0.08, D + 0.12, 6, 1, 6), extTealMat, inkLine, [cx, H, cz]);

  // 2. Back Wall (z = -6.36) & Right Wall (x = +5.36)
  addKitMesh(group, new THREE.BoxGeometry(W, H, 0.08, 6, 4, 1), intWallMat, inkLine, [cx, H * 0.5, -6.36]);
  addKitMesh(group, new THREE.BoxGeometry(0.08, H, D, 1, 4, 6), intWallMat, inkLine, [5.36, H * 0.5, cz]);

  // 3. Left Wall (x = +2.0, facing workshop floor) with Long Horizontal Dark-Tinted Glass Window
  addKitMesh(group, new THREE.BoxGeometry(0.08, 1.05, D), extTealMat, inkLine, [2.0, 0.525, cz]);
  addKitMesh(group, new THREE.BoxGeometry(0.08, 0.65, D), extTealMat, inkLine, [2.0, 2.325, cz]);
  addKitMesh(group, new THREE.BoxGeometry(0.08, 0.95, 0.45), extTealMat, inkLine, [2.0, 1.525, -6.18]);
  addKitMesh(group, new THREE.BoxGeometry(0.08, 0.95, 0.45), extTealMat, inkLine, [2.0, 1.525, -3.02]);
  addKitMesh(group, new THREE.BoxGeometry(0.04, 0.95, 2.75), tintGlassMat, null, [2.0, 1.525, cz]);

  // 4. Front Wall (z = -2.8, facing front workshop bay) with Hinged Teal Door (left) & Horizontal Window (right)
  // Door jamb & slightly open hinged door (x in [2.15, 3.05])
  addKitMesh(group, new THREE.BoxGeometry(0.2, H, 0.08), extTealMat, inkLine, [2.1, H * 0.5, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(0.95, 0.55, 0.08), extTealMat, inkLine, [2.62, 2.38, -2.8]);
  const doorPivot = new THREE.Group();
  doorPivot.position.set(2.18, 0, -2.8);
  doorPivot.rotation.y = -0.35; // slightly ajar inviting 360 camera & characters
  addKitMesh(doorPivot, new THREE.BoxGeometry(0.86, 2.08, 0.06), extTealMat, inkLine, [0.43, 1.04, 0]);
  addKitMesh(doorPivot, new THREE.BoxGeometry(0.88, 0.06, 0.08), pinkTrimMat, inkLine, [0.43, 2.06, 0]);
  addKitMesh(doorPivot, new THREE.BoxGeometry(0.06, 0.14, 0.1), whiteMat, inkLine, [0.76, 1.02, 0.02]); // latch
  group.add(doorPivot);

  // Front right wall section + horizontal tinted window (x in [3.08, 5.4])
  addKitMesh(group, new THREE.BoxGeometry(2.35, 1.05, 0.08), extTealMat, inkLine, [4.25, 0.525, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(2.35, 0.65, 0.08), extTealMat, inkLine, [4.25, 2.325, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(0.32, 0.95, 0.08), extTealMat, inkLine, [3.22, 1.525, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(0.32, 0.95, 0.08), extTealMat, inkLine, [5.24, 1.525, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(1.75, 0.95, 0.04), tintGlassMat, null, [4.23, 1.525, -2.8]);

  // 5. Pink/Lavender Trim Strips on Exterior Corners, Window Frames & Interior Dado Line
  addKitMesh(group, new THREE.BoxGeometry(0.11, H, 0.11), pinkTrimMat, inkLine, [2.0, H * 0.5, -2.8]);
  addKitMesh(group, new THREE.BoxGeometry(0.11, H, 0.11), pinkTrimMat, inkLine, [2.0, H * 0.5, -6.38]);
  addKitMesh(group, new THREE.BoxGeometry(0.11, 0.08, D + 0.08), pinkTrimMat, inkLine, [1.98, H - 0.04, cz]);
  addKitMesh(group, new THREE.BoxGeometry(W + 0.08, 0.08, 0.11), pinkTrimMat, inkLine, [cx, H - 0.04, -2.78]);
  // Window trim sills
  addKitMesh(group, new THREE.BoxGeometry(0.12, 0.06, 2.8), pinkTrimMat, inkLine, [2.0, 1.05, cz]);
  addKitMesh(group, new THREE.BoxGeometry(1.82, 0.06, 0.12), pinkTrimMat, inkLine, [4.23, 1.05, -2.8]);
  // Interior pink dado trim strips
  addKitMesh(group, new THREE.BoxGeometry(W - 0.15, 0.06, 0.04), pinkTrimMat, inkLine, [cx, 1.12, -6.31]);
  addKitMesh(group, new THREE.BoxGeometry(0.04, 0.06, D - 0.15), pinkTrimMat, inkLine, [5.31, 1.12, cz]);

  let tubeLight: THREE.PointLight | null = null;

  if (includeInterior) {
    // 6. Hanging Sofa/Fabric Catalogue Booklets (2 neat rows on back wall)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const cMat = new THREE.MeshStandardMaterial({
          map: catTextures[(row * 5 + col) % catTextures.length],
          roughness: 0.65,
        });
        const bx = 2.45 + col * 0.52;
        const by = 1.98 - row * 0.44;
        addKitMesh(group, new THREE.BoxGeometry(0.32, 0.36, 0.035), cMat, inkLine, [bx, by, -6.28]);
      }
    }

    // 7. Glass-Top Dark Wooden Manager Desk (x = 3.65, z = -4.95)
    const desk = new THREE.Group();
    desk.position.set(3.65, 0, -4.95);
    // Side pedestals
    addKitMesh(desk, new THREE.BoxGeometry(0.45, 0.72, 0.68), darkWoodMat, inkLine, [-0.52, 0.36, 0]);
    addKitMesh(desk, new THREE.BoxGeometry(0.45, 0.72, 0.68), darkWoodMat, inkLine, [0.52, 0.36, 0]);
    // Modesty panel & wooden desktop frame
    addKitMesh(desk, new THREE.BoxGeometry(1.48, 0.56, 0.05), darkWoodMat, inkLine, [0, 0.44, 0.28]);
    addKitMesh(desk, new THREE.BoxGeometry(1.56, 0.05, 0.78), darkWoodMat, inkLine, [0, 0.74, 0]);
    // Beveled glass top
    addKitMesh(desk, new THREE.BoxGeometry(1.52, 0.02, 0.74), deskGlassMat, inkLine, [0, 0.775, 0]);
    // Open ledger book, bill pad, pen holder, and phone
    const ledgerMat = new THREE.MeshStandardMaterial({ map: ledgerTex, roughness: 0.8 });
    addKitMesh(desk, new THREE.BoxGeometry(0.42, 0.025, 0.30), ledgerMat, inkLine, [-0.15, 0.798, 0.02], [0, 0.08, 0]);
    addKitMesh(desk, new THREE.BoxGeometry(0.18, 0.018, 0.22), whiteMat, inkLine, [0.24, 0.795, 0.08], [0, -0.14, 0]);
    addKitMesh(desk, new THREE.CylinderGeometry(0.04, 0.04, 0.11, 10), almirahTealMat, inkLine, [0.46, 0.84, -0.16]);
    // Desk phone
    const phoneMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.45 });
    addKitMesh(desk, new THREE.BoxGeometry(0.20, 0.07, 0.22), phoneMat, inkLine, [-0.52, 0.82, -0.12], [0, 0.2, 0]);
    group.add(desk);

    // 8. Brown Slatted Plastic Chairs (1 manager chair + 2 visitor chairs)
    const mgrChair = buildSlattedPlasticChair(chairMat, inkLine);
    mgrChair.position.set(3.65, 0.06, -5.68);
    group.add(mgrChair);

    const visChair1 = buildSlattedPlasticChair(chairMat, inkLine);
    visChair1.position.set(3.12, 0.06, -4.05);
    visChair1.rotation.y = Math.PI - 0.18;
    group.add(visChair1);

    const visChair2 = buildSlattedPlasticChair(chairMat, inkLine);
    visChair2.position.set(4.18, 0.06, -4.02);
    visChair2.rotation.y = Math.PI + 0.16;
    group.add(visChair2);

    // 9. Teal/White Metal Glass-Door Almirah / Cabinet (right wall x = 5.05, z = -3.75)
    const alm = new THREE.Group();
    alm.position.set(5.05, 0.06, -3.75);
    alm.rotation.y = -Math.PI / 2;
    // Open-front metal carcass (back, left, right, top, bottom) so interior shelves & glass doors are clear
    addKitMesh(alm, new THREE.BoxGeometry(0.95, 1.85, 0.04), almirahTealMat, inkLine, [0, 0.925, -0.20]);
    addKitMesh(alm, new THREE.BoxGeometry(0.05, 1.85, 0.44), almirahTealMat, inkLine, [-0.45, 0.925, 0]);
    addKitMesh(alm, new THREE.BoxGeometry(0.05, 1.85, 0.44), almirahTealMat, inkLine, [0.45, 0.925, 0]);
    addKitMesh(alm, new THREE.BoxGeometry(0.95, 0.05, 0.44), almirahTealMat, inkLine, [0, 1.825, 0]);
    addKitMesh(alm, new THREE.BoxGeometry(0.95, 0.12, 0.44), almirahTealMat, inkLine, [0, 0.06, 0]);
    // Interior white backing + shelves + sample boxes
    addKitMesh(alm, new THREE.BoxGeometry(0.84, 1.66, 0.02), whiteMat, null, [0, 0.95, -0.17]);
    for (let s = 0; s < 3; s++) {
      const sy = 0.45 + s * 0.45;
      addKitMesh(alm, new THREE.BoxGeometry(0.86, 0.03, 0.36), whiteMat, inkLine, [0, sy, 0]);
      // Hardware/fabric boxes inside
      const boxCol = s % 2 === 0 ? "#F59E0B" : "#EF4444";
      addKitMesh(
        alm,
        new THREE.BoxGeometry(0.26, 0.18, 0.24),
        new THREE.MeshStandardMaterial({ color: boxCol, roughness: 0.7 }),
        inkLine,
        [-0.22, sy + 0.11, 0]
      );
      addKitMesh(
        alm,
        new THREE.BoxGeometry(0.24, 0.22, 0.22),
        new THREE.MeshStandardMaterial({ color: "#3B82F6", roughness: 0.7 }),
        inkLine,
        [0.18, sy + 0.13, 0]
      );
    }
    // Translucent glass front doors
    addKitMesh(alm, new THREE.BoxGeometry(0.88, 1.74, 0.02), deskGlassMat, inkLine, [0, 0.925, 0.22]);
    group.add(alm);

    // 10. Overhead White Fluorescent Tube Light inside Office
    const tubeMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
    addKitMesh(group, new THREE.BoxGeometry(1.25, 0.07, 0.10), whiteMat, inkLine, [cx, H - 0.09, cz]);
    addKitMesh(group, new THREE.CylinderGeometry(0.022, 0.022, 1.18, 8), tubeMat, null, [cx, H - 0.13, cz], [0, 0, Math.PI / 2]);

    tubeLight = new THREE.PointLight("#F8FAFC", 4.6, 8.0, 1.3);
    tubeLight.position.set(cx, H - 0.28, cz);
    group.add(tubeLight);
  }

  const dispose = () => {
    marbleTex.dispose();
    darkWoodTex.dispose();
    ledgerTex.dispose();
    for (const t of catTextures) t.dispose();
  };

  return { group, tubeLight, dispose };
}
