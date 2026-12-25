// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1170 frames (39.00s) synced to public/audio/day7_digital_army.mp3
// Rebuilt in Day 2 crisp 2.5D ink-outlined toon style with zero blur.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY7_INDIA_FPS,
  DAY7_INDIA_FRAMES,
  DAY7_INDIA_HEIGHT,
  DAY7_INDIA_WIDTH,
  day7Camera,
} from "./timeline";
import { Day7World } from "./world";
import { Day7Overlays } from "./Overlays";

export {
  DAY7_INDIA_WIDTH,
  DAY7_INDIA_HEIGHT,
  DAY7_INDIA_FPS,
  DAY7_INDIA_FRAMES,
};

export const Day7IndiaKiFauj: React.FC = () => {
  const initialCam = day7Camera(0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#556A7D" }}>
      <ThreeCanvas
        width={DAY7_INDIA_WIDTH}
        height={DAY7_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={{
          fov: initialCam.fov,
          near: 0.1,
          far: 450,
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
        <Day7World />
      </ThreeCanvas>

      <Day7Overlays />

      <Audio src={staticFile("audio/day7_digital_army.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day7_digital_army_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
