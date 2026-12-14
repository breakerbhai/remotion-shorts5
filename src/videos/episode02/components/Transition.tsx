import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TransitionKind } from "../script";

interface TransitionProps {
  kind: TransitionKind;
  atFrame: number; // boundary frame between scenes
}

/**
 * Renders 6-8 frame scene transition overlays (`whip`, `flash`, `zoom`, `glitch`, `cut`).
 */
export const Transition: React.FC<TransitionProps> = ({ kind, atFrame }) => {
  const frame = useCurrentFrame();
  if (kind === "cut") return null;

  const local = frame - (atFrame - 4);
  if (local < 0 || local > 8) return null;
  const p = local / 8;
  const peak = Math.sin(p * Math.PI);

  if (kind === "flash") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: peak * 0.92,
          pointerEvents: "none",
        }}
      />
    );
  }

  if (kind === "whip") {
    const slideX = interpolate(p, [0, 1], [-1080, 1080]);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateX(${slideX}px)`,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,230,0,0.45) 45%, rgba(255,255,255,0.85) 55%, rgba(255,255,255,0) 100%)",
          }}
        />
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={`whip-${idx}`}
            style={{
              position: "absolute",
              top: `${8 + idx * 9}%`,
              left: 0,
              right: 0,
              height: idx % 2 === 0 ? 14 : 7,
              background: `rgba(255,255,255,${peak * 0.55})`,
            }}
          />
        ))}
      </AbsoluteFill>
    );
  }

  if (kind === "zoom") {
    const sc = interpolate(p, [0, 0.5, 1], [1, 1.35, 1]);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(circle, rgba(255,230,0,0) 30%, rgba(20,33,61,${peak * 0.72}) 100%)`,
          transform: `scale(${sc})`,
        }}
      />
    );
  }

  // glitch
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `repeating-linear-gradient(0deg, rgba(255,230,0,${peak * 0.25}) 0px, transparent 14px)`,
      }}
    />
  );
};
