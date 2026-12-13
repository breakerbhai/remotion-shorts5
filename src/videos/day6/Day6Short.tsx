// Day 6 Vertical Short (1080x1920, 30fps): Remotion + Three.js 3D diorama + 2D cutout characters.
// Uses synchronous postprocessing EffectComposer so frame-0 & renderStill always execute the full post chain:
// RenderPass -> InkPass -> LensBlur (pre + main) -> [Bloom + NEUTRAL ToneMapping + GradeEffect (+ mono)].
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
import { TOTAL, SHOTS, layersAt, dofAt, flashAt, monoAt } from "./story";

export const DAY6_FRAMES = TOTAL;

const makeBloom = () => new BloomEffect({
  blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0,
  luminanceSmoothing: 0.2, mipmapBlur: true, levels: 3, radius: 0.5,
});

const fwd = new THREE.Vector3();
type PostToggles = { composer: boolean; ink: boolean; lens: boolean; bloom: boolean; grade: boolean; plain?: boolean; shadows?: boolean };
const toggles = (): PostToggles => ({
  composer: true, ink: true, lens: true, bloom: true, grade: true, plain: false, shadows: true,
  ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}),
});

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { gl, camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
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
    if (on.ink) c.addPass(fx.ink);
    if (on.lens) {
      c.addPass(new EffectPass(camera, fx.lens.main));
    }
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
  gradeFor(fx.grade, (SHOTS[id - 1] ?? SHOTS[0]).light, monoAt(f));

  useFrame((_, delta) => {
    if (on.composer) {
      composer.render(delta || 1 / 30);
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  return <primitive object={world.root} dispose={null} />;
};

const PlainTest: React.FC = () => {
  const { gl, scene, camera } = useThree();
  useFrame(() => {
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);
    gl.render(scene, camera);
  }, 1);
  return (
    <mesh>
      <boxGeometry args={[2, 2, 2]} />
      <meshBasicMaterial color="#ff3322" />
    </mesh>
  );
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
        gl={{ antialias: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1200 }}
      >
        {on.plain ? <PlainTest /> : <Inner id={id} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Day6Short: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  return (
    <AbsoluteFill style={{ background: "#b8d0ec" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      <Overlays />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
