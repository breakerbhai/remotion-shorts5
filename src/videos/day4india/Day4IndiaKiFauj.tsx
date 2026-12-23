// Day4IndiaKiFauj · 1080x1920 (9:16 Full HD), 30fps, 2160 frames (72.00s)
// High-contrast ACESFilmicToneMapping + Dark Storm-Navy (#070D18) + Day 4 voiceover + SFX bed
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day4Camera,
} from "./timeline";
import { createDay4World } from "./world";
import { Overlays } from "./Overlays";

export { DAY4_INDIA_FPS, DAY4_INDIA_FRAMES, VIDEO_WIDTH as DAY4_INDIA_WIDTH, VIDEO_HEIGHT as DAY4_INDIA_HEIGHT };

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay4World(scene), [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.18;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  const camState = day4Camera(frame);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = camState.fov;
  cam.near = 0.1;
  cam.far = Math.max(1800, world.plan.skyRadius + 300);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cam);
  invalidate();

  return null;
};

export const Day4IndiaKiFauj: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#070D18" }}>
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
        camera={{ fov: 54, near: 0.1, far: 1800 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <Overlays />
      <Audio src={staticFile("audio/day4_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day4_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
