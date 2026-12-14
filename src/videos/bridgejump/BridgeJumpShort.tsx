import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import {
  FPS,
  SHOT2_END,
  SHOT2_START,
  TOTAL_FRAMES,
  getCameraState,
} from "./story";
import { CanyonBridgeWorld } from "./CanyonBridgeWorld";
import { Day1FlatScene } from "./Day1FlatScene";
import { HostCutout2D } from "./HostCutout2D";
import { Overlays } from "./Overlays";

export const BRIDGE_JUMP_FRAMES = TOTAL_FRAMES;
export const BRIDGE_JUMP_FPS = FPS;

const WIDTH = 1080;
const HEIGHT = 1920;

const SceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera, scene } = useThree();
  const isDay1 = frame >= SHOT2_START && frame <= SHOT2_END;

  useEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;
  }, [gl]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, {
      depthBuffer: true,
      stencilBuffer: false,
      multisampling: 0,
      frameBufferType: THREE.HalfFloatType,
    });
    const renderPass = new RenderPass(scene, camera);
    const bloom = new BloomEffect({
      blendFunction: BlendFunction.ADD,
      intensity: 0.58,
      luminanceThreshold: 0.9,
      luminanceSmoothing: 0.2,
      mipmapBlur: true,
      levels: 4,
      radius: 0.55,
    });
    const tone = new ToneMappingEffect({
      mode: ToneMappingMode.ACES_FILMIC,
    });
    const vignette = new VignetteEffect({
      eskil: false,
      offset: 0.25,
      darkness: 0.36,
    });

    c.addPass(renderPass);
    c.addPass(new EffectPass(camera, bloom, tone, vignette));
    c.setSize(WIDTH, HEIGHT);
    return c;
  }, [gl, scene, camera]);

  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  const cam = camera as THREE.PerspectiveCamera;
  const pose = getCameraState(frame);
  cam.position.copy(pose.position);
  if (Math.abs(cam.fov - pose.fov) > 0.01) {
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
  }
  cam.lookAt(pose.lookAt);
  cam.updateMatrixWorld();

  useFrame(() => {
    composer.render(1 / FPS);
  }, 1);

  return (
    <>
      {isDay1 ? <Day1FlatScene /> : <CanyonBridgeWorld />}
      <HostCutout2D />
    </>
  );
};

export const BridgeJumpShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#141820" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        dpr={0.75}
        shadows
        camera={{ fov: 52, near: 0.1, far: 180, position: [0.35, 1.15, 4.6] }}
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <SceneContent />
      </ThreeCanvas>
      <Overlays />
      <Audio src={staticFile("audio/bridgejump.wav")} />
    </AbsoluteFill>
  );
};
