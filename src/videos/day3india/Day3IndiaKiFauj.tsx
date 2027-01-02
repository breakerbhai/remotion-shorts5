// Day3IndiaKiFauj · India Ki Fauj — KALI 5000 Edition
// (1080x1920, 30fps, 1446 frames = 48.2s exact)
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DAY3_INDIA_FPS,
  DAY3_INDIA_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day3Camera,
} from "./timeline";
import { createDay3World } from "./world";
import { Overlays } from "./Overlays";

export { DAY3_INDIA_FPS, DAY3_INDIA_FRAMES };

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay3World(scene), [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  const camState = day3Camera(frame);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = camState.fov;
  cam.near = 0.1;
  cam.far = Math.max(750, world.plan.skyRadius + 180);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cam);
  invalidate();

  return null;
};

export const Day3IndiaKiFauj: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#556A7D" }}>
      <ThreeCanvas
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        shadows
        gl={{
          antialias: true,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
        }}
        camera={{ fov: 54, near: 0.1, far: 450 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <Overlays />
      {/* Original 48.2s supplied audio at 100% (unmodified duration/speed); 48.2s SFX bed at 20% */}
      <Audio src={staticFile("audio/day3_india_ki_fauj_kali5000.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day3_india_ki_fauj_kali5000_sfx.wav")} volume={0.20} />
    </AbsoluteFill>
  );
};
