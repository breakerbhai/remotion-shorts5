import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { FPS, stageAt, whiteFlashAt, whipBlurAt } from "./story";
import { CAPTION_CHUNKS } from "./voData";

interface HeaderSpec {
  line1: string;
  line2?: string;
  color1: string;
  color2?: string;
  keyframeStart: number;
  subBadge?: string;
  subBadgeColor?: string;
}

function getHeaderSpec(f: number): HeaderSpec | null {
  const t = f / FPS;
  const st = stageAt(f);

  if (st === "hookRoad" || st === "hookTrain" || st === "hookStation") {
    return { line1: "DAY 30", color1: "#FFD600", keyframeStart: 0 };
  }
  if (st === "day1Flat") {
    return { line1: "DAY 1", color1: "#B0B8C4", keyframeStart: 105 };
  }
  if (st === "day9Cheap") {
    return { line1: "DAY 9", color1: "#F4F2EC", keyframeStart: 198 };
  }
  if (st === "day20Snow") {
    return { line1: "DAY 20", color1: "#F4F2EC", keyframeStart: 288 };
  }
  if (st === "day30Payoff") {
    if (t < 15.0) {
      return { line1: "DAY 30", color1: "#FFD600", keyframeStart: 378 };
    }
    if (t < 16.9) {
      return {
        line1: "59M",
        color1: "#FFD600",
        keyframeStart: 450,
        subBadge: "59M VIEWS",
        subBadgeColor: "#FFD600",
      };
    }
    return {
      line1: "59M",
      line2: "$10K+",
      color1: "#FFD600",
      color2: "#4ADE80",
      keyframeStart: 507,
      subBadge: "$10K+",
      subBadgeColor: "#4ADE80",
    };
  }
  if (st === "skillCard" || st === "reviewRain") {
    return { line1: "DAY 30", color1: "#FFD600", keyframeStart: 558 };
  }
  if (st === "editorPanels") {
    return { line1: "STUDIO", color1: "#38BDF8", keyframeStart: 750 };
  }
  if (st === "ctaFlat") {
    return { line1: "DAY 1", color1: "#B0B8C4", keyframeStart: 870 };
  }
  return {
    line1: "Comment ZERO",
    color1: "#FFD600",
    keyframeStart: 954,
  };
}

const FONT_STACK =
  "'Fredoka One', 'Lilita One', 'Barlow Semi Condensed', 'Arial Black', Impact, sans-serif";

function buildExtrudedShadow(depth = 10): string {
  const shadows: string[] = [];
  for (let i = 1; i <= depth; i++) {
    shadows.push(`0px ${i * 1.4}px 0px #0B0D14`);
  }
  shadows.push("0px 20px 32px rgba(0, 0, 0, 0.72)");
  return shadows.join(", ");
}

