// DAY 5 ("INDIA KI FAUJ - DAY 5") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1096 frames (36.52s) dynamically synced to public/audio/day5_india_ki_fauj.mp3
// Crisp WebGL ThreeCanvas + zero-blur Overlays.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY5_INDIA_WIDTH,
  DAY5_INDIA_HEIGHT,
  DAY5_INDIA_FPS,
  DAY5_INDIA_FRAMES,
  day5Camera,
} from "./timeline";
import { Day5World } from "./world";
import { Day5Overlays } from "./Overlays";

export {
  DAY5_INDIA_WIDTH,
  DAY5_INDIA_HEIGHT,
  DAY5_INDIA_FPS,
  DAY5_INDIA_FRAMES,
};

export const Day5IndiaKiFauj: React.FC = () => {
  const initialCam = day5Camera(0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#141824" }}>
      <ThreeCanvas
        width={DAY5_INDIA_WIDTH}
        height={DAY5_INDIA_HEIGHT}
        shadows="percentage"
        dpr={1}
        camera={{
          fov: initialCam.fov,
          near: 0.1,
          far: 300,
          position: initialCam.position,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Day5World />
      </ThreeCanvas>

      <Day5Overlays />

      <Audio src={staticFile("audio/day5_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day5_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
