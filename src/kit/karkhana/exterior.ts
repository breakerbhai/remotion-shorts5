// KIT · KARKHANA · EXTERIOR NIGHT YARD (Night Sky, Brick Houses, Power Lines, BIG BULL E-Rickshaw & Bikes)
import * as THREE from "three";
import { KARKHANA_PALETTE, addKitMesh, createBrickTexture, makeCanvas, makeRng, toTex } from "./materials";

export interface ExteriorOptions {
  lightingMode?: "night" | "day";
  inkOutlines?: boolean;
}

export interface ExteriorHandle {
  group: THREE.Group;
  dispose: () => void;
}

function createSkyTexture(isNight: boolean): THREE.CanvasTexture {
  const [c, g] = makeCanvas(512, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  if (isNight) {
    grad.addColorStop(0, KARKHANA_PALETTE.nightSky);
    grad.addColorStop(0.65, "#111A2B");
    grad.addColorStop(1, "#1D2A3F");
  } else {
    grad.addColorStop(0, "#4B749F");
    grad.addColorStop(0.7, "#8FB4D4");
    grad.addColorStop(1, "#DCE8F2");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  if (isNight) {
    const rng = makeRng(7717);
    for (let i = 0; i < 120; i++) {
      const x = rng() * 512;
      const y = rng() * 145;
      const a = 0.25 + rng() * 0.65;
      g.fillStyle = `rgba(255,255,245,${a.toFixed(2)})`;
      g.fillRect(x, y, rng() > 0.85 ? 2 : 1, rng() > 0.85 ? 2 : 1);
    }
    // Faint distant neighborhood warm window / street glows near horizon
    for (let i = 0; i < 16; i++) {
      const x = rng() * 512;
      const y = 190 + rng() * 42;
      g.fillStyle = rng() > 0.35 ? "rgba(255, 196, 92, 0.55)" : "rgba(180, 225, 255, 0.4)";
      g.fillRect(x, y, 4 + rng() * 6, 3 + rng() * 4);
    }
  }
  return toTex(c, true, 1, 1);
}

function createRickshawBadgeTexture(): THREE.CanvasTexture {
  const [c, g] = makeCanvas(256, 128);
  g.fillStyle = KARKHANA_PALETTE.rickshawRed;
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#FACC15";
  g.lineWidth = 6;
  g.strokeRect(6, 6, 244, 116);
  g.fillStyle = "#FACC15";
  g.font = "900 38px sans-serif";
  g.fillText("BIG BULL", 30, 62);
  // Green EV number plate
  g.fillStyle = "#16A34A";
  g.fillRect(46, 76, 164, 34);
  g.fillStyle = "#FFFFFF";
  g.font = "bold 18px monospace";
  g.fillText("UP14 ER 2026", 58, 99);
  return toTex(c, true, 1, 1);
}

function buildMotorcycle(
  tankColor: string,
  inkLine: THREE.LineBasicMaterial | null
): THREE.Group {
  const bike = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.25, metalness: 0.85 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: tankColor, roughness: 0.38, metalness: 0.35 });
  const seatMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.72 });

  // Front & rear wheels
  for (const wz of [-0.62, 0.62]) {
    addKitMesh(bike, new THREE.TorusGeometry(0.28, 0.075, 8, 18), tireMat, inkLine, [0, 0.35, wz], [0, Math.PI / 2, 0]);
    addKitMesh(bike, new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), chromeMat, inkLine, [0, 0.35, wz], [0, 0, Math.PI / 2]);
  }
  // Engine block & exhaust muffler
  addKitMesh(bike, new THREE.BoxGeometry(0.26, 0.28, 0.38), chromeMat, inkLine, [0, 0.42, 0]);
  addKitMesh(bike, new THREE.CylinderGeometry(0.045, 0.05, 0.85, 10), chromeMat, inkLine, [0.16, 0.28, 0.22], [Math.PI / 2, 0, 0]);
  // Fuel tank & long seat
  addKitMesh(bike, new THREE.BoxGeometry(0.28, 0.22, 0.46), bodyMat, inkLine, [0, 0.76, -0.18]);
  addKitMesh(bike, new THREE.BoxGeometry(0.26, 0.12, 0.62), seatMat, inkLine, [0, 0.73, 0.32]);
  // Front fork, handlebars & round headlight
  addKitMesh(bike, new THREE.CylinderGeometry(0.03, 0.03, 0.65, 8), chromeMat, inkLine, [0, 0.68, -0.52], [0.32, 0, 0]);
  addKitMesh(bike, new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), chromeMat, inkLine, [0, 0.96, -0.42], [0, 0, Math.PI / 2]);
  addKitMesh(bike, new THREE.SphereGeometry(0.09, 10, 8), chromeMat, inkLine, [0, 0.84, -0.58]);
  return bike;
}

