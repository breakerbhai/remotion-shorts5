// COMPACT, NON-BLOCKING HUD OVERLAYS FOR 3D NEW YEAR LIVE PROMO
// Strictly <= 25% screen area — top/bottom compact pills only so 3D heroes, tanks, jets & weapons dominate every frame!

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  COLORS,
  MISSILE_IMPACT_F,
  S1_END,
  S1_SWAP,
  S2_END,
  S3_END,
  S4_END,
  S5_END,
  S5_FINALE,
  clamp,
  easeOutCubic,
  lerp,
  popIn,
} from "./constants";

const pillBase: React.CSSProperties = {
  backgroundColor: "rgba(10, 16, 28, 0.84)",
  borderRadius: 20,
  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.42)",
};

export const PromoOverlays: React.FC = () => {
  const frame = useCurrentFrame();

  // Crisp brief orange-white pop flash on enemy tank blast impact (~f120)
  const swapAge = frame - MISSILE_IMPACT_F;
  const swapFlash = swapAge >= 0 && swapAge < 6 ? (1 - swapAge / 6) * 0.28 : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Arial Black, Helvetica Neue, Arial, sans-serif" }}>
      {swapFlash > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff3c4", opacity: swapFlash }} />
      )}

      {/* Minimal top Tricolor framing hairline */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: COLORS.saffron }} />
        <div style={{ flex: 1, backgroundColor: COLORS.white }} />
        <div style={{ flex: 1, backgroundColor: COLORS.green }} />
      </div>

      {/* Compact Top Pill Zone (y: 120–260 — leaves center 75%+ completely open for 3D scene!) */}
      <div
        style={{
          position: "absolute",
          top: 128,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {/* Scene 1: Small crisp New Year banner at top */}
        {frame < S1_END && (() => {
          const anim = popIn(frame, frame < S1_SWAP ? 0 : S1_SWAP, 12);
          return (
            <div
              style={{
                ...pillBase,
                opacity: anim.opacity,
                transform: `scale(${anim.scale})`,
                padding: "16px 34px",
                border: `4px solid ${frame < S1_SWAP ? COLORS.gold : COLORS.saffron}`,
                textAlign: "center",
              }}
            >
              {frame < S1_SWAP ? (
                <div style={{ color: COLORS.gold, fontSize: 44, fontWeight: 900, letterSpacing: 2 }}>
                  HAPPY NEW YEAR 2027
                </div>
              ) : (
                <div style={{ color: COLORS.white, fontSize: 44, fontWeight: 900, letterSpacing: 2 }}>
                  MITHAI NAHI, <span style={{ color: COLORS.gold }}>BAAROOD! 🔥</span>
                </div>
              )}
            </div>
          );
        })()}

        {/* Scene 2: Small crisp LIVE premiere pill at top */}
        {frame >= S1_END && frame < S2_END && (() => {
          const anim = popIn(frame, S1_END, 12);
          const pulse = 1 + 0.05 * Math.sin(frame * 0.25);
          return (
            <div
              style={{
                ...pillBase,
                opacity: anim.opacity,
                transform: `scale(${anim.scale})`,
                padding: "14px 30px",
                border: `4px solid ${COLORS.gold}`,
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <div
                style={{
                  transform: `scale(${pulse})`,
                  padding: "6px 16px",
                  borderRadius: 999,
                  backgroundColor: COLORS.red,
                  color: COLORS.white,
                  fontSize: 26,
                  fontWeight: 900,
                  letterSpacing: 1.5,
                }}
              >
                ● LIVE
              </div>
              <div style={{ color: COLORS.white, fontSize: 30, fontWeight: 900, letterSpacing: 1.1 }}>
                AAJ 1 JAN | 2:00 PM — <span style={{ color: COLORS.gold }}>DAY 13</span>
              </div>
            </div>
          );
        })()}

        {/* Subtle compact series badge on Scenes 3-5 */}
        {frame >= S2_END && (
          <div
            style={{
              ...pillBase,
              padding: "10px 26px",
              borderRadius: 999,
              border: `3px solid ${COLORS.gold}`,
              color: COLORS.white,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            <span style={{ color: COLORS.saffron }}>INDIA KI FAUJ</span> · DAY 13 LIVE
          </div>
        )}
      </div>

      {/* Compact Bottom-Third Pill / Card Zone (strictly <= 18% height — zero hero blocking!) */}
      <div
        style={{
          position: "absolute",
          bottom: 132,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* Scene 1 concise bottom kicker */}
        {frame < S1_END && (
          <div
            style={{
              ...pillBase,
              padding: "12px 28px",
              borderRadius: 999,
              border: `3px solid ${COLORS.cyan}`,
              color: COLORS.cyan,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {frame < S1_SWAP ? "✨ WELCOME, DIGITAL JAWAN! ✨" : "AAJ 2:00 PM — MEGA BATTLE LIVE!"}
          </div>
        )}

        {/* Scene 2 concise bottom title strip */}
        {frame >= S1_END && frame < S2_END && (
          <div
            style={{
              ...pillBase,
              padding: "14px 32px",
              borderRadius: 999,
              border: `3.5px solid ${COLORS.cyan}`,
              color: COLORS.white,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            <span style={{ color: COLORS.gold }}>DAY 13 MEGA BATTLE</span> · AGNI-5 &amp; RAFALE
          </div>
        )}

        {/* Scene 3 compact IG + KALI-5000 90% Progress Card */}
        {frame >= S2_END && frame < S3_END && (() => {
          const local = frame - S2_END;
          const anim = popIn(frame, S2_END, 12);
          const igCount = Math.round(lerp(24000, 36000, easeOutCubic(clamp(local / 52, 0, 1))));
          const barPct = lerp(0, 90, easeOutCubic(clamp((local - 18) / 70, 0, 1)));
          return (
            <div
              style={{
                ...pillBase,
                width: "100%",
                opacity: anim.opacity,
                transform: `scale(${anim.scale})`,
                padding: "20px 28px",
                border: `4px solid ${COLORS.cyan}`,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: COLORS.gold, fontSize: 32, fontWeight: 900 }}>
                  IG: {igCount.toLocaleString("en-US")}+ 🎉
                </span>
                <span style={{ color: COLORS.cyan, fontSize: 26, fontWeight: 900 }}>
                  TARGET: 40,000
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 36,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.18)",
                  border: `2.5px solid ${COLORS.white}`,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${barPct.toFixed(1)}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${COLORS.saffron} 0%, ${COLORS.gold} 55%, ${COLORS.cyan} 100%)`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: COLORS.ink,
                    fontSize: 22,
                    fontWeight: 900,
                    letterSpacing: 1.2,
                  }}
                >
                  KALI-5000 UNLOCK — BAS 4,000 AUR! ({Math.round(barPct)}%)
                </div>
              </div>
            </div>
          );
        })()}

        {/* Scene 4 compact YouTube 215+ & Next Series Card */}
        {frame >= S3_END && frame < S4_END && (() => {
          const local = frame - S3_END;
          const anim = popIn(frame, S3_END, 12);
          const ytCount = Math.round(lerp(120, 215, easeOutCubic(clamp(local / 55, 0, 1))));
          return (
            <div
              style={{
                ...pillBase,
                opacity: anim.opacity,
                transform: `scale(${anim.scale})`,
                padding: "20px 32px",
                border: `4px solid ${COLORS.gold}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div style={{ color: COLORS.gold, fontSize: 36, fontWeight: 900, letterSpacing: 1.5 }}>
                <span style={{ color: COLORS.red }}>▶</span> YOUTUBE: {ytCount}+ SUBS 🚀
              </div>
              <div style={{ color: COLORS.cyan, fontSize: 24, fontWeight: 900, letterSpacing: 1.2 }}>
                NEXT: BORDER DOCUMENTARY SERIES
              </div>
            </div>
          );
        })()}

        {/* Scene 5 compact CTA pill -> JAI HIND! */}
        {frame >= S4_END && frame < S5_END && (() => {
          const isFinale = frame >= S5_FINALE;
          const anim = popIn(frame, isFinale ? S5_FINALE : S4_END, 12);
          const pulse = 1 + 0.035 * Math.sin(frame * 0.25);
          return (
            <div
              style={{
                ...pillBase,
                opacity: anim.opacity,
                transform: `scale(${anim.scale * pulse})`,
                padding: isFinale ? "22px 44px" : "18px 34px",
                borderRadius: 999,
                border: `4.5px solid ${isFinale ? COLORS.gold : COLORS.red}`,
                backgroundColor: isFinale ? "rgba(10, 16, 28, 0.88)" : "rgba(185, 28, 28, 0.90)",
                textAlign: "center",
              }}
            >
              {isFinale ? (
                <div style={{ color: COLORS.gold, fontSize: 54, fontWeight: 900, letterSpacing: 3 }}>
                  JAI HIND 🇮🇳
                </div>
              ) : (
                <div style={{ color: COLORS.white, fontSize: 30, fontWeight: 900, letterSpacing: 1.3 }}>
                  SUBSCRIBE · 🔔 BELL ON · <span style={{ color: COLORS.gold }}>AAJ 2:00 PM LIVE</span>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </AbsoluteFill>
  );
};
