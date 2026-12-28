// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// ZERO-BLUR HUD OVERLAYS strictly inside [10%..90%] vertical safe zone (left/right: 108px, top/bottom: 192px).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import {
  ASIF_STRIKE_1,
  ASIF_STRIKE_2,
  BEAT1_END,
  BEAT2_END,
  BEAT3_END,
  BEAT4_END,
  BEAT5_END,
  BEAT6_END,
  BEAT7_END,
  BEAT8_END,
  CTA_SHARE_FRAME,
  CTA_YT_FRAME,
  JAI_HIND_FRAME,
  RUSSIA_MSG_FRAME,
  RUSSIA_ROLL_START,
  S400_FLASHBACK_START,
  getActiveDay11Subtitle,
  getS400KillCount,
} from "./timeline";

const INK = "#111111";

const cardStyle = (bg: string, border = INK, shadow = "#111111"): React.CSSProperties => ({
  backgroundColor: bg,
  border: `4px solid ${border}`,
  boxShadow: `6px 6px 0px ${shadow}`,
  borderRadius: 14,
});

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({ width = 44, height = 28 }) => (
  <svg width={width} height={height} viewBox="0 0 60 40" style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}>
    <rect width="60" height="13.4" y="0" fill="#FF9933" />
    <rect width="60" height="13.4" y="13.3" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="26.6" fill="#138808" />
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="1.8" />
  </svg>
);

const RussiaFlagSvg: React.FC = () => (
  <svg width="42" height="28" viewBox="0 0 60 40" style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}>
    <rect width="60" height="13.4" y="0" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="13.3" fill="#0039A6" />
    <rect width="60" height="13.4" y="26.6" fill="#D52B1E" />
  </svg>
);

const YouTubeSvg: React.FC = () => (
  <svg width="40" height="28" viewBox="0 0 44 32" style={{ flexShrink: 0 }}>
    <rect x="2" y="2" width="40" height="28" rx="8" fill="#FF0000" stroke="#111111" strokeWidth="3" />
    <polygon points="18,10 18,22 29,16" fill="#FFFFFF" />
  </svg>
);

