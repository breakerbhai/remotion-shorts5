// Animated HUD & Callout Overlays for Day1IndiaKiFauj (1080x1920 vertical)
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CUTS, SQUAD_SPAWNS } from "./timeline";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene 1: Top Counter Badge 1,00,000 (Red)
  const showS1 = frame >= CUTS.S1_START && frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });

  // Scene 2: Counter Badge 1 (Saffron / White / Green)
  const showS2 = frame >= CUTS.S2_START && frame < CUTS.S2_END;
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 12, stiffness: 180 } });

  // Scene 4: Impact flash at frame 630
  const impactFlash =
    frame >= CUTS.S4_IMPACT && frame < CUTS.S4_IMPACT + 12
      ? interpolate(frame, [CUTS.S4_IMPACT, CUTS.S4_IMPACT + 12], [0.55, 0], { extrapolateRight: "clamp" })
      : 0;

  // Scene 5: Warm golden rim-light atmospheric overlay
  const s5Glow =
    frame >= CUTS.S5_START && frame < CUTS.S6_START
      ? interpolate(frame, [CUTS.S5_START, CUTS.S5_START + 25, CUTS.S6_START - 15, CUTS.S6_START], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Scene 6: Bold animated CTA "FOLLOW + COMMENT \"INDIA\""
  const showS6 = frame >= CUTS.S6_START + 10 && frame < CUTS.S7_START;
  const s6Pop = spring({
    frame: Math.max(0, frame - (CUTS.S6_START + 10)),
    fps,
    config: { damping: 11, stiffness: 190 },
  });
  const s6Pulse = 1 + Math.sin((frame - CUTS.S6_START) * 0.22) * 0.025;

  // Scene 7: Squad count incrementing badge
  const showS7 = frame >= CUTS.S7_START && frame < CUTS.S8_START;
  const spawnedCount = 1 + SQUAD_SPAWNS.filter((s) => frame >= s.spawnFrame).length;

  // Scene 8: Title card "DAY 2 TOMORROW 🔥" & "@indiakifauj"
  const showS8 = frame >= CUTS.S8_START + 18;
  const s8Opacity = showS8
    ? interpolate(frame, [CUTS.S8_START + 18, CUTS.S8_START + 42], [0, 1], { extrapolateRight: "clamp" })
    : 0;
  const s8Slide = showS8
    ? interpolate(frame, [CUTS.S8_START + 18, CUTS.S8_START + 42], [28, 0], { extrapolateRight: "clamp" })
    : 28;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 48%, rgba(0,0,0,0) 64%, rgba(12,10,8,0.28) 100%)",
        }}
      />

      {/* Scene 5 warm golden rim glow */}
      {s5Glow > 0 && (
        <AbsoluteFill
          style={{
            opacity: s5Glow,
            background:
              "radial-gradient(circle at 55% 44%, rgba(255,183,77,0.16) 0%, rgba(255,138,0,0.06) 52%, rgba(0,0,0,0) 80%)",
          }}
        />
      )}

      {/* Scene 4 impact flash */}
      {impactFlash > 0 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 60% 55%, #FFF8E1 0%, #FF8F00 45%, rgba(255,87,34,0) 90%)",
            opacity: impactFlash,
          }}
        />
      )}

      {/* Scene 1: Top Counter Badge 1,00,000 (Red) */}
      {showS1 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s1Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #DC2626 0%, #991B1B 100%)",
              border: "4px solid #111111",
              borderRadius: 24,
              padding: "16px 42px",
              boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 64,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 2,
                lineHeight: 1.05,
                textShadow: "0 4px 0 #111111",
              }}
            >
              1,00,000
            </span>
            <span
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 20,
                fontWeight: 800,
                color: "#FEE2E2",
                letterSpacing: 3,
                marginTop: 4,
              }}
            >
              ENEMY FORCES
            </span>
          </div>
        </div>
      )}

      {/* Scene 2: Counter Badge 1 (Saffron / White / Green) */}
      {showS2 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s2Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(180deg, #FF9933 0%, #FF9933 33%, #FFFFFF 33%, #FFFFFF 67%, #138808 67%, #138808 100%)",
              border: "4px solid #111111",
              borderRadius: 24,
              padding: "14px 52px",
              boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 72,
                fontWeight: 900,
                color: "#000080",
                lineHeight: 1,
                textShadow: "0 2px 0 rgba(255,255,255,0.85)",
              }}
            >
              1
            </span>
            <span
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 20,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 3,
                marginTop: 4,
                textShadow: "0 2px 4px #111111",
              }}
            >
              INDIA
            </span>
          </div>
        </div>
      )}

      {/* Scene 6: Center-bottom Bold Animated Callout FOLLOW + COMMENT "INDIA" */}
      {showS6 && (
        <div
          style={{
            position: "absolute",
            bottom: 240,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s6Pop * s6Pulse})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #FF9933 0%, #F59E0B 50%, #138808 100%)",
              border: "5px solid #111111",
              borderRadius: 28,
              padding: "22px 36px",
              boxShadow: "0 16px 36px rgba(0,0,0,0.65)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111, 0 0 18px rgba(0,0,0,0.45)",
              }}
            >
              FOLLOW + COMMENT &quot;INDIA&quot;
            </div>
          </div>
        </div>
      )}

      {/* Scene 7: Live Growing India Fauj Counter */}
      {showS7 && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(17, 17, 17, 0.85)",
              border: "3px solid #FF9933",
              borderRadius: 20,
              padding: "10px 30px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 22,
                fontWeight: 800,
                color: "#FF9933",
                letterSpacing: 2,
              }}
            >
              INDIA FAUJ
            </span>
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
              }}
            >
              {spawnedCount}
            </span>
          </div>
        </div>
      )}

      {/* Scene 8: Clean Title Card "DAY 2 TOMORROW 🔥" & "@indiakifauj" */}
      {showS8 && (
        <div
          style={{
            position: "absolute",
            top: 150,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: s8Opacity,
            transform: `translateY(${s8Slide}px)`,
          }}
        >
          <div
            style={{
              background: "rgba(17, 17, 17, 0.86)",
              border: "4px solid #FF9933",
              borderRadius: 28,
              padding: "24px 44px",
              boxShadow: "0 18px 40px rgba(0,0,0,0.65)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 54,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 2,
                textShadow: "0 4px 0 #111111",
              }}
            >
              DAY 2 TOMORROW 🔥
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 32,
                fontWeight: 900,
                color: "#FF9933",
                letterSpacing: 2,
                marginTop: 10,
              }}
            >
              @indiakifauj
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
