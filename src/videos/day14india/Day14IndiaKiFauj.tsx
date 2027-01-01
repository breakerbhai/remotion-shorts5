// DAY 14 INDIA KI FAUJ — EXACT 43.0s / 1290 FRAMES @ 30fps (1080x1920)
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY14_INDIA_FPS,
  DAY14_INDIA_FRAMES,
  DAY14_INDIA_HEIGHT,
  DAY14_INDIA_WIDTH,
  day14Camera,
} from "./timeline";
import { SKY_PRESETS } from "../../kit/gopal_border/MASTER_ASSETS";
import { Day14World } from "./world";
import { Day14Overlays } from "./Overlays";

export {
  DAY14_INDIA_FPS,
  DAY14_INDIA_FRAMES,
  DAY14_INDIA_HEIGHT,
  DAY14_INDIA_WIDTH,
};

export const Day14IndiaKiFauj: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const c = day14Camera(0);
    return { fov: c.fov, near: 0.1, far: 420, position: c.pos };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.06,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: SKY_PRESETS.night_indigo.background }}>
      <ThreeCanvas
        width={DAY14_INDIA_WIDTH}
        height={DAY14_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day14World />
      </ThreeCanvas>
      <Day14Overlays />
      <Audio src={staticFile("audio/day14_india_ki_fauj_vo.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day14_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
