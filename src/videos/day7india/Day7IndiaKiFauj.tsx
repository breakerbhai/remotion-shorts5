// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1920 frames (64.00s) synced to public/audio/day7_digital_army.mp3
// Crisp WebGL ThreeCanvas + zero-blur Overlays.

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
    <AbsoluteFill style={{ backgroundColor: "#1F2238" }}>
      <ThreeCanvas
        width={DAY7_INDIA_WIDTH}
        height={DAY7_INDIA_HEIGHT}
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
        <Day7World />
      </ThreeCanvas>

      <Day7Overlays />

      <Audio src={staticFile("audio/day7_digital_army.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day7_digital_army_sfx.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};