export function createExteriorYard(options: ExteriorOptions = {}): ExteriorHandle {
  const group = new THREE.Group();
  group.name = "KarkhanaExteriorYard";
  const ink = options.inkOutlines !== false;
  const isNight = options.lightingMode !== "day";

  const inkLine = ink
    ? new THREE.LineBasicMaterial({ color: KARKHANA_PALETTE.ink, transparent: true, opacity: 0.78 })
    : null;

  const skyTex = createSkyTexture(isNight);
  const brickTex = createBrickTexture();
  const badgeTex = createRickshawBadgeTexture();

  // 1. Sky Dome
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  group.add(new THREE.Mesh(new THREE.SphereGeometry(85, 28, 16), skyMat));

  // 2. Adjacent Weathered Red-Brick Houses & Tiled Porch Roofs
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.92, metalness: 0.02 });
  const tileRoofMat = new THREE.MeshStandardMaterial({ color: "#6D3B2E", roughness: 0.85 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#2D4F4A", roughness: 0.75 });

  // Left neighbor house (x in [-11.5, -5.8], z in [-5, +8])
  addKitMesh(group, new THREE.BoxGeometry(5.6, 4.4, 12.6), brickMat, inkLine, [-8.6, 2.2, 1.5]);
  addKitMesh(group, new THREE.BoxGeometry(2.2, 0.14, 7.2), tileRoofMat, inkLine, [-6.4, 2.95, 5.2], [0, 0, -0.22]);
  addKitMesh(group, new THREE.BoxGeometry(0.12, 1.15, 0.95), shutterMat, inkLine, [-5.78, 2.0, 5.4]);

  // Right neighbor boundary wall & house (x in [+5.8, +12.5], z in [-5, +9.5])
  addKitMesh(group, new THREE.BoxGeometry(6.4, 3.8, 13.5), brickMat, inkLine, [9.1, 1.9, 2.0]);
  addKitMesh(group, new THREE.BoxGeometry(1.8, 0.12, 6.8), tileRoofMat, inkLine, [6.4, 2.75, 6.2], [0, 0, 0.22]);

  // 3. Concrete Utility Poles & Overhead Sagging Power Lines
  const poleMat = new THREE.MeshStandardMaterial({ color: "#7C8288", roughness: 0.9 });
  const wireMat = new THREE.MeshBasicMaterial({ color: "#111827" });
  addKitMesh(group, new THREE.CylinderGeometry(0.12, 0.16, 7.4, 8), poleMat, inkLine, [-7.2, 3.7, 10.6]);
  addKitMesh(group, new THREE.CylinderGeometry(0.12, 0.16, 7.4, 8), poleMat, inkLine, [7.6, 3.7, 10.6]);
  addKitMesh(group, new THREE.BoxGeometry(1.2, 0.1, 0.1), poleMat, inkLine, [-7.2, 7.1, 10.6]);
  addKitMesh(group, new THREE.BoxGeometry(1.2, 0.1, 0.1), poleMat, inkLine, [7.6, 7.1, 10.6]);

  for (const wy of [6.6, 7.05]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.2, wy, 10.6),
      new THREE.Vector3(0.2, wy - 0.72, 10.6),
      new THREE.Vector3(7.6, wy, 10.6),
    ]);
    addKitMesh(group, new THREE.TubeGeometry(curve, 24, 0.018, 4, false), wireMat, null);
  }

  // 4. Iconic Parked Red E-Rickshaw ("BIG BULL") at (-2.75, 0, +8.9)
  const erick = new THREE.Group();
  erick.name = "BigBullERickshaw";
  erick.position.set(-2.75, 0, 8.9);
  erick.rotation.y = Math.PI - 0.56;

  const redBodyMat = new THREE.MeshStandardMaterial({ color: KARKHANA_PALETTE.rickshawRed, roughness: 0.36, metalness: 0.25 });
  const blackMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.25, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#BAE6FD", roughness: 0.1, transparent: true, opacity: 0.38 });
  const badgeMat = new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.4 });
  const headlightMat = new THREE.MeshBasicMaterial({ color: "#FEF9C3" });

  // 3 Wheels (1 front steerable, 2 rear)
  for (const [wx, wz] of [
    [0, -0.92],
    [-0.56, 0.72],
    [0.56, 0.72],
  ] as const) {
    addKitMesh(erick, new THREE.TorusGeometry(0.25, 0.07, 8, 18), blackMat, inkLine, [wx, 0.31, wz], [0, Math.PI / 2, 0]);
    addKitMesh(erick, new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), chromeMat, inkLine, [wx, 0.31, wz], [0, 0, Math.PI / 2]);
  }
  // Chassis floor & front cowl with BIG BULL nameplate + green plate
  addKitMesh(erick, new THREE.BoxGeometry(1.06, 0.08, 1.95), blackMat, inkLine, [0, 0.36, 0]);
  addKitMesh(erick, new THREE.BoxGeometry(0.94, 0.78, 0.42), redBodyMat, inkLine, [0, 0.78, -0.78]);
  addKitMesh(erick, new THREE.BoxGeometry(0.84, 0.42, 0.03), badgeMat, inkLine, [0, 0.72, -0.99]);
  // Glowing round headlight
  addKitMesh(erick, new THREE.SphereGeometry(0.10, 10, 8), headlightMat, inkLine, [0, 0.98, -1.0]);
  // Curved clear windshield + roof frame + red canopy
  addKitMesh(erick, new THREE.BoxGeometry(0.92, 0.62, 0.03), glassMat, inkLine, [0, 1.44, -0.76], [-0.22, 0, 0]);
  for (const [px, pz] of [
    [-0.48, -0.68],
    [0.48, -0.68],
    [-0.52, 0.88],
    [0.52, 0.88],
  ] as const) {
    addKitMesh(erick, new THREE.CylinderGeometry(0.022, 0.022, 1.45, 8), chromeMat, inkLine, [px, 1.24, pz]);
  }
  addKitMesh(erick, new THREE.BoxGeometry(1.16, 0.09, 2.02), redBodyMat, inkLine, [0, 1.96, 0.1]);
  // Driver seat + passenger bench + handlebars
  addKitMesh(erick, new THREE.BoxGeometry(0.46, 0.14, 0.42), blackMat, inkLine, [0, 0.68, -0.22]);
  addKitMesh(erick, new THREE.BoxGeometry(0.96, 0.16, 0.56), blackMat, inkLine, [0, 0.68, 0.48]);
  addKitMesh(erick, new THREE.BoxGeometry(0.96, 0.42, 0.12), blackMat, inkLine, [0, 0.96, 0.82]);
  addKitMesh(erick, new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), chromeMat, inkLine, [0, 1.12, -0.58], [0, 0, Math.PI / 2]);

  if (isNight) {
    const rickLight = new THREE.PointLight("#FFF3C4", 1.8, 6.5, 1.6);
    rickLight.position.set(0, 1.0, -1.45);
    erick.add(rickLight);
  }
  group.add(erick);

  // 5. 3 Parked Motorcycles on Dusty Side Yard
  const bike1 = buildMotorcycle("#7C6D4F", inkLine); // classic tan/olive Bullet-style
  bike1.position.set(3.05, 0, 8.35);
  bike1.rotation.y = -0.55;
  group.add(bike1);

  const bike2 = buildMotorcycle("#1E293B", inkLine); // black commuter
  bike2.position.set(4.55, 0, 7.65);
  bike2.rotation.y = -0.35;
  group.add(bike2);

  const bike3 = buildMotorcycle("#991B1B", inkLine); // maroon/black commuter
  bike3.position.set(5.85, 0, 8.95);
  bike3.rotation.y = -0.72;
  group.add(bike3);

  // Subtle night moonlight fill so exterior silhouettes stay legible against #0A0F18
  if (isNight) {
    const yardGlow = new THREE.PointLight("#93C5FD", 1.6, 18, 1.5);
    yardGlow.position.set(0, 5.5, 9.5);
    group.add(yardGlow);
  }

  const dispose = () => {
    skyTex.dispose();
    brickTex.dispose();
    badgeTex.dispose();
  };

  return { group, dispose };
}
