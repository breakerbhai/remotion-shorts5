// Day3IndiaKiFauj · 10,406 Jawans Military Standoff (1080x1920, 30fps, 1590 frames = 53.0s)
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
    gl.toneMappingExposure = 1.06;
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
  cam.near = 0.8;
  cam.far = 2200;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cam);
  invalidate();

  return null;
};

export const Day3IndiaKiFauj: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#5D6B78" }}>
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
        camera={{ fov: 54, near: 0.8, far: 2200 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <Overlays />
      {/* 53s voiceover at 100%; cinematic military SFX bed capped at 22% */}
      <Audio src={staticFile("audio/day3_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day3_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
