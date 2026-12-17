// KIT · KARKHANA · CORE FACTORY STRUCTURE (Tin-Shed Hall, Pavers, Trusses, Loft, Tarp & Switchboard)
import * as THREE from "three";
import {
  KARKHANA_PALETTE,
  addKitMesh,
  createCorrugatedTinTextures,
  createYardGroundTexture,
  createZigzagPaverTextures,
  makeCanvas,
  toTex,
} from "./materials";

export interface StructureOptions {
  inkOutlines?: boolean;
  lightingMode?: "night" | "day";
}

export interface StructureHandle {
  group: THREE.Group;
  ledLights: THREE.PointLight[];
  dispose: () => void;
}

function createSwitchboardTexture(): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "#475569";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#111111";
  g.lineWidth = 6;
  g.strokeRect(4, 4, 248, 248);

  // Electric meter window
  g.fillStyle = "#E2E8F0";
  g.fillRect(28, 24, 92, 68);
  g.strokeRect(28, 24, 92, 68);
  g.fillStyle = "#0F172A";
  g.font = "bold 18px monospace";
  g.fillText("kWh 0482", 36, 66);

  // MCB breaker switches
  g.fillStyle = "#1E293B";
  g.fillRect(140, 24, 88, 96);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 === 0 ? "#EF4444" : "#3B82F6";
    g.fillRect(148 + i * 19, 44, 13, 44);
  }

  // Danger 440V plate
  g.fillStyle = "#FACC15";
  g.fillRect(28, 126, 200, 44);
  g.fillStyle = "#111111";
  g.font = "900 22px sans-serif";
  g.fillText("⚡ 440V MAIN", 44, 156);

  // Conduit sockets
  g.fillStyle = "#334155";
  g.fillRect(36, 188, 60, 42);
  g.fillRect(130, 188, 86, 42);

  return toTex(c, true, 1, 1);
}

function createBlueTarpTexture(): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = KARKHANA_PALETTE.tarpBlue;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#154D96";
  g.lineWidth = 3;
  for (let i = 0; i < 256; i += 16) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(256, i);
    g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.08)";
  g.beginPath();
  g.moveTo(0, 40);
  g.lineTo(256, 110);
  g.lineTo(256, 145);
  g.lineTo(0, 75);
  g.fill();
  return toTex(c, true, 2, 1);
}

