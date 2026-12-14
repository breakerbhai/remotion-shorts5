import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  FPS,
  createRng,
  getShot1VehiclePose,
  getShot4VehiclePose,
  smoothstep,
} from "./story";

const SKY_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = `
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, -0.05, 1.0);
    vec3 horizon = vec3(0.969, 0.773, 0.486); // #f7c57c
    vec3 mid = vec3(0.76, 0.72, 0.78);
    vec3 zenith = vec3(0.298, 0.510, 0.722);  // #4c82b8
    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.25, h));
    col = mix(col, zenith, smoothstep(0.22, 0.75, h));

    vec3 sunDir = normalize(vec3(0.42, 0.28, -0.86));
    float sd = max(dot(dir, sunDir), 0.0);
    col += vec3(1.0, 0.88, 0.62) * pow(sd, 12.0) * 0.45;
    col += vec3(1.0, 0.97, 0.88) * pow(sd, 180.0) * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

interface HalfTrackProps {
  x: number;
  y: number;
  z: number;
  pitchZ: number;
  wheelSpin: number;
  bodyMat: THREE.Material;
  darkMat: THREE.Material;
  glassMat: THREE.Material;
  headlightMat: THREE.Material;
}

const StylizedHalfTrack: React.FC<HalfTrackProps> = ({
  x,
  y,
  z,
  pitchZ,
  wheelSpin,
  bodyMat,
  darkMat,
  glassMat,
  headlightMat,
}) => {
  return (
    <group position={[x, y, z]} rotation={[0, 0, pitchZ]}>
      {/* Armored Chassis & Cargo Bed (facing +X) */}
      <mesh position={[0, 0.52, 0]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[2.55, 0.56, 1.28]} />
      </mesh>
      {/* Sloped Engine Hood */}
      <mesh position={[0.92, 0.54, 0]} rotation={[0, 0, -0.14]} material={bodyMat} castShadow>
        <boxGeometry args={[0.92, 0.44, 1.12]} />
      </mesh>
      {/* Armored Cab + Windshield */}
      <mesh position={[0.25, 0.96, 0]} material={bodyMat} castShadow>
        <boxGeometry args={[0.88, 0.52, 1.18]} />
      </mesh>
      <mesh position={[0.7, 0.98, 0]} rotation={[0, 0, -0.25]} material={glassMat}>
        <boxGeometry args={[0.06, 0.34, 0.96]} />
      </mesh>
      {/* Rear Open Troop / Cargo Walls */}
      <mesh position={[-0.74, 0.86, 0.56]} material={bodyMat} castShadow>
        <boxGeometry args={[1.15, 0.36, 0.08]} />
      </mesh>
      <mesh position={[-0.74, 0.86, -0.56]} material={bodyMat} castShadow>
        <boxGeometry args={[1.15, 0.36, 0.08]} />
      </mesh>

      {/* Glowing Headlight & Radiating Beam */}
      <mesh position={[1.38, 0.56, 0.38]} material={headlightMat}>
        <sphereGeometry args={[0.09, 10, 8]} />
      </mesh>
      <mesh position={[1.38, 0.56, -0.38]} material={headlightMat}>
        <sphereGeometry args={[0.09, 10, 8]} />
      </mesh>

      {/* Front Tires (at x = +0.95) */}
      {[-0.64, 0.64].map((wz, idx) => (
        <mesh
          key={`ftire-${idx}`}
          position={[0.95, 0.28, wz]}
          rotation={[Math.PI / 2, 0, wheelSpin]}
          material={darkMat}
          castShadow
        >
          <cylinderGeometry args={[0.28, 0.28, 0.2, 14]} />
        </mesh>
      ))}

      {/* Rear Caterpillar Half-Track Treads (at x = -0.68) */}
      {[-0.64, 0.64].map((tz, idx) => (
        <group key={`tread-${idx}`} position={[-0.68, 0.24, tz]}>
          <mesh material={darkMat} castShadow>
            <boxGeometry args={[1.18, 0.42, 0.26]} />
          </mesh>
          {[-0.42, -0.14, 0.14, 0.42].map((bx, bIdx) => (
            <mesh
              key={`bogie-${bIdx}`}
              position={[bx, 0, 0]}
              rotation={[Math.PI / 2, 0, wheelSpin]}
              material={bodyMat}
            >
              <cylinderGeometry args={[0.16, 0.16, 0.28, 10]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

export const CanyonBridgeWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const v1 = getShot1VehiclePose(frame);
  const v4 = getShot4VehiclePose(frame);

  const mats = useMemo(() => {
    const cliffRock = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8a5236"),
      roughness: 0.88,
      metalness: 0.05,
    });
    const cliffDark = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#633926"),
      roughness: 0.92,
      metalness: 0.04,
    });
    const roadDirt = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#9e7852"),
      roughness: 0.9,
      metalness: 0.02,
    });
    const tireRut = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#6e5034"),
      roughness: 0.94,
    });
    const wood = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#6b442a"),
      roughness: 0.86,
      metalness: 0.04,
    });
    const woodLight = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#855736"),
      roughness: 0.84,
    });
    const river = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2ba8b8"),
      roughness: 0.18,
      metalness: 0.42,
    });
    const foliageOrange = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e89428"),
      roughness: 0.82,
    });
    const foliageRust = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d65a24"),
      roughness: 0.84,
    });
    const foliagePine = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2e5838"),
      roughness: 0.86,
    });
    const mountainFar = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8b7d7b"),
      roughness: 0.92,
    });
    const halfTrackBody = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4e5a44"),
      roughness: 0.45,
      metalness: 0.68,
    });
    const halfTrackDark = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#222528"),
      roughness: 0.72,
      metalness: 0.45,
    });
    const glass = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#9be0f0"),
      roughness: 0.18,
      metalness: 0.4,
    });
    const headlight = new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.5, 3.6, 1.8),
    });

    return {
      cliffRock,
      cliffDark,
      roadDirt,
      tireRut,
      wood,
      woodLight,
      river,
      foliageOrange,
      foliageRust,
      foliagePine,
      mountainFar,
      halfTrackBody,
      halfTrackDark,
      glass,
      headlight,
    };
  }, []);

  // Autumn & pine trees scattered across both cliffs
  const trees = useMemo(() => {
    const rng = createRng(99412);
    const list: Array<{ x: number; y: number; z: number; scale: number; kind: number }> = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (3.6 + rng() * 11.5);
      const z = -10.5 - rng() * 6.5;
      list.push({
        x,
        y: 0,
        z,
        scale: 0.85 + rng() * 0.9,
        kind: i % 3,
      });
    }
    return list;
  }, []);

  // Distant layered mountains
  const mountains = useMemo(() => {
    const rng = createRng(33012);
    return Array.from({ length: 12 }).map((_, i) => ({
      x: -36 + i * 6.5 + (rng() - 0.5) * 2.5,
      z: -32 - rng() * 12,
      r: 8 + rng() * 6,
      h: 11 + rng() * 11,
    }));
  }, []);

  // Flying wood splinters & dust when vehicle launches (Frame 95) and slams (Frame 135)
  const splinters = useMemo(() => {
    const rng = createRng(55102);
    return Array.from({ length: 14 }).map((_, i) => ({
      vx: 1.5 + rng() * 5.2 * (i % 2 === 0 ? 1 : -0.6),
      vy: 2.2 + rng() * 4.8,
      vz: (rng() - 0.5) * 3.8,
      rx: (rng() - 0.5) * 12,
      ry: (rng() - 0.5) * 12,
      len: 0.28 + rng() * 0.45,
    }));
  }, []);

  const launchDt = frame >= 95 && frame < 158 ? (frame - 95) / FPS : -1;
  const slamDt = frame >= 135 && frame < 162 ? (frame - 135) / FPS : -1;

  return (
    <group>
      {/* === GOLDEN-HOUR SKY, SUNLIGHT & SOFT ATMOSPHERIC HAZE === */}
      <fogExp2 attach="fog" args={["#e8b982", 0.022]} />
      <mesh>
        <sphereGeometry args={[120, 28, 18]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
        />
      </mesh>

      <hemisphereLight args={["#88b8e8", "#4a3c31", 1.1]} />
      <directionalLight
        position={[14, 10, -18]}
        intensity={2.6}
        color="#ffd89b"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={65}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
      />

      {/* Volumetric Sunbeam Shafts Sloping Across Canyon Gap */}
      {[-3.5, 0.2, 3.8].map((sx, idx) => (
        <mesh
          key={`beam-${idx}`}
          position={[sx, 4.2, -10.5]}
          rotation={[0.25, 0, -0.45]}
        >
          <coneGeometry args={[1.9, 14, 14, 1, true]} />
          <meshBasicMaterial
            color="#ffe1a8"
            transparent
            opacity={0.075}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* === DISTANT MOUNTAIN SILHOUETTES === */}
      {mountains.map((m, idx) => (
        <mesh key={`mtn-${idx}`} position={[m.x, m.h * 0.35 - 3.5, m.z]} material={mats.mountainFar}>
          <coneGeometry args={[m.r, m.h, 6]} />
        </mesh>
      ))}

      {/* === WINDING TURQUOISE RIVER AT y = -6 === */}
      <mesh position={[0, -6.0, -9.5]} rotation={[-Math.PI / 2, 0, 0.14]} material={mats.river} receiveShadow>
        <planeGeometry args={[10, 42]} />
      </mesh>

      {/* === LEFT & RIGHT STEEP CANYON CLIFFS (4.5m Gap x: -2.2 .. +2.2 at z = -7.5) === */}
      {/* Left Cliff */}
      <group position={[-10.6, -3.2, -9.0]}>
        <mesh material={mats.cliffRock} castShadow receiveShadow>
          <boxGeometry args={[16.8, 6.4, 10.5]} />
        </mesh>
        <mesh position={[8.2, -0.3, 0.2]} rotation={[0, 0, -0.15]} material={mats.cliffDark}>
          <boxGeometry args={[1.6, 6.0, 9.8]} />
        </mesh>
        {/* Dirt Road Top + Tire Tracks */}
        <mesh position={[0, 3.21, 1.5]} material={mats.roadDirt} receiveShadow>
          <boxGeometry args={[16.8, 0.08, 2.5]} />
        </mesh>
        {[-0.45, 0.45].map((rz, rIdx) => (
          <mesh key={`lrut-${rIdx}`} position={[0, 3.255, 1.5 + rz]} material={mats.tireRut}>
            <boxGeometry args={[16.6, 0.02, 0.28]} />
          </mesh>
        ))}
      </group>

      {/* Right Cliff */}
      <group position={[10.6, -3.2, -9.0]}>
        <mesh material={mats.cliffRock} castShadow receiveShadow>
          <boxGeometry args={[16.8, 6.4, 10.5]} />
        </mesh>
        <mesh position={[-8.2, -0.3, 0.2]} rotation={[0, 0, 0.15]} material={mats.cliffDark}>
          <boxGeometry args={[1.6, 6.0, 9.8]} />
        </mesh>
        {/* Dirt Road Top + Tire Tracks */}
        <mesh position={[0, 3.21, 1.5]} material={mats.roadDirt} receiveShadow>
          <boxGeometry args={[16.8, 0.08, 2.5]} />
        </mesh>
        {[-0.45, 0.45].map((rz, rIdx) => (
          <mesh key={`rrut-${rIdx}`} position={[0, 3.255, 1.5 + rz]} material={mats.tireRut}>
            <boxGeometry args={[16.6, 0.02, 0.28]} />
          </mesh>
        ))}
      </group>

      {/* Foreground Dirt Approach Bank Supporting 3D Depth */}
      <mesh position={[0, -1.6, 2.2]} rotation={[-Math.PI / 2, 0, 0]} material={mats.roadDirt} receiveShadow>
        <planeGeometry args={[28, 12]} />
      </mesh>

      {/* === BROKEN WOODEN TRESTLE BRIDGE OVER THE 4.5m CANYON GAP (z = -7.5) === */}
      <group position={[0, 0, -7.5]}>
        {/* Left Sagging Trestle Ramp (x: -4.8 .. -2.1) */}
        <group position={[-3.45, -0.08, 0]} rotation={[0, 0, -0.06]}>
          <mesh material={mats.wood} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.18, 2.15]} />
          </mesh>
          {/* Wooden Trestle Support Bents */}
          {[-0.9, 0.9].map((bz, bIdx) => (
            <mesh key={`lbent-${bIdx}`} position={[0.4, -2.9, bz]} rotation={[0, 0, 0.12]} material={mats.woodLight} castShadow>
              <boxGeometry args={[0.24, 6.0, 0.24]} />
            </mesh>
          ))}
          {/* Snapped Plank Tips Jutting into the Gap */}
          {[-0.7, -0.25, 0.25, 0.7].map((pz, pIdx) => (
            <mesh
              key={`splank-${pIdx}`}
              position={[1.55, -0.02, pz]}
              rotation={[0, (pIdx - 1.5) * 0.09, -0.18]}
              material={mats.woodLight}
              castShadow
            >
              <boxGeometry args={[0.7, 0.07, 0.34]} />
            </mesh>
          ))}
        </group>

        {/* Right Broken Bridge Landing Deck (x: +2.1 .. +4.8) */}
        <group position={[3.45, -0.04, 0]} rotation={[0, 0, 0.04]}>
          <mesh material={mats.wood} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.18, 2.15]} />
          </mesh>
          {[-0.9, 0.9].map((bz, bIdx) => (
            <mesh key={`rbent-${bIdx}`} position={[-0.4, -2.9, bz]} rotation={[0, 0, -0.12]} material={mats.woodLight} castShadow>
              <boxGeometry args={[0.24, 6.0, 0.24]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === AUTUMN ORANGE/GOLD & PINE TREES ON CLIFFS === */}
      {trees.map((tr, idx) => (
        <group key={`tree-${idx}`} position={[tr.x, tr.y, tr.z]} scale={tr.scale}>
          <mesh position={[0, 0.65, 0]} material={mats.wood} castShadow>
            <cylinderGeometry args={[0.09, 0.15, 1.3, 6]} />
          </mesh>
          {tr.kind === 2 ? (
            <>
              <mesh position={[0, 1.55, 0]} material={mats.foliagePine} castShadow>
                <coneGeometry args={[0.8, 1.5, 7]} />
              </mesh>
              <mesh position={[0, 2.35, 0]} material={mats.foliagePine} castShadow>
                <coneGeometry args={[0.58, 1.2, 7]} />
              </mesh>
            </>
          ) : (
            <mesh
              position={[0, 1.75, 0]}
              scale={[1.05, 1.15, 1.0]}
              material={tr.kind === 0 ? mats.foliageOrange : mats.foliageRust}
              castShadow
            >
              <dodecahedronGeometry args={[0.85, 1]} />
            </mesh>
          )}
        </group>
      ))}

      {/* === HERO ACTION VEHICLES (SHOT 1 JUMP & SHOT 4 CLIMAX) === */}
      {v1.visible && (
        <StylizedHalfTrack
          x={v1.x}
          y={v1.y}
          z={v1.z}
          pitchZ={v1.pitchZ}
          wheelSpin={frame * 0.45}
          bodyMat={mats.halfTrackBody}
          darkMat={mats.halfTrackDark}
          glassMat={mats.glass}
          headlightMat={mats.headlight}
        />
      )}

      {v4.visible && (
        <StylizedHalfTrack
          x={v4.x}
          y={v4.y}
          z={v4.z}
          pitchZ={v4.pitchZ}
          wheelSpin={frame * 0.5}
          bodyMat={mats.halfTrackBody}
          darkMat={mats.halfTrackDark}
          glassMat={mats.glass}
          headlightMat={mats.headlight}
        />
      )}

      {/* === LAUNCH SHOCKWAVE RING, SPARKS & FLYING WOOD SPLINTERS (Frame 95+) === */}
      {launchDt >= 0 && launchDt < 1.2 && (
        <group position={[-2.1, 0.2, -7.5]}>
          <mesh rotation={[0, Math.PI / 2, 0]} scale={0.5 + launchDt * 4.5}>
            <ringGeometry args={[0.78, 1.0, 24]} />
            <meshBasicMaterial
              color="#ffd678"
              transparent
              opacity={0.68 * (1 - launchDt / 1.2)}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {splinters.map((sp, idx) => (
            <mesh
              key={`spl-${idx}`}
              position={[
                sp.vx * launchDt,
                sp.vy * launchDt - 4.9 * launchDt * launchDt,
                sp.vz * launchDt,
              ]}
              rotation={[sp.rx * launchDt, sp.ry * launchDt, idx]}
              material={mats.woodLight}
            >
              <boxGeometry args={[sp.len, 0.06, 0.1]} />
            </mesh>
          ))}
        </group>
      )}

      {/* === LANDING IMPACT GOLDEN SHOCKWAVE & DUST CLOUDS (Frame 135+) === */}
      {slamDt >= 0 && (
        <group position={[2.45, 0.25, -7.5]}>
          {slamDt < 0.85 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={0.6 + slamDt * 6.5}>
              <ringGeometry args={[0.74, 1.0, 28]} />
              <meshBasicMaterial
                color="#ffe07d"
                transparent
                opacity={0.75 * (1 - slamDt / 0.85)}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
          {Array.from({ length: 12 }).map((_, dIdx) => {
            const ang = (dIdx / 12) * Math.PI * 2;
            const r = 0.3 + slamDt * (2.8 + (dIdx % 3) * 0.9);
            const sc = 0.45 + slamDt * 1.4;
            const alpha = Math.max(0, 0.65 * (1 - smoothstep(0.15, 0.9, slamDt)));
            return (
              <mesh
                key={`dust-${dIdx}`}
                position={[
                  Math.cos(ang) * r,
                  slamDt * 1.5 * (1 - slamDt * 0.4),
                  Math.sin(ang) * r * 0.6,
                ]}
                scale={sc}
              >
                <dodecahedronGeometry args={[0.5, 0]} />
                <meshStandardMaterial
                  color="#e8c89e"
                  transparent
                  opacity={alpha}
                  roughness={0.95}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
