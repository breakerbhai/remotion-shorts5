// UI Overlays, Split-Screen Divider, Thought Bubble & CTA Pills for Day13KarkhanaShort
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { drawFace } from "../../kit/character/paint";
import { CUTS, isSplitFrame } from "./timeline";

const ThoughtBubbleScene: React.FC<{ frame: number }> = ({ frame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visible = frame >= CUTS.S5_START + 12 && frame < CUTS.S6_START;

  useLayoutEffect(() => {
    if (!visible || !canvasRef.current) return;
    const cvs = canvasRef.current;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const W = cvs.width;
    const H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    // Mini teal-and-pink Office Cabin interior backdrop
    ctx.fillStyle = "#688294";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#D69BB8";
    ctx.fillRect(0, H * 0.56, W, 10);
    ctx.fillStyle = "#ECEFF1";
    ctx.fillRect(0, H * 0.78, W, H * 0.22);

    // Manager behind desk (right)
    ctx.fillStyle = "#4B3222";
    ctx.fillRect(W * 0.52, H * 0.68, W * 0.4, H * 0.22);
    ctx.fillStyle = "#93C5FD";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(W * 0.72, H * 0.68, 42, 36, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#D19B7A";
    ctx.beginPath();
    ctx.arc(W * 0.72, H * 0.42, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const mgrFace = drawFace(
      { eyes: "O", lid: 1.0, mouth: "line", brows: { ang: 0.04, height: 0.024 } },
      -0.1,
      0,
      0.95,
      "#D19B7A"
    );
    ctx.drawImage(mgrFace, W * 0.72 - 38, H * 0.42 - 38, 76, 76);

    // Hero asking for leave (left)
    ctx.fillStyle = "#C8232C";
    ctx.beginPath();
    ctx.ellipse(W * 0.28, H * 0.78, 44, 42, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D9A483";
    ctx.beginPath();
    ctx.arc(W * 0.28, H * 0.46, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const heroFace = drawFace(
      {
        eyes: "O",
        lid: 1.0,
        mouth: frame % 16 < 8 ? "o" : "line",
        mouthOpen: 0.35,
        brows: { ang: 0.14, height: 0.03 },
      },
      0.15,
      0,
      0.95,
      "#D9A483"
    );
    ctx.drawImage(heroFace, W * 0.28 - 40, H * 0.46 - 40, 80, 80);

    // Speech tag
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.fillRect(16, 14, 175, 36);
    ctx.strokeRect(16, 14, 175, 36);
    ctx.fillStyle = "#111111";
    ctx.font = "900 18px Arial, sans-serif";
    ctx.fillText("CHHUTTI CHAHIYE", 26, 38);
  }, [frame, visible]);

  if (!visible) return null;
  const pop = Math.min(1, (frame - (CUTS.S5_START + 12)) / 12);
  const floatY = Math.sin((frame - CUTS.S5_START) * 0.09) * 8;

  return (
    <div
      style={{
        position: "absolute",
        top: 150 + floatY,
        right: 48,
        transform: `scale(${pop})`,
        transformOrigin: "bottom left",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: 340,
          height: 230,
          borderRadius: 42,
          border: "6px solid #111111",
          backgroundColor: "#FFFFFF",
          overflow: "hidden",
          boxShadow: "0 16px 36px rgba(0,0,0,0.6)",
          padding: 8,
        }}
      >
        <canvas
          ref={canvasRef}
          width={324}
          height={214}
          style={{ width: "100%", height: "100%", borderRadius: 32, display: "block" }}
        />
      </div>
      {/* Trailing cloud thought bubbles */}
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 999,
          background: "#FFFFFF",
          border: "5px solid #111111",
          marginLeft: 32,
          marginTop: 8,
        }}
      />
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: 999,
          background: "#FFFFFF",
          border: "4px solid #111111",
          marginLeft: 12,
          marginTop: 6,
        }}
      />
    </div>
  );
};

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showS1 = frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  const isFlashback = frame >= CUTS.S2_START && frame < CUTS.S3_START;
  const split = isSplitFrame(frame);

  const showS4Badge = frame >= CUTS.S4_START + 24 && frame < CUTS.S5_START;
  const s4Pop = spring({
    frame: Math.max(0, frame - (CUTS.S4_START + 24)),
    fps,
    config: { damping: 11, stiffness: 185 },
  });

  const s6Vignette =
    frame >= CUTS.S6_START && frame < CUTS.S7_START
      ? interpolate(frame, [CUTS.S6_START, CUTS.S6_FREEZE, CUTS.S7_START], [0.22, 0.58, 0.65], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0.24;

  const showS9 = frame >= CUTS.S9_START + 8 && frame < CUTS.S10_START;
  const s9Pop = spring({
    frame: Math.max(0, frame - (CUTS.S9_START + 8)),
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  const showS10 = frame >= CUTS.S10_START + 12;
  const s10Pop = spring({
    frame: Math.max(0, frame - (CUTS.S10_START + 12)),
    fps,
    config: { damping: 13, stiffness: 170 },
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Warm flashback tint in Scene 2 */}
      {isFlashback && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, rgba(251,191,36,0.12), rgba(180,83,9,0.22))",
          }}
        />
      )}

      {/* Subtle / Scene 6 dramatic vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 88% 76% at 50% 48%, rgba(0,0,0,0) 58%, rgba(8,10,16,${s6Vignette}) 100%)`,
        }}
      />

      {/* Crisp white vertical divider line for Scene 3 & Scene 7 split-screens */}
      {split && (
        <div
          style={{
            position: "absolute",
            left: 537,
            top: 0,
            bottom: 0,
            width: 6,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 18px rgba(0,0,0,0.65)",
          }}
        />
      )}

      {/* Scene 1: Top Badge DAY 13 ⚠️ */}
      {showS1 && (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s1Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
              border: "4px solid #111111",
              borderRadius: 22,
              padding: "12px 34px",
              boxShadow: "0 12px 26px rgba(0,0,0,0.55)",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#111111",
                letterSpacing: 1.5,
              }}
            >
              DAY 13 ⚠️
            </span>
          </div>
        </div>
      )}

      {/* Scene 4: Animated Badge 🤝 PAKKA WADA */}
      {showS4Badge && (
        <div
          style={{
            position: "absolute",
            top: 130,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s4Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
              border: "4px solid #111111",
              borderRadius: 24,
              padding: "14px 36px",
              boxShadow: "0 14px 30px rgba(0,0,0,0.55)",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.5,
                textShadow: "0 3px 0 #111111",
              }}
            >
              🤝 PAKKA WADA
            </span>
          </div>
        </div>
      )}

      {/* Scene 5: Floating Thought Bubble */}
      <ThoughtBubbleScene frame={frame} />

      {/* Scene 9: Bold Animated Overlay DOUBLE VERIFY FIRST! ✅ */}
      {showS9 && (
        <div
          style={{
            position: "absolute",
            bottom: 240,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s9Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
              border: "5px solid #111111",
              borderRadius: 26,
              padding: "20px 34px",
              boxShadow: "0 16px 34px rgba(0,0,0,0.6)",
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.2,
                textShadow: "0 4px 0 #111111",
              }}
            >
              DOUBLE VERIFY FIRST! ✅
            </span>
          </div>
        </div>
      )}

      {/* Scene 10: Animated CTA Pills */}
      {showS10 && (
        <div
          style={{
            position: "absolute",
            bottom: 165,
            left: 48,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            transform: `scale(${s10Pop})`,
          }}
        >
          <div
            style={{
              background: "#F59E0B",
              border: "4px solid #111111",
              borderRadius: 999,
              padding: "12px 34px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
              fontFamily: "Arial Black, Impact, sans-serif",
              fontSize: 34,
              fontWeight: 900,
              color: "#111111",
            }}
          >
            COMMENT &quot;HAAN&quot;
          </div>
          <div
            style={{
              background: "#DC2626",
              border: "4px solid #111111",
              borderRadius: 999,
              padding: "12px 34px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
              fontFamily: "Arial Black, Impact, sans-serif",
              fontSize: 32,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 3px 0 #111111",
            }}
          >
            SHARE TO THAT DOST
          </div>
          <div
            style={{
              background: "#10B981",
              border: "4px solid #111111",
              borderRadius: 999,
              padding: "12px 34px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
              fontFamily: "Arial Black, Impact, sans-serif",
              fontSize: 32,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 3px 0 #111111",
            }}
          >
            FOLLOW FOR DAY 14
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
