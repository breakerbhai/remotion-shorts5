// Day2IndiaKiFauj · "Day 2: Red Alert at the Border" (1080x1920, 30fps, 1696 frames = 56.53s)
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DAY2_INDIA_FPS,
  DAY2_INDIA_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day2Camera,
} from "./timeline";
import { createDay2World } from "./world";
import { Overlays } from "./Overlays";

export { DAY2_INDIA_FPS, DAY2_INDIA_FRAMES };

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay2World(scene), [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  const camState = day2Camera(frame);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = camState.fov;
  cam.near = 0.1;
  cam.far = Math.max(420, world.plan.skyRadius + 120);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cam);
  invalidate();

  return null;
};

export const Day2IndiaKiFauj: React.FC = () => {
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
      {/* Voiceover at 100% foreground; Red Alert SFX & war drums capped at 24% */}
      <Audio src={staticFile("audio/day2_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day2_india_ki_fauj_sfx.wav")} volume={0.24} />
    </AbsoluteFill>
  );
};
