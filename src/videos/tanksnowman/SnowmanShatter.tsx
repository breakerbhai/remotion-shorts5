import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  FPS,
  IMPACT_FRAME,
  SNOWMAN_POS,
  createRng,
  getTerrainHeight,
} from "./story";
import { PBRTextureSet } from "./textures";

interface SnowmanShatterProps {
  snowTex: PBRTextureSet;
  scarfTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}

type DebrisKind = "snow" | "ice" | "coal" | "carrot" | "stick" | "scarf";

interface DebrisPiece {
  kind: DebrisKind;
  initPos: [number, number, number];
  vel: [number, number, number];
  angVel: [number, number, number];
  initRot: [number, number, number];
  scale: [number, number, number];
  restitution: number;
  variant: number;
}

/**
 * Generates 72 deterministic rigid-body debris pieces (58 snow/ice chunks +
 * carrot nose + 2 stick arms + 8 coal pieces + 3 scarf strips) for the shatter explosion.
 */
function buildDebrisData(): DebrisPiece[] {
  const rng = createRng(77123);
  const pieces: DebrisPiece[] = [];

  // 58 snow chunks & ice shards from the 3-tier body
  for (let i = 0; i < 58; i++) {
    const isIce = i % 4 === 0;
    const tier = i < 24 ? 0 : i < 44 ? 1 : 2;
    const tierY = tier === 0 ? 0.55 : tier === 1 ? 1.32 : 1.92;
    const tierR = tier === 0 ? 0.56 : tier === 1 ? 0.42 : 0.28;

    const theta = rng() * Math.PI * 2;
    const rad = rng() * tierR;
    const px = Math.cos(theta) * rad;
    const pz = Math.sin(theta) * rad;
    const py = tierY + (rng() - 0.5) * tierR;

    // Blast predominantly away from tank (+X, -Z) and radially outward
    const burstSpeed = 4.5 + rng() * 11.5;
    const upBoost = 3.2 + rng() * 8.2;
    const dirX = Math.cos(theta) * 0.85 + 0.35 + (rng() - 0.5) * 0.5;
    const dirZ = Math.sin(theta) * 0.85 - 0.55 + (rng() - 0.5) * 0.5;

    const baseS = isIce ? 0.08 + rng() * 0.13 : 0.1 + rng() * 0.19;
    pieces.push({
      kind: isIce ? "ice" : "snow",
      initPos: [px, py, pz],
      vel: [dirX * burstSpeed, upBoost, dirZ * burstSpeed],
      angVel: [
        (rng() - 0.5) * 14,
        (rng() - 0.5) * 14,
        (rng() - 0.5) * 14,
      ],
      initRot: [rng() * Math.PI, rng() * Math.PI, rng() * Math.PI],
      scale: [
        baseS * (0.7 + rng() * 0.7),
        baseS * (0.65 + rng() * 0.7),
        baseS * (0.7 + rng() * 0.7),
      ],
      restitution: isIce ? 0.36 : 0.18,
      variant: i % 3,
    });
  }

  // 8 coal pieces (eyes, mouth, buttons)
  for (let c = 0; c < 8; c++) {
    const ang = rng() * Math.PI * 2;
    const spd = 5.5 + rng() * 8.5;
    pieces.push({
      kind: "coal",
      initPos: [(rng() - 0.5) * 0.3, 1.2 + rng() * 0.75, 0.25],
      vel: [Math.cos(ang) * spd + 1.5, 4.5 + rng() * 6.5, Math.sin(ang) * spd - 3.0],
      angVel: [(rng() - 0.5) * 18, (rng() - 0.5) * 18, (rng() - 0.5) * 18],
      initRot: [rng() * 3, rng() * 3, rng() * 3],
      scale: [0.055, 0.05, 0.055],
      restitution: 0.32,
      variant: c % 2,
    });
  }

  // 1 Carrot Nose spinning dramatically toward camera/side
  pieces.push({
    kind: "carrot",
    initPos: [0, 1.92, 0.34],
    vel: [-2.8, 7.6, 4.6],
    angVel: [11.5, -8.2, 13.0],
    initRot: [0.3, 0.2, 0.1],
    scale: [1, 1, 1],
    restitution: 0.28,
    variant: 0,
  });

  // 2 Branched Stick Arms
  pieces.push({
    kind: "stick",
    initPos: [-0.65, 1.48, 0.0],
    vel: [-6.4, 6.8, 1.4],
    angVel: [9.2, 5.4, -10.6],
    initRot: [0, 0, 0.6],
    scale: [1, 1, 1],
    restitution: 0.26,
    variant: 0,
  });
  pieces.push({
    kind: "stick",
    initPos: [0.65, 1.48, 0.0],
    vel: [6.8, 7.4, -2.9],
    angVel: [-8.4, 6.2, 9.8],
    initRot: [0, 0, -0.6],
    scale: [1, 1, 1],
    restitution: 0.26,
    variant: 1,
  });

  // 3 Knitted Scarf Strips
  for (let s = 0; s < 3; s++) {
    pieces.push({
      kind: "scarf",
      initPos: [(s - 1) * 0.15, 1.65, 0.2],
      vel: [(s - 1) * 4.2 + 1.2, 5.2 + s * 1.1, -3.5 + s * 2.1],
      angVel: [6.2, -5.8, 7.4],
      initRot: [rng() * 2, rng() * 2, rng() * 2],
      scale: [1, 1, 1],
      restitution: 0.1,
      variant: s,
    });
  }

  return pieces;
}

