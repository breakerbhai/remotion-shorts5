// DAY 12 ("IRAN'S SURPRISE 5-MISSILE STRIKE, GUMNAM BHAI INTEL, ISRAEL ENTRY, AGNI-5 UNLOCK & KALI-5000")
// Clean, crisp, high-contrast dark-translucent HUD tags strictly inside [10%..90%] vertical safe zone.
// Zero blur / zero backdropFilter, never blocks soldiers, missiles, or flags.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import {
  BEAT1_END,
  BEAT2_END,
  BEAT3_END,
  BEAT4_END,
  BEAT4_IRAN_END,
  BEAT5_COUNT_END,
  BEAT5_END,
  BEAT5_UNLOCK_FRAME,
  BEAT6_END,
  BEAT6_LASER_END,
  BEAT6_LASER_START,
  JAI_HIND_FRAME,
  getActiveDay12Subtitle,
  getFollowerCounterValue,
} from "./timeline";
import { HYPERSONIC_MISSILES_5 } from "./crowdLayout";

const pillStyle = (border: string, bg = "rgba(10, 14, 24, 0.88)"): React.CSSProperties => ({
  backgroundColor: bg,
  border: `3px solid ${border}`,
  boxShadow: "4px 4px 0px #111111",
  borderRadius: 12,
});

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({ width = 38, height = 24 }) => (
  <svg width={width} height={height} viewBox="0 0 60 40" style={{ border: "2px solid #111111", borderRadius: 4, flexShrink: 0 }}>
    <rect width="60" height="13.4" y="0" fill="#FF9933" />
    <rect width="60" height="13.4" y="13.3" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="26.6" fill="#138808" />
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="1.8" />
  </svg>
);