export const Day11Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const subtitle = getActiveDay11Subtitle(frame);
  const pulse = 1 + Math.sin(frame * 0.3) * 0.028;
  const s400Kills = getS400KillCount(frame);

  // Instant Frame 0 flash + double Asif strike 2-frame white flashes + Russia bass-drop flash
  const frame0Flash = frame < 6 ? (1 - frame / 6) * 0.45 : 0;
  const asifFlash1 = frame >= ASIF_STRIKE_1 && frame < ASIF_STRIKE_1 + 3 ? (1 - (frame - ASIF_STRIKE_1) / 3) * 0.72 : 0;
  const asifFlash2 = frame >= ASIF_STRIKE_2 && frame < ASIF_STRIKE_2 + 3 ? (1 - (frame - ASIF_STRIKE_2) / 3) * 0.68 : 0;
  const russiaFlash = frame >= RUSSIA_MSG_FRAME && frame < RUSSIA_MSG_FRAME + 7 ? (1 - (frame - RUSSIA_MSG_FRAME) / 7) * 0.55 : 0;
  const flashOpacity = Math.max(frame0Flash, asifFlash1, asifFlash2, russiaFlash);
  const flashColor = russiaFlash > 0.1 ? "#22C55E" : "#FFFFFF";

  const popFollow = frame >= 1470 ? spring2ndOrder((frame - 1470) / 10) : 1;
  const popRussia = frame >= RUSSIA_MSG_FRAME ? spring2ndOrder((frame - RUSSIA_MSG_FRAME) / 10) : 1;
  const popJai = frame >= JAI_HIND_FRAME ? spring2ndOrder((frame - JAI_HIND_FRAME) / 10) : 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, 'Arial Black', sans-serif" }}>
      {flashOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: flashColor, opacity: flashOpacity }} />
      )}

      {/* Subtle Red Alert / Spy border pulse */}
      {(frame < BEAT1_END || (frame >= BEAT4_END && frame < BEAT5_END)) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "11px solid #EF4444",
            boxSizing: "border-box",
            opacity: 0.42 + 0.36 * Math.sin(frame * 0.45),
          }}
        />
      )}

      {/* Green/white tactical radar ping ring during Russia Emergency Message (f=1101..1170) */}
      {frame >= RUSSIA_MSG_FRAME && frame < RUSSIA_ROLL_START && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "10px solid #22C55E",
            boxSizing: "border-box",
            opacity: 0.55 + 0.4 * Math.sin(frame * 0.6),
          }}
        />
      )}

      {/* TOP SERIES HEADER — strictly inside 10%-90% safe zone (top: 192, left/right: 108) */}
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
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", ...cardStyle("#111111", "#FF9933", "#FF9933") }}>
          <span style={{ color: "#FF9933", fontSize: 22, fontWeight: 900, letterSpacing: 1.4 }}>DAY 11</span>
          <span style={{ color: "#FFFFFF", fontSize: 19, fontWeight: 800, letterSpacing: 0.9 }}>INDIA KI FAUJ</span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            ...cardStyle(frame < BEAT1_END ? "#991B1B" : frame >= RUSSIA_MSG_FRAME && frame < BEAT7_END ? "#14532D" : "#0F172A", "#FACC15"),
            color: "#FACC15",
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 0.9,
          }}
        >
          {frame < BEAT1_END ? "⚠ RED ALERT: 10 INCOMING" : frame >= RUSSIA_MSG_FRAME && frame < BEAT7_END ? "🇷🇺 RUSSIA ALLY" : "1 TARIKH • LIVE"}
        </div>
      </div>

      {/* MAIN BEAT HUD BADGES (top: 266px strictly inside 10%-90% safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 266,
          left: 108,
          right: 108,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* BEAT 2: ASIF RIDER MARTYRDOM */}
        {frame >= BEAT1_END && frame < BEAT2_END && (
          <div style={{ padding: "12px 24px", ...cardStyle("#7F1D1D", "#FACC15"), color: "#FEF08A", fontSize: 31, fontWeight: 900, letterSpacing: 1.3, textAlign: "center" }}>
            {frame >= 230 ? "💔 COMMANDER ASIF RIDER — SHAHEED!" : "💥 FORWARD COMMAND POST HIT!"}
          </div>
        )}

        {/* BEAT 3: BETRAYAL */}
        {frame >= BEAT2_END && frame < BEAT3_END && (
          <div style={{ padding: "12px 26px", transform: `scale(${pulse})`, ...cardStyle("#DC2626", "#FACC15"), color: "#FFFFFF", fontSize: 33, fontWeight: 900, letterSpacing: 1.4, textAlign: "center" }}>
            1 TARIKH SE PEHLE DHOKHA!
          </div>
        )}

        {/* BEAT 4: S-400 INTERCEPT COUNTER 0/10 -> 8/10 */}
        {frame >= BEAT3_END && frame < BEAT4_END && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulse})`,
              ...cardStyle(frame >= S400_FLASHBACK_START ? "#991B1B" : "#075985", "#38BDF8"),
              color: "#FFFFFF",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={40} height={26} />
            <span>{frame >= S400_FLASHBACK_START ? "2/10 HIT ASIF RIDER POST!" : `${s400Kills} / 10 INTERCEPTED`}</span>
          </div>
        )}

        {/* BEAT 5: SPY CAPTURED */}
        {frame >= BEAT4_END && frame < BEAT5_END && (
          <div style={{ padding: "13px 32px", transform: `scale(${pulse})`, ...cardStyle("#991B1B", "#EF4444"), color: "#FFFFFF", fontSize: 38, fontWeight: 900, letterSpacing: 2.0, textAlign: "center" }}>
            🚨 SPY CAPTURED
          </div>
        )}

        {/* BEAT 6: AMERICA WARNING */}
        {frame >= BEAT5_END && frame < BEAT6_END && (
          <div style={{ padding: "13px 22px", ...cardStyle("#1E293B", "#EF4444"), color: "#F8FAFC", fontSize: 29, fontWeight: 900, letterSpacing: 1.1, textAlign: "center" }}>
            AMERICA: KOI NAHI BACHA SAKTA
          </div>
        )}

        {/* BEAT 7: RUSSIA EMERGENCY MESSAGE */}
        {frame >= BEAT6_END && frame < BEAT7_END && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "13px 24px",
              transform: `scale(${popRussia * pulse})`,
              ...cardStyle("#14532D", "#4ADE80"),
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <RussiaFlagSvg />
            <span>{frame < RUSSIA_ROLL_START ? "EMERGENCY MESSAGE: RUSSIA" : "RUSSIA ENTERS THE WAR!"}</span>
          </div>
        )}

        {/* BEAT 8: JAWANON: ABHI FOLLOW KARO! */}
        {frame >= BEAT7_END && frame < BEAT8_END && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 26px",
              transform: `scale(${(frame >= 1470 ? popFollow : 1) * pulse})`,
              ...cardStyle("#FF9933", "#111111", "#138808"),
              color: "#111111",
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={42} height={27} />
            <span>JAWANON: ABHI FOLLOW KARO!</span>
          </div>
        )}

        {/* BEAT 9: SYNCED CTA CARDS + JAI HIND HOLD */}
        {frame >= BEAT8_END && frame < CTA_SHARE_FRAME && (
          <div style={{ padding: "12px 22px", transform: `scale(${pulse})`, ...cardStyle("#FACC15", "#111111"), color: "#111111", fontSize: 27, fontWeight: 900, letterSpacing: 0.9, textAlign: "center" }}>
            COMMENT: NAAM + JAI HIND (DUTY REPORT)
          </div>
        )}
        {frame >= CTA_SHARE_FRAME && frame < CTA_YT_FRAME && (
          <div style={{ padding: "13px 28px", transform: `scale(${pulse})`, ...cardStyle("#FF9933", "#111111"), color: "#111111", fontSize: 32, fontWeight: 900, letterSpacing: 1.2, textAlign: "center" }}>
            SHARE TO EVERY INDIAN 🇮🇳
          </div>
        )}
        {frame >= CTA_YT_FRAME && frame < JAI_HIND_FRAME && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", transform: `scale(${pulse})`, ...cardStyle("#FFFFFF", "#111111"), color: "#111111", fontSize: 26, fontWeight: 900, letterSpacing: 0.8, textAlign: "center" }}>
            <YouTubeSvg />
            <span>1 TARIKH LIVE — YOUTUBE IN BIO (SUBSCRIBE)</span>
          </div>
        )}
        {frame >= JAI_HIND_FRAME && (
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 36px", transform: `scale(${popJai * pulse})`, ...cardStyle("#FF9933", "#111111", "#138808"), color: "#111111", fontSize: 52, fontWeight: 900, letterSpacing: 2.0 }}>
            <TirangaSvg width={56} height={36} />
            <span>JAI HIND!</span>
          </div>
        )}
      </div>

      {/* VOICEOVER SUBTITLES strictly inside [10%..90%] safe zone (bottom: 192px) */}
      {subtitle && (
        <div style={{ position: "absolute", bottom: 192, left: 108, right: 108, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              padding: "12px 22px",
              ...cardStyle(
                subtitle.emphasis === "alert" ? "#DC2626" : subtitle.emphasis === "gold" ? "#FACC15" : "#0F172A",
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
