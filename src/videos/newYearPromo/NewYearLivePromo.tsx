// NEW YEAR 2027 LIVE PROMO — 33.0s / 990 FRAMES @ 30fps (1080x1920 Vertical)
// Bright celebratory golden/cyan/Tricolor motion-graphics promo synced to public/audio/new_year_live_promo_2027.mp3.

import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  COLORS,
  NEW_YEAR_PROMO_FPS,
  NEW_YEAR_PROMO_FRAMES,
  NEW_YEAR_PROMO_HEIGHT,
  NEW_YEAR_PROMO_WIDTH,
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
import { BackgroundFX } from "./BackgroundFX";
import {
  BattlePreviewSilhouettes,
  InstagramIconSVG,
  KaliIconSVG,
  RingingBellSVG,
  WavingIndianFlagSVG,
  YouTubeBadgeSVG,
} from "./SceneGraphics";

export {
  NEW_YEAR_PROMO_WIDTH,
  NEW_YEAR_PROMO_HEIGHT,
  NEW_YEAR_PROMO_FPS,
  NEW_YEAR_PROMO_FRAMES,
};

const cardBase: React.CSSProperties = {
  backgroundColor: "rgba(15, 23, 42, 0.80)",
  borderRadius: 34,
  boxShadow: "0 18px 46px rgba(15, 23, 42, 0.42)",
  position: "relative",
  overflow: "hidden",
};

const ShineSweep: React.FC<{ progress: number }> = ({ progress }) => {
  const x = lerp(-360, 1200, progress);
  return (
    <div
      style={{
        position: "absolute",
        top: -80,
        bottom: -80,
        left: x,
        width: 150,
        transform: "skewX(-22deg)",
        background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.42) 50%, transparent 100%)",
        pointerEvents: "none",
      }}
    />
  );
};

