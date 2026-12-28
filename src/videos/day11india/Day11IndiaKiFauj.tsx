// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// 1080x1920 @ 30fps, 2025 frames (67.500s) exact audio sync with public/day11-audio.mp3.

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY11_INDIA_FPS,
  DAY11_INDIA_FRAMES,
  DAY11_INDIA_HEIGHT,
  DAY11_INDIA_WIDTH,
  day11Camera,
} from "./timeline";
import { Day11World } from "./world";
import { Day11Overlays } from "./Overlays";

export {
  DAY11_INDIA_WIDTH,
  DAY11_INDIA_HEIGHT,
  DAY11_INDIA_FPS,
  DAY11_INDIA_FRAMES,
};

export const Day11IndiaKiFauj: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const c = day11Camera(0);
    return { fov: c.fov, near: 0.1, far: 650, position: c.position };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.1,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A142C" }}>
      <ThreeCanvas
        width={DAY11_INDIA_WIDTH}
        height={DAY11_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day11World />
      </ThreeCanvas>

      <Day11Overlays />

      <Audio src={staticFile("day11-audio.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day11_india_ki_fauj_sfx.wav")} volume={0.18} />
    </AbsoluteFill>
  );
};
