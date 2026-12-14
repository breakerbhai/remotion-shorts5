import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  IMPACT_FRAME,
  SNOWMAN_POS,
  createRng,
  getTerrainHeight,
  smoothstep,
} from "./story";
import { PBRTextureSet } from "./textures";

interface ArcticEnvironmentProps {
  snowTex: PBRTextureSet;
}

interface RockSpec {
  x: number;
  z: number;
  scale: [number, number, number];
  rot: [number, number, number];
  variant: number;
}

interface PineSpec {
  x: number;
  z: number;
  scale: number;
  rotY: number;
}

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT_SHADER = `
  varying vec3 vWorldPos;
  uniform vec3 uSunDir;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, -0.1, 1.0);

    // Overcast cold arctic zenith -> misty silver-blue horizon
    vec3 zenith = vec3(0.24, 0.38, 0.56);
    vec3 midSky = vec3(0.56, 0.69, 0.82);
    vec3 horizon = vec3(0.82, 0.88, 0.94);

    vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.24, h));
    col = mix(col, zenith, smoothstep(0.22, 0.82, h));

    // Subtle overcast cloud band modulation
    float band = sin(dir.x * 7.0 + dir.z * 3.5) * 0.5 + 0.5;
    col = mix(col, vec3(0.75, 0.82, 0.90), band * 0.14 * (1.0 - smoothstep(0.05, 0.55, h)));

    // Low-angle golden arctic sun bloom
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    col += vec3(1.0, 0.84, 0.62) * pow(sunDot, 14.0) * 0.42;
    col += vec3(1.0, 0.94, 0.84) * pow(sunDot, 180.0) * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const ArcticEnvironment: React.FC<ArcticEnvironmentProps> = ({
  snowTex,
}) => {
  const frame = useCurrentFrame();

  // Terrain PlaneGeometry displaced deterministically (updates around impact frame for crater)
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120, 170, 170);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  // Displace terrain vertices & compute scorch tint around impact crater
  const craterProgress =
    frame >= IMPACT_FRAME
      ? smoothstep(IMPACT_FRAME, IMPACT_FRAME + 4, frame)
      : 0;

  useMemo(() => {
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    let colorAttr = terrainGeo.getAttribute("color") as THREE.BufferAttribute | undefined;
    if (!colorAttr) {
      colorAttr = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
      terrainGeo.setAttribute("color", colorAttr);
    }
    const fEval = frame >= IMPACT_FRAME ? IMPACT_FRAME + 4 : 0;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z, fEval);
      pos.setY(i, y);

      // Subtle dark blast scorch in center of snowman crater after impact
      const distS = Math.hypot(x - SNOWMAN_POS.x, z - SNOWMAN_POS.z);
      const scorch =
        craterProgress * Math.exp(-Math.pow(distS / 1.15, 2)) * 0.42;
      colorAttr.setXYZ(i, 1 - scorch, 1 - scorch * 0.96, 1 - scorch * 0.9);
    }
    pos.needsUpdate = true;
    colorAttr.needsUpdate = true;
    terrainGeo.computeVertexNormals();
  }, [terrainGeo, craterProgress, frame >= IMPACT_FRAME]);

  const materials = useMemo(() => {
    const snowGround = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#eef6fd"),
      vertexColors: true,
      map: snowTex.map,
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.055,
      roughnessMap: snowTex.roughnessMap,
      roughness: 0.45,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      metalness: 0.02,
    });

    const rock = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2b3138"),
      bumpMap: snowTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.86,
      metalness: 0.14,
    });

    const pineTrunk = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#33261d"),
      roughness: 0.95,
      metalness: 0.0,
    });

    const pineFoliage = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#1f3529"),
      roughness: 0.88,
      metalness: 0.02,
    });

    const pineSnow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ebf2f8"),
      roughness: 0.82,
      metalness: 0.02,
    });

    const mountain = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#7c8ea3"),
      roughness: 0.9,
      metalness: 0.04,
    });

    return {
      snowGround,
      rock,
      pineTrunk,
      pineFoliage,
      pineSnow,
      mountain,
    };
  }, [snowTex]);

  // Jagged dark basalt rock geometry variants
  const rockGeos = useMemo(() => {
    const variants: THREE.BufferGeometry[] = [];
    for (let v = 0; v < 3; v++) {
      const g = new THREE.IcosahedronGeometry(1, 1);
      const p = g.attributes.position;
      const rng = createRng(910 + v * 53);
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        const vy = p.getY(i);
        const vz = p.getZ(i);
        const n = 0.68 + rng() * 0.56;
        p.setXYZ(i, vx * n, vy * n * 0.75, vz * n);
      }
      g.computeVertexNormals();
      variants.push(g);
    }
    return variants;
  }, []);

  // Deterministic scattered rocks partially buried in snowdrifts
  const rocks = useMemo<RockSpec[]>(() => {
    const rng = createRng(55201);
    const list: RockSpec[] = [];
    for (let i = 0; i < 24; i++) {
      const x = (rng() - 0.5) * 44;
      const z = -34 + rng() * 54;
      // Keep clear of direct firing corridor & tank/snowman footprints
      if (Math.abs(x) < 4.5 && z > -18 && z < 12) continue;
      list.push({
        x,
        z,
        scale: [0.55 + rng() * 1.4, 0.4 + rng() * 0.95, 0.55 + rng() * 1.3],
        rot: [rng() * 0.5, rng() * Math.PI * 2, rng() * 0.5],
        variant: i % 3,
      });
    }
    return list;
  }, []);

  // Snow-laden arctic pine trees framing midground & horizon
  const pines = useMemo<PineSpec[]>(() => {
    const rng = createRng(88412);
    const list: PineSpec[] = [];
    for (let i = 0; i < 34; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x =
        i < 22
          ? side * (9.5 + rng() * 24)
          : (rng() - 0.5) * 56;
      const z =
        i < 22
          ? -38 + rng() * 48
          : -34 - rng() * 18;
      list.push({
        x,
        z,
        scale: 0.85 + rng() * 0.95,
        rotY: rng() * Math.PI * 2,
      });
    }
    return list;
  }, []);

  // Distant mountain ridge peaks around the horizon
  const mountains = useMemo(() => {
    const rng = createRng(19023);
    const peaks: Array<{
      x: number;
      z: number;
      r: number;
      h: number;
      rotY: number;
    }> = [];
    for (let i = 0; i < 18; i++) {
      const ang = -Math.PI + (i / 17) * Math.PI * 2;
      const dist = 62 + rng() * 14;
      peaks.push({
        x: Math.cos(ang) * dist,
        z: Math.sin(ang) * dist - 6,
        r: 14 + rng() * 14,
        h: 16 + rng() * 18,
        rotY: rng() * Math.PI,
      });
    }
    return peaks;
  }, []);

  const skyUniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(28, 12, -16).normalize() },
    }),
    []
  );

  return (
    <group>
      {/* Atmospheric Distance Fog & Sky Dome */}
      <fogExp2 attach="fog" args={["#b8cfe6", 0.0125]} />
      <mesh>
        <sphereGeometry args={[180, 32, 20]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          uniforms={skyUniforms}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
        />
      </mesh>

      {/* Deep Arctic Sky Fill + Low-Angle Golden-Amber Key Sun Light */}
      <hemisphereLight args={["#8ec5ff", "#2c3e50", 1.05]} />
      <directionalLight
        position={[28, 12, -16]}
        intensity={2.8}
        color="#ffd29d"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      {/* Strong Cool Rim / Back Light Outlining Tank & Snowman Silhouettes */}
      <directionalLight
        position={[-20, 10, 14]}
        intensity={1.35}
        color="#a8d8ff"
      />

      {/* Sculpted Arctic Snowfield */}
      <mesh
        geometry={terrainGeo}
        material={materials.snowGround}
        receiveShadow
      />

      {/* Jagged Rocks Partially Buried in Snowdrifts */}
      {rocks.map((rk, idx) => {
        const ry = getTerrainHeight(rk.x, rk.z, 0) - rk.scale[1] * 0.25;
        return (
          <mesh
            key={`rock-${idx}`}
            position={[rk.x, ry, rk.z]}
            rotation={rk.rot}
            scale={rk.scale}
            geometry={rockGeos[rk.variant]}
            material={materials.rock}
            castShadow
            receiveShadow
          />
        );
      })}

      {/* Snow-Laden Arctic Pine Trees */}
      {pines.map((tr, idx) => {
        const ty = getTerrainHeight(tr.x, tr.z, 0);
        return (
          <group
            key={`pine-${idx}`}
            position={[tr.x, ty, tr.z]}
            scale={tr.scale}
            rotation={[0, tr.rotY, 0]}
          >
            <mesh position={[0, 1.1, 0]} material={materials.pineTrunk} castShadow>
              <cylinderGeometry args={[0.11, 0.2, 2.2, 7]} />
            </mesh>
            {[
              { y: 2.1, r: 1.35, h: 2.0 },
              { y: 3.3, r: 1.05, h: 1.8 },
              { y: 4.35, r: 0.72, h: 1.5 },
            ].map((tier, tIdx) => (
              <group key={`tier-${tIdx}`} position={[0, tier.y, 0]}>
                <mesh material={materials.pineFoliage} castShadow receiveShadow>
                  <coneGeometry args={[tier.r, tier.h, 8]} />
                </mesh>
                <mesh
                  position={[0, 0.12, 0]}
                  material={materials.pineSnow}
                  receiveShadow
                >
                  <coneGeometry args={[tier.r * 0.92, tier.h * 0.85, 8]} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* Distant Jagged Mountain Silhouettes */}
      {mountains.map((pk, idx) => (
        <group
          key={`mtn-${idx}`}
          position={[pk.x, -1.5, pk.z]}
          rotation={[0, pk.rotY, 0]}
        >
          <mesh material={materials.mountain}>
            <coneGeometry args={[pk.r, pk.h, 6]} />
          </mesh>
          <mesh position={[0, pk.h * 0.24, 0]} material={materials.pineSnow}>
            <coneGeometry args={[pk.r * 0.56, pk.h * 0.54, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
