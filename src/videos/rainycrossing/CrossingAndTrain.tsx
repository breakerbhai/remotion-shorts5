import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  FPS,
  GATE_PIVOT,
  STREELAMP_POS,
  createRng,
  getBarrierAngle,
  getCrossingSignalState,
  getRoadHeight,
  getTrainX,
} from "./story";
import { PBRTextureSet } from "./textures";

interface CrossingAndTrainProps {
  asphaltTex: PBRTextureSet;
  woodTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}

const RAIN_VERTEX_SHADER = `
  attribute float aSeed;
  uniform float uTime;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    // Wind vector [-0.85, 0.12, 0.45] slanted ~14 deg with fast downward fall
    float fallSpeed = 14.5 + aSeed * 5.5;
    float t = uTime * fallSpeed + aSeed * 20.0;
    float y = mod(p.y - t, 11.0);
    // Slant X and Z in direction of wind as raindrop falls
    float x = mod(p.x - t * 0.22 + 9.0, 18.0) - 9.0;
    float z = mod(p.z + t * 0.11 + 14.0, 22.0) - 18.0;

    vec4 mvPos = modelViewMatrix * vec4(x, y, z, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(240.0 / max(1.0, -mvPos.z), 16.0, 44.0);
    vAlpha = 0.24 + aSeed * 0.26;
  }
`;

const RAIN_FRAGMENT_SHADER = `
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    // Rotate 14 degrees (0.244 rad) to match directional wind slant
    float c = cos(0.244);
    float s = sin(0.244);
    vec2 r = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    // Thin vertical streak in rotated coords
    float streak = exp(-abs(r.x) * 34.0) * smoothstep(0.5, 0.08, abs(r.y));
    if (streak < 0.03) discard;
    gl_FragColor = vec4(0.76, 0.86, 0.98, streak * vAlpha);
  }
`;

