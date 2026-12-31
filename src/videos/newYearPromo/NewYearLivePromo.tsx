// NEW YEAR 2027 LIVE PROMO — REAL 3D ANIMATED BORDER SCENE (33.0s / 990 FRAMES @ 30fps)
// 1080x1920 Vertical | Synced to public/audio/new_year_live_promo_2027.mp3
// Reuses real 3D military kit assets (day12india, day13mega, kit/military) — ZERO 2D PowerPoint slides!

import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  NEW_YEAR_PROMO_FPS,
  NEW_YEAR_PROMO_FRAMES,
  NEW_YEAR_PROMO_HEIGHT,
  NEW_YEAR_PROMO_WIDTH,
} from "./constants";
import { promoCamera } from "./timeline";
import { PromoWorld } from "./PromoWorld";
import { PromoOverlays } from "./PromoOverlays";

export {
  NEW_YEAR_PROMO_WIDTH,
  NEW_YEAR_PROMO_HEIGHT,
  NEW_YEAR_PROMO_FPS,
  NEW_YEAR_PROMO_FRAMES,
};

export const NewYearLivePromo: React.FC = () => {
  const cameraConfig = useMemo(() => {
    const c = promoCamera(0);
    return { fov: c.fov, near: 0.1, far: 750, position: c.position };
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: true,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance" as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.24,
    }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#6a96c7" }}>
      <ThreeCanvas
        width={NEW_YEAR_PROMO_WIDTH}
        height={NEW_YEAR_PROMO_HEIGHT}
        shadows
        dpr={1}
        camera={cameraConfig}
        gl={glConfig}
      >
        <PromoWorld />
      </ThreeCanvas>

      <PromoOverlays />

      <Audio src={staticFile("audio/new_year_live_promo_2027.mp3")} volume={1.0} />
    </AbsoluteFill>
  );
};