/**
 * Deterministic sub-stepped ballistic integration for a debris piece with terrain bounce.
 */
function evaluateDebrisTransform(
  p: DebrisPiece,
  elapsedSec: number,
  baseGroundY: number,
  frame: number
): { pos: [number, number, number]; rot: [number, number, number] } {
  const dtStep = 1 / 60;
  const steps = Math.min(240, Math.max(0, Math.round(elapsedSec / dtStep)));

  let x = SNOWMAN_POS.x + p.initPos[0];
  let y = baseGroundY + p.initPos[1];
  let z = SNOWMAN_POS.z + p.initPos[2];

  let vx = p.vel[0];
  let vy = p.vel[1];
  let vz = p.vel[2];

  let rx = p.initRot[0];
  let ry = p.initRot[1];
  let rz = p.initRot[2];
  let wx = p.angVel[0];
  let wy = p.angVel[1];
  let wz = p.angVel[2];

  const halfHeight = p.kind === "snow" || p.kind === "ice" ? p.scale[1] * 0.55 : 0.05;

  for (let s = 0; s < steps; s++) {
    // Air drag + gravity
    vx *= 0.994;
    vz *= 0.994;
    vy -= 9.81 * dtStep;

    x += vx * dtStep;
    y += vy * dtStep;
    z += vz * dtStep;

    rx += wx * dtStep;
    ry += wy * dtStep;
    rz += wz * dtStep;

    const floorY = getTerrainHeight(x, z, frame) + halfHeight;
    if (y <= floorY) {
      y = floorY;
      if (vy < -0.75) {
        vy = -vy * p.restitution;
        vx *= 0.62;
        vz *= 0.62;
        wx *= 0.55;
        wy *= 0.55;
        wz *= 0.55;
      } else {
        vy = 0;
        vx *= 0.8;
        vz *= 0.8;
        wx *= 0.72;
        wy *= 0.72;
        wz *= 0.72;
      }
    }
  }

  return { pos: [x, y, z], rot: [rx, ry, rz] };
}

