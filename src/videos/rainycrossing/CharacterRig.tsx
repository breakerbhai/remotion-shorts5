import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  CHAR_POS,
  CHAR_YAW,
  getCharacterAnimation,
  getRoadHeight,
} from "./story";

export const CharacterRig: React.FC = () => {
  const frame = useCurrentFrame();
  const groundY = getRoadHeight(CHAR_POS.x);
  const { jawDrop, lipWidthScale, headNod, headYaw, blinkClosed } =
    getCharacterAnimation(frame);

  // Wind flutter oscillation helper matching: sin(frame * 0.28 + segmentIndex * 0.7) * 0.14 rad
  const flutter = (segIdx: number, mult = 1.0): number =>
    Math.sin(frame * 0.28 + segIdx * 0.7) * 0.14 * mult +
    Math.cos(frame * 0.17 + segIdx * 1.1) * 0.045 * mult;

  const materials = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d89b74"),
      roughness: 0.58,
      metalness: 0.02,
    });

    const upperLip = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#a65a52"),
      roughness: 0.42,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const lowerLip = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#b5655c"),
      roughness: 0.38,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const mouthCavity = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2b1214"),
      roughness: 0.9,
      metalness: 0.0,
    });

    const teeth = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e8e4dc"),
      roughness: 0.35,
      metalness: 0.0,
    });

    const jacket = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4d5942"),
      roughness: 0.86,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const tshirt = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1d2126"),
      roughness: 0.88,
      metalness: 0.02,
    });

    const trousers = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2b3036"),
      roughness: 0.84,
      metalness: 0.04,
    });

    const boots = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#211713"),
      roughness: 0.28, // wet leather sheen
      metalness: 0.14,
    });

    const scarf = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#9e3428"),
      roughness: 0.9,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const hair = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#171413"),
      roughness: 0.52, // damp hair sheen
      metalness: 0.06,
    });

    const sclera = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f0ece4"),
      roughness: 0.25,
    });

    const iris = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#261914"),
      roughness: 0.18,
    });

    return {
      skin,
      upperLip,
      lowerLip,
      mouthCavity,
      teeth,
      jacket,
      tshirt,
      trousers,
      boots,
      scarf,
      hair,
      sclera,
      iris,
    };
  }, []);

  // Subtle sculpted upper Cupid's-bow lip geometry (width 0.044m)
  const upperLipGeo = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.0055, 0.033, 6, 12);
    geo.rotateZ(Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Cupid's-bow twin peaks at x = ±0.008m and slight curve wrapping around face
      const bow =
        Math.exp(-Math.pow((Math.abs(x) - 0.008) / 0.006, 2)) * 0.0022 -
        Math.exp(-Math.pow(x / 0.004, 2)) * 0.0014;
      const wrapZ = -Math.pow(x / 0.022, 2) * 0.004;
      pos.setXYZ(i, x, y + bow, z + wrapZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Fuller lower lip geometry (width 0.040m)
  const lowerLipGeo = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.0065, 0.028, 6, 12);
    geo.rotateZ(Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const wrapZ = -Math.pow(x / 0.022, 2) * 0.004;
      pos.setXYZ(i, x, y, z + wrapZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const armSwing = Math.sin(frame * 0.06) * 0.03;

  return (
    <group
      position={[CHAR_POS.x, groundY, CHAR_POS.z]}
      rotation={[0, CHAR_YAW, 0]}
    >
      {/* === LEGS & WET LEATHER BOOTS (y: 0 .. 0.86m) === */}
      {[-0.105, 0.105].map((lx, idx) => (
        <group key={`leg-${idx}`} position={[lx, 0, idx === 0 ? 0.02 : -0.02]}>
          {/* Boot Foot & Ankle */}
          <mesh position={[0, 0.055, 0.04]} material={materials.boots} castShadow receiveShadow>
            <boxGeometry args={[0.105, 0.11, 0.23]} />
          </mesh>
          <mesh position={[0, 0.14, -0.01]} material={materials.boots} castShadow>
            <cylinderGeometry args={[0.056, 0.052, 0.14, 12]} />
          </mesh>
          {/* Cargo Trouser Lower & Upper Leg */}
          <mesh position={[0, 0.44, 0]} material={materials.trousers} castShadow receiveShadow>
            <cylinderGeometry args={[0.072, 0.06, 0.54, 14]} />
          </mesh>
          <mesh position={[0, 0.74, 0]} material={materials.trousers} castShadow receiveShadow>
            <cylinderGeometry args={[0.088, 0.074, 0.28, 14]} />
          </mesh>
        </group>
      ))}

      {/* === PELVIS & TORSO (Dark Ribbed T-Shirt Core, 0.008m+ clearance inside jacket) === */}
      <mesh position={[0, 0.89, 0]} material={materials.trousers} castShadow>
        <boxGeometry args={[0.31, 0.14, 0.19]} />
      </mesh>
      <mesh position={[0, 1.13, 0]} material={materials.tshirt} castShadow receiveShadow>
        <cylinderGeometry args={[0.155, 0.135, 0.44, 16]} />
      </mesh>

      {/* === OPEN OLIVE-KHAKI CANVAS JACKET (#4d5942) + WIND-FLUTTERING FLAPS === */}
      {/* Back & Shoulder Yoke */}
      <mesh position={[0, 1.14, -0.022]} material={materials.jacket} castShadow receiveShadow>
        <cylinderGeometry args={[0.174, 0.158, 0.45, 16, 1, false, Math.PI * 0.3, Math.PI * 1.4]} />
      </mesh>
      {/* Jacket Collar */}
      <mesh position={[0, 1.36, -0.01]} material={materials.jacket} castShadow>
        <cylinderGeometry args={[0.095, 0.115, 0.07, 14, 1, true, Math.PI * 0.2, Math.PI * 1.6]} />
      </mesh>

      {/* Left & Right Unbuttoned Front Jacket Flaps (fluttering backward in wind) */}
      {[-1, 1].map((side) => {
        const flapRot = flutter(side < 0 ? 1 : 2, 1.0) * side - 0.18 * side;
        return (
          <group
            key={`flap-${side}`}
            position={[side * 0.095, 1.12, 0.135]}
            rotation={[0, flapRot, flutter(side < 0 ? 3 : 4, 0.45)]}
          >
            <mesh position={[side * 0.032, 0, 0]} material={materials.jacket} castShadow>
              <boxGeometry args={[0.095, 0.43, 0.024]} />
            </mesh>
            {/* Lapel Fold */}
            <mesh
              position={[side * 0.02, 0.16, 0.012]}
              rotation={[0, 0, side * -0.22]}
              material={materials.jacket}
            >
              <boxGeometry args={[0.055, 0.14, 0.014]} />
            </mesh>
          </group>
        );
      })}

      {/* === ARMS & HANDS === */}
      {/* Left Arm (relaxed at side) */}
      <group position={[-0.205, 1.31, 0]} rotation={[armSwing, 0, 0.08]}>
        <mesh position={[0, -0.14, 0]} material={materials.jacket} castShadow>
          <cylinderGeometry args={[0.055, 0.048, 0.28, 12]} />
        </mesh>
        <mesh position={[0, -0.36, 0.03]} rotation={[-0.18, 0, 0]} material={materials.jacket} castShadow>
          <cylinderGeometry args={[0.046, 0.04, 0.24, 12]} />
        </mesh>
        <mesh position={[0, -0.5, 0.05]} material={materials.skin} castShadow>
          <sphereGeometry args={[0.04, 10, 10]} />
        </mesh>
      </group>
      {/* Right Arm (slightly bent resting near open van door / gesturing while speaking) */}
      <group
        position={[0.205, 1.31, 0]}
        rotation={[-0.24 - armSwing * 1.4, 0, -0.12]}
      >
        <mesh position={[0, -0.14, 0]} material={materials.jacket} castShadow>
          <cylinderGeometry args={[0.055, 0.048, 0.28, 12]} />
        </mesh>
        <mesh position={[0, -0.34, 0.08]} rotation={[-0.55, 0, 0]} material={materials.jacket} castShadow>
          <cylinderGeometry args={[0.046, 0.04, 0.24, 12]} />
        </mesh>
        <mesh position={[0, -0.45, 0.16]} material={materials.skin} castShadow>
          <sphereGeometry args={[0.04, 10, 10]} />
        </mesh>
      </group>

      {/* === NECK & 5-CHAINED-SEGMENT WIND-FLUTTERING SCARF === */}
      <mesh position={[0, 1.39, 0]} material={materials.skin} castShadow>
        <cylinderGeometry args={[0.046, 0.054, 0.11, 14]} />
      </mesh>
      {/* Neck Scarf Collar */}
      <mesh position={[0, 1.365, 0.005]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf} castShadow>
        <torusGeometry args={[0.072, 0.024, 10, 20]} />
      </mesh>
      {/* 5 Chained Scarf Segments Fluttering Backward Toward Van Door */}
      <group position={[-0.045, 1.35, -0.05]}>
        {[0, 1, 2, 3, 4].map((seg) => {
          const angY = flutter(seg, 1.0);
          const angX = 0.22 + flutter(seg + 2, 0.65);
          const offsetZ = -seg * 0.075;
          const offsetX = -seg * 0.028 + Math.sin(frame * 0.28 + seg * 0.7) * 0.018 * seg;
          const offsetY = -seg * 0.025 + Math.cos(frame * 0.22 + seg * 0.6) * 0.012 * seg;
          return (
            <mesh
              key={`scarf-seg-${seg}`}
              position={[offsetX, offsetY, offsetZ]}
              rotation={[angX, angY, flutter(seg + 1, 0.5)]}
              material={materials.scarf}
              castShadow
            >
              <boxGeometry args={[0.072 - seg * 0.004, 0.018, 0.095]} />
            </mesh>
          );
        })}
      </group>

      {/* === HEAD & EXACT ARTICULATED LIPS (y = 1.51m, radius = 0.115m) === */}
      <group position={[0, 1.51, 0.01]} rotation={[headNod, headYaw, 0]}>
        {/* Sculpted Head Sphere */}
        <mesh scale={[0.92, 1.04, 0.98]} material={materials.skin} castShadow receiveShadow>
          <sphereGeometry args={[0.115, 24, 20]} />
        </mesh>

        {/* Ears (0.008m proud of head side) */}
        {[-0.104, 0.104].map((ex, eIdx) => (
          <mesh key={`ear-${eIdx}`} position={[ex, -0.005, -0.008]} scale={[0.5, 1.0, 0.7]} material={materials.skin}>
            <sphereGeometry args={[0.024, 10, 10]} />
          </mesh>
        ))}

        {/* Nose Bridge */}
        <mesh position={[0, -0.005, 0.116]} rotation={[0.25, 0, 0]} material={materials.skin} castShadow>
          <coneGeometry args={[0.016, 0.044, 10]} />
        </mesh>

        {/* Eyes & Natural Blink Eyelids (Frames 48, 134, 240) */}
        {[-0.036, 0.036].map((ex, eIdx) => (
          <group key={`eye-${eIdx}`} position={[ex, 0.018, 0.098]}>
            <mesh scale={[1, Math.max(0.08, 1 - blinkClosed * 0.92), 0.7]} material={materials.sclera}>
              <sphereGeometry args={[0.014, 12, 10]} />
            </mesh>
            <mesh position={[0, 0, 0.007]} scale={[1, Math.max(0.08, 1 - blinkClosed * 0.92), 0.6]} material={materials.iris}>
              <sphereGeometry args={[0.008, 10, 10]} />
            </mesh>
            {/* Eyebrow */}
            <mesh position={[0, 0.022, 0.004]} rotation={[0, 0, eIdx === 0 ? 0.06 : -0.06]} material={materials.hair}>
              <boxGeometry args={[0.03, 0.007, 0.008]} />
            </mesh>
          </group>
        ))}

        {/* === EXACT LIPS & MOUTH CAVITY (x = 0, y = -0.038m, z = +0.106m, width = 0.044m) === */}
        {/* Dark Mouth Cavity (0.008m behind lips to eliminate Z-fighting) */}
        <mesh
          position={[0, -0.041 - jawDrop * 0.4, 0.098]}
          scale={[lipWidthScale, Math.max(0.25, jawDrop / 0.014), 1]}
          material={materials.mouthCavity}
        >
          <boxGeometry args={[0.038, 0.016, 0.012]} />
        </mesh>
        {/* Subtle Upper Teeth Ridge */}
        <mesh
          position={[0, -0.036, 0.101]}
          scale={[lipWidthScale * 0.9, 1, 1]}
          material={materials.teeth}
        >
          <boxGeometry args={[0.032, 0.006, 0.006]} />
        </mesh>
        {/* Upper Cupid's-Bow Lip (#a65a52) */}
        <mesh
          position={[0, -0.034, 0.106]}
          scale={[lipWidthScale, 1, 1]}
          geometry={upperLipGeo}
          material={materials.upperLip}
        />
        {/* Fuller Articulated Lower Lip (#b5655c, vertical jaw drop 0..0.014m) */}
        <mesh
          position={[0, -0.042 - jawDrop, 0.105]}
          scale={[lipWidthScale, 1, 1]}
          geometry={lowerLipGeo}
          material={materials.lowerLip}
        />

        {/* === HAIR CROWN & 5 WIND-FLUTTERING FRONT HAIR LOCKS === */}
        <mesh position={[0, 0.032, -0.015]} scale={[0.98, 0.98, 1.02]} material={materials.hair} castShadow>
          <sphereGeometry args={[0.114, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        </mesh>
        {[-0.048, -0.024, 0, 0.024, 0.048].map((hx, hIdx) => (
          <group
            key={`hair-lock-${hIdx}`}
            position={[hx, 0.092, 0.078]}
            rotation={[0.25 + flutter(hIdx, 0.7), flutter(hIdx, 1.0), flutter(hIdx + 1, 0.5)]}
          >
            <mesh position={[0, -0.024, 0.014]} rotation={[0.35, 0, 0]} material={materials.hair}>
              <coneGeometry args={[0.018, 0.058, 7]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
