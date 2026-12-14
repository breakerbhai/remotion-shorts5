import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import {
  CAPTION_CHUNKS,
  FPS,
  SHOT2_START,
  SHOT3_START,
  SHOT4_START,
  getWhipBlurAmount,
  stageAt,
} from "./story";

interface HeaderSpec {
  topLabel: string;
  heroText: string;
  heroColor: string;
  startFrame: number;
}

function getHeader(frame: number): HeaderSpec {
  if (frame < SHOT2_START) {
    return {
      topLabel: "DAY",
      heroText: "30",
      heroColor: "#FFE600",
      startFrame: 0,
    };
  }
  if (frame < SHOT3_START) {
    return {
      topLabel: "DAY",
      heroText: "1",
      heroColor: "#D1D5DB",
      startFrame: SHOT2_START,
    };
  }
  if (frame < SHOT4_START) {
    return {
      topLabel: "1 SKILL",
      heroText: "10X FASTER",
      heroColor: "#FFE600",
      startFrame: SHOT3_START,
    };
  }
  return {
    topLabel: "Comment",
    heroText: "ZERO",
    heroColor: "#FFE600",
    startFrame: SHOT4_START,
  };
}

const DISPLAY_FONT =
  "'Barlow Condensed', 'Impact', 'Arial Black', sans-serif";
