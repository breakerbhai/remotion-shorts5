import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";

/**
 * Shot 2 (Frames 164..290): DAY 1 Flat 2D Flashback world inside ThreeCanvas
 * behind the foreground 2D host (unlit, fog-free pastel 2D cartoon vector layers).
 */
export const Day1FlatScene: React.FC = () => {
  const frame = useCurrentFrame();

  const mats = useMemo(() => {
    const make = (color: string) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        toneMapped: false,
        fog: false,
      });

    return {
      sky: make("#a8e2ff"),
      sun: make("#ffe600"),
      sunRay: make("#fff066"),
      hillBack: make("#66c443"),
      hillFront: make("#7ed957"),
      creek: make("#56b8e6"),
      road: make("#8d969e"),
      roadLine: make("#eef2f6"),
      bridge: make("#8a5a36"),
      carBody: make("#e04f44"),
      carGlass: make("#cfefff"),
      ink: make("#111111"),
      smoke: make("#ffffff"),
    };
  }, []);

  // Tiny boxy 2D vehicle sputtering / stuck on the flat brown bridge
  const sputterY = Math.abs(Math.sin(frame * 0.55)) * 0.03;
  const smokePhase = (frame % 24) / 24;

  return (
    <group>
      {/* Flat Pastel Blue Sky Backdrop */}
      <mesh position={[0, 2.5, -9.5]} material={mats.sky}>
        <planeGeometry args={[28, 22]} />
      </mesh>

      {/* Smiling Yellow Cartoon Sun in Top-Right Corner */}
      <group position={[1.45, 3.65, -7.8]}>
        {/* Radiating Rays */}
        {Array.from({ length: 8 }).map((_, idx) => {
          const ang = (idx / 8) * Math.PI * 2 + frame * 0.015;
          return (
            <mesh
              key={`ray-${idx}`}
              position={[Math.cos(ang) * 0.72, Math.sin(ang) * 0.72, -0.02]}
              rotation={[0, 0, ang]}
              material={mats.sunRay}
            >
              <planeGeometry args={[0.28, 0.08]} />
            </mesh>
          );
        })}
        <mesh material={mats.ink}>
          <circleGeometry args={[0.48, 24]} />
        </mesh>
        <mesh position={[0, 0, 0.01]} material={mats.sun}>
          <circleGeometry args={[0.44, 24]} />
        </mesh>
        {/* Sun Cartoon Eyes & Smile */}
        <mesh position={[-0.14, 0.08, 0.02]} material={mats.ink}>
          <circleGeometry args={[0.042, 12]} />
        </mesh>
        <mesh position={[0.14, 0.08, 0.02]} material={mats.ink}>
          <circleGeometry args={[0.042, 12]} />
        </mesh>
        <mesh position={[0, -0.06, 0.02]} material={mats.ink}>
          <circleGeometry args={[0.15, 16, Math.PI, Math.PI]} />
        </mesh>
      </group>

      {/* Rolling Pastel Green Hills (#7ed957 & #66c443) */}
      <mesh position={[-2.2, 0.35, -7.2]} scale={[1.6, 0.85, 1]} material={mats.hillBack}>
        <circleGeometry args={[3.2, 28]} />
      </mesh>
      <mesh position={[2.4, 0.25, -6.9]} scale={[1.5, 0.8, 1]} material={mats.hillFront}>
        <circleGeometry args={[3.0, 28]} />
      </mesh>
      {/* Flat Green Ground Strip */}
      <mesh position={[0, -1.6, -6.5]} material={mats.hillFront}>
        <planeGeometry args={[24, 3.8]} />
      </mesh>

      {/* Flat Blue Creek & Flat Grey Road */}
      <mesh position={[0, 0.25, -6.2]} material={mats.creek}>
        <planeGeometry args={[2.1, 1.3]} />
      </mesh>
      <mesh position={[0, 0.65, -5.8]} material={mats.road}>
        <planeGeometry args={[18, 0.68]} />
      </mesh>
      <mesh position={[0, 0.65, -5.75]} material={mats.roadLine}>
        <planeGeometry args={[18, 0.05]} />
      </mesh>

      {/* Flat Brown Bridge */}
      <group position={[0, 0.68, -5.5]}>
        <mesh material={mats.ink}>
          <planeGeometry args={[2.65, 0.42]} />
        </mesh>
        <mesh position={[0, 0, 0.01]} material={mats.bridge}>
          <planeGeometry args={[2.55, 0.34]} />
        </mesh>
      </group>

      {/* Tiny Boxy 2D Vehicle Stuck on the Flat Brown Bridge */}
      <group position={[-0.15, 1.05 + sputterY, -5.2]} rotation={[0, 0, -0.06]}>
        {/* Boxy Car Outline & Body */}
        <mesh material={mats.ink}>
          <planeGeometry args={[1.08, 0.44]} />
        </mesh>
        <mesh position={[0, 0, 0.01]} material={mats.carBody}>
          <planeGeometry args={[1.0, 0.36]} />
        </mesh>
        {/* Cabin Top */}
        <mesh position={[-0.06, 0.3, 0]} material={mats.ink}>
          <planeGeometry args={[0.62, 0.28]} />
        </mesh>
        <mesh position={[-0.06, 0.3, 0.01]} material={mats.carBody}>
          <planeGeometry args={[0.54, 0.22]} />
        </mesh>
        <mesh position={[0.04, 0.3, 0.02]} material={mats.carGlass}>
          <planeGeometry args={[0.24, 0.14]} />
        </mesh>
        {/* Wheels */}
        {[-0.3, 0.3].map((wx, idx) => (
          <mesh key={`w2d-${idx}`} position={[wx, -0.22, 0.02]} material={mats.ink}>
            <circleGeometry args={[0.11, 14]} />
          </mesh>
        ))}
        {/* Sputter Smoke Puff */}
        <mesh
          position={[-0.65 - smokePhase * 0.45, 0.05 + smokePhase * 0.35, 0.02]}
          scale={0.6 + smokePhase * 0.8}
          material={mats.smoke}
        >
          <circleGeometry args={[0.12, 12]} />
        </mesh>
      </group>
    </group>
  );
};
