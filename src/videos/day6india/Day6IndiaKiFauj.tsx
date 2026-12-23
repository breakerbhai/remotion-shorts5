// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1110 frames (37.00s) synced to public/audio/day6_india_ki_fauj.mp3
// Crisp WebGL ThreeCanvas + zero-blur Overlays.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY6_INDIA_FPS,
  DAY6_INDIA_FRAMES,
  DAY6_INDIA_HEIGHT,
  DAY6_INDIA_WIDTH,
  day6Camera,
} from "./timeline";
import { Day6World } from "./world";
import { Day6Overlays } from "./Overlays";

export {
  DAY6_INDIA_WIDTH,
  DAY6_INDIA_HEIGHT,
  DAY6_INDIA_FPS,
  DAY6_INDIA_FRAMES,
};

export const Day6IndiaKiFauj: React.FC = () => {
  const initialCam = day6Camera(0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1A182B" }}>
      <ThreeCanvas
        width={DAY6_INDIA_WIDTH}
        height={DAY6_INDIA_HEIGHT}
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
        <Day6World />
      </ThreeCanvas>

      <Day6Overlays />

      <Audio src={staticFile("audio/day6_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day6_india_ki_fauj_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
