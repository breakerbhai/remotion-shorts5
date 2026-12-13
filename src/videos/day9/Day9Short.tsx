// Day 9 Vertical Short (1080x1920, 24fps, 934 frames = 38.917s):
// 2.5D Thick-Outlined Characters inside the Locked Real Workshop Blueprint + Monsoon Rain + Pickup Truck + Micro-Particles.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode,
} from "postprocessing";
import { World } from "./world";
import { InkPass } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Overlays } from "./Overlays";
import { TOTAL, SHOTS, layersAt, dofAt, flashAt, monoAt, sweepAt, whipAt } from "./story";

export const DAY9_FRAMES = TOTAL;

const makeBloom = () => new BloomEffect({
  blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0,
  luminanceSmoothing: 0.2, mipmapBlur: true, levels: 3, radius: 0.5,
});

const fwd = new THREE.Vector3();
type PostToggles = { composer: boolean; ink: boolean; lens: boolean; bloom: boolean; grade: boolean; shadows?: boolean };
const toggles = (): PostToggles => ({
  composer: true, ink: true, lens: true, bloom: true, grade: true, shadows: true,
  ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}),
});

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { gl, camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
  }, [gl]);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade: new GradeEffect(GRADES.morning, GRADE_STRENGTH.morning),
  }), [camera, scene]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, {
      depthBuffer: true,
      stencilBuffer: false,
      multisampling: 0,
      frameBufferType: THREE.HalfFloatType,
    });
    c.addPass(new RenderPass(scene, camera));
    if (on.ink) c.addPass(fx.ink);
    if (on.lens) c.addPass(new EffectPass(camera, fx.lens.main));
    const finals = [on.bloom ? fx.bloom : null, fx.tone, on.grade ? fx.grade : null].filter(Boolean) as never[];
    c.addPass(new EffectPass(camera, ...finals));
    c.setSize(1080, 1920);
    return c;
  }, [gl, scene, camera, fx, on]);

  useEffect(() => () => {
    fx.ink.dispose();
    composer.dispose();
  }, [fx, composer]);

  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));

  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, target.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const lightKey = (SHOTS[id - 1] ?? SHOTS[0]).light;
  const gradeMode = lightKey === "rain" ? "day" : lightKey;
  gradeFor(fx.grade, gradeMode as keyof typeof GRADES, monoAt(f), sweepAt(f), whipAt(f));

  useFrame((_, delta) => {
    if (on.composer) {
      composer.render(delta || 1 / 24);
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  const on = useMemo(toggles, []);
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        dpr={0.55}
        shadows={on.shadows !== false}
        gl={{
          antialias: false,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        camera={{ fov: 50, near: 0.2, far: 1200 }}
      >
        <Inner id={id} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Day9Short: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  return (
    <AbsoluteFill style={{ background: "#141828" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      <Overlays />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
