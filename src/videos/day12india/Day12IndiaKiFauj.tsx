// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// 1080x1920 @ 30fps, 2315 frames (77.167s) exact audio sync with public/day12-audio.mp3.

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY12_INDIA_FPS,
  DAY12_INDIA_FRAMES,
  DAY12_INDIA_HEIGHT,
  DAY12_INDIA_WIDTH,
  day12Camera,
} from "./timeline";
import { Day12World } from "./world";
import { Day12Overlays } from "./Overlays";

export {
  DAY12_INDIA_WIDTH,
  DAY12_INDIA_HEIGHT,
  DAY12_INDIA_FPS,
  DAY12_INDIA_FRAMES,
};

export const Day12IndiaKiFauj: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const c = day12Camera(0);
    return { fov: c.fov, near: 0.1, far: 650, position: c.position };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.12,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#101C36" }}>
      <ThreeCanvas
        width={DAY12_INDIA_WIDTH}
        height={DAY12_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day12World />
      </ThreeCanvas>

      <Day12Overlays />

      <Audio src={staticFile("day12-audio.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day12_india_ki_fauj_sfx.wav")} volume={0.18} />
    </AbsoluteFill>
  );
};
