import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, THEME } from "../theme";

interface DayTitleProps {
  title: string;
  tag: string;
  earned: number;
  target: number;
  sceneStartFrame: number;
}

export const DayTitle: React.FC<DayTitleProps> = ({
  title,
  tag,
  earned,
  target,
  sceneStartFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - sceneStartFrame),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });
  const scale = interpolate(pop, [0, 1], [0.82, 1.0]);
  const pct = Math.min(100, Math.max(2, (earned / target) * 100));

  return (
    <div
      style={{
        position: "absolute",
        top: 64,
        left: 44,
        right: 44,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      {/* Top Row: Tag + Progress Chip */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontSize: 28,
            fontWeight: 900,
            color: THEME.white,
            background: "rgba(20, 33, 61, 0.88)",
            border: `3px solid ${THEME.yellow}`,
            padding: "8px 18px",
            borderRadius: 14,
            letterSpacing: "0.06em",
          }}
        >
          {tag}
        </div>

        {/* Progress Chip: ₹earned / ₹30,000 */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            background: "rgba(20, 33, 61, 0.9)",
            border: `3px solid ${earned > 0 ? THEME.green : THEME.accent}`,
            padding: "8px 16px",
            borderRadius: 14,
            minWidth: 260,
          }}
        >
          <div
            style={{
              fontFamily: FONT,
              fontSize: 25,
              fontWeight: 900,
              color: THEME.white,
              marginBottom: 5,
            }}
          >
            ₹{earned.toLocaleString("en-IN")} / ₹{target.toLocaleString("en-IN")}
          </div>
          <div
            style={{
              width: "100%",
              height: 10,
              borderRadius: 6,
              background: "#0B1220",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: earned > 0 ? THEME.green : THEME.accent,
                borderRadius: 6,
              }}
            />
          </div>
        </div>
      </div>

      {/* Huge 3D-style DAY N Header */}
      <div
        style={{
          fontFamily: FONT,
          fontSize: 122,
          fontWeight: 900,
          lineHeight: 0.95,
          color: THEME.yellow,
          WebkitTextStroke: `10px ${THEME.outline}`,
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 #1A1A1A, 0 18px 28px rgba(0,0,0,0.72)",
          transform: `scale(${scale})`,
        }}
      >
        {title}
      </div>
    </div>
  );
};