export const CrossingAndTrain: React.FC<CrossingAndTrainProps> = ({
  asphaltTex,
  woodTex,
}) => {
  const frame = useCurrentFrame();
  const barrierAngle = getBarrierAngle(frame);
  const sig = getCrossingSignalState(frame);
  const trainX = getTrainX(frame);

  // Crown-cambered wet asphalt road geometry (x: -3.2..+3.2, z: -25..+15)
  const roadGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(6.4, 40, 28, 72);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setZ(i, z - 5.0); // shift so z spans -25 .. +15
      pos.setY(i, getRoadHeight(x));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const materials = useMemo(() => {
    const asphalt = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffffff"),
      map: asphaltTex.map,
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.015,
      roughnessMap: asphaltTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.14,
    });

    const shoulder = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#161a1d"),
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.78,
      metalness: 0.04,
    });

    const ballast = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#232528"),
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.9,
      metalness: 0.05,
    });

    const sleeper = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#423124"),
      map: woodTex.map,
      bumpMap: woodTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.85,
      metalness: 0.04,
    });

    const railSteel = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#8a95a0"),
      roughness: 0.2,
      metalness: 0.92,
    });

    const railWeb = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3b2c25"),
      roughness: 0.65,
      metalness: 0.55,
    });

    const poleMetal = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4b535c"),
      roughness: 0.42,
      metalness: 0.78,
    });

    const gateRed = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d92b2b"),
      roughness: 0.34,
      metalness: 0.25,
    });

    const gateWhite = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f2f5f8"),
      roughness: 0.28,
      metalness: 0.2,
    });

    const hazardYellow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#e8b624"),
      roughness: 0.42,
      metalness: 0.25,
    });

    const treeSilhouette = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0d151b"),
      roughness: 0.95,
    });

    return {
      asphalt,
      shoulder,
      ballast,
      sleeper,
      railSteel,
      railWeb,
      poleMetal,
      gateRed,
      gateWhite,
      hazardYellow,
      treeSilhouette,
    };
  }, [asphaltTex, woodTex]);

  // 34 weathered wooden sleepers spaced 0.65m apart centered along X
  const sleepers = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 34; i++) {
      arr.push((i - 16.5) * 0.65);
    }
    return arr;
  }, []);

  // 900 velocity-stretched rain streaks (Points)
  const rainGeo = useMemo(() => {
    const rng = createRng(40499);
    const count = 900;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 18;
      positions[i * 3 + 1] = rng() * 11;
      positions[i * 3 + 2] = -18 + rng() * 22;
      seeds[i] = rng();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return g;
  }, []);

  const rainUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );
  rainUniforms.uTime.value = frame / FPS;

  // 26 circular puddle ripples on the wet asphalt
  const ripples = useMemo(() => {
    const rng = createRng(82811);
    const list: Array<{ x: number; z: number; period: number; phase: number; maxR: number }> = [];
    for (let i = 0; i < 26; i++) {
      list.push({
        x: (rng() - 0.5) * 5.2,
        z: -6.5 + rng() * 9.5,
        period: 18 + Math.floor(rng() * 18),
        phase: Math.floor(rng() * 30),
        maxR: 0.14 + rng() * 0.16,
      });
    }
    return list;
  }, []);

  // Background tree silhouettes
  const trees = useMemo(() => {
    const rng = createRng(51902);
    const list: Array<{ x: number; z: number; h: number; r: number }> = [];
    for (let i = 0; i < 18; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      list.push({
        x: side * (5.2 + rng() * 11),
        z: -24 + rng() * 26,
        h: 5.5 + rng() * 5.5,
        r: 1.6 + rng() * 1.4,
      });
    }
    return list;
  }, []);

  return (
    <group>
      {/* === THREE-TIER NIGHT LIGHTING === */}
      {/* 1. Cold Moonlight Key/Fill */}
      <hemisphereLight args={["#3b5984", "#141920", 0.95]} />
      <directionalLight
        position={[12, 16, 10]}
        intensity={1.1}
        color="#7ea8e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      {/* 3. Crisp Cool-Cyan Rim Light Separating Character Shoulders & Hair */}
      <directionalLight
        position={[-6, 4.5, -10]}
        intensity={1.8}
        color="#88ccff"
      />

      {/* === WET ASPHALT ROAD & SHOULDERS === */}
      <mesh geometry={roadGeo} material={materials.asphalt} receiveShadow />
      {/* Road Edge Lines */}
      {[-2.95, 2.95].map((lx, idx) => (
        <mesh
          key={`road-line-${idx}`}
          position={[lx, getRoadHeight(lx) + 0.004, -5]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.1, 38]} />
          <meshStandardMaterial color="#8fa0ad" roughness={0.35} />
        </mesh>
      ))}
      {/* Wet Mud/Gravel Roadside Ground */}
      <mesh
        position={[0, -0.015, -6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.shoulder}
        receiveShadow
      >
        <planeGeometry args={[64, 56]} />
      </mesh>

      {/* === RAILWAY TRACKS AT z = -8.5 (34 Sleepers Spaced 0.65m Apart) === */}
      <mesh
        position={[0, 0.035, -8.5]}
        material={materials.ballast}
        receiveShadow
      >
        <boxGeometry args={[64, 0.09, 2.5]} />
      </mesh>
      {sleepers.map((sx, sIdx) => (
        <mesh
          key={`sleeper-${sIdx}`}
          position={[sx, 0.095, -8.5]}
          material={materials.sleeper}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.24, 0.1, 2.05]} />
        </mesh>
      ))}
      {/* Parallel Steel I-Beam Rails at z = -8.1 and z = -8.9 */}
      {[-8.1, -8.9].map((rz, rIdx) => (
        <group key={`rail-${rIdx}`} position={[0, 0.16, rz]}>
          <mesh position={[0, 0.04, 0]} material={materials.railSteel} castShadow>
            <boxGeometry args={[64, 0.032, 0.072]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={materials.railWeb}>
            <boxGeometry args={[64, 0.065, 0.028]} />
          </mesh>
          <mesh position={[0, -0.04, 0]} material={materials.railWeb}>
            <boxGeometry args={[64, 0.025, 0.1]} />
          </mesh>
        </group>
      ))}

      {/* === RAILWAY CROSSING BARRIER GATE & BLINKING SIGNAL (Pivot at -2.6, 0, -6.2) === */}
      <group position={[GATE_PIVOT.x, 0, GATE_PIVOT.z]}>
        {/* Pedestal Post */}
        <mesh position={[0, 0.62, 0]} material={materials.hazardYellow} castShadow>
          <cylinderGeometry args={[0.11, 0.14, 1.24, 12]} />
        </mesh>
        <mesh position={[0, 0.95, 0]} material={materials.poleMetal} castShadow>
          <boxGeometry args={[0.28, 0.36, 0.28]} />
        </mesh>

        {/* Rotating 5.2m Boom Arm (75 deg -> 0 deg at Frame 65 with 2 micro-bounces) */}
        <group position={[0, 0.96, 0]} rotation={[0, 0, barrierAngle]}>
          {/* Rear Counterweight Arm & Iron Weights */}
          <mesh position={[-0.65, 0, 0]} material={materials.poleMetal} castShadow>
            <boxGeometry args={[1.3, 0.09, 0.08]} />
          </mesh>
          <mesh position={[-1.08, -0.05, 0]} material={materials.poleMetal} castShadow>
            <boxGeometry args={[0.42, 0.26, 0.28]} />
          </mesh>

          {/* 5.2m Alternating Red & Reflective White Stripes (10 x 0.52m) */}
          {Array.from({ length: 10 }).map((_, idx) => {
            const isRed = idx % 2 === 0;
            return (
              <mesh
                key={`stripe-${idx}`}
                position={[0.26 + idx * 0.52, 0, 0]}
                material={isRed ? materials.gateRed : materials.gateWhite}
                castShadow
              >
                <boxGeometry args={[0.52, 0.085, 0.055]} />
              </mesh>
            );
          })}

          {/* Boom Mid-Span Red Marker Lamp */}
          <mesh position={[2.6, -0.075, 0]}>
            <sphereGeometry args={[0.048, 10, 8]} />
            <meshBasicMaterial color={new THREE.Color(3.5, 0.3, 0.2)} />
          </mesh>
        </group>

        {/* Tall Signal Mast with X-Buck Sign & Twin Alternating Red Lamps */}
        <group position={[-0.38, 0, -0.35]}>
          <mesh position={[0, 1.85, 0]} material={materials.poleMetal} castShadow>
            <cylinderGeometry args={[0.055, 0.07, 3.7, 10]} />
          </mesh>
          {/* Indian Crossing X-Buck Sign */}
          {[0.65, -0.65].map((ang, xIdx) => (
            <mesh
              key={`xbuck-${xIdx}`}
              position={[0, 3.15, 0.07]}
              rotation={[0, 0, ang]}
              material={materials.gateWhite}
            >
              <boxGeometry args={[0.92, 0.14, 0.025]} />
            </mesh>
          ))}

          {/* Twin Blinking Red Signal Lamps (pulsing every 18 frames) */}
          <mesh position={[0, 2.55, 0.06]} material={materials.poleMetal}>
            <boxGeometry args={[0.78, 0.28, 0.08]} />
          </mesh>
          {[-0.22, 0.22].map((lx, lIdx) => {
            const intensity = lIdx === 0 ? sig.leftLamp : sig.rightLamp;
            return (
              <group key={`sig-${lIdx}`} position={[lx, 2.55, 0.12]}>
                <mesh>
                  <sphereGeometry args={[0.085, 12, 10]} />
                  <meshBasicMaterial
                    color={
                      new THREE.Color(
                        0.4 + intensity * 5.2,
                        0.05 + intensity * 0.18,
                        0.05 + intensity * 0.18
                      )
                    }
                  />
                </mesh>
              </group>
            );
          })}
          {/* Dynamic Red PointLight Casting Reflections on Wet Van Hood & Door Glass */}
          <pointLight
            position={[sig.leftLamp > sig.rightLamp ? -0.22 : 0.22, 2.55, 0.35]}
            color="#ff2222"
            intensity={3.6 * Math.max(sig.leftLamp, sig.rightLamp)}
            distance={12}
            decay={1.6}
          />
        </group>
      </group>

      {/* === OVERHEAD SODIUM-VAPOR STREETLAMP AT [-2.8, 4.6, -5.2] === */}
      <group>
        <mesh position={[-3.35, 2.35, STREELAMP_POS.z]} material={materials.poleMetal} castShadow>
          <cylinderGeometry args={[0.065, 0.1, 4.7, 10]} />
        </mesh>
        <mesh
          position={[-3.06, 4.66, STREELAMP_POS.z]}
          rotation={[0, 0, -0.24]}
          material={materials.poleMetal}
        >
          <cylinderGeometry args={[0.045, 0.055, 0.72, 8]} />
        </mesh>
        <mesh position={[STREELAMP_POS.x, STREELAMP_POS.y + 0.06, STREELAMP_POS.z]} material={materials.poleMetal}>
          <boxGeometry args={[0.42, 0.1, 0.24]} />
        </mesh>
        <mesh position={[STREELAMP_POS.x, STREELAMP_POS.y - 0.01, STREELAMP_POS.z]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshBasicMaterial color={new THREE.Color(4.5, 2.9, 1.1)} />
        </mesh>
        <pointLight
          position={[STREELAMP_POS.x, STREELAMP_POS.y - 0.12, STREELAMP_POS.z]}
          color="#ffaa44"
          intensity={3.2}
          distance={16}
          decay={1.5}
        />
      </group>

      {/* === ROADSIDE KILOMETRE POST & RELAY CABINET === */}
      <mesh position={[3.65, 0.52, -5.8]} material={materials.poleMetal} castShadow>
        <boxGeometry args={[0.62, 1.04, 0.45]} />
      </mesh>
      <mesh position={[3.38, 0.32, -3.6]} material={materials.gateWhite} castShadow>
        <boxGeometry args={[0.24, 0.64, 0.12]} />
      </mesh>

      {/* Background Tree Silhouettes */}
      {trees.map((tr, tIdx) => (
        <mesh
          key={`bg-tree-${tIdx}`}
          position={[tr.x, tr.h * 0.48, tr.z]}
          material={materials.treeSilhouette}
        >
          <coneGeometry args={[tr.r, tr.h, 7]} />
        </mesh>
      ))}

      {/* === ILLUMINATED EXPRESS TRAIN PASSING AT z = -8.5 (Frames 195..275) === */}
      {trainX !== null && (
        <group position={[trainX, 0.21, -8.5]}>
          {/* Lead Electric Locomotive (facing +X, length 11.5m) */}
          <group position={[0, 0, 0]}>
            <mesh position={[0, 1.55, 0]} castShadow>
              <boxGeometry args={[11.2, 2.75, 2.75]} />
              <meshStandardMaterial color="#b32424" roughness={0.38} metalness={0.62} />
            </mesh>
            {/* Cream/Yellow Livery Stripe */}
            <mesh position={[0, 1.32, 0]}>
              <boxGeometry args={[11.24, 0.34, 2.78]} />
              <meshStandardMaterial color="#e8d69a" roughness={0.42} metalness={0.35} />
            </mesh>
            {/* Locomotive Roof & Pantograph */}
            <mesh position={[0, 3.0, 0]}>
              <boxGeometry args={[10.8, 0.22, 2.5]} />
              <meshStandardMaterial color="#2a2e34" roughness={0.5} metalness={0.7} />
            </mesh>
            {/* Glowing Locomotive Headlight & Cab Windows */}
            <mesh position={[5.62, 1.95, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.06, 14]} />
              <meshBasicMaterial color={new THREE.Color(6.0, 5.4, 3.6)} />
            </mesh>
            <pointLight
              position={[6.4, 1.95, 0]}
              color="#fff0c8"
              intensity={14}
              distance={20}
              decay={1.5}
            />
            {[-0.72, 0.72].map((wz, wIdx) => (
              <mesh key={`cabwin-${wIdx}`} position={[5.61, 2.38, wz]}>
                <boxGeometry args={[0.04, 0.52, 0.72]} />
                <meshBasicMaterial color={new THREE.Color(2.6, 2.1, 1.1)} />
              </mesh>
            ))}
          </group>

          {/* 3 Illuminated Express Passenger Coaches Trailing Behind (-X) */}
          {[1, 2, 3].map((cIdx) => {
            const cx = -cIdx * 12.6;
            return (
              <group key={`coach-${cIdx}`} position={[cx, 0, 0]}>
                <mesh position={[0, 1.55, 0]} castShadow>
                  <boxGeometry args={[12.0, 2.72, 2.72]} />
                  <meshStandardMaterial color="#1d446e" roughness={0.36} metalness={0.68} />
                </mesh>
                <mesh position={[0, 2.98, 0]}>
                  <boxGeometry args={[11.8, 0.2, 2.48]} />
                  <meshStandardMaterial color="#363c42" roughness={0.5} metalness={0.6} />
                </mesh>
                {/* Row of 9 Glowing Warm Passenger Windows Facing Camera (+Z) */}
                {Array.from({ length: 9 }).map((_, wIdx) => (
                  <mesh
                    key={`pwin-${cIdx}-${wIdx}`}
                    position={[-4.8 + wIdx * 1.2, 1.75, 1.37]}
                  >
                    <planeGeometry args={[0.84, 0.62]} />
                    <meshBasicMaterial color={new THREE.Color(3.4, 2.5, 1.1)} />
                  </mesh>
                ))}
                <pointLight
                  position={[0, 1.75, 2.2]}
                  color="#ffcb78"
                  intensity={3.5}
                  distance={10}
                  decay={1.8}
                />
              </group>
            );
          })}
        </group>
      )}

      {/* === 900 VELOCITY-STRETCHED RAIN STREAKS (Points, slanted 14 deg) === */}
      <points geometry={rainGeo} frustumCulled={false}>
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={rainUniforms}
          vertexShader={RAIN_VERTEX_SHADER}
          fragmentShader={RAIN_FRAGMENT_SHADER}
        />
      </points>

      {/* === EXPANDING CIRCULAR PUDDLE RIPPLES === */}
      {ripples.map((rp, idx) => {
        const u = ((frame + rp.phase) % rp.period) / rp.period;
        const r = 0.02 + u * rp.maxR;
        const alpha = (1 - u) * 0.45;
        return (
          <mesh
            key={`ripple-${idx}`}
            position={[rp.x, getRoadHeight(rp.x) + 0.006, rp.z]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[r * 0.84, r, 18]} />
            <meshBasicMaterial
              color="#9bc4e8"
              transparent
              opacity={alpha}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
