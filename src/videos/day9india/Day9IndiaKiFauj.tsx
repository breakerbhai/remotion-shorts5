// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") MAIN REMOTION COMPOSITION
// 1080x1920 @ 30fps, 1830 frames (61.00s) exact audio sync with public/audio/day9_india_ki_fauj.mp3.
// Zero blur, crisp #111111 ink-outlined toon style, continuous 3D drone shots.

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY9_INDIA_FPS,
  DAY9_INDIA_FRAMES,
  DAY9_INDIA_HEIGHT,
  DAY9_INDIA_WIDTH,
  day9Camera,
} from "./timeline";
import { Day9World } from "./world";
import { Day9Overlays } from "./Overlays";

export {
  DAY9_INDIA_WIDTH,
  DAY9_INDIA_HEIGHT,
  DAY9_INDIA_FPS,
  DAY9_INDIA_FRAMES,
};

export const Day9IndiaKiFauj: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const initialCam = day9Camera(0);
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
      toneMappingExposure: 1.1,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#050914" }}>
      <ThreeCanvas
        width={DAY9_INDIA_WIDTH}
        height={DAY9_INDIA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day9World />
      </ThreeCanvas>

      <Day9Overlays />

      <Audio src={staticFile("audio/day9_india_ki_fauj.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day9_india_ki_fauj_sfx.wav")} volume={0.26} />
    </AbsoluteFill>
  );
};
