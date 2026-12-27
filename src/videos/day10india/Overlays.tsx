// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") ZERO-BLUR HUD OVERLAYS
// STRICT RULES:
// - ZERO backdropFilter, ZERO backdrop-filter, ZERO CSS blur() anywhere.
// - ALL text, badges, progress bars, CTAs & tickers strictly inside [10%..90%] safe zone:
//     left: 108px, right: 108px, top: 192px, bottom: 192px (on 1080x1920 vertical canvas).
// - Frame 0 bright visual flash (zero dark fade-in!) to grab viewer attention immediately.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { TICKER_FOLLOWERS } from "./crowdLayout";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  BRAHMOS_LAUNCH_FRAME,
  INTERCEPT_END,
  JAI_HIND_FRAME,
  RAFALE_END,
  RAFALE_START,
  SCENE1_END,
  SCENE2_END,
  SCENE3_END,
  getActiveDay10Subtitle,
  getAgni5UnlockProgress,
} from "./timeline";

const INK = "#111111";

const cardStyle = (bg: string, border = INK, shadow = "#111111"): React.CSSProperties => ({
  backgroundColor: bg,
  border: `4px solid ${border}`,
  boxShadow: `6px 6px 0px ${shadow}`,
  borderRadius: 14,
});

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({ width = 44, height = 28 }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 60 40"
    style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}
  >
    <rect width="60" height="13.4" y="0" fill="#FF9933" />
    <rect width="60" height="13.4" y="13.3" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="26.6" fill="#138808" />
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="1.8" />
  </svg>
);

const YouTubeSvg: React.FC = () => (
  <svg width="42" height="30" viewBox="0 0 44 32" style={{ flexShrink: 0 }}>
    <rect x="2" y="2" width="40" height="28" rx="8" fill="#FF0000" stroke="#111111" strokeWidth="3" />
    <polygon points="18,10 18,22 29,16" fill="#FFFFFF" />
  </svg>
);