export const Day12Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const subtitle = getActiveDay12Subtitle(frame);
  const pulse = 1 + Math.sin(frame * 0.28) * 0.022;
  const followerCount = getFollowerCounterValue(frame);

  // Crisp brief white impact flashes on the 5 staggered US flank explosions + lock shatter
  let impactFlash = 0;
  for (const m of HYPERSONIC_MISSILES_5) {
    const age = frame - m.impactFrame;
    if (age >= 0 && age < 3) impactFlash = Math.max(impactFlash, (1 - age / 3) * 0.42);
  }
  const unlockFlash = frame >= BEAT5_UNLOCK_FRAME && frame < BEAT5_UNLOCK_FRAME + 4 ? (1 - (frame - BEAT5_UNLOCK_FRAME) / 4) * 0.52 : 0;
  const laserFlash = frame >= BEAT6_LASER_START && frame < BEAT6_LASER_START + 3 ? (1 - (frame - BEAT6_LASER_START) / 3) * 0.28 : 0;
  const flashOpacity = Math.max(impactFlash, unlockFlash, laserFlash);
  const flashColor = laserFlash > 0.1 ? "#22D3EE" : unlockFlash > 0.1 ? "#FBBF24" : "#FFFFFF";

  const popJai = frame >= JAI_HIND_FRAME ? spring2ndOrder((frame - JAI_HIND_FRAME) / 10) : 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, 'Arial Black', sans-serif" }}>
      {flashOpacity > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: flashColor, opacity: flashOpacity }} />
      )}

      {/* TOP SERIES HEADER — compact & dark-translucent, strictly inside safe zone */}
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
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", ...pillStyle("#FF9933") }}>
          <TirangaSvg width={32} height={20} />
          <span style={{ color: "#FF9933", fontSize: 20, fontWeight: 900, letterSpacing: 1.2 }}>DAY 12</span>
          <span style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 800, letterSpacing: 0.8 }}>INDIA KI FAUJ</span>
        </div>

        <div
          style={{
            padding: "7px 14px",
            ...pillStyle(frame < BEAT1_END ? "#EF4444" : frame >= BEAT5_END && frame < BEAT6_END ? "#22D3EE" : "#FACC15"),
            color: frame < BEAT1_END ? "#FCA5A5" : frame >= BEAT5_END && frame < BEAT6_END ? "#67E8F9" : "#FDE047",
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: 0.8,
          }}
        >
          {frame < BEAT1_END
            ? "5 HYPERSONIC INCOMING"
            : frame < BEAT2_END
            ? "HOLDING POSITION"
            : frame < BEAT3_END
            ? "INTEL ALERT"
            : frame < BEAT4_END
            ? "4 vs 3 ESCALATION"
            : frame < BEAT5_END
            ? "AGNI-5 UNLOCK"
            : frame < BEAT6_END
            ? "TARGET: 40,000"
            : "LIVE BORDER"}
        </div>
      </div>

      {/* CLEAN TOP PILL BANNERS PER BEAT */}
      <div
        style={{
          position: "absolute",
          top: 256,
          left: 108,
          right: 108,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* BEAT 4: 4 vs 3 Coalition Split Banner */}
        {frame >= BEAT3_END && frame < BEAT4_END && (
          <div
            style={{
              padding: "10px 18px",
              ...pillStyle(frame >= BEAT4_IRAN_END ? "#EF4444" : "#22C55E", "rgba(10, 14, 24, 0.9)"),
              color: "#FFFFFF",
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 0.8,
              textAlign: "center",
            }}
          >
            4 vs 3: ALLIES (IND · RUS · IRN) VS (USA · CHN · PAK · ISR)
          </div>
        )}

        {/* BEAT 5: Digital Follower Counter 25,000 -> 31,000+ · AGNI-5 UNLOCKED! */}
        {frame >= BEAT4_END && frame < BEAT5_END && (
          <div
            style={{
              padding: "10px 22px",
              transform: `scale(${frame >= BEAT5_COUNT_END ? pulse : 1})`,
              ...pillStyle(
                frame >= BEAT5_UNLOCK_FRAME ? "#22C55E" : "#FACC15",
                "rgba(9, 14, 24, 0.92)"
              ),
              color: frame >= BEAT5_UNLOCK_FRAME ? "#86EFAC" : "#FDE047",
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.0,
              textAlign: "center",
            }}
          >
            {frame < BEAT5_COUNT_END
              ? `25,000 → ${followerCount.toLocaleString("en-US")} FOLLOWERS`
              : "25,000 → 31,000+ FOLLOWERS · AGNI-5 UNLOCKED!"}
          </div>
        )}

        {/* BEAT 6: KALI-5000 crisp compact pill (non-blocking) */}
        {frame >= BEAT5_END && frame < BEAT6_END && (
          <div
            style={{
              padding: "9px 20px",
              ...pillStyle(frame >= BEAT6_LASER_START && frame <= BEAT6_LASER_END ? "#22D3EE" : "#EF4444", "rgba(10, 14, 24, 0.9)"),
              color: frame >= BEAT6_LASER_START && frame <= BEAT6_LASER_END ? "#67E8F9" : "#FCA5A5",
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 0.9,
              textAlign: "center",
            }}
          >
            KALI-5000 — LOCKED | TARGET: 40,000
          </div>
        )}

        {/* BEAT 7 final Jai Hind emblem */}
        {frame >= JAI_HIND_FRAME && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 30px",
              transform: `scale(${popJai * pulse})`,
              ...pillStyle("#FF9933", "rgba(10, 14, 24, 0.92)"),
              color: "#FEF08A",
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 1.8,
            }}
          >
            <TirangaSvg width={48} height={30} />
            <span>JAI HIND!</span>
          </div>
        )}
      </div>

      {/* BEAT 7 NON-BLOCKING ACTION BANNER + SUBTITLES strictly inside [10%..90%] safe zone */}
      <div
        style={{
          position: "absolute",
          bottom: 192,
          left: 108,
          right: 108,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {frame >= BEAT6_END && (
          <div
            style={{
              padding: "10px 20px",
              transform: `scale(${pulse})`,
              ...pillStyle("#FF9933", "rgba(12, 16, 28, 0.92)"),
              color: "#FDE047",
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 0.8,
              textAlign: "center",
            }}
          >
            FOLLOW NOW · COMMENT &quot;JAI HIND&quot; · TARGET: 40,000
          </div>
        )}

        {subtitle && (
          <div
            style={{
              padding: "9px 18px",
              ...pillStyle(
                subtitle.emphasis === "alert"
                  ? "#EF4444"
                  : subtitle.emphasis === "gold"
                  ? "#FACC15"
                  : subtitle.emphasis === "hero"
                  ? "#FF9933"
                  : "#94A3B8",
                "rgba(10, 14, 24, 0.88)"
              ),
              color: subtitle.emphasis === "gold" ? "#FEF08A" : "#FFFFFF",
              fontSize: 23,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.22,
              letterSpacing: 0.35,
            }}
          >
            {subtitle.text}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
