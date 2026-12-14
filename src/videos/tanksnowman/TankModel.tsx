import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  FIRE_FRAME,
  FPS,
  TANK_POS,
  TANK_YAW,
  getTerrainHeight,
  getTurretAngles,
  smoothstep,
} from "./story";
import { PBRTextureSet } from "./textures";

interface TankModelProps {
  armorTex: PBRTextureSet;
  trackTex: PBRTextureSet;
  snowTex: PBRTextureSet;
}

interface TrackLinkPose {
  x: number;
  y: number;
  z: number;
  rx: number;
}

/**
 * Generates articulated track link poses around the left/right suspension loop
 * in root-local coordinates (facing -Z).
 */
function buildTrackLoop(sideSign: number): TrackLinkPose[] {
  const poses: TrackLinkPose[] = [];
  const x = sideSign * 1.38;
  // Loop key points: bottom flat (-1.95..1.95 @ y=0.14), front idler (z=-2.55, y=0.58),
  // top return (-1.95..1.95 @ y=0.92), rear drive sprocket (z=2.45, y=0.62)
  const pts: Array<[number, number]> = [
    [-1.95, 0.14],
    [1.95, 0.14],
    [2.45, 0.36],
    [2.56, 0.62],
    [2.38, 0.88],
    [1.9, 0.94],
    [-1.9, 0.94],
    [-2.44, 0.84],
    [-2.62, 0.58],
    [-2.42, 0.31],
  ];

  // Build closed Catmull-Rom or polyline arc-length samples
  const loopPts = pts.map(([pz, py]) => new THREE.Vector3(x, py, pz));
  const curve = new THREE.CatmullRomCurve3(loopPts, true, "catmullrom", 0.22);
  const count = 46;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const p = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const rx = Math.atan2(tan.y, -tan.z);
    poses.push({ x: p.x, y: p.y, z: p.z, rx });
  }
  return poses;
}

/**
 * Builds a sloped polygonal composite turret geometry using ExtrudeGeometry.
 */
