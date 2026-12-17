// Day1IndiaKiFauj · Main Remotion Composition (1080x1920, 30fps, 1590 frames = 53.0s)
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DAY1_INDIA_FPS, DAY1_INDIA_FRAMES, VIDEO_HEIGHT, VIDEO_WIDTH, day1Camera } from "./timeline";
import { createDay1World } from "./world";
import { Overlays } from "./Overlays";

export { DAY1_INDIA_FPS, DAY1_INDIA_FRAMES };

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay1World(scene), [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  const camState = day1Camera(frame);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));

  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = camState.fov;
  cam.near = 0.1;
  cam.far = 300;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  world.update(frame, cam);
  invalidate();

  return null;
};

export const Day1IndiaKiFauj: React.FC = () => {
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
        camera={{ fov: 54, near: 0.1, far: 300 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <Overlays />
      {/* Voiceover at 100% foreground; SFX & war drums capped at 28% */}
      <Audio src={staticFile("audio/day1_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day1_india_ki_fauj_sfx.wav")} volume={0.28} />
    </AbsoluteFill>
  );
};