export const Day10Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const subtitle = getActiveDay10Subtitle(frame);
  const pulse = 1 + Math.sin(frame * 0.3) * 0.028;

  // Immediate bright Frame 0 visual flash (ZERO dark fade-in!)
  const frame0FlashOpacity = frame < 8 ? (1 - frame / 8) * 0.58 : 0;
  // Dramatic bass-drop flash on "AGNI-5!" (f=936)
  const bassFlashOpacity =
    frame >= AGNI5_BASSDROP_FRAME && frame < AGNI5_BASSDROP_FRAME + 7
      ? (1 - (frame - AGNI5_BASSDROP_FRAME) / 7) * 0.42
      : 0;
  // Tower impact flash
  const boomFlashOpacity =
    frame >= BRAHMOS_IMPACT_FRAME && frame < BRAHMOS_IMPACT_FRAME + 6
      ? (1 - (frame - BRAHMOS_IMPACT_FRAME) / 6) * 0.45
      : 0;

  const progress = getAgni5UnlockProgress(frame);
  const tickerShift = -((Math.max(0, frame - SCENE3_END) * 8) % 3600);

  const scene1Pop = frame < 14 ? spring2ndOrder(frame / 12 + 0.35) : 1;
  const bassPop = frame >= AGNI5_BASSDROP_FRAME ? spring2ndOrder((frame - AGNI5_BASSDROP_FRAME) / 10) : 1;
  const cta1Pop = frame >= 1156 && frame < 1254 ? spring2ndOrder((frame - 1156) / 10) : 1;
  const cta2Pop = frame >= 1254 && frame < JAI_HIND_FRAME ? spring2ndOrder((frame - 1254) / 10) : 1;
  const jaiPop = frame >= JAI_HIND_FRAME ? spring2ndOrder((frame - JAI_HIND_FRAME) / 10) : 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, 'Arial Black', sans-serif" }}>
      {/* Frame 0 bright visual flash / impact / bass-drop flash (zero fade-in darkness!) */}
      {(frame0FlashOpacity > 0.01 || bassFlashOpacity > 0.01 || boomFlashOpacity > 0.01) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: boomFlashOpacity > 0 ? "#FEF08A" : "#FFFFFF",
            opacity: Math.max(frame0FlashOpacity, bassFlashOpacity, boomFlashOpacity),
          }}
        />
      )}

      {/* Scene 1 Red Alert Flashing Border Frame */}
      {frame < SCENE1_END && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "12px solid #EF4444",
            boxSizing: "border-box",
            opacity: 0.45 + 0.4 * Math.sin(frame * 0.48),
          }}
        />
      )}

      {/* TOP HEADER — strictly inside 10%-90% safe zone (top: 192, left/right: 108) */}
      <div
        style={{
          position: "absolute",
          top: 192,
          left: 108,
          right: 108,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            ...cardStyle("#111111", "#FF9933", "#FF9933"),
          }}
        >
          <span style={{ color: "#FF9933", fontSize: 22, fontWeight: 900, letterSpacing: 1.4 }}>
            DAY 10
          </span>
          <span style={{ color: "#FFFFFF", fontSize: 19, fontWeight: 800, letterSpacing: 0.9 }}>
            INDIA KI FAUJ
          </span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            ...cardStyle(frame < SCENE1_END ? "#991B1B" : "#0F172A", "#FACC15"),
            color: "#FACC15",
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 1.0,
          }}
        >
          {frame < SCENE1_END ? "🚨 RED ALERT" : "1 TARIKH • LIVE"}
        </div>
      </div>

      {/* MAIN SCENE BADGES (y = 264px inside 10%-90% safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 264,
          left: 108,
          right: 108,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* SCENE 1: BORDER FACE-OFF & RED ALERT */}
        {frame < SCENE1_END && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${scene1Pop * pulse})`,
              ...cardStyle("#DC2626", "#FACC15"),
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            {frame < 160
              ? "🚨 20K INDIA VS PAK • CHINA • USA"
              : "⚠️ RED ALERT — S-400 RADAR LOCK!"}
          </div>
        )}

        {/* SCENE 2a: S-400 MID-AIR INTERCEPTION */}
        {frame >= SCENE1_END && frame < INTERCEPT_END && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulse})`,
              ...cardStyle("#075985", "#38BDF8"),
              color: "#E0F2FE",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={40} height={26} />
            <span>🛡️ S-400 INTERCEPTING JETS!</span>
          </div>
        )}

        {/* SCENE 2b: RAFALE COUNTER-ATTACK */}
        {frame >= RAFALE_START && frame < RAFALE_END && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulse})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#E0F2FE",
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={40} height={26} />
            <span>✈️ IAF RAFALE SCRAMBLED!</span>
          </div>
        )}

        {/* SCENE 2b: BRAHMOS LAUNCH & IMPACT */}
        {frame >= RAFALE_END && frame < SCENE2_END && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulse})`,
              ...cardStyle(
                frame >= BRAHMOS_IMPACT_FRAME ? "#B45309" : "#991B1B",
                "#FACC15"
              ),
              color: "#FFFFFF",
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            {frame >= BRAHMOS_IMPACT_FRAME
              ? "💥 ENEMY RADAR & PAD DESTROYED!"
              : frame >= BRAHMOS_LAUNCH_FRAME
              ? "🚀 BRAHMOS LAUNCHED — LOCK ON!"
              : "🔥 BRAHMOS BATTERY READY!"}
          </div>
        )}

        {/* SCENE 3: 1 TARIKH — LIVE WAR & AGNI-5 REVEAL */}
        {frame >= SCENE2_END && frame < SCENE3_END && (
          <>
            <div
              style={{
                padding: "12px 26px",
                transform: `scale(${pulse})`,
                ...cardStyle("#DC2626", "#FACC15"),
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.4,
                textAlign: "center",
              }}
            >
              🔴 1 TARIKH — LIVE WAR
            </div>
            {frame >= AGNI5_BASSDROP_FRAME - 6 && (
              <div
                style={{
                  padding: "12px 28px",
                  transform: `scale(${bassPop})`,
                  ...cardStyle("#0F172A", "#FACC15"),
                  color: "#FACC15",
                  fontSize: 38,
                  fontWeight: 900,
                  letterSpacing: 1.6,
                  textAlign: "center",
                }}
              >
                🔒 AGNI-5 — LOCKED (25K)
              </div>
            )}
          </>
        )}

        {/* SCENE 4: 20,000 -> 25,000 PROGRESS BAR + CTAs + JAI HIND */}
        {frame >= SCENE3_END && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            {/* Animated 20,000 -> 25,000 Progress Bar */}
            <div
              style={{
                width: "100%",
                padding: "12px 18px",
                ...cardStyle("#0F172A", "#FACC15"),
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                  fontSize: 22,
                  fontWeight: 900,
                  letterSpacing: 1.0,
                }}
              >
                <span style={{ color: "#FACC15" }}>AGNI-5 UNLOCK</span>
                <span style={{ color: "#FFFFFF" }}>
                  {progress.count.toLocaleString("en-US")} / 25,000
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 26,
                  backgroundColor: "#1E293B",
                  border: "3px solid #111111",
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(8, progress.pct)}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                  }}
                />
              </div>
            </div>

            {/* Latest followers ticker ribbon from followers_1.json */}
            {frame < 1156 && (
              <div
                style={{
                  width: "100%",
                  overflow: "hidden",
                  padding: "6px 0",
                  ...cardStyle("#0B1120", "#FF9933"),
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    whiteSpace: "nowrap",
                    transform: `translateX(${tickerShift}px)`,
                    paddingLeft: 14,
                  }}
                >
                  {[...TICKER_FOLLOWERS, ...TICKER_FOLLOWERS].map((u, idx) => (
                    <span
                      key={`${u}_${idx}`}
                      style={{
                        backgroundColor: "#1E293B",
                        border: "2.5px solid #FACC15",
                        borderRadius: 8,
                        padding: "3px 10px",
                        color: "#FEF08A",
                        fontFamily: "monospace",
                        fontSize: 18,
                        fontWeight: 900,
                      }}
                    >
                      @{u}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Synced CTA Card 1: FOLLOW -> UNLOCK AGNI-5 */}
            {frame >= 1156 && frame < 1254 && (
              <div
                style={{
                  padding: "12px 28px",
                  transform: `scale(${cta1Pop * pulse})`,
                  ...cardStyle("#FF9933", "#111111"),
                  color: "#111111",
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: 1.2,
                  textAlign: "center",
                }}
              >
                FOLLOW → UNLOCK AGNI-5
              </div>
            )}

            {/* Synced CTA Card 2: 1 TARIKH LIVE — YOUTUBE IN BIO (SUBSCRIBE) */}
            {frame >= 1254 && frame < JAI_HIND_FRAME && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 22px",
                  transform: `scale(${cta2Pop * pulse})`,
                  ...cardStyle("#FFFFFF", "#111111"),
                  color: "#111111",
                  fontSize: 27,
                  fontWeight: 900,
                  letterSpacing: 0.9,
                  textAlign: "center",
                }}
              >
                <YouTubeSvg />
                <span>1 TARIKH LIVE — YOUTUBE IN BIO (SUBSCRIBE)</span>
              </div>
            )}

            {/* Final Frame Hold: Bold JAI HIND! 🇮🇳 */}
            {frame >= JAI_HIND_FRAME && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 36px",
                  transform: `scale(${jaiPop * pulse})`,
                  ...cardStyle("#FF9933", "#111111", "#138808"),
                  color: "#111111",
                  fontSize: 52,
                  fontWeight: 900,
                  letterSpacing: 2.0,
                }}
              >
                <TirangaSvg width={56} height={36} />
                <span>JAI HIND!</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PERSISTENT SUBTLE BOTTOM TICKER inside safe zone (bottom: 298px) */}
      <div
        style={{
          position: "absolute",
          bottom: 298,
          left: 108,
          right: 108,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            padding: "7px 18px",
            ...cardStyle("#0F172A", "#22C55E"),
            color: "#E2E8F0",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 0.6,
            textAlign: "center",
          }}
        >
          Apna naam &amp; Jai Hind comment karo 🇮🇳
        </div>
      </div>

      {/* VOICEOVER SUBTITLES strictly inside [10%..90%] safe zone (bottom: 192px) */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 192,
            left: 108,
            right: 108,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "12px 22px",
              ...cardStyle(
                subtitle.emphasis === "alert"
                  ? "#DC2626"
                  : subtitle.emphasis === "gold"
                  ? "#FACC15"
                  : "#0F172A",
                subtitle.emphasis === "hero" ? "#FF9933" : "#111111"
              ),
              color: subtitle.emphasis === "gold" ? "#111111" : "#FFFFFF",
              fontSize: 26,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.24,
              letterSpacing: 0.4,
            }}
          >
            {subtitle.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