function createSlopedTurretGeometry(): THREE.ExtrudeGeometry {
  // Top-down silhouette in XZ (drawn in XY for extrude, then rotated)
  const shape = new THREE.Shape();
  shape.moveTo(-0.72, 1.45);  // front-left cheek
  shape.lineTo(0.72, 1.45);   // front-right cheek
  shape.lineTo(1.24, 0.35);   // right side mid
  shape.lineTo(1.12, -1.35);  // right rear bustle
  shape.lineTo(-1.12, -1.35); // left rear bustle
  shape.lineTo(-1.24, 0.35);  // left side mid
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.18,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export const TankModel: React.FC<TankModelProps> = ({
  armorTex,
  trackTex,
  snowTex,
}) => {
  const frame = useCurrentFrame();
  const groundY = getTerrainHeight(TANK_POS.x, TANK_POS.z, frame);
  const { turretYaw, gunPitch, recoilOffset, hullPitch, hullDrop } =
    getTurretAngles(frame);

  // Whip antennae inertial deflection when firing
  const antennaWhip = useMemo(() => {
    if (frame < FIRE_FRAME) {
      return Math.sin(frame * 0.09) * 0.025;
    }
    const dt = (frame - FIRE_FRAME) / FPS;
    return (
      Math.exp(-2.8 * dt) * Math.sin(13.5 * dt) * 0.28 * smoothstep(0, 0.05, dt)
    );
  }, [frame]);

  const materials = useMemo(() => {
    const armor = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#606b59"),
      map: armorTex.map,
      bumpMap: armorTex.bumpMap,
      bumpScale: 0.045,
      roughnessMap: armorTex.roughnessMap,
      roughness: 1.0, // roughnessMap varies from 0.25 bare metal to 0.65 frosted/dirty paint
      metalness: 0.85,
    });

    const darkSteel = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2a3034"),
      bumpMap: armorTex.bumpMap,
      bumpScale: 0.028,
      roughness: 0.34,
      metalness: 0.88,
    });

    const bareGunmetal = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#79838a"),
      bumpMap: armorTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.25,
      metalness: 0.94,
    });

    const trackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#484e54"),
      map: trackTex.map,
      bumpMap: trackTex.bumpMap,
      bumpScale: 0.045,
      roughnessMap: trackTex.roughnessMap,
      roughness: 0.9,
      metalness: 0.78,
    });

    const rubberRim = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#181a1c"),
      roughness: 0.86,
      metalness: 0.14,
    });

    const headlightGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fff4d8"),
      emissive: new THREE.Color("#ffd89b"),
      emissiveIntensity: 2.6,
      roughness: 0.15,
      metalness: 0.1,
    });

    const frostCap = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e8f2fb"),
      map: snowTex.map,
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.032,
      roughnessMap: snowTex.roughnessMap,
      roughness: 0.45,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      metalness: 0.02,
    });

    return {
      armor,
      darkSteel,
      bareGunmetal,
      trackMat,
      rubberRim,
      headlightGlow,
      frostCap,
    };
  }, [armorTex, trackTex, snowTex]);

  const turretGeo = useMemo(() => createSlopedTurretGeometry(), []);
  const leftTrackLinks = useMemo(() => buildTrackLoop(-1), []);
  const rightTrackLinks = useMemo(() => buildTrackLoop(1), []);

  const roadWheelZs = useMemo(
    () => [-1.92, -1.28, -0.64, 0.0, 0.64, 1.28, 1.92],
    []
  );
  const returnRollerZs = useMemo(() => [-1.35, -0.25, 0.85, 1.75], []);
  const skirtIndices = useMemo(() => [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0], []);
  const exhaustGrilles = useMemo(() => [-0.46, 0, 0.46], []);

  return (
    <group
      position={[TANK_POS.x, groundY, TANK_POS.z]}
      rotation={[0, TANK_YAW, 0]}
    >
      {/* === SUSPENSION, BOGIE WHEELS & CATERPILLAR TREADS === */}
      {[-1, 1].map((side) => (
        <group key={`track-side-${side}`}>
          {/* Track Links */}
          {((side < 0 ? leftTrackLinks : rightTrackLinks) as TrackLinkPose[]).map(
            (lk, idx) => (
              <mesh
                key={`link-${side}-${idx}`}
                position={[lk.x, lk.y, lk.z]}
                rotation={[lk.rx, 0, 0]}
                material={materials.trackMat}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.56, 0.075, 0.24]} />
              </mesh>
            )
          )}

          {/* 7 Dual Bogie Road Wheels + Torsion Arms */}
          {roadWheelZs.map((wz, wIdx) => (
            <group
              key={`wheel-${side}-${wIdx}`}
              position={[side * 1.36, 0.38, wz]}
            >
              <mesh
                rotation={[0, 0, Math.PI / 2]}
                material={materials.rubberRim}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.28, 0.28, 0.44, 18]} />
              </mesh>
              <mesh
                position={[side * 0.17, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.armor}
                castShadow
              >
                <cylinderGeometry args={[0.19, 0.19, 0.14, 14]} />
              </mesh>
              <mesh
                position={[side * 0.24, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.bareGunmetal}
              >
                <cylinderGeometry args={[0.07, 0.07, 0.06, 10]} />
              </mesh>
              {/* Packed Snow & Mud Ring Inside Road-Wheel Hub */}
              <mesh
                position={[side * 0.21, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.frostCap}
              >
                <torusGeometry args={[0.13, 0.032, 8, 14]} />
              </mesh>
              {/* Torsion suspension arm */}
              <mesh
                position={[-side * 0.22, 0.11, 0.08]}
                rotation={[0.45, 0, 0]}
                material={materials.darkSteel}
                castShadow
              >
                <boxGeometry args={[0.14, 0.12, 0.28]} />
              </mesh>
            </group>
          ))}

          {/* Front Idler Wheel */}
          <group position={[side * 1.36, 0.58, -2.5]}>
            <mesh
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkSteel}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.26, 0.26, 0.42, 16]} />
            </mesh>
            <mesh
              position={[side * 0.2, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.bareGunmetal}
            >
              <cylinderGeometry args={[0.11, 0.11, 0.08, 12]} />
            </mesh>
          </group>

          {/* Rear Toothed Drive Sprocket */}
          <group position={[side * 1.36, 0.62, 2.42]}>
            <mesh
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkSteel}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.28, 0.28, 0.44, 12]} />
            </mesh>
            <mesh
              position={[side * 0.22, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.bareGunmetal}
            >
              <cylinderGeometry args={[0.14, 0.14, 0.12, 10]} />
            </mesh>
          </group>

          {/* Upper Return Rollers */}
          {returnRollerZs.map((rz, rIdx) => (
            <mesh
              key={`roller-${side}-${rIdx}`}
              position={[side * 1.36, 0.85, rz]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkSteel}
              castShadow
            >
              <cylinderGeometry args={[0.11, 0.11, 0.36, 12]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* === CHASSIS & HULL (ROCKS ON SUSPENSION) === */}
      <group position={[0, 0.65 + hullDrop, 0]} rotation={[hullPitch, 0, 0]}>
        {/* Main Lower & Upper Hull Core */}
        <mesh
          position={[0, 0.16, 0.05]}
          material={materials.armor}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.18, 0.64, 4.9]} />
        </mesh>

        {/* Sponson Side Upper Deck */}
        <mesh
          position={[0, 0.42, 0.05]}
          material={materials.armor}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[3.16, 0.22, 4.95]} />
        </mesh>

        {/* Angled Upper Front Glacis Armor */}
        <mesh
          position={[0, 0.2, -2.55]}
          rotation={[1.14, 0, 0]}
          material={materials.armor}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.22, 0.96, 0.24]} />
        </mesh>

        {/* Lower Front Glacis Plate */}
        <mesh
          position={[0, -0.1, -2.62]}
          rotation={[-0.68, 0, 0]}
          material={materials.darkSteel}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.16, 0.56, 0.2]} />
        </mesh>

        {/* Front Fender Mudguards + Frost Accumulation */}
        {[-1, 1].map((side) => (
          <group key={`fender-${side}`}>
            <mesh
              position={[side * 1.38, 0.38, -2.52]}
              rotation={[0.35, 0, 0]}
              material={materials.armor}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.62, 0.08, 0.58]} />
            </mesh>
            {/* Armored Dual Headlights */}
            <group position={[side * 1.24, 0.48, -2.42]}>
              <mesh material={materials.darkSteel} castShadow>
                <boxGeometry args={[0.24, 0.16, 0.24]} />
              </mesh>
              <mesh
                position={[0, 0, -0.12]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.headlightGlow}
              >
                <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
              </mesh>
            </group>
            {/* Front Tow Hooks & Shackles */}
            <mesh
              position={[side * 0.72, 0.02, -2.86]}
              rotation={[0.25, 0, 0]}
              material={materials.bareGunmetal}
              castShadow
            >
              <torusGeometry args={[0.1, 0.035, 8, 14]} />
            </mesh>
          </group>
        ))}

        {/* Segmented Armored Side Skirts */}
        {[-1, 1].map((side) =>
          skirtIndices.map((sz, idx) => (
            <group
              key={`skirt-${side}-${idx}`}
              position={[side * 1.72, 0.12, sz]}
            >
              <mesh
                material={materials.armor}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.11, 0.54, 0.76]} />
              </mesh>
              {/* ERA / Bolted Trim Strip */}
              <mesh
                position={[side * 0.06, 0.12, 0]}
                material={materials.darkSteel}
                castShadow
              >
                <boxGeometry args={[0.04, 0.18, 0.68]} />
              </mesh>
            </group>
          ))
        )}

        {/* Driver Periscope & Hatch */}
        <mesh
          position={[-0.36, 0.55, -1.86]}
          material={materials.darkSteel}
          castShadow
        >
          <cylinderGeometry args={[0.28, 0.3, 0.07, 16]} />
        </mesh>
        <mesh
          position={[-0.36, 0.6, -2.1]}
          material={materials.bareGunmetal}
          castShadow
        >
          <boxGeometry args={[0.28, 0.08, 0.12]} />
        </mesh>

        {/* Rear Engine Deck & Exhaust Grilles */}
        <mesh
          position={[0, 0.55, 1.88]}
          material={materials.darkSteel}
          receiveShadow
        >
          <boxGeometry args={[1.95, 0.05, 1.15]} />
        </mesh>
        {exhaustGrilles.map((gx, idx) => (
          <mesh
            key={`grille-${idx}`}
            position={[gx, 0.575, 1.92]}
            material={materials.bareGunmetal}
          >
            <boxGeometry args={[0.36, 0.03, 0.85]} />
          </mesh>
        ))}

        {/* Rear Bulkhead & Tow Hooks */}
        <mesh
          position={[0, 0.14, 2.54]}
          material={materials.armor}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.22, 0.62, 0.18]} />
        </mesh>
        {[-0.72, 0.72].map((tx, idx) => (
          <mesh
            key={`rear-hook-${idx}`}
            position={[tx, 0.04, 2.68]}
            material={materials.bareGunmetal}
            castShadow
          >
            <torusGeometry args={[0.09, 0.032, 8, 12]} />
          </mesh>
        ))}

        {/* Frost / Snow Accumulation Along Hull Deck Edges */}
        <mesh position={[-1.42, 0.54, 0.3]} material={materials.frostCap} receiveShadow>
          <boxGeometry args={[0.32, 0.04, 4.1]} />
        </mesh>
        <mesh position={[1.42, 0.54, 0.3]} material={materials.frostCap} receiveShadow>
          <boxGeometry args={[0.32, 0.04, 4.1]} />
        </mesh>

        {/* === ROTATING TURRET === */}
        <group position={[0, 1.02, -0.18]} rotation={[0, turretYaw, 0]}>
          {/* Main Sloped Composite Turret Armor */}
          <mesh
            position={[0, -0.34, 0]}
            geometry={turretGeo}
            material={materials.armor}
            castShadow
            receiveShadow
          />

          {/* Turret Ring Collar */}
          <mesh
            position={[0, -0.44, 0]}
            material={materials.darkSteel}
            castShadow
          >
            <cylinderGeometry args={[1.05, 1.1, 0.16, 24]} />
          </mesh>

          {/* Rear Bustle Storage Rack */}
          <mesh
            position={[0, 0.18, 1.56]}
            material={materials.darkSteel}
            castShadow
          >
            <boxGeometry args={[1.82, 0.38, 0.44]} />
          </mesh>

          {/* Smoke Grenade Dischargers (4-tube banks on both cheeks) */}
          {[-1, 1].map((side) => (
            <group
              key={`smoke-bank-${side}`}
              position={[side * 1.18, 0.14, -0.52]}
              rotation={[0.35, side * -0.35, 0]}
            >
              {[-0.12, -0.04, 0.04, 0.12].map((ox, bIdx) => (
                <mesh
                  key={`tube-${bIdx}`}
                  position={[ox, 0, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={materials.bareGunmetal}
                  castShadow
                >
                  <cylinderGeometry args={[0.042, 0.042, 0.24, 10]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Commander Cupola, Vision Blocks & Hatch */}
          <group position={[0.52, 0.58, 0.18]}>
            <mesh material={materials.armor} castShadow receiveShadow>
              <cylinderGeometry args={[0.38, 0.42, 0.22, 18]} />
            </mesh>
            <mesh
              position={[0, 0.13, 0]}
              material={materials.darkSteel}
              castShadow
            >
              <cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />
            </mesh>
            {/* Cupola optics ring */}
            <mesh
              position={[0, 0.06, -0.34]}
              material={materials.bareGunmetal}
            >
              <boxGeometry args={[0.24, 0.08, 0.12]} />
            </mesh>
          </group>

          {/* Loader's Hatch */}
          <mesh
            position={[-0.56, 0.5, 0.14]}
            material={materials.darkSteel}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.32, 0.07, 16]} />
          </mesh>

          {/* Gunner Thermal Sight Housing */}
          <mesh
            position={[0.56, 0.54, -0.78]}
            material={materials.darkSteel}
            castShadow
          >
            <boxGeometry args={[0.34, 0.24, 0.38]} />
          </mesh>

          {/* Twin Whip Antennae (sway on cannon firing) */}
          {[-0.88, 0.88].map((ax, aIdx) => (
            <group
              key={`antenna-${aIdx}`}
              position={[ax, 0.52, 1.15]}
              rotation={[antennaWhip, 0, antennaWhip * 0.35]}
            >
              <mesh material={materials.darkSteel}>
                <cylinderGeometry args={[0.04, 0.055, 0.14, 10]} />
              </mesh>
              <mesh position={[0, 0.82, 0]} material={materials.bareGunmetal}>
                <cylinderGeometry args={[0.008, 0.018, 1.58, 8]} />
              </mesh>
            </group>
          ))}

          {/* Snow Dusting on Turret Roof */}
          <mesh
            position={[-0.1, 0.5, 0.45]}
            material={materials.frostCap}
            receiveShadow
          >
            <boxGeometry args={[1.38, 0.04, 1.05]} />
          </mesh>

          {/* === MAIN CANNON ELEVATION & RECOIL ASSEMBLY === */}
          <group position={[0, 0.24, -1.12]} rotation={[gunPitch, 0, 0]}>
            {/* Gun Mantlet Armor Shield */}
            <mesh
              position={[0, 0, -0.14]}
              material={materials.armor}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.68, 0.44, 0.52]} />
            </mesh>

            {/* Recoiling Barrel Group (tip at local z = -3.58) */}
            <group position={[0, 0, recoilOffset]}>
              {/* Heavy Breech Sleeve */}
              <mesh
                position={[0, 0, -0.72]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.armor}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.145, 0.16, 1.1, 20]} />
              </mesh>

              {/* Main 120mm Rifled Barrel Tube */}
              <mesh
                position={[0, 0, -2.06]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.armor}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.105, 0.125, 2.72, 22]} />
              </mesh>

              {/* Thermal Sleeve Collar Rings */}
              {[-1.32, -2.42, -2.98].map((bz, bIdx) => (
                <mesh
                  key={`collar-${bIdx}`}
                  position={[0, 0, bz]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={materials.darkSteel}
                  castShadow
                >
                  <cylinderGeometry args={[0.132, 0.132, 0.08, 18]} />
                </mesh>
              ))}

              {/* Central Fume Extractor (Bore Evacuator) */}
              <mesh
                position={[0, 0, -1.86]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.armor}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.178, 0.178, 0.58, 22]} />
              </mesh>
              <mesh
                position={[0, 0, -1.55]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.darkSteel}
              >
                <cylinderGeometry args={[0.155, 0.178, 0.08, 20]} />
              </mesh>
              <mesh
                position={[0, 0, -2.17]}
                rotation={[Math.PI / 2, 0, 0]}
                material={materials.darkSteel}
              >
                <cylinderGeometry args={[0.178, 0.145, 0.08, 20]} />
              </mesh>

              {/* Multi-Baffle Slotted Muzzle Brake */}
              <group position={[0, 0, -3.44]}>
                <mesh
                  material={materials.darkSteel}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.36, 0.25, 0.34]} />
                </mesh>
                {/* Muzzle Rim & Dark Rifled Bore */}
                <mesh
                  position={[0, 0, -0.14]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={materials.bareGunmetal}
                >
                  <cylinderGeometry args={[0.115, 0.115, 0.08, 18]} />
                </mesh>
                <mesh
                  position={[0, 0, -0.185]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
                  <meshBasicMaterial color="#070809" />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
