// Day14ViewsShort · Main Remotion Composition (1080x1920, 30fps, 1440 frames = 48.0s)
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DAY14_FPS,
  DAY14_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day14Cameras,
  type CamPose,
} from "./timeline";
import { createDay14World } from "./world";
import { Overlays } from "./Overlays";

export { DAY14_FPS, DAY14_FRAMES };

function applyCamPose(cam: THREE.PerspectiveCamera, pose: CamPose, aspect: number) {
  const cp = new THREE.Vector3(...pose.pos);
  const tp = new THREE.Vector3(...pose.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(pose.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = pose.fov;
  cam.aspect = aspect;
  cam.near = 0.08;
  cam.far = 220;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}

const SceneInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const world = useMemo(() => createDay14World(scene), [scene]);
  const pose = day14Cameras(frame);
  const poseRef = useRef<CamPose>(pose);
  poseRef.current = pose;

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.06;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  useLayoutEffect(() => {
    world.update(frame, pose.pos);
  }, [frame, pose, world]);

  useFrame(() => {
    gl.setScissorTest(false);
    gl.setViewport(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    applyCamPose(cam, poseRef.current, VIDEO_WIDTH / VIDEO_HEIGHT);
    gl.render(scene, cam);
  }, 1);

  return null;
};

export const Day14ViewsShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1120" }}>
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
        camera={{ fov: 48, near: 0.08, far: 220 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <Overlays />
      {/* Voiceover trimmed cleanly at 48.0s (volume=1.0); SFX bed & foley at volume=0.22 */}
      <Audio src={staticFile("audio/day14_views_vo.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day14_views_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
