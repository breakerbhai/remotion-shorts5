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
  LIP_END,
  LIP_START,
  TOTAL_FRAMES,
  getCameraPose,
  smoothstep,
} from "./story";
import {
  createGlassRainTextures,
  createNightCrossingEnvMap,
  createVanPaintTextures,
  createWetAsphaltTextures,
  createWoodSleeperTextures,
} from "./textures";
import { VanModel } from "./VanModel";
import { CharacterRig } from "./CharacterRig";
import { CrossingAndTrain } from "./CrossingAndTrain";

export const RAINY_CROSSING_FRAMES = TOTAL_FRAMES;
export const RAINY_CROSSING_FPS = FPS;

const WIDTH = 1080;
const HEIGHT = 1920;

const SceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera, scene } = useThree();

  const assets = useMemo(() => {
    const paintTex = createVanPaintTextures();
    const asphaltTex = createWetAsphaltTextures();
    const glassTex = createGlassRainTextures();
    const woodTex = createWoodSleeperTextures();
    const envMap = createNightCrossingEnvMap(gl);
    return { paintTex, asphaltTex, glassTex, woodTex, envMap };
  }, [gl]);

  useEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
    scene.environment = assets.envMap;
    scene.environmentIntensity = 0.95;

    return () => {
      scene.environment = null;
      assets.envMap.dispose();
      [assets.paintTex, assets.asphaltTex].forEach((t) => {
        t.map.dispose();
        t.bumpMap.dispose();
        t.roughnessMap.dispose();
      });
      assets.glassTex.bumpMap.dispose();
      assets.glassTex.roughnessMap.dispose();
      assets.woodTex.map.dispose();
      assets.woodTex.bumpMap.dispose();
    };
  }, [gl, scene, assets]);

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
      intensity: 0.78,
      luminanceThreshold: 0.88,
      luminanceSmoothing: 0.22,
      mipmapBlur: true,
      levels: 4,
      radius: 0.62,
    });
    const tone = new ToneMappingEffect({
      mode: ToneMappingMode.ACES_FILMIC,
    });
    const vignette = new VignetteEffect({
      eskil: false,
      offset: 0.26,
      darkness: 0.48,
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

  // Deterministic frame-driven camera choreography (FOV = 54 deg)
  const cam = camera as THREE.PerspectiveCamera;
  const pose = getCameraPose(frame);
  cam.position.copy(pose.position);
  if (Math.abs(cam.fov - pose.fov) > 0.01) {
    cam.fov = pose.fov;
    cam.updateProjectionMatrix();
  }
  cam.lookAt(pose.lookAt);
  cam.updateMatrixWorld();

  // Synchronous postprocessing render hook
  useFrame(() => {
    composer.render(1 / FPS);
  }, 1);

  return (
    <>
      <color attach="background" args={["#0a111b"]} />
      <fogExp2 attach="fog" args={["#0c1420", 0.032]} />
      <CrossingAndTrain
        asphaltTex={assets.asphaltTex}
        woodTex={assets.woodTex}
      />
      <VanModel paintTex={assets.paintTex} glassTex={assets.glassTex} />
      <CharacterRig />
    </>
  );
};

const DialogueCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < LIP_START - 4 || frame > LIP_END + 14) return null;
  const fadeIn = smoothstep(LIP_START - 4, LIP_START + 6, frame);
  const fadeOut = 1 - smoothstep(LIP_END + 2, LIP_END + 14, frame);
  const opacity = fadeIn * fadeOut;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "74%",
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: 44,
          fontWeight: 700,
          letterSpacing: "0.02em",
          color: "#f4f7fb",
          textShadow: "0 4px 18px rgba(0,0,0,0.88), 0 1px 4px rgba(0,0,0,0.95)",
        }}
      >
        {frame < 148 ? "Gaadi..." : "aa rahi hai..."}
      </div>
    </div>
  );
};

export const RainyCrossingShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a111b" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        dpr={0.8}
        shadows
        camera={{ fov: 54, near: 0.12, far: 160, position: [3.65, 1.52, 7.2] }}
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <SceneContent />
      </ThreeCanvas>
      <DialogueCaption />
      <Audio src={staticFile("audio/rainy_crossing.wav")} />
    </AbsoluteFill>
  );
};
