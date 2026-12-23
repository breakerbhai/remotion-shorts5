// CLEAN REBUILD: DAY 4 ("INDIA KI FAUJ - DAY 4") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 2160 frames (72.00s), crisp WebGL ThreeCanvas + zero-blur Overlays.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY4_INDIA_WIDTH,
  DAY4_INDIA_HEIGHT,
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
} from "./timeline";
import { Day4World } from "./world";
import { Day4Overlays } from "./Overlays";

export {
  DAY4_INDIA_WIDTH,
  DAY4_INDIA_HEIGHT,
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
};

export const Day4IndiaKiFauj: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#141010" }}>
      <ThreeCanvas
        width={DAY4_INDIA_WIDTH}
        height={DAY4_INDIA_HEIGHT}
        shadows="percentage"
        dpr={1}
        camera={{ fov: 42, near: 0.1, far: 300, position: [1, 1.56, 6.2] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Day4World />
      </ThreeCanvas>

      <Day4Overlays />

      <Audio src={staticFile("audio/day4_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day4_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
