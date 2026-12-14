import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import { getHostAnimState, stageAt } from "./story";

const INK = "#111111";

/**
 * 2D Crisp Cutout Protagonist Rig standing in the foreground at [0, -0.35, 2.2].
 * Uses layered flat 2D shapes separated by 0.008m Z offsets + polygonOffset (zero Z-fighting),
 * unlit MeshBasicMaterial so colors pop cleanly against the soft-focus 3D canyon world,
 * and 4px-equivalent #111111 black ink outlines on every limb, scarf segment, and head.
 */
export const HostCutout2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const stage = stageAt(frame);
  const anim = getHostAnimState(frame);

  // Orient cutout cleanly toward camera horizontally
  const lookYaw = Math.atan2(camera.position.x - 0, camera.position.z - 2.2);

  const mats = useMemo(() => {
    const makeMat = (color: string, layerOffset: number) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        toneMapped: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -layerOffset,
        polygonOffsetUnits: -layerOffset,
      });

    return {
      ink: makeMat(INK, 1),
      skin: makeMat("#f7dec8", 2),
      helmet: makeMat("#5c3a24", 3),
      fleece: makeMat("#efe4d4", 4),
      goggleFrame: makeMat("#2c221c", 5),
      goggleCyan: makeMat("#7ae7ff", 6),
      goggleGlint: makeMat("#e8fbff", 7),
      coat: makeMat("#3d7a8a", 3),
      coatDark: makeMat("#285562", 4),
      shirt: makeMat("#1d262b", 2),
      pants: makeMat("#222b32", 2),
      scarfYellow: makeMat("#f4c430", 5),
      scarfBrown: makeMat("#5a3721", 5),
      handWhite: makeMat("#fcfaf5", 6),
      eyeWhite: makeMat("#ffffff", 5),
      mouthDark: makeMat("#2a1014", 6),
      tongue: makeMat("#e26b68", 7),
      brow: makeMat(INK, 6),
    };
  }, []);

  // Arm & hand poses (local host space, legs from y = 0.25..0.72, torso 0.72..1.25, head 1.44)
  let lShoulder = [ -0.17, 1.18 ];
  let rShoulder = [ 0.17, 1.18 ];
  let lElbow = [ -0.32, 0.98 ];
  let rElbow = [ 0.32, 0.98 ];
  let lHand = [ -0.36, 0.78 ];
  let rHand = [ 0.36, 0.78 ];

  if (anim.pose === "pointBack") {
    // Left arm pointing back/up toward the bridge behind him, right arm gesturing calmly
    lShoulder = [-0.17, 1.18];
    lElbow = [-0.36, 1.24];
    lHand = [-0.52, 1.38 + Math.sin(frame * 0.14) * 0.03];
    rShoulder = [0.17, 1.18];
    rElbow = [0.34, 1.02];
    rHand = [0.42, 1.14 + Math.cos(frame * 0.16) * 0.04];
  } else if (anim.pose === "shocked") {
    // Both hands raised in shock beside cheeks
    lShoulder = [-0.17, 1.18];
    lElbow = [-0.36, 1.12];
    lHand = [-0.30, 1.38];
    rShoulder = [0.17, 1.18];
    rElbow = [0.36, 1.12];
    rHand = [0.30, 1.38];
  } else if (anim.pose === "shrug") {
    // Shrug pose for DAY 1 flashback
    lShoulder = [-0.17, 1.2];
    lElbow = [-0.34, 1.04];
    lHand = [-0.46, 1.16];
    rShoulder = [0.17, 1.2];
    rElbow = [0.34, 1.04];
    rHand = [0.46, 1.16];
  } else if (anim.pose === "holdCard") {
    // Both stick arms raised overhead supporting the floating CODED SHORTS card
    lShoulder = [-0.17, 1.2];
    lElbow = [-0.32, 1.46];
    lHand = [-0.26, 1.72];
    rShoulder = [0.17, 1.2];
    rElbow = [0.32, 1.46];
    rHand = [0.26, 1.72];
  } else if (anim.pose === "cheer") {
    // Climax cheering arms raised high
    const wave = Math.sin(frame * 0.25) * 0.08;
    lShoulder = [-0.17, 1.2];
    lElbow = [-0.34, 1.44];
    lHand = [-0.44, 1.72 + wave];
    rShoulder = [0.17, 1.2];
    rElbow = [0.34, 1.44];
    rHand = [0.44, 1.72 - wave];
  }

  // Stick limb helper rendering a crisp #111111 2D capsule segment between two XY points
  const renderLimb = (
    key: string,
    p0: number[],
    p1: number[],
    thickness: number,
    z: number
  ) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const len = Math.max(0.01, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx) - Math.PI / 2;
    const mx = (p0[0] + p1[0]) * 0.5;
    const my = (p0[1] + p1[1]) * 0.5;
    return (
      <mesh
        key={key}
        position={[mx, my, z]}
        rotation={[0, 0, ang]}
        material={mats.ink}
      >
        <capsuleGeometry args={[thickness, len, 4, 8]} />
      </mesh>
    );
  };

  // Hide 3D cutout during Shot 2 flat 2D flashback if Day1FlatScene renders its own, OR keep him visible!
  // Keeping him visible right in front of Day1FlatScene gives seamless 2D continuity during the whip-pan!
  void stage;

  return (
    <group
      position={[0, -0.35 + anim.bodyBob, 2.2]}
      rotation={[0, lookYaw, 0]}
    >
      {/* === THIN BLACK STICK LEGS & CARTOON BOOTS (y: 0.25 .. 0.72) === */}
      {[-0.095, 0.095].map((lx, idx) => (
        <group key={`leg-${idx}`}>
          {renderLimb(`leg-stick-${idx}`, [lx, 0.72], [lx * 1.15, 0.28], 0.02, 0.0)}
          {/* Cartoon Shoe (outline + inner fill) */}
          <group position={[lx * 1.25, 0.27, 0.008]}>
            <mesh scale={[1.28, 0.72, 0.35]} material={mats.ink}>
              <sphereGeometry args={[0.068, 14, 10]} />
            </mesh>
            <mesh position={[0, 0, 0.008]} scale={[1.05, 0.52, 0.35]} material={mats.helmet}>
              <sphereGeometry args={[0.064, 14, 10]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* === TEAL-BLUE OVERCOAT (#3d7a8a) WITH #111111 INK OUTLINE (y: 0.68 .. 1.24) === */}
      <group position={[0, 0.96, 0.016]}>
        {/* Outer #111111 Ink Silhouette */}
        <mesh scale={[1.1, 1.06, 0.14]} material={mats.ink}>
          <cylinderGeometry args={[0.165, 0.23, 0.55, 16]} />
        </mesh>
        {/* Inner Teal-Blue Overcoat */}
        <mesh position={[0, 0, 0.008]} scale={[0.98, 0.98, 0.14]} material={mats.coat}>
          <cylinderGeometry args={[0.155, 0.215, 0.52, 16]} />
        </mesh>
        {/* Dark Inner Shirt Strip */}
        <mesh position={[0, 0.02, 0.016]} material={mats.shirt}>
          <planeGeometry args={[0.08, 0.48]} />
        </mesh>
        {/* Coat Lapel Accents */}
        {[-1, 1].map((side) => (
          <mesh
            key={`lapel-${side}`}
            position={[side * 0.062, 0.12, 0.024]}
            rotation={[0, 0, side * -0.2]}
            material={mats.coatDark}
          >
            <planeGeometry args={[0.055, 0.22]} />
          </mesh>
        ))}
      </group>

      {/* === THIN BLACK STICK ARMS & WHITE CARTOON HANDS === */}
      {renderLimb("arm-l1", lShoulder, lElbow, 0.017, 0.04)}
      {renderLimb("arm-l2", lElbow, lHand, 0.017, 0.04)}
      {renderLimb("arm-r1", rShoulder, rElbow, 0.017, 0.04)}
      {renderLimb("arm-r2", rElbow, rHand, 0.017, 0.04)}

      {[lHand, rHand].map((hp, hIdx) => (
        <group key={`hand-${hIdx}`} position={[hp[0], hp[1], 0.048]}>
          {/* 4px Ink Outline */}
          <mesh material={mats.ink}>
            <circleGeometry args={[0.056, 16]} />
          </mesh>
          {/* Crisp White Cartoon Hand */}
          <mesh position={[0, 0, 0.008]} material={mats.handWhite}>
            <circleGeometry args={[0.044, 16]} />
          </mesh>
          {/* Cartoon Thumb */}
          <mesh
            position={[hIdx === 0 ? 0.036 : -0.036, 0.022, 0.008]}
            material={mats.ink}
          >
            <circleGeometry args={[0.024, 12]} />
          </mesh>
          <mesh
            position={[hIdx === 0 ? 0.036 : -0.036, 0.022, 0.016]}
            material={mats.handWhite}
          >
            <circleGeometry args={[0.016, 12]} />
          </mesh>
        </group>
      ))}

      {/* === YELLOW-AND-BROWN STRIPED SCARF (5 ANIMATED WIND SEGMENTS FLUTTERING RIGHT) === */}
      <group position={[0, 1.22, 0.032]}>
        {/* Neck Wrap Outline & Fill */}
        <mesh scale={[1.15, 0.45, 0.2]} material={mats.ink}>
          <cylinderGeometry args={[0.14, 0.145, 0.22, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.008]} scale={[1.05, 0.36, 0.2]} material={mats.scarfYellow}>
          <cylinderGeometry args={[0.132, 0.135, 0.2, 16]} />
        </mesh>

        {/* 5 Fluttering Scarf Tail Segments Extending Right (+X) */}
        {[0, 1, 2, 3, 4].map((seg) => {
          const waveY =
            Math.sin(anim.scarfWave + seg * 0.85) * 0.032 * (seg + 1) * 0.42;
          const rotZ =
            Math.cos(anim.scarfWave + seg * 0.7) * 0.12 * anim.scarfSpeedMult - 0.14;
          const sx = 0.11 + seg * 0.075;
          const sy = -0.02 + waveY - seg * 0.012;
          const isYellow = seg % 2 === 0;
          return (
            <group
              key={`scarf-${seg}`}
              position={[sx, sy, 0.008 + seg * 0.004]}
              rotation={[0, 0, rotZ]}
            >
              <mesh material={mats.ink}>
                <planeGeometry args={[0.095, 0.088 - seg * 0.004]} />
              </mesh>
              <mesh
                position={[0, 0, 0.008]}
                material={isYellow ? mats.scarfYellow : mats.scarfBrown}
              >
                <planeGeometry args={[0.078, 0.068 - seg * 0.004]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* === HEAD, AVIATOR HELMET, CYAN GOGGLES, 2D EYES & LIP-SYNCED MOUTH (y = 1.44) === */}
      <group
        position={[0, 1.44, 0.056]}
        rotation={[0, 0, anim.headTilt]}
      >
        {/* Head Outline + Cream Face (#f7dec8) */}
        <mesh scale={[1.04, 1.0, 1]} material={mats.ink}>
          <circleGeometry args={[0.215, 28]} />
        </mesh>
        <mesh position={[0, 0, 0.008]} scale={[1.04, 1.0, 1]} material={mats.skin}>
          <circleGeometry args={[0.2, 28]} />
        </mesh>

        {/* Brown Leather Aviator Helmet (#5c3a24) with Ear Flaps */}
        <group position={[0, 0.03, 0.016]}>
          {/* Top Helmet Dome */}
          <mesh position={[0, 0.02, 0]} material={mats.ink}>
            <circleGeometry args={[0.228, 24, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, 0.02, 0.008]} material={mats.helmet}>
            <circleGeometry args={[0.213, 24, 0, Math.PI]} />
          </mesh>
          {/* Left & Right Ear Flaps */}
          {[-1, 1].map((side) => (
            <group key={`flap-ear-${side}`} position={[side * 0.21, -0.07, 0]}>
              <mesh material={mats.ink}>
                <planeGeometry args={[0.068, 0.17]} />
              </mesh>
              <mesh position={[0, 0, 0.008]} material={mats.helmet}>
                <planeGeometry args={[0.05, 0.15]} />
              </mesh>
              <mesh position={[-side * 0.012, 0, 0.016]} material={mats.fleece}>
                <planeGeometry args={[0.024, 0.13]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Cyan-Tinted Aviator Goggles (#7ae7ff) Sitting Cleanly on Forehead */}
        <group position={[0, 0.135, 0.032]}>
          {/* Goggle Strap */}
          <mesh position={[0, 0, -0.008]} material={mats.goggleFrame}>
            <planeGeometry args={[0.42, 0.04]} />
          </mesh>
          {[-0.075, 0.075].map((gx, gIdx) => (
            <group key={`goggle-${gIdx}`} position={[gx, 0, 0]}>
              <mesh scale={[1.18, 0.92, 1]} material={mats.ink}>
                <circleGeometry args={[0.064, 18]} />
              </mesh>
              <mesh position={[0, 0, 0.008]} scale={[1.18, 0.92, 1]} material={mats.goggleFrame}>
                <circleGeometry args={[0.054, 18]} />
              </mesh>
              <mesh position={[0, 0, 0.016]} scale={[1.18, 0.92, 1]} material={mats.goggleCyan}>
                <circleGeometry args={[0.043, 18]} />
              </mesh>
              {/* Diagonal Specular Glint */}
              <mesh
                position={[-0.014, 0.014, 0.024]}
                rotation={[0, 0, 0.5]}
                material={mats.goggleGlint}
              >
                <planeGeometry args={[0.032, 0.01]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* === EXPRESSIVE 2D EYES (normal, shocked O O, happy ^ ^) === */}
        {[-0.068, 0.068].map((ex, eIdx) => {
          if (anim.blink) {
            return (
              <mesh key={`eye-blink-${eIdx}`} position={[ex, -0.01, 0.032]} material={mats.ink}>
                <planeGeometry args={[0.055, 0.012]} />
              </mesh>
            );
          }
          if (anim.expr === "happy") {
            // Happy ^ ^ curved eyebrows/eyes
            return (
              <group key={`eye-happy-${eIdx}`} position={[ex, -0.005, 0.032]}>
                <mesh position={[-0.014, 0, 0]} rotation={[0, 0, 0.55]} material={mats.ink}>
                  <planeGeometry args={[0.036, 0.014]} />
                </mesh>
                <mesh position={[0.014, 0, 0]} rotation={[0, 0, -0.55]} material={mats.ink}>
                  <planeGeometry args={[0.036, 0.014]} />
                </mesh>
              </group>
            );
          }
          if (anim.expr === "shocked") {
            // Wide shocked O O eyes
            return (
              <group key={`eye-shock-${eIdx}`} position={[ex, -0.002, 0.032]}>
                <mesh material={mats.ink}>
                  <circleGeometry args={[0.044, 16]} />
                </mesh>
                <mesh position={[0, 0, 0.008]} material={mats.eyeWhite}>
                  <circleGeometry args={[0.036, 16]} />
                </mesh>
                <mesh position={[0, 0, 0.016]} material={mats.ink}>
                  <circleGeometry args={[0.012, 12]} />
                </mesh>
                {/* Raised shocked brow */}
                <mesh position={[0, 0.062, 0.008]} material={mats.brow}>
                  <planeGeometry args={[0.052, 0.012]} />
                </mesh>
              </group>
            );
          }
          // Normal expressive cartoon eyes
          return (
            <group key={`eye-norm-${eIdx}`} position={[ex, -0.008, 0.032]}>
              <mesh scale={[0.85, 1.15, 1]} material={mats.ink}>
                <circleGeometry args={[0.03, 14]} />
              </mesh>
              <mesh position={[0.006, 0.01, 0.008]} material={mats.eyeWhite}>
                <circleGeometry args={[0.008, 10]} />
              </mesh>
              {/* Expressive Brow */}
              <mesh
                position={[0, 0.048, 0.008]}
                rotation={[0, 0, eIdx === 0 ? 0.12 : -0.12]}
                material={mats.brow}
              >
                <planeGeometry args={[0.048, 0.011]} />
              </mesh>
            </group>
          );
        })}

        {/* Subtle Cartoon Nose */}
        <mesh position={[0, -0.045, 0.032]} material={mats.ink}>
          <circleGeometry args={[0.012, 10]} />
        </mesh>

        {/* === LIP-SYNCED 2D MOUTH SHAPES === */}
        <group position={[0, -0.105, 0.032]}>
          {anim.expr === "shocked" ? (
            <group>
              <mesh scale={[0.82, 1.25, 1]} material={mats.ink}>
                <circleGeometry args={[0.038, 16]} />
              </mesh>
              <mesh position={[0, 0, 0.008]} scale={[0.72, 1.1, 1]} material={mats.mouthDark}>
                <circleGeometry args={[0.032, 16]} />
              </mesh>
            </group>
          ) : anim.mouthOpen > 0.12 ? (
            <group scale={[anim.mouthWide, 0.45 + anim.mouthOpen * 0.85, 1]}>
              <mesh material={mats.ink}>
                <circleGeometry args={[0.042, 16]} />
              </mesh>
              <mesh position={[0, 0, 0.008]} material={mats.mouthDark}>
                <circleGeometry args={[0.034, 16]} />
              </mesh>
              <mesh position={[0, -0.015, 0.016]} scale={[1.1, 0.55, 1]} material={mats.tongue}>
                <circleGeometry args={[0.02, 12]} />
              </mesh>
            </group>
          ) : (
            // Friendly confident cartoon smile
            <group>
              <mesh position={[0, 0, 0]} scale={[1.4, 0.65, 1]} material={mats.ink}>
                <circleGeometry args={[0.035, 14, Math.PI, Math.PI]} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