export const NewYearLivePromo: React.FC = () => {
  const frame = useCurrentFrame();

  // Brief celebratory impact flash & shake when Scene 1 flips into "MITHAI NAHI, BAAROOD!"
  const swapAge = frame - S1_SWAP;
  const swapFlash = swapAge >= 0 && swapAge < 9 ? (1 - swapAge / 9) * 0.65 : 0;
  const shakeX = swapAge >= 0 && swapAge < 12 ? Math.sin(frame * 3.8) * 14 * (1 - swapAge / 12) : 0;
  const shakeY = swapAge >= 0 && swapAge < 12 ? Math.cos(frame * 4.5) * 10 * (1 - swapAge / 12) : 0;

  // Compact bottom Hinglish voiceover caption (kept clean & hidden during final Jai Hind card!)
  let caption = "";
  if (frame < S1_SWAP) caption = "HAPPY NEW YEAR 2027 DOSTON! 🎉";
  else if (frame < S1_END) caption = "SHURUAT MITHAI SE NAHI, BAAROOD SE HOGI! 🔥";
  else if (frame < S2_END) caption = "AAJ 1 JANUARY · 2:00 PM LIVE — DAY 13 MEGA BATTLE!";
  else if (frame < S3_END) caption = "INSTAGRAM 36K+ · KALI-5000 KE LIYE 4,000 AUR!";
  else if (frame < S4_END) caption = "LIVE VIDEO READY · YOUTUBE 215+ SUBSCRIBERS! 🚀";
  else if (frame < S5_FINALE) caption = "SUBSCRIBE + BELL ON · MILTE HAIN 2:00 PM LIVE!";

  return (
    <AbsoluteFill
      style={{
        fontFamily: "Arial Black, Helvetica Neue, Arial, sans-serif",
        overflow: "hidden",
        transform: `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px)`,
      }}
    >
      <BackgroundFX frame={frame} />

      {/* Top compact series identity bar */}
      <div
        style={{
          position: "absolute",
          top: 90,
          left: 68,
          right: 68,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        <div
          style={{
            padding: "12px 26px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.78)",
            border: `3.5px solid ${COLORS.gold}`,
            color: COLORS.white,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          <span style={{ color: COLORS.saffron }}>INDIA KI FAUJ</span> · 2027
        </div>
        <div
          style={{
            padding: "12px 24px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.78)",
            border: `3.5px solid ${COLORS.cyan}`,
            color: COLORS.cyan,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          DAY 13 LIVE
        </div>
      </div>

      {/* ================================================================ */}
      {/* SCENE 1 (f0–f150 / 00:00–00:05): Happy New Year 2027 -> Baarood! */}
      {/* ================================================================ */}
      {frame < S1_END && (() => {
        const flagIn = popIn(frame, 0, 18);
        const hnyIn = popIn(frame, 4, 16);
        const yearIn = popIn(frame, 14, 16);
        const baaroodIn = popIn(frame, S1_SWAP, 12);
        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            {/* Waving glowing Indian Flag in upper background */}
            <div
              style={{
                position: "absolute",
                top: 230,
                left: 290,
                opacity: flagIn.opacity,
                transform: `scale(${flagIn.scale}) translateY(${flagIn.y}px)`,
              }}
            >
              <WavingIndianFlagSVG frame={frame} width={520} height={310} />
            </div>

            {frame < S1_SWAP ? (
              <div style={{ marginTop: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
                <div
                  style={{
                    opacity: hnyIn.opacity,
                    transform: `scale(${hnyIn.scale}) translateY(${hnyIn.y}px)`,
                    padding: "14px 36px",
                    borderRadius: 24,
                    backgroundColor: "rgba(15, 23, 42, 0.68)",
                    border: `4px solid ${COLORS.gold}`,
                    color: COLORS.white,
                    fontSize: 66,
                    fontWeight: 900,
                    letterSpacing: 2.5,
                    textAlign: "center",
                    textShadow: "0 6px 24px rgba(255,215,0,0.65)",
                  }}
                >
                  HAPPY NEW YEAR
                </div>
                <div
                  style={{
                    opacity: yearIn.opacity,
                    transform: `scale(${yearIn.scale * (1 + 0.03 * Math.sin(frame * 0.2))}) translateY(${yearIn.y}px)`,
                    fontSize: 235,
                    lineHeight: 0.96,
                    fontWeight: 900,
                    color: COLORS.gold,
                    letterSpacing: 6,
                    WebkitTextStroke: "8px #78350f",
                    textShadow: "0 16px 48px rgba(255,153,0,0.85)",
                  }}
                >
                  2027
                </div>
                <div
                  style={{
                    opacity: clamp((frame - 26) / 14, 0, 1),
                    marginTop: 12,
                    padding: "14px 34px",
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${COLORS.saffron}, ${COLORS.white}, ${COLORS.green})`,
                    color: COLORS.ink,
                    fontSize: 34,
                    fontWeight: 900,
                    letterSpacing: 1.5,
                  }}
                >
                  ✨ WELCOME, DIGITAL JAWAN! ✨
                </div>
              </div>
            ) : (
              <div
                style={{
                  marginTop: 220,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  opacity: baaroodIn.opacity,
                  transform: `scale(${baaroodIn.scale}) translateY(${baaroodIn.y}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 82,
                    fontWeight: 900,
                    color: COLORS.white,
                    letterSpacing: 3,
                    textAlign: "center",
                    WebkitTextStroke: "4px #0f172a",
                    textShadow: "0 8px 26px rgba(0,0,0,0.5)",
                  }}
                >
                  MITHAI NAHI,
                </div>
                <div
                  style={{
                    padding: "24px 54px",
                    borderRadius: 34,
                    background: "linear-gradient(135deg, #ff5500 0%, #ff9900 50%, #ffd700 100%)",
                    border: `6px solid ${COLORS.white}`,
                    boxShadow: "0 0 60px rgba(255,153,0,0.85)",
                    color: COLORS.ink,
                    fontSize: 108,
                    fontWeight: 900,
                    letterSpacing: 3,
                    textAlign: "center",
                  }}
                >
                  BAAROOD! 🔥
                </div>
              </div>
            )}
          </AbsoluteFill>
        );
      })()}

      {/* ================================================================ */}
      {/* SCENE 2 (f150–f330 / 00:05–00:11): Aaj 1 Jan | 2:00 PM LIVE      */}
      {/* ================================================================ */}
      {frame >= S1_END && frame < S2_END && (() => {
        const local = frame - S1_END;
        const p = clamp(local / (S2_END - S1_END), 0, 1);
        const liveIn = popIn(frame, S1_END, 14);
        const timeIn = popIn(frame, S1_END + 14, 14);
        const titleIn = popIn(frame, S1_END + 28, 16);
        const livePulse = 1 + 0.08 * Math.sin(local * 0.28);
        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <BattlePreviewSilhouettes progress={p} />

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 38, zIndex: 5, padding: "0 68px" }}>
              {/* Glowing Pulsing LIVE Badge */}
              <div
                style={{
                  position: "relative",
                  opacity: liveIn.opacity,
                  transform: `scale(${liveIn.scale * livePulse})`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: -24 - (local % 24) * 1.4,
                    borderRadius: 999,
                    border: `5px solid ${COLORS.gold}`,
                    opacity: Math.max(0, 1 - (local % 24) / 24) * 0.85,
                  }}
                />
                <div
                  style={{
                    padding: "22px 68px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #dc2626 0%, #ef4444 60%, #ff9900 100%)",
                    border: `6px solid ${COLORS.gold}`,
                    boxShadow: "0 0 54px rgba(239,68,68,0.85)",
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                  }}
                >
                  <div style={{ width: 34, height: 34, borderRadius: "50%", backgroundColor: COLORS.white }} />
                  <span style={{ color: COLORS.white, fontSize: 92, fontWeight: 900, letterSpacing: 6 }}>LIVE</span>
                </div>
              </div>

              {/* Date / Time Card */}
              <div
                style={{
                  ...cardBase,
                  opacity: timeIn.opacity,
                  transform: `scale(${timeIn.scale}) translateY(${timeIn.y}px)`,
                  padding: "24px 48px",
                  border: `5px solid ${COLORS.cyan}`,
                  color: COLORS.cyan,
                  fontSize: 48,
                  fontWeight: 900,
                  letterSpacing: 2,
                  textAlign: "center",
                }}
              >
                AAJ 1 JANUARY | 2:00 PM LIVE
                <ShineSweep progress={(local % 90) / 90} />
              </div>

              {/* Day 13 Mega Battle Title Card */}
              <div
                style={{
                  ...cardBase,
                  opacity: titleIn.opacity,
                  transform: `scale(${titleIn.scale}) translateY(${titleIn.y}px)`,
                  padding: "40px 58px",
                  border: `6px solid ${COLORS.gold}`,
                  backgroundColor: "rgba(15, 23, 42, 0.86)",
                  textAlign: "center",
                }}
              >
                <div style={{ color: COLORS.saffron, fontSize: 36, fontWeight: 900, letterSpacing: 4, marginBottom: 10 }}>
                  SPECIAL NEW YEAR PREMIERE
                </div>
                <div style={{ color: COLORS.gold, fontSize: 84, lineHeight: 1.05, fontWeight: 900, letterSpacing: 2 }}>
                  DAY 13
                  <br />
                  <span style={{ color: COLORS.white, fontSize: 74 }}>MEGA BATTLE</span>
                </div>
                <div style={{ marginTop: 18, color: COLORS.cyan, fontSize: 32, fontWeight: 800, letterSpacing: 2 }}>
                  AGNI-5 · S-400 · KALI-5000
                </div>
                <ShineSweep progress={((local + 40) % 100) / 100} />
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ================================================================ */}
      {/* SCENE 3 (f330–f540 / 00:11–00:18): IG 36K+ & KALI-5000 90% Bar   */}
      {/* ================================================================ */}
      {frame >= S2_END && frame < S3_END && (() => {
        const local = frame - S2_END;
        const igIn = popIn(frame, S2_END, 15);
        const kaliIn = popIn(frame, S2_END + 30, 16);
        const igCount = Math.round(lerp(18000, 36000, easeOutCubic(clamp(local / 60, 0, 1))));
        const barPct = lerp(0, 90, easeOutCubic(clamp((local - 32) / 80, 0, 1)));
        const remain = Math.max(4000, Math.round(lerp(40000, 4000, easeOutCubic(clamp((local - 32) / 80, 0, 1)))));
        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 68px", gap: 48 }}>
            {/* Instagram 36,000+ Counter Card */}
            <div
              style={{
                ...cardBase,
                width: "100%",
                opacity: igIn.opacity,
                transform: `scale(${igIn.scale}) translateY(${igIn.y}px)`,
                padding: "46px 46px",
                border: `6px solid ${COLORS.gold}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <InstagramIconSVG size={84} />
                <div style={{ color: COLORS.white, fontSize: 44, fontWeight: 900, letterSpacing: 2 }}>
                  INSTAGRAM
                </div>
              </div>
              <div style={{ color: COLORS.gold, fontSize: 112, fontWeight: 900, letterSpacing: 2, lineHeight: 1 }}>
                {igCount.toLocaleString("en-US")}+
              </div>
              <div style={{ color: "#86efac", fontSize: 40, fontWeight: 900, letterSpacing: 2 }}>
                FOLLOWERS 🎉
              </div>
              <ShineSweep progress={(local % 78) / 78} />
            </div>

            {/* KALI-5000 Progress Bar Card (fills to 90%!) */}
            <div
              style={{
                ...cardBase,
                width: "100%",
                opacity: kaliIn.opacity,
                transform: `scale(${kaliIn.scale}) translateY(${kaliIn.y}px)`,
                padding: "46px 46px",
                border: `6px solid ${COLORS.cyan}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 24,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <KaliIconSVG frame={frame} size={118} />
                <div>
                  <div style={{ color: COLORS.cyan, fontSize: 46, fontWeight: 900, letterSpacing: 1.5 }}>
                    KALI-5000 UNLOCK
                  </div>
                  <div style={{ color: COLORS.white, fontSize: 56, fontWeight: 900 }}>
                    TARGET: <span style={{ color: COLORS.gold }}>40,000</span>
                  </div>
                </div>
              </div>

              {/* Crisp Animated Progress Bar */}
              <div
                style={{
                  width: "100%",
                  height: 62,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.16)",
                  border: `4px solid ${COLORS.white}`,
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
                    fontSize: 34,
                    fontWeight: 900,
                    letterSpacing: 2,
                  }}
                >
                  {Math.round(barPct)}% COMPLETE
                </div>
              </div>

              <div
                style={{
                  padding: "14px 40px",
                  borderRadius: 999,
                  backgroundColor: COLORS.gold,
                  color: COLORS.ink,
                  fontSize: 42,
                  fontWeight: 900,
                  letterSpacing: 1.5,
                }}
              >
                {local > 105 ? "BAS 4,000 TO GO! ⚡" : `${remain.toLocaleString("en-US")} TO GO!`}
              </div>
              <ShineSweep progress={((local + 35) % 90) / 90} />
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ================================================================ */}
      {/* SCENE 4 (f540–f750 / 00:18–00:25): Live Ready + YT 215+ Subs     */}
      {/* ================================================================ */}
      {frame >= S3_END && frame < S4_END && (() => {
        const local = frame - S3_END;
        const cardIn = popIn(frame, S3_END, 15);
        const calloutIn = popIn(frame, S3_END + 42, 16);
        const ytCount = Math.round(lerp(0, 215, easeOutCubic(clamp((local - 10) / 68, 0, 1))));
        const bob = Math.sin(local * 0.14) * 8;
        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 68px", gap: 44 }}>
            {/* Split Celebratory Hero Card */}
            <div
              style={{
                ...cardBase,
                width: "100%",
                opacity: cardIn.opacity,
                transform: `scale(${cardIn.scale}) translateY(${cardIn.y}px)`,
                border: `6px solid ${COLORS.gold}`,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Top Half: LIVE VIDEO READY */}
              <div
                style={{
                  padding: "32px 42px",
                  background: `linear-gradient(90deg, ${COLORS.green} 0%, #16a34a 60%, #0ea5e9 100%)`,
                  borderBottom: `4px solid ${COLORS.white}`,
                  textAlign: "center",
                }}
              >
                <div style={{ color: COLORS.white, fontSize: 52, fontWeight: 900, letterSpacing: 2 }}>
                  LIVE VIDEO READY ✅
                </div>
                <div style={{ color: "#fef08a", fontSize: 28, fontWeight: 800, letterSpacing: 1.5, marginTop: 6 }}>
                  1080×1920 · 30FPS · FULL BATTLE
                </div>
              </div>

              {/* Bottom Half: YouTube 215+ Subscribers */}
              <div
                style={{
                  padding: "56px 46px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 24,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                  <YouTubeBadgeSVG width={132} height={94} />
                  <div style={{ color: COLORS.white, fontSize: 52, fontWeight: 900, letterSpacing: 2 }}>
                    YOUTUBE
                  </div>
                </div>
                <div style={{ color: COLORS.gold, fontSize: 138, lineHeight: 0.96, fontWeight: 900, letterSpacing: 2 }}>
                  {ytCount}+
                </div>
                <div style={{ color: COLORS.cyan, fontSize: 48, fontWeight: 900, letterSpacing: 2 }}>
                  SUBSCRIBERS 🚀
                </div>
              </div>
              <ShineSweep progress={(local % 86) / 86} />
            </div>

            {/* Clean floating callout pill */}
            <div
              style={{
                opacity: calloutIn.opacity,
                transform: `scale(${calloutIn.scale}) translateY(${calloutIn.y + bob}px)`,
                padding: "22px 40px",
                borderRadius: 999,
                backgroundColor: "rgba(15, 23, 42, 0.88)",
                border: `4.5px solid ${COLORS.cyan}`,
                color: COLORS.white,
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: 1.2,
                textAlign: "center",
                boxShadow: "0 12px 32px rgba(0,229,255,0.35)",
              }}
            >
              <span style={{ color: COLORS.gold }}>NEXT:</span> BORDER DOCUMENTARY CARTOON SERIES
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ================================================================ */}
      {/* SCENE 5 (f750–f990 / 00:25–00:33): Subscribe + Bell -> Jai Hind! */}
      {/* ================================================================ */}
      {frame >= S4_END && frame < S5_END && (() => {
        const local = frame - S4_END;
        const subIn = popIn(frame, S4_END, 14);
        const liveIn = popIn(frame, S4_END + 22, 14);
        const finaleIn = popIn(frame, S5_FINALE, 14);
        const subPulse = 1 + 0.06 * Math.sin(local * 0.28);

        if (frame < S5_FINALE) {
          return (
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 68px", gap: 46 }}>
              {/* Animated SUBSCRIBE Button + Ringing Bell */}
              <div
                style={{
                  opacity: subIn.opacity,
                  transform: `scale(${subIn.scale * subPulse}) translateY(${subIn.y}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 30,
                  padding: "30px 56px",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #dc2626 0%, #ef4444 55%, #ff6b00 100%)",
                  border: `7px solid ${COLORS.white}`,
                  boxShadow: "0 0 60px rgba(239,68,68,0.85)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <span style={{ color: COLORS.white, fontSize: 72, fontWeight: 900, letterSpacing: 3 }}>
                  SUBSCRIBE
                </span>
                <RingingBellSVG frame={frame} size={110} />
                <ShineSweep progress={(local % 60) / 60} />
              </div>

              <div
                style={{
                  ...cardBase,
                  width: "100%",
                  opacity: liveIn.opacity,
                  transform: `scale(${liveIn.scale}) translateY(${liveIn.y}px)`,
                  padding: "44px 42px",
                  border: `6px solid ${COLORS.gold}`,
                  textAlign: "center",
                }}
              >
                <div style={{ color: COLORS.cyan, fontSize: 40, fontWeight: 900, letterSpacing: 2, marginBottom: 14 }}>
                  🔔 BELL ICON ON KARO!
                </div>
                <div style={{ color: COLORS.gold, fontSize: 64, fontWeight: 900, lineHeight: 1.15 }}>
                  AAJ 2:00 PM
                  <br />
                  <span style={{ color: COLORS.white }}>YOUTUBE LIVE</span>
                </div>
              </div>
            </AbsoluteFill>
          );
        }

        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 68px", gap: 40 }}>
            <div style={{ opacity: finaleIn.opacity, transform: `scale(${finaleIn.scale})` }}>
              <WavingIndianFlagSVG frame={frame} width={440} height={260} />
            </div>
            <div
              style={{
                ...cardBase,
                width: "100%",
                opacity: finaleIn.opacity,
                transform: `scale(${finaleIn.scale}) translateY(${finaleIn.y}px)`,
                padding: "56px 46px",
                border: `7px solid ${COLORS.gold}`,
                backgroundColor: "rgba(15, 23, 42, 0.88)",
                textAlign: "center",
                boxShadow: "0 0 70px rgba(255,215,0,0.65)",
              }}
            >
              <div style={{ color: COLORS.cyan, fontSize: 42, fontWeight: 900, letterSpacing: 3, marginBottom: 16 }}>
                COMMENT:
              </div>
              <div style={{ color: COLORS.gold, fontSize: 108, lineHeight: 1.02, fontWeight: 900, letterSpacing: 3 }}>
                JAI HIND 🇮🇳
              </div>
              <div
                style={{
                  marginTop: 32,
                  display: "inline-block",
                  padding: "14px 36px",
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${COLORS.saffron}, ${COLORS.white}, ${COLORS.green})`,
                  color: COLORS.ink,
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: 1.6,
                }}
              >
                AAJ 2:00 PM · YOUTUBE LIVE
              </div>
              <ShineSweep progress={((frame - S5_FINALE) % 70) / 70} />
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* Clean bottom subtitle pill (hidden on final Jai Hind closing card for zero clutter) */}
      {caption && (
        <div
          style={{
            position: "absolute",
            bottom: 118,
            left: 68,
            right: 68,
            display: "flex",
            justifyContent: "center",
            zIndex: 10,
          }}
        >
          <div
            style={{
              padding: "16px 34px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.86)",
              border: `3.5px solid ${COLORS.gold}`,
              color: COLORS.white,
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1,
              textAlign: "center",
            }}
          >
            {caption}
          </div>
        </div>
      )}

      {/* Celebratory golden flash pop on Scene 1 swap */}
      {swapFlash > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff8d6", opacity: swapFlash, pointerEvents: "none" }} />
      )}

      <Audio src={staticFile("audio/new_year_live_promo_2027.mp3")} volume={1.0} />
    </AbsoluteFill>
  );
};
