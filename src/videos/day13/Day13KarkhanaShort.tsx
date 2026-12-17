// Day13KarkhanaShort · Main Remotion Composition (1080x1920, 30fps, 2340 frames = 78.0s)
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  DAY13_FPS,
  DAY13_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day13Cameras,
  type CamPose,
  type CameraRigResult,
} from "./timeline";
import { createDay13World } from "./world";
import { Overlays } from "./Overlays";

export { DAY13_FPS, DAY13_FRAMES };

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

  const world = useMemo(() => createDay13World(scene), [scene]);
  const rig = day13Cameras(frame);
  const rigRef = useRef<CameraRigResult>(rig);
  const frameRef = useRef<number>(frame);
  rigRef.current = rig;
  frameRef.current = frame;

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.06;
    return () => {
      world.dispose();
    };
  }, [gl, world]);

  useLayoutEffect(() => {
    const camPos = rig.split ? rig.left.pos : rig.main.pos;
    world.update(frame, camPos);
  }, [frame, rig, world]);

  useFrame(() => {
    const r = rigRef.current;
    const f = frameRef.current;
    if (!r.split) {
      gl.setScissorTest(false);
      gl.setViewport(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
      applyCamPose(cam, r.main, VIDEO_WIDTH / VIDEO_HEIGHT);
      gl.render(scene, cam);
    } else {
      const halfW = VIDEO_WIDTH / 2;
      gl.setScissorTest(true);

      // Left panel (Hero)
      gl.setViewport(0, 0, halfW, VIDEO_HEIGHT);
      gl.setScissor(0, 0, halfW, VIDEO_HEIGHT);
      applyCamPose(cam, r.left, halfW / VIDEO_HEIGHT);
      world.update(f, r.left.pos);
      gl.render(scene, cam);

      // Right panel (Friend)
      gl.setViewport(halfW, 0, halfW, VIDEO_HEIGHT);
      gl.setScissor(halfW, 0, halfW, VIDEO_HEIGHT);
      applyCamPose(cam, r.right, halfW / VIDEO_HEIGHT);
      world.update(f, r.right.pos);
      gl.render(scene, cam);

      gl.setScissorTest(false);
    }
  }, 1);

  return null;
};

export const Day13KarkhanaShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0F18" }}>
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
      {/* Voiceover at 100% foreground; SFX & ambience capped at 26% */}
      <Audio src={staticFile("audio/day13_karkhana.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day13_karkhana_sfx.wav")} volume={0.26} />
    </AbsoluteFill>
  );
};