const BODY_FONT =
  "'Inter', 'Montserrat', system-ui, -apple-system, sans-serif";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const stage = stageAt(frame);
  const whip = getWhipBlurAmount(frame);

  const header = getHeader(frame);
  const hSpring = spring({
    frame: Math.max(0, frame - header.startFrame),
    fps: FPS,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });
  const hScale = interpolate(hSpring, [0, 1], [0.78, 1]);

  // Active word-by-word lower-third caption
  const activeCap = CAPTION_CHUNKS.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const wordIndex = activeCap
    ? Math.min(
        activeCap.words.length - 1,
        Math.floor(
          ((frame - activeCap.startFrame) /
            Math.max(1, activeCap.endFrame - activeCap.startFrame)) *
            activeCap.words.length
        )
      )
    : -1;

  // Floating Skill Card (pops into host's raised hands at Frame 325)
  const showSkillCard = stage === "shot3_skill" && frame >= 325 && frame < 415;
  const cardSpring = spring({
    frame: Math.max(0, frame - 325),
    fps: FPS,
    config: { damping: 10, stiffness: 200, mass: 0.75 },
  });

  // Floating Editor Timeline / Node Curve UI Panel (Frame 415..520)
  const showEditorPanel = stage === "shot3_skill" && frame >= 415;
  const editorSpring = spring({
    frame: Math.max(0, frame - 415),
    fps: FPS,
    config: { damping: 11, stiffness: 185, mass: 0.8 },
  });

  const playheadU = ((frame - 415) % 90) / 90;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {/* === TOP HOOK HEADER (top: 7%, 6px #111111 outline + drop shadow) === */}
      <div
        style={{
          position: "absolute",
          top: "7%",
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${hScale})`,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            WebkitTextStroke: "6px #111111",
            paintOrder: "stroke fill",
            textShadow: "0 8px 18px rgba(0,0,0,0.65)",
          }}
        >
          {header.topLabel}
        </div>
        <div
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: header.heroText.length > 5 ? 104 : 132,
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            color: header.heroColor,
            WebkitTextStroke: "6px #111111",
            paintOrder: "stroke fill",
            textShadow: "0 10px 24px rgba(0,0,0,0.72)",
          }}
        >
          {header.heroText}
        </div>
      </div>

      {/* === SHOT 3 FLOATING SKILL CARD (Frame 325..414) === */}
      {showSkillCard && (
        <div
          style={{
            position: "absolute",
            top: "27%",
            left: "50%",
            transform: `translate(-50%, 0) scale(${interpolate(cardSpring, [0, 1], [0.25, 1])})`,
            width: 720,
            padding: "26px 32px",
            borderRadius: 24,
            background: "linear-gradient(145deg, #161b24 0%, #0d1118 100%)",
            border: "3px solid #38bdf8",
            boxShadow:
              "0 24px 48px rgba(0,0,0,0.72), 0 0 28px rgba(56,189,248,0.28)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontFamily: BODY_FONT,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#FFE600",
                background: "rgba(255,230,0,0.14)",
                padding: "6px 14px",
                borderRadius: 10,
              }}
            >
              CODED SHORTS
            </span>
            <span
              style={{
                fontFamily: BODY_FONT,
                fontSize: 20,
                fontWeight: 700,
                color: "#4ade80",
              }}
            >
              ● ACTIVE SKILL
            </span>
          </div>
          <div
            style={{
              fontFamily: BODY_FONT,
              fontSize: 40,
              fontWeight: 900,
              color: "#FFFFFF",
              marginBottom: 8,
            }}
          >
            Bridge Physics v3
          </div>
          <div
            style={{
              fontFamily: BODY_FONT,
              fontSize: 24,
              color: "#94a3b8",
            }}
          >
            Auto-rigged 9:16 frustum · Slow-mo arc · Shockwave FX
          </div>
        </div>
      )}

      {/* === SHOT 3 FLOATING EDITOR TIMELINE & CURVES PANEL (Frame 415..520) === */}
      {showEditorPanel && (
        <div
          style={{
            position: "absolute",
            top: "25%",
            left: "50%",
            transform: `translate(-50%, 0) scale(${interpolate(editorSpring, [0, 1], [0.3, 1])})`,
            width: 790,
            padding: "22px 28px",
            borderRadius: 22,
            background: "rgba(15, 20, 29, 0.94)",
            border: "2.5px solid #475569",
            boxShadow: "0 24px 52px rgba(0,0,0,0.78)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 14,
              fontFamily: BODY_FONT,
              fontSize: 20,
              fontWeight: 700,
              color: "#e2e8f0",
            }}
          >
            <span>GRAPH EDITOR — BRIDGE_JUMP.TSX</span>
            <span style={{ color: "#FFE600" }}>30 FPS · 1080×1920</span>
          </div>

          {/* Cubic Bezier Curve SVG */}
          <svg
            width="730"
            height="120"
            viewBox="0 0 730 120"
            style={{
              background: "#090d14",
              borderRadius: 12,
              border: "1px solid #1e293b",
              marginBottom: 14,
            }}
          >
            <path
              d="M 20 98 C 190 98, 240 16, 365 22 C 490 28, 550 94, 710 42"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
            />
            <path
              d="M 20 84 C 210 40, 320 102, 490 36 C 580 18, 640 72, 710 30"
              fill="none"
              stroke="#FFE600"
              strokeWidth="3"
              strokeDasharray="6 6"
            />
            {[20, 220, 365, 530, 710].map((kx, idx) => (
              <circle
                key={`kf-${idx}`}
                cx={kx}
                cy={idx % 2 === 0 ? 52 : 28}
                r="7"
                fill="#FFE600"
                stroke="#111111"
                strokeWidth="2.5"
              />
            ))}
            <line
              x1={20 + playheadU * 690}
              y1="0"
              x2={20 + playheadU * 690}
              y2="120"
              stroke="#f43f5e"
              strokeWidth="3"
            />
          </svg>

          {/* Keyframe Timeline Tracks */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              { label: "VEHICLE ARC", color: "#FFE600", w: "78%" },
              { label: "2D HOST LIP-SYNC", color: "#38bdf8", w: "92%" },
            ].map((trk, tIdx) => (
              <div
                key={`trk-${tIdx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  fontFamily: BODY_FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#cbd5e1",
                }}
              >
                <span style={{ width: 175 }}>{trk.label}</span>
                <div
                  style={{
                    flex: 1,
                    height: 16,
                    borderRadius: 8,
                    background: "#1e293b",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: trk.w,
                      height: "100%",
                      background: trk.color,
                      borderRadius: 8,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === LOWER-THIRD WORD-BY-WORD OUTLINED CAPTIONS (bottom: 17%) === */}
      {activeCap && (
        <div
          style={{
            position: "absolute",
            bottom: "17%",
            left: 56,
            right: 56,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: "14px 28px",
          }}
        >
          {activeCap.words.map((word, wIdx) => {
            const isCurrent = wIdx === wordIndex;
            const isHighlight =
              activeCap.highlightWord &&
              word.toUpperCase() === activeCap.highlightWord.toUpperCase();
            return (
              <span
                key={`cap-${activeCap.startFrame}-${wIdx}`}
                style={{
                  fontFamily: BODY_FONT,
                  fontSize: 56,
                  fontWeight: 900,
                  color: isHighlight ? "#FFE600" : "#FFFFFF",
                  WebkitTextStroke: "8px #111111",
                  paintOrder: "stroke fill",
                  textShadow: "0 6px 14px rgba(0,0,0,0.85)",
                  transform: isCurrent ? "scale(1.12)" : "scale(1.0)",
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      )}

      {/* === DIRECTIONAL WHIP-PAN MOTION-BLUR STREAKS (Transitions 1 & 2) === */}
      {whip > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,214,${whip * 0.52}) 50%, rgba(255,255,255,0) 100%)`,
            backdropFilter: `blur(${Math.round(whip * 12)}px)`,
          }}
        >
          {Array.from({ length: 14 }).map((_, sIdx) => (
            <div
              key={`whip-line-${sIdx}`}
              style={{
                position: "absolute",
                top: `${6 + sIdx * 6.8}%`,
                left: `${(sIdx % 3) * 12 - 10}%`,
                width: "90%",
                height: sIdx % 2 === 0 ? 18 : 8,
                borderRadius: 9,
                background: `rgba(255, 255, 255, ${whip * 0.42})`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
