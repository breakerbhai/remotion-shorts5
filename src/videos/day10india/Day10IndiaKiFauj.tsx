// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1405 frames (46.833s) exact audio sync with public/day10-audio.mp3.
// Zero blur, crisp #111111 ink-outlined comic-toon 3D style, huge military dog-tag nameplates.

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY10_INDIA_FPS,
  DAY10_INDIA_FRAMES,
  DAY10_INDIA_HEIGHT,
  DAY10_INDIA_WIDTH,
  day10Camera,
} from "./timeline";
import { Day10World } from "./world";
import { Day10Overlays } from "./Overlays";

export {
  DAY10_INDIA_WIDTH,
  DAY10_INDIA_HEIGHT,
  DAY10_INDIA_FPS,
  DAY10_INDIA_FRAMES,
};

export const Day10IndiaKiFauj: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const initialCam = day10Camera(0);
    return {
      fov: initialCam.fov,
      near: 0.1,
      far: 650,
      position: initialCam.position,
    };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.15,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#071022" }}>
      <ThreeCanvas
        width={DAY10_INDIA_WIDTH}
        height={DAY10_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day10World />
      </ThreeCanvas>

      <Day10Overlays />

      <Audio src={staticFile("day10-audio.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day10_india_ki_fauj_sfx.wav")} volume={0.18} />
    </AbsoluteFill>
  );
};
