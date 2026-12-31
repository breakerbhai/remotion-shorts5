// DAY 13 MEGA BATTLE — 5:29 / 9892 FRAMES @ 30fps (1080x1920 Vertical)
// Synced strictly to public/day13mega-audio.mp3 + public/audio/day13_mega_battle_sfx.mp3.

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  DAY13_MEGA_FPS,
  DAY13_MEGA_FRAMES,
  DAY13_MEGA_HEIGHT,
  DAY13_MEGA_WIDTH,
  day13Camera,
} from "./timeline";
import { Day13World } from "./world";
import { Day13Overlays } from "./Overlays";

export {
  DAY13_MEGA_WIDTH,
  DAY13_MEGA_HEIGHT,
  DAY13_MEGA_FPS,
  DAY13_MEGA_FRAMES,
};

export const Day13MegaBattle: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const c = day13Camera(0);
    return { fov: c.fov, near: 0.1, far: 750, position: c.position };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.05,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e1726" }}>
      <ThreeCanvas
        width={DAY13_MEGA_WIDTH}
        height={DAY13_MEGA_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <Day13World />
      </ThreeCanvas>

      <Day13Overlays />

      <Audio src={staticFile("day13mega-audio.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/day13_mega_battle_sfx.mp3")} volume={0.18} />
    </AbsoluteFill>
  );
};
