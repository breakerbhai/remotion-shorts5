// Day 10 Vertical Short (1080x1920, 24fps, 1598 frames = 66.583s):
// Procedural 2.5D Thick-Outlined Comic-Toon Architecture + Night Home + Workshop + Berhampore Street & Shahi Hotel + Toto Flat Tyre + 38 Cushions Truck + Synced Voiceover & SFX.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode,
} from "postprocessing";
import { World } from "./world";
import { InkPass } from "../day9/ink";
import { LensBlur } from "../day9/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Overlays } from "./Overlays";
import { TOTAL, SHOTS, layersAt, dofAt, flashAt, monoAt, sweepAt, whipAt } from "./story";

export const DAY10_FRAMES = TOTAL;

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

// Synced SFX cues at exact story beat timestamps (24 fps)
const SFX_CUES: ReadonlyArray<{ from: number; dur: number; file: string; vol: number }> = [
  { from: 252,  dur: 14, file: "episode10/audio/sfx/cash.mp3",   vol: 0.42 }, // 10.50s: "paise ke liye" cash hope
  { from: 460,  dur: 11, file: "episode10/audio/sfx/impact.mp3", vol: 0.48 }, // 19.17s: "Dimag poora kharab ho gaya"
  { from: 492,  dur: 9,  file: "episode10/audio/sfx/whoosh.mp3", vol: 0.35 }, // 20.50s: Crafting rush
  { from: 554,  dur: 5,  file: "episode10/audio/sfx/pop.mp3",    vol: 0.42 }, // 23.08s: 3 chair cushions complete
  { from: 588,  dur: 9,  file: "episode10/audio/sfx/whoosh.mp3", vol: 0.35 }, // 24.50s: Berhampore night ride cut
  { from: 692,  dur: 5,  file: "episode10/audio/sfx/pop.mp3",    vol: 0.42 }, // 28.83s: Shahi Hotel dinner treat
  { from: 775,  dur: 9,  file: "episode10/audio/sfx/whoosh.mp3", vol: 0.35 }, // 32.29s: Next morning cut
  { from: 1001, dur: 5,  file: "episode10/audio/sfx/pop.mp3",    vol: 0.45 }, // 41.71s: "Khel raha hoon!" joke
  { from: 1128, dur: 24, file: "episode10/audio/sfx/riser.mp3",  vol: 0.32 }, // 47.00s: 10 x 18x18" cushions reveal
  { from: 1326, dur: 9,  file: "episode10/audio/sfx/whoosh.mp3", vol: 0.38 }, // 55.25s: Truck loading rush
  { from: 1416, dur: 11, file: "episode10/audio/sfx/impact.mp3", vol: 0.45 }, // 59.00s: All 38 cushions loaded
  { from: 1510, dur: 5,  file: "episode10/audio/sfx/pop.mp3",    vol: 0.42 }, // 62.92s: "Comment karo WORK" CTA
];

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
    grade: new GradeEffect(GRADES.night, GRADE_STRENGTH.night),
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
  gradeFor(fx.grade, lightKey, monoAt(f), sweepAt(f), whipAt(f));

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

export const Day10Short: React.FC = () => {
  const f = useCurrentFrame();
  const flash = flashAt(f);
  return (
    <AbsoluteFill style={{ background: "#0d1429" }}>
      <Audio src={staticFile("episode10/audio/voice.mp3")} volume={1} />
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={idx} from={cue.from} durationInFrames={cue.dur} layout="none">
          <Audio src={staticFile(cue.file)} volume={cue.vol} />
        </Sequence>
      ))}
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      <Overlays />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
