import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const Flash: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local > 6) return null;
  const opacity = interpolate(local, [0, 6], [0.9, 0], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

export function getShakeOffset(frame: number, beatFrame: number): { x: number; y: number } {
  const local = frame - beatFrame;
  if (local < 0 || local > 7) return { x: 0, y: 0 };
  const decay = 1 - local / 7;
  const x = Math.sin(local * 2.9) * 12 * decay;
  const y = Math.cos(local * 3.7) * 12 * decay;
  return { x, y };
}

export function getZoomPunchScale(frame: number, beatFrame: number): number {
  const local = frame - beatFrame;
  if (local < 0 || local > 14) return 1;
  if (local <= 4) {
    return interpolate(local, [0, 4], [1, 1.12]);
  }
  return interpolate(local, [4, 14], [1.12, 1]);
}