export const SnowmanShatter: React.FC<SnowmanShatterProps> = ({
  snowTex,
  scarfTex,
}) => {
  const frame = useCurrentFrame();
  const baseY = getTerrainHeight(SNOWMAN_POS.x, SNOWMAN_POS.z, 0);
  const shattered = frame >= IMPACT_FRAME;

  const materials = useMemo(() => {
    const packedSnow = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#eef6fd"),
      map: snowTex.map,
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.048,
      roughnessMap: snowTex.roughnessMap,
      roughness: 0.45,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      metalness: 0.02,
    });

    const iceShard = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#d4ecff"),
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.18,
      clearcoat: 0.65,
      clearcoatRoughness: 0.1,
      metalness: 0.06,
    });

    const coal = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#18191b"),
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.05,
    });

    const carrot = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e85d1a"),
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.62,
      metalness: 0.02,
    });

    const wood = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#473021"),
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.92,
      metalness: 0.02,
    });

    const scarf = new THREE.MeshStandardMaterial({
      map: scarfTex.map,
      bumpMap: scarfTex.bumpMap,
      bumpScale: 0.026,
      roughness: 0.94,
      metalness: 0.0,
    });

    return { packedSnow, iceShard, coal, carrot, wood, scarf };
  }, [snowTex, scarfTex]);

  // Procedural sculpted snow chunk geometries (3 jagged variants)
  const chunkGeos = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    for (let v = 0; v < 3; v++) {
      const g = new THREE.IcosahedronGeometry(1, 1);
      const pos = g.attributes.position;
      const rng = createRng(300 + v * 97);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const n = 0.74 + rng() * 0.45;
        pos.setXYZ(i, vx * n, vy * n, vz * n);
      }
      g.computeVertexNormals();
      geos.push(g);
    }
    return geos;
  }, []);

  const debrisList = useMemo(() => buildDebrisData(), []);

  // Face snowman slightly toward the incoming shell / hero camera
  const snowmanYaw = -0.35;

  if (!shattered) {
    // Gentle shivering tremble 2 frames before impact? No, keep solid & ominous!
    return (
      <group
        position={[SNOWMAN_POS.x, baseY, SNOWMAN_POS.z]}
        rotation={[0, snowmanYaw, 0]}
      >
        {/* Base Tier */}
        <mesh
          position={[0, 0.58, 0]}
          scale={[1.04, 0.92, 1.02]}
          material={materials.packedSnow}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.72, 28, 24]} />
        </mesh>

        {/* Torso Tier */}
        <mesh
          position={[0, 1.32, 0]}
          scale={[1.02, 0.94, 1.0]}
          material={materials.packedSnow}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.52, 26, 22]} />
        </mesh>

        {/* Head Tier */}
        <mesh
          position={[0, 1.94, 0]}
          material={materials.packedSnow}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.36, 24, 20]} />
        </mesh>

        {/* Coal Torso Buttons */}
        {[1.12, 1.34, 1.54].map((by, idx) => (
          <mesh
            key={`btn-${idx}`}
            position={[0, by, 0.49 - Math.abs(by - 1.32) * 0.16]}
            material={materials.coal}
            castShadow
          >
            <dodecahedronGeometry args={[0.048, 0]} />
          </mesh>
        ))}

        {/* Coal Eyes */}
        {[-0.12, 0.12].map((ex, idx) => (
          <mesh
            key={`eye-${idx}`}
            position={[ex, 2.02, 0.31]}
            material={materials.coal}
            castShadow
          >
            <dodecahedronGeometry args={[0.042, 0]} />
          </mesh>
        ))}

        {/* Coal Smile Pebbles */}
        {[-0.14, -0.07, 0, 0.07, 0.14].map((mx, idx) => (
          <mesh
            key={`mouth-${idx}`}
            position={[mx, 1.81 - Math.cos(mx * 8) * 0.025, 0.32]}
            material={materials.coal}
            castShadow
          >
            <dodecahedronGeometry args={[0.026, 0]} />
          </mesh>
        ))}

        {/* Carrot Nose */}
        <mesh
          position={[0, 1.93, 0.46]}
          rotation={[Math.PI / 2 - 0.08, 0, 0]}
          material={materials.carrot}
          castShadow
        >
          <coneGeometry args={[0.055, 0.32, 14]} />
        </mesh>

        {/* Knitted Striped Wool Scarf */}
        <mesh
          position={[0, 1.67, 0]}
          rotation={[Math.PI / 2 + 0.08, 0, 0]}
          material={materials.scarf}
          castShadow
          receiveShadow
        >
          <torusGeometry args={[0.34, 0.078, 12, 24]} />
        </mesh>
        {/* Scarf Tails */}
        <mesh
          position={[0.18, 1.46, 0.36]}
          rotation={[-0.22, 0.12, -0.18]}
          material={materials.scarf}
          castShadow
        >
          <boxGeometry args={[0.14, 0.44, 0.045]} />
        </mesh>
        <mesh
          position={[0.08, 1.49, 0.39]}
          rotation={[-0.26, -0.08, 0.14]}
          material={materials.scarf}
          castShadow
        >
          <boxGeometry args={[0.12, 0.34, 0.042]} />
        </mesh>

        {/* Forked Wooden Stick Arms */}
        {[-1, 1].map((side) => (
          <group
            key={`arm-${side}`}
            position={[side * 0.48, 1.44, 0.04]}
            rotation={[0.15, 0, side * -0.82]}
          >
            <mesh position={[0, 0.36, 0]} material={materials.wood} castShadow>
              <cylinderGeometry args={[0.024, 0.036, 0.78, 8]} />
            </mesh>
            <mesh
              position={[side * 0.09, 0.68, 0.02]}
              rotation={[0, 0, side * -0.55]}
              material={materials.wood}
              castShadow
            >
              <cylinderGeometry args={[0.012, 0.02, 0.24, 6]} />
            </mesh>
            <mesh
              position={[side * -0.07, 0.71, -0.02]}
              rotation={[0.25, 0, side * 0.48]}
              material={materials.wood}
              castShadow
            >
              <cylinderGeometry args={[0.01, 0.018, 0.2, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // === SHATTERED RIGID-BODY DEBRIS (72 PIECES) ===
  const elapsed = (frame - IMPACT_FRAME) / FPS;
  return (
    <group>
      {debrisList.map((piece, idx) => {
        const { pos, rot } = evaluateDebrisTransform(
          piece,
          elapsed,
          baseY,
          frame
        );
        if (piece.kind === "snow" || piece.kind === "ice") {
          return (
            <mesh
              key={`deb-${idx}`}
              position={pos}
              rotation={rot}
              scale={piece.scale}
              geometry={chunkGeos[piece.variant]}
              material={
                piece.kind === "ice" ? materials.iceShard : materials.packedSnow
              }
              castShadow
              receiveShadow
            />
          );
        }
        if (piece.kind === "coal") {
          return (
            <mesh
              key={`deb-${idx}`}
              position={pos}
              rotation={rot}
              scale={piece.scale}
              material={materials.coal}
              castShadow
            >
              <dodecahedronGeometry args={[1, 0]} />
            </mesh>
          );
        }
        if (piece.kind === "carrot") {
          return (
            <mesh
              key={`deb-${idx}`}
              position={pos}
              rotation={rot}
              material={materials.carrot}
              castShadow
            >
              <coneGeometry args={[0.055, 0.32, 12]} />
            </mesh>
          );
        }
        if (piece.kind === "stick") {
          return (
            <group key={`deb-${idx}`} position={pos} rotation={rot}>
              <mesh material={materials.wood} castShadow>
                <cylinderGeometry args={[0.024, 0.036, 0.76, 7]} />
              </mesh>
              <mesh
                position={[0.09, 0.28, 0]}
                rotation={[0, 0, -0.55]}
                material={materials.wood}
                castShadow
              >
                <cylinderGeometry args={[0.012, 0.02, 0.24, 6]} />
              </mesh>
            </group>
          );
        }
        // Scarf piece
        return (
          <mesh
            key={`deb-${idx}`}
            position={pos}
            rotation={rot}
            material={materials.scarf}
            castShadow
          >
            <boxGeometry args={[0.14, 0.32, 0.04]} />
          </mesh>
        );
      })}
    </group>
  );
};
