import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { easeOutCubic } from "../lib/easing";
import { FONT, THEME } from "../theme";

interface MoneyPopProps {
  value: number;
  prefix?: string;
  color?: "yellow" | "green" | "red";
  subtitle?: string;
  startFrame: number;
  durationFrames: number;
}

export const MoneyPop: React.FC<MoneyPopProps> = ({
  value,
  prefix = "₹",
  color = "green",
  subtitle,
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const popIn = spring({
    frame: local,
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.7 },
  });
  const exitT =
    local > durationFrames - 8
      ? 1 - (local - (durationFrames - 8)) / 8
      : 1;
  const scale = interpolate(popIn, [0, 1], [0.35, 1.0]) * Math.max(0, exitT);

  const countT = easeOutCubic(Math.min(1, local / 22));
  const shown = Math.round(value * countT);

  const fill =
    color === "green"
      ? THEME.green
      : color === "red"
        ? THEME.accent
        : THEME.yellow;

  return (
    <div
      style={{
        position: "absolute",
        top: "23%",
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${scale})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 148,
          fontWeight: 900,
          lineHeight: 0.95,
          color: fill,
          WebkitTextStroke: `12px ${THEME.outline}`,
          paintOrder: "stroke fill",
          textShadow: "0 12px 0 #1A1A1A, 0 22px 36px rgba(0,0,0,0.75)",
        }}
      >
        {prefix}
        {shown}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily: FONT,
            fontSize: 38,
            fontWeight: 900,
            color: THEME.white,
            background: "#14213D",
            border: `4px solid ${fill}`,
            padding: "8px 24px",
            borderRadius: 16,
            marginTop: 8,
            boxShadow: "0 10px 24px rgba(0,0,0,0.6)",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};
