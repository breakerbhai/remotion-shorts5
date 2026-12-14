import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { VAN_POS, VAN_YAW, getRoadHeight, getWiperAngle } from "./story";
import { PBRTextureSet } from "./textures";

interface VanModelProps {
  paintTex: PBRTextureSet;
  glassTex: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
}

interface DoorAssemblyProps {
  side: -1 | 1; // -1 = left closed, +1 = right open at 52 deg (0.91 rad)
  openAngle: number;
  paintMat: THREE.Material;
  darkTrimMat: THREE.Material;
  chromeMat: THREE.Material;
  glassMat: THREE.Material;
  interiorTrimMat: THREE.Material;
}

/**
 * Hinged Cab Door (bottom sill at y=0.42m, hinged at front A-pillar edge z=-0.95,
 * door length 0.88m toward +Z, rolled-halfway-down drop-glass top at y=1.28m).
 */
const CabDoor: React.FC<DoorAssemblyProps> = ({
  side,
  openAngle,
  paintMat,
  darkTrimMat,
  chromeMat,
  glassMat,
  interiorTrimMat,
}) => {
  const doorLen = 0.88;
  const doorH = 0.68; // lower steel door panel y: 0.42 .. 1.10
  const halfLen = doorLen * 0.5;

  return (
    <group
      position={[side * 0.915, 0.42, -0.95]}
      rotation={[0, openAngle, 0]}
    >
      {/* Lower Steel Door Panel (y = 0.42 .. 1.10) */}
      <mesh
        position={[0, doorH * 0.5, halfLen]}
        material={paintMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.055, doorH, doorLen]} />
      </mesh>

      {/* Window Sash Frame: A-pillar upright, B-pillar upright, top header */}
      <mesh position={[0, 0.98, 0.03]} material={darkTrimMat} castShadow>
        <boxGeometry args={[0.045, 0.62, 0.06]} />
      </mesh>
      <mesh
        position={[0, 0.98, doorLen - 0.03]}
        material={darkTrimMat}
        castShadow
      >
        <boxGeometry args={[0.045, 0.62, 0.06]} />
      </mesh>
      <mesh position={[0, 1.29, halfLen]} material={paintMat} castShadow>
        <boxGeometry args={[0.05, 0.055, doorLen]} />
      </mesh>

      {/* Open Door Drop-Glass (rolled halfway down so top glass edge sits at y = 1.28m in world) */}
      <mesh
        position={[0, 0.68, halfLen]}
        material={glassMat}
      >
        <boxGeometry args={[0.014, 0.36, doorLen - 0.12]} />
      </mesh>

      {/* 2 Exterior Steel Hinges (world y = 0.65m -> local 0.23, and y = 1.15m -> local 0.73? Keep on door sill y=0.65 & 1.05) */}
      {[0.23, 0.73].map((hy, hIdx) => (
        <mesh
          key={`hinge-${side}-${hIdx}`}
          position={[side * 0.032, hy, 0.025]}
          material={chromeMat}
          castShadow
        >
          <boxGeometry args={[0.035, 0.075, 0.065]} />
        </mesh>
      ))}

      {/* Chrome Pull-Handle at y = 0.98m (local y = 0.56) */}
      <group position={[side * 0.042, 0.56, doorLen - 0.16]}>
        <mesh material={chromeMat} castShadow>
          <boxGeometry args={[0.03, 0.032, 0.14]} />
        </mesh>
        <mesh position={[-side * 0.015, 0, -0.055]} material={chromeMat}>
          <boxGeometry args={[0.03, 0.028, 0.028]} />
        </mesh>
        <mesh position={[-side * 0.015, 0, 0.055]} material={chromeMat}>
          <boxGeometry args={[0.03, 0.028, 0.028]} />
        </mesh>
      </group>

      {/* Interior Door Trim Panel & Window Crank */}
      <mesh
        position={[-side * 0.03, 0.34, halfLen]}
        material={interiorTrimMat}
        receiveShadow
      >
        <boxGeometry args={[0.025, 0.56, doorLen - 0.08]} />
      </mesh>
      {/* Armrest */}
      <mesh
        position={[-side * 0.06, 0.42, halfLen]}
        material={darkTrimMat}
      >
        <boxGeometry args={[0.06, 0.05, 0.34]} />
      </mesh>
      {/* Window Crank Handle + Knob */}
      <group position={[-side * 0.048, 0.36, 0.32]} rotation={[0.45, 0, 0]}>
        <mesh material={chromeMat}>
          <boxGeometry args={[0.022, 0.095, 0.018]} />
        </mesh>
        <mesh
          position={[-side * 0.018, 0.04, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={darkTrimMat}
        >
          <cylinderGeometry args={[0.014, 0.014, 0.028, 10]} />
        </mesh>
      </group>
    </group>
  );
};

export const VanModel: React.FC<VanModelProps> = ({ paintTex, glassTex }) => {
  const frame = useCurrentFrame();
  const roadY = getRoadHeight(VAN_POS.x);
  const wiperAngle = getWiperAngle(frame);

  const materials = useMemo(() => {
    const paint = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: paintTex.map,
      bumpMap: paintTex.bumpMap,
      bumpScale: 0.018,
      roughnessMap: paintTex.roughnessMap,
      roughness: 1.0, // roughnessMap varies 0.28 wet panel -> 0.62 mud lower rocker
      metalness: 0.82,
    });

    const rivetMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#a8b4bd"),
      roughness: 0.22,
      metalness: 0.92,
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ced6dc"),
      roughness: 0.16,
      metalness: 0.96,
    });

    const darkTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1a1e22"),
      roughness: 0.68,
      metalness: 0.32,
    });

    const interiorTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2a2f35"),
      roughness: 0.82,
      metalness: 0.1,
    });

    const rubberTire = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#141618"),
      roughness: 0.55, // wet rubber sheen
      metalness: 0.08,
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#cce8e4"),
      transmission: 0.88,
      ior: 1.52,
      roughness: 0.08,
      thickness: 0.02,
      transparent: true,
      opacity: 0.92,
      bumpMap: glassTex.bumpMap,
      bumpScale: 0.008,
      roughnessMap: glassTex.roughnessMap,
      metalness: 0.0,
    });

    const dashGlow = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 2.2, 1.8),
    });

    const headlightLens = new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.8, 4.1, 2.6),
    });

    const taillightLens = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.2, 0.3, 0.2),
    });

    return {
      paint,
      rivetMat,
      chrome,
      darkTrim,
      interiorTrim,
      rubberTire,
      glass,
      dashGlow,
      headlightLens,
      taillightLens,
    };
  }, [paintTex, glassTex]);

  // Exact 140 instanced dome-head rivets (radius 0.009m):
  // 1. Roof drip-rail seam: 28 per side (56)
  // 2. Side cargo panel vertical ribs: 3 ribs/side x 11 rivets/rib (66)
  // 3. Front wheel-arch fender flares: 9 per arch (18)
  const rivetPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];

    // 1. Upper roof drip-rail seam: 28 rivets spaced 0.13m apart on each side
    for (const side of [-1, 1]) {
      for (let i = 0; i < 28; i++) {
        const z = -1.65 + i * 0.13;
        pts.push([side * 0.928, 1.88, z]);
      }
    }

    // 2. Side cargo panel vertical ribs: 3 ribs per side, 11 rivets per rib (66 total)
    const ribZs = [0.22, 1.02, 1.78];
    for (const side of [-1, 1]) {
      for (const rz of ribZs) {
        for (let j = 0; j < 11; j++) {
          const y = 0.48 + j * 0.125;
          pts.push([side * 0.928, y, rz]);
        }
      }
    }

    // 3. Front wheel-arch fender flares: 9 rivets curved around each arch (18 total)
    const archCenterZ = -1.35;
    const archCenterY = 0.34;
    const archR = 0.41;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const ang = (k / 8) * Math.PI; // 0..pi arch arc
        const rz = archCenterZ - Math.cos(ang) * archR;
        const ry = archCenterY + Math.sin(ang) * archR;
        pts.push([side * 0.935, ry, rz]);
      }
    }

    return pts;
  }, []);

  const rivetRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = rivetRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    rivetPositions.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [rivetPositions]);

  // Headlight SpotLight targets in world/local space
  const leftLightTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.66, -0.35, -10.5);
    return o;
  }, []);
  const rightLightTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0.66, -0.35, -10.5);
    return o;
  }, []);

  return (
    <group
      position={[VAN_POS.x, roadY, VAN_POS.z]}
      rotation={[0, VAN_YAW, 0]}
    >
      {/* === INSTANCED 140 DOME-HEAD RIVETS (radius 0.009m) === */}
      <instancedMesh
        ref={rivetRef}
        args={[undefined, undefined, rivetPositions.length]}
        material={materials.rivetMat}
        castShadow
      >
        <sphereGeometry args={[0.009, 8, 6]} />
      </instancedMesh>

      {/* === CHASSIS UNDERBODY, STEP-WELL & WHEEL ARCHES === */}
      <mesh
        position={[0, 0.34, 0.05]}
        material={materials.darkTrim}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.68, 0.16, 4.02]} />
      </mesh>

      {/* Open Right Door Illuminated Step-Well */}
      <mesh
        position={[0.76, 0.35, -0.52]}
        material={materials.darkTrim}
        receiveShadow
      >
        <boxGeometry args={[0.34, 0.06, 0.88]} />
      </mesh>
      <pointLight
        position={[0.42, 1.35, -0.58]}
        color="#ffd28a"
        intensity={0.85}
        distance={2.6}
        decay={2}
      />

      {/* === CARGO BOX BODY (Rear z = -0.05 .. +2.05) === */}
      {/* Left & Right Cargo Side Walls */}
      {[-1, 1].map((side) => (
        <group key={`cargo-wall-${side}`}>
          {/* Lower solid cargo panel */}
          <mesh
            position={[side * 0.89, 0.78, 1.0]}
            material={materials.paint}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.07, 0.72, 2.08]} />
          </mesh>
          {/* Upper window pillar pillars + rear glass cutout frame */}
          <mesh
            position={[side * 0.89, 1.44, 0.16]}
            material={materials.paint}
            castShadow
          >
            <boxGeometry args={[0.07, 0.64, 0.42]} />
          </mesh>
          <mesh
            position={[side * 0.89, 1.44, 1.82]}
            material={materials.paint}
            castShadow
          >
            <boxGeometry args={[0.07, 0.64, 0.44]} />
          </mesh>
          {/* Rear Side Physical Glass Window */}
          <mesh position={[side * 0.89, 1.42, 0.98]} material={materials.glass}>
            <boxGeometry args={[0.016, 0.54, 1.24]} />
          </mesh>
          {/* Vertical Cargo Rib Trim Bars */}
          {[0.22, 1.02, 1.78].map((rz, rIdx) => (
            <mesh
              key={`rib-${side}-${rIdx}`}
              position={[side * 0.922, 1.12, rz]}
              material={materials.paint}
              castShadow
            >
              <boxGeometry args={[0.018, 1.38, 0.036]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Roof Panel & Drip Rails */}
      <mesh
        position={[0, 1.89, 0.35]}
        material={materials.paint}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.84, 0.1, 3.35]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`drip-${side}`}
          position={[side * 0.92, 1.88, 0.35]}
          material={materials.darkTrim}
        >
          <boxGeometry args={[0.025, 0.03, 3.45]} />
        </mesh>
      ))}

      {/* Rear Doors & Tail Lights */}
      <mesh
        position={[0, 1.14, 2.02]}
        material={materials.paint}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.82, 1.48, 0.08]} />
      </mesh>
      {[-0.76, 0.76].map((tx, idx) => (
        <mesh
          key={`tail-${idx}`}
          position={[tx, 0.68, 2.06]}
          material={materials.taillightLens}
        >
          <boxGeometry args={[0.14, 0.22, 0.03]} />
        </mesh>
      ))}

      {/* === FRONT CAB NOSE, GRILLE, BUMPER & WINDSHIELD (24 deg rake) === */}
      {/* Front Lower Nose Fascia */}
      <mesh
        position={[0, 0.74, -1.68]}
        material={materials.paint}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.84, 0.66, 0.68]} />
      </mesh>
      {/* Angled Nose Hood Slope */}
      <mesh
        position={[0, 1.06, -1.66]}
        rotation={[0.28, 0, 0]}
        material={materials.paint}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.82, 0.14, 0.64]} />
      </mesh>
      {/* Radiator Grille & Chrome Emblem Bar */}
      <mesh position={[0, 0.72, -2.03]} material={materials.darkTrim} castShadow>
        <boxGeometry args={[1.08, 0.32, 0.05]} />
      </mesh>
      <mesh position={[0, 0.74, -2.055]} material={materials.chrome}>
        <boxGeometry args={[0.96, 0.04, 0.02]} />
      </mesh>

      {/* Front & Rear Heavy Steel Bumpers */}
      <mesh position={[0, 0.34, -2.06]} material={materials.chrome} castShadow>
        <boxGeometry args={[1.88, 0.14, 0.12]} />
      </mesh>
      <mesh position={[0, 0.34, 2.08]} material={materials.chrome} castShadow>
        <boxGeometry args={[1.88, 0.14, 0.12]} />
      </mesh>

      {/* A-Pillars & Front Windshield (angled 24 deg = 0.419 rad) */}
      {[-0.89, 0.89].map((px, idx) => (
        <mesh
          key={`apillar-${idx}`}
          position={[px, 1.46, -1.18]}
          rotation={[0.419, 0, 0]}
          material={materials.paint}
          castShadow
        >
          <boxGeometry args={[0.075, 0.82, 0.08]} />
        </mesh>
      ))}
      <mesh
        position={[0, 1.46, -1.19]}
        rotation={[0.419, 0, 0]}
        material={materials.glass}
      >
        <boxGeometry args={[1.72, 0.76, 0.018]} />
      </mesh>

      {/* Animated Dual Windshield Wipers (0 -> 78 deg every 42 frames) */}
      {[-0.44, 0.34].map((wx, wIdx) => (
        <group
          key={`wiper-${wIdx}`}
          position={[wx, 1.13, -1.36]}
          rotation={[0.419, 0, 0]}
        >
          <group rotation={[0, 0, -wiperAngle + 0.12]}>
            <mesh position={[0.22, 0.03, -0.018]} material={materials.darkTrim}>
              <boxGeometry args={[0.48, 0.018, 0.016]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* === INTERIOR CABIN (Dashboard Glow, Steering Wheel, Seats) === */}
      <mesh
        position={[0, 0.86, -1.24]}
        material={materials.interiorTrim}
        receiveShadow
      >
        <boxGeometry args={[1.66, 0.34, 0.44]} />
      </mesh>
      {/* Glowing Instrument Cluster */}
      <mesh position={[0.46, 0.96, -1.03]} material={materials.dashGlow}>
        <boxGeometry args={[0.28, 0.11, 0.02]} />
      </mesh>
      {/* Steering Column & Wheel (Right-hand drive Indian van) */}
      <group position={[0.46, 0.98, -0.84]} rotation={[0.55, 0, 0]}>
        <mesh material={materials.darkTrim}>
          <cylinderGeometry args={[0.025, 0.03, 0.32, 10]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.darkTrim}>
          <torusGeometry args={[0.17, 0.02, 8, 20]} />
        </mesh>
      </group>
      {/* Cab Seats */}
      {[-0.44, 0.44].map((sx, sIdx) => (
        <group key={`seat-${sIdx}`} position={[sx, 0.62, -0.45]}>
          <mesh material={materials.interiorTrim} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.14, 0.46]} />
          </mesh>
          <mesh
            position={[0, 0.34, 0.18]}
            rotation={[-0.14, 0, 0]}
            material={materials.interiorTrim}
            castShadow
          >
            <boxGeometry args={[0.44, 0.56, 0.12]} />
          </mesh>
        </group>
      ))}

      {/* === LEFT (CLOSED) & RIGHT (OPEN 52 deg = 0.91 rad) CAB DOORS === */}
      <CabDoor
        side={-1}
        openAngle={0}
        paintMat={materials.paint}
        darkTrimMat={materials.darkTrim}
        chromeMat={materials.chrome}
        glassMat={materials.glass}
        interiorTrimMat={materials.interiorTrim}
      />
      <CabDoor
        side={1}
        openAngle={0.91}
        paintMat={materials.paint}
        darkTrimMat={materials.darkTrim}
        chromeMat={materials.chrome}
        glassMat={materials.glass}
        interiorTrimMat={materials.interiorTrim}
      />

      {/* === DUAL HALOGEN HEADLIGHTS & VOLUMETRIC CONES === */}
      <primitive object={leftLightTarget} />
      <primitive object={rightLightTarget} />
      {[-0.66, 0.66].map((hx, hIdx) => (
        <group key={`headlight-${hIdx}`} position={[hx, 0.72, -2.03]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.105, 0.115, 0.05, 16]} />
          </mesh>
          <mesh
            position={[0, 0, -0.02]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.headlightLens}
          >
            <cylinderGeometry args={[0.088, 0.088, 0.02, 16]} />
          </mesh>
          <spotLight
            color="#ffdfa8"
            intensity={6.5}
            distance={18}
            angle={0.44}
            penumbra={0.55}
            decay={1.4}
            target={hIdx === 0 ? leftLightTarget : rightLightTarget}
            castShadow={hIdx === 1}
          />
          {/* Subtle Volumetric Light Cone Cutting Through Rain */}
          <mesh position={[0, -0.14, -2.9]} rotation={[-Math.PI / 2 - 0.05, 0, 0]}>
            <coneGeometry args={[1.15, 5.8, 18, 1, true]} />
            <meshBasicMaterial
              color="#ffe4b5"
              transparent
              opacity={0.075}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* === 4 WHEELS (Tires, Steel Rims, Hubcaps) === */}
      {[
        [-0.86, -1.35],
        [0.86, -1.35],
        [-0.86, 1.25],
        [0.86, 1.25],
      ].map(([wx, wz], wIdx) => (
        <group key={`wheel-${wIdx}`} position={[wx, 0.34, wz]}>
          <mesh
            rotation={[0, 0, Math.PI / 2]}
            material={materials.rubberTire}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.34, 0.34, 0.24, 22]} />
          </mesh>
          <mesh
            position={[Math.sign(wx) * 0.04, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.paint}
          >
            <cylinderGeometry args={[0.2, 0.2, 0.2, 16]} />
          </mesh>
          <mesh
            position={[Math.sign(wx) * 0.13, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.chrome}
          >
            <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