export function createFactoryStructure(options: StructureOptions = {}): StructureHandle {
  const group = new THREE.Group();
  group.name = "KarkhanaStructure";
  const ink = options.inkOutlines !== false;
  const isNight = options.lightingMode !== "day";

  const inkLine = ink
    ? new THREE.LineBasicMaterial({ color: KARKHANA_PALETTE.ink, transparent: true, opacity: 0.78 })
    : null;

  const paverTex = createZigzagPaverTextures();
  const tinWallTex = createCorrugatedTinTextures(5, 2);
  const tinRoofTex = createCorrugatedTinTextures(6, 4);
  const yardTex = createYardGroundTexture();
  const switchTex = createSwitchboardTexture();
  const tarpTex = createBlueTarpTexture();

  const paverMat = new THREE.MeshStandardMaterial({
    map: paverTex.map,
    bumpMap: paverTex.bump,
    bumpScale: 0.025,
    roughnessMap: paverTex.roughness,
    roughness: 0.88,
    metalness: 0.04,
  });

  const yardMat = new THREE.MeshStandardMaterial({
    map: yardTex,
    roughness: 0.96,
    metalness: 0.02,
  });

  const tinWallMat = new THREE.MeshStandardMaterial({
    map: tinWallTex.map,
    bumpMap: tinWallTex.bump,
    bumpScale: 0.04,
    roughness: 0.62,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });

  const tinRoofMat = new THREE.MeshStandardMaterial({
    map: tinRoofTex.map,
    bumpMap: tinRoofTex.bump,
    bumpScale: 0.045,
    roughness: 0.58,
    metalness: 0.48,
    side: THREE.DoubleSide,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: KARKHANA_PALETTE.steelBeam,
    roughness: 0.55,
    metalness: 0.65,
  });

  const switchMat = new THREE.MeshStandardMaterial({ map: switchTex, roughness: 0.5, metalness: 0.25 });
  const tarpMat = new THREE.MeshStandardMaterial({
    map: tarpTex,
    roughness: 0.42,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  // 1. Exterior Yard Ground + Interior Zigzag Concrete Paver Floor
  const yardPlane = addKitMesh(
    group,
    new THREE.PlaneGeometry(42, 42, 24, 24),
    yardMat,
    null,
    [0, -0.02, 4],
    [-Math.PI / 2, 0, 0],
    [1, 1, 1],
    false,
    true
  );
  yardPlane.name = "YardGround";

  const floorPlane = addKitMesh(
    group,
    new THREE.BoxGeometry(11.4, 0.06, 12.8, 12, 1, 14),
    paverMat,
    inkLine,
    [0, -0.01, -0.2],
    [0, 0, 0],
    [1, 1, 1],
    false,
    true
  );
  floorPlane.name = "PaverFloor";

  // 2. Corrugated Tin-Shed Walls (Left x=-5.5, Right x=+5.5, Back z=-6.5, Front Header)
  // Subdivided segments ensure clean clipping for 360-degree interior cameras
  addKitMesh(group, new THREE.BoxGeometry(0.1, 4.0, 12.2, 1, 4, 14), tinWallMat, inkLine, [-5.5, 2.0, -0.4], [0, 0, 0]);
  addKitMesh(group, new THREE.BoxGeometry(0.1, 4.0, 12.2, 1, 4, 14), tinWallMat, inkLine, [5.5, 2.0, -0.4], [0, 0, 0]);
  addKitMesh(group, new THREE.BoxGeometry(11.1, 4.0, 0.1, 12, 4, 1), tinWallMat, inkLine, [0, 2.0, -6.5], [0, 0, 0]);

  // Back gable triangle
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-5.55, 0);
  gableShape.lineTo(5.55, 0);
  gableShape.lineTo(0, 1.45);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.08, bevelEnabled: false });
  addKitMesh(group, gableGeo, tinWallMat, inkLine, [0, 4.0, -6.54]);
  // Front upper gable + side jamb panels leaving wide open entrance (x in [-4.5, +4.5], y in [0, 3.8])
  addKitMesh(group, gableGeo, tinWallMat, inkLine, [0, 4.0, 5.56]);
  addKitMesh(group, new THREE.BoxGeometry(1.0, 4.0, 0.12), tinWallMat, inkLine, [-5.0, 2.0, 5.6]);
  addKitMesh(group, new THREE.BoxGeometry(1.0, 4.0, 0.12), tinWallMat, inkLine, [5.0, 2.0, 5.6]);
  addKitMesh(group, new THREE.BoxGeometry(9.2, 0.42, 0.14), tinWallMat, inkLine, [0, 3.82, 5.6]);

  // 3. Steel Columns & Pitched Roof Trusses
  for (const cz of [-6.35, -2.35, 1.65, 5.55]) {
    addKitMesh(group, new THREE.BoxGeometry(0.18, 4.05, 0.18), steelMat, inkLine, [-5.38, 2.02, cz]);
    addKitMesh(group, new THREE.BoxGeometry(0.18, 4.05, 0.18), steelMat, inkLine, [5.38, 2.02, cz]);
    // Horizontal tie beam
    addKitMesh(group, new THREE.BoxGeometry(10.9, 0.12, 0.12), steelMat, inkLine, [0, 4.0, cz]);
    // Left & right angled rafters
    addKitMesh(group, new THREE.BoxGeometry(5.75, 0.12, 0.12), steelMat, inkLine, [-2.75, 4.72, cz], [0, 0, 0.256]);
    addKitMesh(group, new THREE.BoxGeometry(5.75, 0.12, 0.12), steelMat, inkLine, [2.75, 4.72, cz], [0, 0, -0.256]);
    // King post
    addKitMesh(group, new THREE.BoxGeometry(0.1, 1.4, 0.1), steelMat, inkLine, [0, 4.7, cz]);
  }

  // Corrugated Pitched Roof Slopes (extending slightly past eaves)
  addKitMesh(group, new THREE.BoxGeometry(6.15, 0.08, 12.6, 6, 1, 14), tinRoofMat, inkLine, [-2.88, 4.78, -0.4], [0, 0, 0.256]);
  addKitMesh(group, new THREE.BoxGeometry(6.15, 0.08, 12.6, 6, 1, 14), tinRoofMat, inkLine, [2.88, 4.78, -0.4], [0, 0, -0.256]);
  // Ridge cap
  addKitMesh(group, new THREE.BoxGeometry(0.42, 0.12, 12.65), steelMat, inkLine, [0, 5.48, -0.4]);

  // 4. Overhead Storage Loft along Back-Left Wall + Rolled Foam Sheets + Steel Ladder
  const loftY = 2.55;
  addKitMesh(group, new THREE.BoxGeometry(6.8, 0.1, 2.1), steelMat, inkLine, [-2.0, loftY, -5.35]);
  for (const lx of [-5.25, -2.0, 1.25]) {
    addKitMesh(group, new THREE.BoxGeometry(0.12, loftY, 0.12), steelMat, inkLine, [lx, loftY * 0.5, -4.35]);
  }
  // Rolled foam sheets stacked on loft (white, blue, green)
  const foamColors = [KARKHANA_PALETTE.foamWhite, KARKHANA_PALETTE.foamBlue, KARKHANA_PALETTE.foamMint];
  const rollGeo = new THREE.CylinderGeometry(0.26, 0.26, 1.45, 16);
  rollGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const fMat = new THREE.MeshStandardMaterial({ color: foamColors[i % foamColors.length], roughness: 0.9 });
    const rx = -4.5 + (i % 3) * 1.85;
    const ry = loftY + 0.31 + Math.floor(i / 3) * 0.48;
    const rz = -5.45 + (i % 2) * 0.42;
    addKitMesh(group, rollGeo, fMat, inkLine, [rx, ry, rz], [0, (i % 2) * 0.08, 0]);
  }

  // Leaning steel ladder up to loft
  const ladder = new THREE.Group();
  ladder.position.set(1.32, 0, -3.75);
  ladder.rotation.x = -0.24;
  addKitMesh(ladder, new THREE.BoxGeometry(0.06, 2.85, 0.06), steelMat, inkLine, [-0.24, 1.42, 0]);
  addKitMesh(ladder, new THREE.BoxGeometry(0.06, 2.85, 0.06), steelMat, inkLine, [0.24, 1.42, 0]);
  for (let r = 0; r < 8; r++) {
    addKitMesh(ladder, new THREE.CylinderGeometry(0.022, 0.022, 0.48, 8), steelMat, inkLine, [0, 0.28 + r * 0.32, 0], [0, 0, Math.PI / 2]);
  }
  group.add(ladder);

  // 5. Front Blue Plastic Tarp Awning & Electrical Switchboard Panel
  const tarpMesh = addKitMesh(
    group,
    new THREE.PlaneGeometry(8.8, 2.55, 8, 2),
    tarpMat,
    inkLine,
    [0, 3.25, 6.85],
    [-Math.PI / 2 + 0.22, 0, 0]
  );
  tarpMesh.name = "BlueTarpAwning";
  // Awning support poles
  addKitMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 3.05, 8), steelMat, inkLine, [-4.2, 1.5, 8.05]);
  addKitMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 3.05, 8), steelMat, inkLine, [4.2, 1.5, 8.05]);

  // Electrical switchboard on right front pillar
  addKitMesh(group, new THREE.BoxGeometry(0.68, 0.86, 0.14), switchMat, inkLine, [4.62, 1.68, 5.52]);

  // 6. Hanging White LED Bulbs inside Shed
  const ledLights: THREE.PointLight[] = [];
  const bulbGlowMat = new THREE.MeshBasicMaterial({ color: "#FFFDF5" });
  const shadeMat = new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide });
  const ledPositions: ReadonlyArray<readonly [number, number, number]> = [
    [-2.2, 3.72, -1.8],
    [1.6, 3.72, -1.0],
    [-1.8, 3.72, 2.6],
    [1.8, 3.72, 2.9],
  ];
  for (const [lx, ly, lz] of ledPositions) {
    addKitMesh(group, new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6), steelMat, null, [lx, ly + 0.35, lz]);
    addKitMesh(group, new THREE.ConeGeometry(0.18, 0.12, 12, 1, true), shadeMat, inkLine, [lx, ly + 0.08, lz]);
    addKitMesh(group, new THREE.SphereGeometry(0.085, 10, 8), bulbGlowMat, null, [lx, ly, lz]);
    const pt = new THREE.PointLight("#FFF8E8", isNight ? 5.2 : 2.2, 14, 1.4);
    pt.position.set(lx, ly - 0.15, lz);
    group.add(pt);
    ledLights.push(pt);
  }

  const dispose = () => {
    paverTex.map.dispose();
    paverTex.bump.dispose();
    paverTex.roughness.dispose();
    tinWallTex.map.dispose();
    tinWallTex.bump.dispose();
    tinRoofTex.map.dispose();
    tinRoofTex.bump.dispose();
    yardTex.dispose();
    switchTex.dispose();
    tarpTex.dispose();
  };

  return { group, ledLights, dispose };
}
