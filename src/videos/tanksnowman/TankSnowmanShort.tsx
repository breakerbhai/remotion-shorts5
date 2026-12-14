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
import { FPS, TOTAL_FRAMES, getCameraState } from "./story";
import {
  createArcticEnvMap,
  createScarfTextures,
  createSmokeSpriteTexture,
  createSnowTextures,
  createTankArmorTextures,
  createTrackTextures,
} from "./textures";
import { ArcticEnvironment } from "./ArcticEnvironment";
import { TankModel } from "./TankModel";
import { SnowmanShatter } from "./SnowmanShatter";
import { VfxParticles } from "./VfxParticles";

export const TANK_SNOWMAN_FRAMES = TOTAL_FRAMES;
export const TANK_SNOWMAN_FPS = FPS;

const WIDTH = 1080;
const HEIGHT = 1920;

const SceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera, scene } = useThree();

  // Procedural PBR texture sets & arctic PMREM environment reflections
  const assets = useMemo(() => {
    const armorTex = createTankArmorTextures();
    const trackTex = createTrackTextures();
    const snowTex = createSnowTextures();
    const scarfTex = createScarfTextures();
    const smokeTex = createSmokeSpriteTexture();
    const envMap = createArcticEnvMap(gl);
    return { armorTex, trackTex, snowTex, scarfTex, smokeTex, envMap };
  }, [gl]);

  useEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    scene.environment = assets.envMap;
    scene.environmentIntensity = 0.95;
    return () => {
      scene.environment = null;
      assets.envMap.dispose();
      [assets.armorTex, assets.trackTex, assets.snowTex].forEach((t) => {
        t.map.dispose();
        t.bumpMap.dispose();
        t.roughnessMap.dispose();
      });
      assets.scarfTex.map.dispose();
      assets.scarfTex.bumpMap.dispose();
      assets.smokeTex.dispose();
    };
  }, [gl, scene, assets]);

  // Post-processing pipeline: HDR Bloom (muzzle flash, sparks, tracer) + ACES Filmic + Vignette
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
      luminanceThreshold: 0.9,
      luminanceSmoothing: 0.18,
      mipmapBlur: true,
      levels: 4,
      radius: 0.58,
    });
    const tone = new ToneMappingEffect({
      mode: ToneMappingMode.ACES_FILMIC,
    });
    const vignette = new VignetteEffect({
      eskil: false,
      offset: 0.24,
      darkness: 0.42,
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

  // Deterministic frame-accurate camera choreography
  const cam = camera as THREE.PerspectiveCamera;
  const camState = getCameraState(frame);
  cam.position.copy(camState.position);
  if (Math.abs(cam.fov - camState.fov) > 0.01) {
    cam.fov = camState.fov;
    cam.updateProjectionMatrix();
  }
  cam.lookAt(camState.lookAt);
  if (Math.abs(camState.roll) > 0.0001) {
    cam.rotateZ(camState.roll);
  }
  cam.updateMatrixWorld();

  // Render synchronously via EffectComposer on every R3F frame
  useFrame((_, delta) => {
    composer.render(delta || 1 / FPS);
  }, 1);

  return (
    <>
      <ArcticEnvironment snowTex={assets.snowTex} />
      <TankModel
        armorTex={assets.armorTex}
        trackTex={assets.trackTex}
        snowTex={assets.snowTex}
      />
      <SnowmanShatter
        snowTex={assets.snowTex}
        scarfTex={assets.scarfTex}
      />
      <VfxParticles smokeTex={assets.smokeTex} />
    </>
  );
};

export const TankSnowmanShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c141d" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        dpr={0.8}
        shadows
        camera={{ fov: 58, near: 0.15, far: 240, position: [0.85, 3.05, 21.4] }}
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <SceneContent />
      </ThreeCanvas>
      <Audio src={staticFile("audio/tank_snowman.wav")} />
    </AbsoluteFill>
  );
};
