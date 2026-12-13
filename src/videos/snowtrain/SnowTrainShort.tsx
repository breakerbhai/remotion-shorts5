// SnowTrainCodeReveal Composition (1080x1920, 24fps, 360 frames = 15.000s)
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode,
} from "postprocessing";
import { SnowTrainWorld } from "./world";
import { InkPass } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Overlays } from "./Overlays";
import { TOTAL, SCAN_AT, isWireframeAt } from "./story";

export const SNOWTRAIN_FRAMES = TOTAL;

const fwd = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { gl, camera, scene } = useThree();
  const world = useMemo(() => new SnowTrainWorld(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;
  }, [gl]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 16, nearScale: 1.0 }),
    bloom: new BloomEffect({
      blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 0.85,
      luminanceSmoothing: 0.2, mipmapBlur: true, levels: 3, radius: 0.55,
    }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, {
      depthBuffer: true,
      stencilBuffer: false,
      multisampling: 0,
      frameBufferType: THREE.HalfFloatType,
    });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    c.setSize(1080, 1920);
    return c;
  }, [gl, scene, camera, fx]);

  useEffect(() => () => {
    fx.ink.dispose();
    composer.dispose();
  }, [fx, composer]);

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(f, cam, scene));
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, target.sub(cam.position).dot(fwd));
  fx.lens.cInf = isWireframeAt(f) ? 0 : 4;

  const glitchMono = f >= SCAN_AT && f < SCAN_AT + 10 ? 0.9 : 0;
  gradeFor(fx.grade, "day", glitchMono, -0.2, f === SCAN_AT ? 0.8 : 0);

  useFrame((_, delta) => {
    composer.render(delta || 1 / 24);
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

export const SnowTrainCodeReveal: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#080C10" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        dpr={0.55}
        shadows
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        camera={{ fov: 50, near: 0.2, far: 600 }}
      >
        <Inner />
      </ThreeCanvas>
      <Overlays />
    </AbsoluteFill>
  );
};
