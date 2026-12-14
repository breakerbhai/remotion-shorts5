import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import {
  FIRE_FRAME,
  FPS,
  IMPACT_FRAME,
  SNOWMAN_POS,
  TOTAL_FRAMES,
  clamp,
  createRng,
  getMuzzleWorldTransform,
  getShellState,
  getTerrainHeight,
  lerp,
  smoothstep,
} from "./story";

interface VfxParticlesProps {
  smokeTex: THREE.CanvasTexture;
}

interface SparkParticle {
  dir: THREE.Vector3;
  speed: number;
  length: number;
  gravity: number;
  lifeSec: number;
}

interface SmokePuffSpec {
  dir: THREE.Vector3;
  speed: number;
  startScale: number;
  endScale: number;
  lifeSec: number;
  rotSpeed: number;
  buoyancy: number;
  tint: string;
}

interface SnowKickSpec {
  angle: number;
  radius: number;
  upSpeed: number;
  outSpeed: number;
  size: number;
  lifeSec: number;
}

interface AmbientFlakeSpec {
  x0: number;
  y0: number;
  z0: number;
  fallSpeed: number;
  driftAmp: number;
  phase: number;
  size: number;
}

export const VfxParticles: React.FC<VfxParticlesProps> = ({ smokeTex }) => {
  const frame = useCurrentFrame();
  const muzzle = useMemo(() => getMuzzleWorldTransform(FIRE_FRAME), []);
  const shell = getShellState(frame);
  const snowGroundY = getTerrainHeight(SNOWMAN_POS.x, SNOWMAN_POS.z, frame);
  const impactCenter = useMemo(
    () => new THREE.Vector3(SNOWMAN_POS.x, snowGroundY + 1.12, SNOWMAN_POS.z),
    [snowGroundY]
  );

  // Basis aligned to barrel firing direction at FIRE_FRAME
  const muzzleQuat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, -1), muzzle.direction);
    return q;
  }, [muzzle.direction]);

  // Shell alignment quaternion
  const shellQuat = useMemo(() => {
    const q = new THREE.Quaternion();
    if (shell.active) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shell.velocityDir);
    }
    return q;
  }, [shell.active, shell.velocityDir]);

  // 90 Muzzle Hot Sparks
  const muzzleSparks = useMemo<SparkParticle[]>(() => {
    const rng = createRng(11037);
    const list: SparkParticle[] = [];
    for (let i = 0; i < 90; i++) {
      // Half shoot forward cone, half blast sideways out of slotted muzzle brake
      const sideVent = i % 3 === 0;
      let localDir: THREE.Vector3;
      if (sideVent) {
        const s = i % 2 === 0 ? -1 : 1;
        localDir = new THREE.Vector3(
          s * (0.75 + rng() * 0.4),
          (rng() - 0.45) * 0.5,
          -0.25 - rng() * 0.45
        ).normalize();
      } else {
        const spread = 0.28;
        localDir = new THREE.Vector3(
          (rng() - 0.5) * spread,
          (rng() - 0.45) * spread,
          -1
        ).normalize();
      }
      const worldDir = localDir.applyQuaternion(muzzleQuat).normalize();
      list.push({
        dir: worldDir,
        speed: 14 + rng() * 24,
        length: 0.25 + rng() * 0.48,
        gravity: 9.8,
        lifeSec: 0.35 + rng() * 0.55,
      });
    }
    return list;
  }, [muzzleQuat]);

  // 36 Turbulent Propellant Smoke Plumes
  const muzzleSmokePuffs = useMemo<SmokePuffSpec[]>(() => {
    const rng = createRng(22911);
    const list: SmokePuffSpec[] = [];
    for (let i = 0; i < 36; i++) {
      const sideVent = i % 3 === 0;
      const localDir = sideVent
        ? new THREE.Vector3(
            (i % 2 === 0 ? -1 : 1) * (0.65 + rng() * 0.4),
            (rng() - 0.2) * 0.4,
            -0.2 - rng() * 0.4
          ).normalize()
        : new THREE.Vector3(
            (rng() - 0.5) * 0.45,
            (rng() - 0.3) * 0.45,
            -1
          ).normalize();
      list.push({
        dir: localDir.applyQuaternion(muzzleQuat).normalize(),
        speed: 4.5 + rng() * 10.5,
        startScale: 0.45 + rng() * 0.35,
        endScale: 2.2 + rng() * 2.4,
        lifeSec: 1.6 + rng() * 1.9,
        rotSpeed: (rng() - 0.5) * 1.4,
        buoyancy: 0.55 + rng() * 0.7,
        tint: rng() > 0.45 ? "#d2dae3" : "#aab4bf",
      });
    }
    return list;
  }, [muzzleQuat]);

  // 120 Ground Shockwave Snow Kick-Up Particles directly beneath the barrel
  const groundKickOrigin = useMemo(() => {
    const gx = muzzle.position.x + muzzle.direction.x * 1.1;
    const gz = muzzle.position.z + muzzle.direction.z * 1.1;
    const gy = getTerrainHeight(gx, gz, FIRE_FRAME) + 0.08;
    return new THREE.Vector3(gx, gy, gz);
  }, [muzzle]);

  const groundSnowKicks = useMemo<SnowKickSpec[]>(() => {
    const rng = createRng(33409);
    const list: SnowKickSpec[] = [];
    for (let i = 0; i < 120; i++) {
      list.push({
        angle: rng() * Math.PI * 2,
        radius: 0.2 + rng() * 1.5,
        upSpeed: 2.2 + rng() * 5.2,
        outSpeed: 2.4 + rng() * 6.5,
        size: 0.06 + rng() * 0.14,
        lifeSec: 0.8 + rng() * 1.1,
      });
    }
    return list;
  }, []);

  // 56 Shell Wake Smoke Puffs sampled along trajectory
  const shellWake = useMemo(() => {
    const rng = createRng(44901);
    const samples: Array<{
      spawnFrame: number;
      pos: THREE.Vector3;
      drift: THREE.Vector3;
      scale: number;
    }> = [];
    for (let i = 0; i < 56; i++) {
      const sf = lerp(FIRE_FRAME + 2, IMPACT_FRAME - 1, i / 55);
      const st = getShellState(sf);
      samples.push({
        spawnFrame: sf,
        pos: st.position.clone(),
        drift: new THREE.Vector3(
          (rng() - 0.5) * 0.65,
          0.35 + rng() * 0.45,
          (rng() - 0.5) * 0.65
        ),
        scale: 0.24 + rng() * 0.22,
      });
    }
    return samples;
  }, []);

  // 70 Impact Sparks
  const impactSparks = useMemo<SparkParticle[]>(() => {
    const rng = createRng(55912);
    const list: SparkParticle[] = [];
    for (let i = 0; i < 70; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = (rng() - 0.3) * Math.PI;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.cos(phi),
        Math.abs(Math.sin(phi)) * 0.85 + 0.15,
        Math.sin(theta) * Math.cos(phi)
      ).normalize();
      list.push({
        dir,
        speed: 7 + rng() * 16,
        length: 0.18 + rng() * 0.36,
        gravity: 9.8,
        lifeSec: 0.32 + rng() * 0.45,
      });
    }
    return list;
  }, []);

  // 160 Volumetric Snow Powder & Ice Mist Cloud Particles on Impact
  const impactSnowCloud = useMemo<SmokePuffSpec[]>(() => {
    const rng = createRng(66021);
    const list: SmokePuffSpec[] = [];
    for (let i = 0; i < 160; i++) {
      const theta = rng() * Math.PI * 2;
      const elev = (rng() - 0.22) * 1.1;
      const dir = new THREE.Vector3(
        Math.cos(theta) + (rng() - 0.5) * 0.3,
        Math.max(0.08, elev),
        Math.sin(theta) + (rng() - 0.5) * 0.3
      ).normalize();
      const fineMist = i % 3 === 0;
      list.push({
        dir,
        speed: fineMist ? 1.8 + rng() * 4.5 : 3.2 + rng() * 7.8,
        startScale: fineMist ? 0.45 : 0.22,
        endScale: fineMist ? 2.6 + rng() * 2.2 : 1.15 + rng() * 1.4,
        lifeSec: fineMist ? 3.8 + rng() * 1.8 : 2.2 + rng() * 1.6,
        rotSpeed: (rng() - 0.5) * 0.9,
        buoyancy: fineMist ? 0.15 : -0.75, // mist hangs while heavier powder settles
        tint: fineMist ? "#e6f2fc" : "#ffffff",
      });
    }
    return list;
  }, []);

  // 260 Ambient Drifting Arctic Snowflakes
  const ambientFlakes = useMemo<AmbientFlakeSpec[]>(() => {
    const rng = createRng(77903);
    const list: AmbientFlakeSpec[] = [];
    for (let i = 0; i < 260; i++) {
      list.push({
        x0: (rng() - 0.5) * 26,
        y0: rng() * 12,
        z0: -22 + rng() * 38,
        fallSpeed: 1.1 + rng() * 1.4,
        driftAmp: 0.4 + rng() * 0.8,
        phase: rng() * Math.PI * 2,
        size: 0.028 + rng() * 0.036,
      });
    }
    return list;
  }, []);

  // Reusable bright HDR materials
  const sparkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(4.5, 2.2, 0.75), // HDR emissive for Bloom
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const snowDustMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#f3f8fd"),
        roughness: 0.88,
        metalness: 0.0,
      }),
    []
  );

  // Muzzle flash visibility (intense 4 frames: 86..89, subtle ember 90)
  const fireDt = (frame - FIRE_FRAME) / FPS;
  const flashActive = frame >= FIRE_FRAME && frame <= FIRE_FRAME + 4;
  const flashFade = flashActive
    ? Math.pow(1 - (frame - FIRE_FRAME) / 5, 1.4)
    : 0;

  // Impact flash visibility (frames 164..169)
  const impactDt = (frame - IMPACT_FRAME) / FPS;
  const impactFlashActive = frame >= IMPACT_FRAME && frame <= IMPACT_FRAME + 5;
  const impactFlashFade = impactFlashActive
    ? Math.pow(1 - (frame - IMPACT_FRAME) / 6, 1.5)
    : 0;

  return (
    <group>
      {/* === 1. MUZZLE BLAST FLASH CONE & DYNAMIC POINT LIGHT === */}
      {flashActive && (
        <group position={muzzle.position} quaternion={muzzleQuat}>
          <pointLight
            color="#ff8811"
            intensity={165 * flashFade}
            distance={32}
            decay={1.4}
          />
          <pointLight
            position={[0, 0.35, 1.4]}
            color="#ffaa44"
            intensity={75 * flashFade}
            distance={18}
            decay={1.5}
          />
          {/* White-Hot Inner Core */}
          <mesh
            position={[0, 0, -0.78 * (0.7 + 0.3 * flashFade)]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <coneGeometry args={[0.38 * flashFade, 1.65, 14]} />
            <meshBasicMaterial
              color={new THREE.Color(6.0, 4.4, 2.2)}
              transparent
              opacity={0.95 * flashFade}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Orange Outer Muzzle Plume */}
          <mesh
            position={[0, 0, -1.25]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <coneGeometry args={[0.68 * (1.15 - 0.25 * flashFade), 2.55, 16]} />
            <meshBasicMaterial
              color={new THREE.Color(4.2, 1.55, 0.25)}
              transparent
              opacity={0.78 * flashFade}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Side Muzzle-Brake Vent Jets */}
          {[-1, 1].map((side) => (
            <mesh
              key={`vent-${side}`}
              position={[side * 0.65, 0, 0.08]}
              rotation={[0, 0, side * Math.PI * 0.44]}
            >
              <coneGeometry args={[0.26 * flashFade, 1.25, 12]} />
              <meshBasicMaterial
                color={new THREE.Color(4.8, 2.1, 0.4)}
                transparent
                opacity={0.85 * flashFade}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* === 2. MUZZLE HOT SPARK STREAKS === */}
      {frame >= FIRE_FRAME && fireDt < 1.0 && (
        <group>
          {muzzleSparks.map((sp, idx) => {
            if (fireDt > sp.lifeSec) return null;
            const u = fireDt / sp.lifeSec;
            const drag = 1 - Math.exp(-3.6 * fireDt);
            const dist = (sp.speed * drag) / 3.6;
            const px = muzzle.position.x + sp.dir.x * dist;
            const py =
              muzzle.position.y +
              sp.dir.y * dist -
              0.5 * sp.gravity * fireDt * fireDt;
            const pz = muzzle.position.z + sp.dir.z * dist;

            // Tangent direction for streak alignment
            const speedNow = sp.speed * Math.exp(-3.6 * fireDt);
            const vx = sp.dir.x * speedNow;
            const vy = sp.dir.y * speedNow - sp.gravity * fireDt;
            const vz = sp.dir.z * speedNow;
            const velDir = new THREE.Vector3(vx, vy, vz).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              velDir
            );

            return (
              <mesh
                key={`mspk-${idx}`}
                position={[px, py, pz]}
                quaternion={q}
                material={sparkMat}
              >
                <cylinderGeometry
                  args={[0.008, 0.018, sp.length * (1 - u * 0.65), 5]}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* === 3. PROPELLANT SMOKE RING & TURBULENT PLUMES === */}
      {frame >= FIRE_FRAME && fireDt < 3.6 && (
        <group>
          {/* Expanding Toroidal Vortex Ring */}
          {fireDt < 1.45 && (
            <mesh
              position={[
                muzzle.position.x + muzzle.direction.x * (fireDt * 6.5 + 0.6),
                muzzle.position.y + muzzle.direction.y * (fireDt * 6.5 + 0.6) + fireDt * 0.4,
                muzzle.position.z + muzzle.direction.z * (fireDt * 6.5 + 0.6),
              ]}
              quaternion={muzzleQuat}
              scale={1 + fireDt * 2.6}
            >
              <torusGeometry args={[0.38, 0.14, 10, 22]} />
              <meshStandardMaterial
                color="#cfd6de"
                transparent
                opacity={0.42 * (1 - smoothstep(0.2, 1.45, fireDt))}
                roughness={0.98}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Billowing Smoke Sprites */}
          {muzzleSmokePuffs.map((pf, idx) => {
            if (fireDt > pf.lifeSec) return null;
            const u = fireDt / pf.lifeSec;
            const drag = 1 - Math.exp(-2.1 * fireDt);
            const dist = (pf.speed * drag) / 2.1;
            const windX = fireDt * 0.9;
            const px = muzzle.position.x + pf.dir.x * dist + windX;
            const py =
              muzzle.position.y + pf.dir.y * dist + pf.buoyancy * fireDt;
            const pz = muzzle.position.z + pf.dir.z * dist;
            const sc = lerp(pf.startScale, pf.endScale, Math.pow(u, 0.65));
            const alpha =
              Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) *
              (1 - smoothstep(0.35, 1.0, u)) *
              0.55;

            return (
              <sprite
                key={`msmk-${idx}`}
                position={[px, py, pz]}
                scale={[sc, sc, 1]}
              >
                <spriteMaterial
                  map={smokeTex}
                  color={pf.tint}
                  transparent
                  opacity={alpha}
                  depthWrite={false}
                  rotation={pf.rotSpeed * fireDt}
                />
              </sprite>
            );
          })}
        </group>
      )}

      {/* === 4. GROUND SHOCKWAVE & LOOSE SNOW KICK-UP === */}
      {frame >= FIRE_FRAME && fireDt < 2.0 && (
        <group>
          {/* Radial Shockwave Dust Ring on Snow */}
          {fireDt < 0.75 && (
            <mesh
              position={[groundKickOrigin.x, groundKickOrigin.y + 0.05, groundKickOrigin.z]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={0.6 + fireDt * 7.5}
            >
              <ringGeometry args={[0.72, 1.0, 32]} />
              <meshBasicMaterial
                color="#eef6ff"
                transparent
                opacity={0.48 * (1 - fireDt / 0.75)}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
          {/* Kicked-up Snow Clods */}
          {groundSnowKicks.map((sk, idx) => {
            if (fireDt > sk.lifeSec) return null;
            const r = sk.radius + sk.outSpeed * fireDt * Math.exp(-1.3 * fireDt);
            const px = groundKickOrigin.x + Math.cos(sk.angle) * r;
            const pz = groundKickOrigin.z + Math.sin(sk.angle) * r;
            const py =
              groundKickOrigin.y +
              sk.upSpeed * fireDt -
              4.9 * fireDt * fireDt;
            const floorY = getTerrainHeight(px, pz, frame);
            if (py < floorY) return null;
            return (
              <mesh
                key={`kick-${idx}`}
                position={[px, py, pz]}
                scale={sk.size}
                material={snowDustMat}
                castShadow
              >
                <dodecahedronGeometry args={[1, 0]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* === 5. INCOMING GLOWING TRACER SHELL + HEAT CONE + SMOKE WAKE === */}
      {shell.active && (
        <group>
          <group position={shell.position} quaternion={shellQuat}>
            <pointLight
              color="#ff9933"
              intensity={12}
              distance={6.5}
              decay={2}
            />
            {/* Sleek Metallic Shell Body */}
            <mesh castShadow>
              <cylinderGeometry args={[0.042, 0.045, 0.38, 14]} />
              <meshStandardMaterial
                color="#3e444a"
                roughness={0.22}
                metalness={0.92}
              />
            </mesh>
            {/* Pointed Ogive Nose */}
            <mesh position={[0, 0.29, 0]} castShadow>
              <coneGeometry args={[0.042, 0.21, 14]} />
              <meshStandardMaterial
                color="#7c858e"
                roughness={0.18}
                metalness={0.94}
              />
            </mesh>
            {/* Copper Driving Band */}
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.047, 0.047, 0.04, 14]} />
              <meshStandardMaterial
                color="#c87533"
                roughness={0.3}
                metalness={0.88}
              />
            </mesh>
            {/* Stabilizing Tail Fins */}
            {[0, Math.PI / 2].map((ang, fIdx) => (
              <mesh key={`fin-${fIdx}`} position={[0, -0.17, 0]} rotation={[0, ang, 0]}>
                <boxGeometry args={[0.14, 0.1, 0.008]} />
                <meshStandardMaterial
                  color="#2a2e33"
                  roughness={0.35}
                  metalness={0.85}
                />
              </mesh>
            ))}
            {/* Incandescent Glowing Tracer Base */}
            <mesh position={[0, -0.25, 0]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshBasicMaterial
                color={new THREE.Color(6.5, 3.1, 0.7)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Tracer Streak Tail */}
            <mesh position={[0, -0.62, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.068, 0.78, 12]} />
              <meshBasicMaterial
                color={new THREE.Color(4.0, 1.4, 0.25)}
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Subtle Mach Shock / Heat-Distortion Shimmer Cone */}
            <mesh position={[0, -0.14, 0]}>
              <coneGeometry args={[0.22, 1.15, 18, 1, true]} />
              <meshBasicMaterial
                color="#dceeff"
                transparent
                opacity={0.11 * shell.speedFactor}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* Shell Flight Smoke & Vapor Wake */}
      {frame > FIRE_FRAME + 2 && frame < IMPACT_FRAME + 60 && (
        <group>
          {shellWake.map((wk, idx) => {
            if (frame < wk.spawnFrame) return null;
            const age = (frame - wk.spawnFrame) / FPS;
            if (age > 2.2) return null;
            const u = age / 2.2;
            const sc = wk.scale * (1 + u * 3.8);
            const alpha = (1 - smoothstep(0.15, 1.0, u)) * 0.32;
            return (
              <sprite
                key={`wake-${idx}`}
                position={[
                  wk.pos.x + wk.drift.x * age,
                  wk.pos.y + wk.drift.y * age,
                  wk.pos.z + wk.drift.z * age,
                ]}
                scale={[sc, sc, 1]}
              >
                <spriteMaterial
                  map={smokeTex}
                  color="#dde6f0"
                  transparent
                  opacity={alpha}
                  depthWrite={false}
                />
              </sprite>
            );
          })}
        </group>
      )}

      {/* === 6. IMPACT FLASH, SHOCKWAVE, SPARKS & VOLUMETRIC SNOW POWDER CLOUD === */}
      {impactFlashActive && (
        <group position={impactCenter}>
          <pointLight
            color="#ff8811"
            intensity={185 * impactFlashFade}
            distance={28}
            decay={1.5}
          />
          <mesh scale={0.45 + (1 - impactFlashFade) * 1.4}>
            <sphereGeometry args={[1, 16, 14]} />
            <meshBasicMaterial
              color={new THREE.Color(5.5, 2.8, 0.9)}
              transparent
              opacity={0.9 * impactFlashFade}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {frame >= IMPACT_FRAME && (
        <group>
          {/* Ground Impact Blast Ring */}
          {impactDt < 0.7 && (
            <mesh
              position={[SNOWMAN_POS.x, snowGroundY + 0.08, SNOWMAN_POS.z]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={0.5 + impactDt * 9.5}
            >
              <ringGeometry args={[0.74, 1.0, 32]} />
              <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={0.52 * (1 - impactDt / 0.7)}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Impact Sparks */}
          {impactDt < 0.85 &&
            impactSparks.map((sp, idx) => {
              if (impactDt > sp.lifeSec) return null;
              const u = impactDt / sp.lifeSec;
              const drag = 1 - Math.exp(-3.4 * impactDt);
              const dist = (sp.speed * drag) / 3.4;
              const px = impactCenter.x + sp.dir.x * dist;
              const py =
                impactCenter.y +
                sp.dir.y * dist -
                0.5 * sp.gravity * impactDt * impactDt;
              const pz = impactCenter.z + sp.dir.z * dist;

              const speedNow = sp.speed * Math.exp(-3.4 * impactDt);
              const velDir = new THREE.Vector3(
                sp.dir.x * speedNow,
                sp.dir.y * speedNow - sp.gravity * impactDt,
                sp.dir.z * speedNow
              ).normalize();
              const q = new THREE.Quaternion().setFromUnitVectors(
                new THREE.Vector3(0, 1, 0),
                velDir
              );

              return (
                <mesh
                  key={`ispk-${idx}`}
                  position={[px, py, pz]}
                  quaternion={q}
                  material={sparkMat}
                >
                  <cylinderGeometry
                    args={[0.008, 0.016, sp.length * (1 - u * 0.6), 5]}
                  />
                </mesh>
              );
            })}

          {/* Volumetric Fine Snow Powder & Ice Mist Cloud (hangs & settles) */}
          {impactSnowCloud.map((pf, idx) => {
            if (impactDt > pf.lifeSec) return null;
            const u = impactDt / pf.lifeSec;
            const drag = 1 - Math.exp(-2.3 * impactDt);
            const dist = (pf.speed * drag) / 2.3;
            const windDrift = impactDt * 0.45;
            const px = impactCenter.x + pf.dir.x * dist + windDrift;
            const pyRaw =
              impactCenter.y +
              pf.dir.y * dist +
              pf.buoyancy * impactDt * impactDt * 0.35;
            const floor = getTerrainHeight(px, impactCenter.z + pf.dir.z * dist, frame) + 0.35;
            const py = Math.max(floor, pyRaw);
            const pz = impactCenter.z + pf.dir.z * dist;
            const sc = lerp(pf.startScale, pf.endScale, Math.pow(u, 0.55));
            const alpha =
              Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) *
              (1 - smoothstep(0.32, 1.0, u)) *
              0.52;

            return (
              <sprite
                key={`icld-${idx}`}
                position={[px, py, pz]}
                scale={[sc, sc, 1]}
              >
                <spriteMaterial
                  map={smokeTex}
                  color={pf.tint}
                  transparent
                  opacity={alpha}
                  depthWrite={false}
                  rotation={pf.rotSpeed * impactDt}
                />
              </sprite>
            );
          })}
        </group>
      )}

      {/* === 7. AMBIENT ARCTIC DRIFTING SNOWFLAKES === */}
      <group>
        {ambientFlakes.map((fl, idx) => {
          const t = frame / FPS;
          const x =
            ((fl.x0 + t * 1.4 + Math.sin(t * 1.3 + fl.phase) * fl.driftAmp + 13) %
              26) -
            13;
          const y = ((fl.y0 - t * fl.fallSpeed + 12) % 12) + 0.1;
          const z = fl.z0 + Math.cos(t * 0.9 + fl.phase) * 0.5;
          // Fade flakes softly if near end
          const vis = clamp(1 - smoothstep(TOTAL_FRAMES - 4, TOTAL_FRAMES, frame), 0.1, 1);
          void vis;
          return (
            <sprite key={`flk-${idx}`} position={[x, y, z]} scale={[fl.size, fl.size, 1]}>
              <spriteMaterial
                map={smokeTex}
                color="#ffffff"
                transparent
                opacity={0.68}
                depthWrite={false}
              />
            </sprite>
          );
        })}
      </group>
    </group>
  );
};
