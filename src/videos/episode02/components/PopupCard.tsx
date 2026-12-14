import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, THEME } from "../theme";

interface PopupCardProps {
  title: string;
  subtitle?: string;
  startFrame: number;
  durationFrames: number;
}

export const PopupCard: React.FC<PopupCardProps> = ({
  title,
  subtitle,
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const slideIn = spring({
    frame: local,
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.75 },
  });
  const exitScale =
    local > durationFrames - 8
      ? Math.max(0, 1 - (local - (durationFrames - 8)) / 8)
      : 1;

  const tx = interpolate(slideIn, [0, 1], [620, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: "23%",
        left: "50%",
        transform: `translate(-50%, 0) translateX(${tx}px) rotate(-4deg) scale(${exitScale})`,
        background: THEME.cardBg,
        border: `6px solid ${THEME.cardBorder}`,
        borderRadius: 28,
        padding: "24px 40px",
        minWidth: 660,
        textAlign: "center",
        boxShadow: "0 16px 0 #0B1220, 0 28px 42px rgba(0,0,0,0.68)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 52,
          fontWeight: 900,
          color: THEME.yellow,
          lineHeight: 1.05,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily: FONT,
            fontSize: 34,
            fontWeight: 800,
            color: THEME.white,
            marginTop: 8,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};