const EXTRUDED_SHADOW = buildExtrudedShadow(10);

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const st = stageAt(f);

  const header = getHeaderSpec(f);
  const headerSpring = header
    ? spring({
        frame: Math.max(0, f - header.keyframeStart),
        fps: FPS,
        config: { damping: 11, stiffness: 210, mass: 0.75 },
      })
    : 1;
  const headerScale = interpolate(headerSpring, [0, 1], [0.76, 1]);

  const whiteFlash = whiteFlashAt(f);
  const whipBlur = whipBlurAt(f);

  const activeChunk =
    CAPTION_CHUNKS.find((c) => t >= c.start && t <= c.end) ?? null;

  const showCtaBar = st === "ctaFlat" || st === "cta3D";
  const ctaSlide = showCtaBar
    ? spring({
        frame: Math.max(0, f - 870),
        fps: FPS,
        config: { damping: 14, stiffness: 170, mass: 0.8 },
      })
    : 0;
  const postTriggered = t >= 31.8;
  const tapPulse =
    t >= 31.55 && t <= 31.9
      ? 1 - 0.12 * Math.sin(((t - 31.55) / 0.35) * Math.PI)
      : 1;

  // Radial comic speed lines during frozen tank shell hook (0.0s - 1.2s)
  const showSpeedLines = st === "hookRoad";
  const speedLines = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx / 24) * 360 + ((f * 1.7) % 15);
    const len = 340 + (idx % 3) * 90;
    return { angle, len, idx };
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {/* Hook radial speed lines */}
      {showSpeedLines && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.42,
          }}
        >
          {speedLines.map(({ angle, len, idx }) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: "50%",
                top: "52%",
                width: `${len}px`,
                height: idx % 2 === 0 ? "5px" : "3px",
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,244,214,0.85) 100%)",
                transformOrigin: "0% 50%",
                transform: `rotate(${angle}deg) translateX(280px)`,
                borderRadius: "4px",
              }}
            />
          ))}
        </div>
      )}

      {/* Top 3D Extruded Header */}
      {header && (
        <div
          style={{
            position: "absolute",
            top: "12%",
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${headerScale})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontWeight: 900,
              fontSize: header.line1.length > 7 ? "96px" : "136px",
              lineHeight: 0.96,
              letterSpacing: "2px",
              color: header.color1,
              WebkitTextStroke: "10px #0B0D14",
              paintOrder: "stroke fill",
              textShadow: EXTRUDED_SHADOW,
              textAlign: "center",
              textTransform: "uppercase",
            }}
          >
            {header.line1}
          </div>

          {header.line2 && (
            <div
              style={{
                marginTop: "10px",
                fontFamily: FONT_STACK,
                fontWeight: 900,
                fontSize: "124px",
                lineHeight: 0.96,
                letterSpacing: "2px",
                color: header.color2 ?? "#4ADE80",
                WebkitTextStroke: "10px #0B0D14",
                paintOrder: "stroke fill",
                textShadow: EXTRUDED_SHADOW,
                textAlign: "center",
              }}
            >
              {header.line2}
            </div>
          )}

          {header.subBadge && (
            <div
              style={{
                marginTop: "22px",
                padding: "10px 28px",
                borderRadius: "18px",
                backgroundColor: "rgba(11, 13, 20, 0.88)",
                border: `4px solid ${header.subBadgeColor ?? "#FFD600"}`,
                color: header.subBadgeColor ?? "#FFD600",
                fontFamily: FONT_STACK,
                fontWeight: 900,
                fontSize: "38px",
                letterSpacing: "1.5px",
                boxShadow: "0 10px 24px rgba(0,0,0,0.6)",
              }}
            >
              {header.subBadge}
            </div>
          )}
        </div>
      )}

      {/* Dynamic Spoken Captions */}
      {activeChunk && (
        <div
          style={{
            position: "absolute",
            bottom: showCtaBar ? "32%" : "24%",
            left: "7%",
            right: "7%",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: "16px 32px",
            textAlign: "center",
          }}
        >
          {activeChunk.tokens.map((tok, idx) => {
            const isActive = t >= tok.start && t <= tok.end + 0.08;
            const localFrame = Math.max(0, Math.round((t - tok.start) * FPS));
            const popSpring = isActive
              ? spring({
                  frame: localFrame,
                  fps: FPS,
                  config: { damping: 10, stiffness: 260, mass: 0.55 },
                })
              : 0;
            const targetScale = tok.highlight ? 1.15 : 1.07;
            const wordScale = isActive
              ? interpolate(popSpring, [0, 1], [1.0, targetScale])
              : 1.0;

            return (
              <span
                key={`${activeChunk.start}-${idx}`}
                style={{
                  display: "inline-block",
                  padding: "0 4px",
                  fontFamily: FONT_STACK,
                  fontWeight: 900,
                  fontSize: tok.highlight ? "72px" : "66px",
                  lineHeight: 1.08,
                  color: tok.highlight ? "#FFD600" : "#FFFFFF",
                  WebkitTextStroke: "9px #000000",
                  paintOrder: "stroke fill",
                  textShadow:
                    "0px 6px 0px #000000, 0px 12px 22px rgba(0,0,0,0.8)",
                  transform: `scale(${wordScale})`,
                }}
              >
                {tok.text}
              </span>
            );
          })}
        </div>
      )}

      {/* Interactive Comment ZERO Bar (29.0s - 34.4s) */}
      {showCtaBar && (
        <div
          style={{
            position: "absolute",
            bottom: "22%",
            left: "50%",
            width: "760px",
            transform: `translate(-50%, ${interpolate(ctaSlide, [0, 1], [120, 0])}px) scale(${tapPulse})`,
            backgroundColor: postTriggered ? "#101827" : "#181C24",
            border: postTriggered
              ? "4px solid #FFD600"
              : "3px solid rgba(255,255,255,0.22)",
            borderRadius: "999px",
            padding: "16px 20px 16px 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: postTriggered
              ? "0 0 42px rgba(255,214,0,0.55), 0 18px 36px rgba(0,0,0,0.75)"
              : "0 18px 36px rgba(0,0,0,0.7)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background:
                  "linear-gradient(135deg, #2EC4B6 0%, #7C4E32 100%)",
                border: "3px solid #FFD600",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontFamily: FONT_STACK,
                fontWeight: 900,
                fontSize: "28px",
              }}
            >
              SZ
            </div>
            <div
              style={{
                fontFamily: FONT_STACK,
                fontWeight: 800,
                fontSize: "40px",
                color: "#FFFFFF",
                letterSpacing: "1px",
              }}
            >
              {postTriggered ? "ZERO  •  Sent!" : "ZERO"}
            </div>
          </div>

          <div
            style={{
              padding: "14px 34px",
              borderRadius: "999px",
              backgroundColor: postTriggered ? "#4ADE80" : "#FFD600",
              color: "#0B0D14",
              fontFamily: FONT_STACK,
              fontWeight: 900,
              fontSize: "34px",
              letterSpacing: "0.8px",
            }}
          >
            {postTriggered ? "DONE" : "Post"}
          </div>

          {/* Cursor tap indicator right before 31.8s */}
          {t >= 30.8 && t < 32.1 && (
            <div
              style={{
                position: "absolute",
                right: "52px",
                bottom: "-18px",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.92)",
                border: "4px solid #0B0D14",
                boxShadow: "0 6px 14px rgba(0,0,0,0.6)",
                transform: `scale(${postTriggered ? 1.35 : 1.0})`,
                opacity: postTriggered ? interpolate(t, [31.8, 32.1], [1, 0]) : 1,
              }}
            />
          )}
        </div>
      )}

      {/* Whip-pan directional motion streak */}
      {whipBlur > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: whipBlur * 0.62,
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 18px, rgba(0,0,0,0) 18px, rgba(0,0,0,0) 56px)",
            backdropFilter: "blur(6px)",
          }}
        />
      )}

      {/* White Exposure Flash (11.5s->12.6s whip & 31.8s CTA instant wipe) */}
      {whiteFlash > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            opacity: whiteFlash,
          }}
        />
      )}
    </div>
  );
};
