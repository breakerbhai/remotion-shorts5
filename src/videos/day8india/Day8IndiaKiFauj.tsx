// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1530 frames (51.00s) exact audio sync with public/audio/day8_digital_army.mp3.
// Zero blur, Day 2 / Segment Zero crisp #111111 ink-outlined toon style.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY8_INDIA_FPS,
  DAY8_INDIA_FRAMES,
  DAY8_INDIA_HEIGHT,
  DAY8_INDIA_WIDTH,
  day8Camera,
} from "./timeline";
import { Day8World } from "./world";
import { Day8Overlays } from "./Overlays";

export {
  DAY8_INDIA_WIDTH,
  DAY8_INDIA_HEIGHT,
  DAY8_INDIA_FPS,
  DAY8_INDIA_FRAMES,
};

export const Day8IndiaKiFauj: React.FC = () => {
  const initialCam = day8Camera(0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#3B6FA8" }}>
      <ThreeCanvas
        width={DAY8_INDIA_WIDTH}
        height={DAY8_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={{
          fov: initialCam.fov,
          near: 0.1,
          far: 650,
          position: initialCam.position,
        }}
        gl={{
          antialias: true,
          stencil: false,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.07,
        }}
      >
        <Day8World />
      </ThreeCanvas>

      <Day8Overlays />

      <Audio src={staticFile("audio/day8_digital_army.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day8_digital_army_sfx.wav")} volume={0.24} />
    </AbsoluteFill>
  );
};
