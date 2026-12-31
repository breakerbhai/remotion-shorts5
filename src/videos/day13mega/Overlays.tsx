// DAY 13 MEGA BATTLE — CLEAN, TACTICAL, NON-BLOCKING HUD OVERLAYS (ZERO BLUR!)
// Matches exact pill tags requested across Shots 4, 10, 16, 17, 18 + crisp Hinglish subtitles.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  DAY13_MEGA_FRAMES,
  S10_END,
  S13_IMPACT,
  S15_END,
  S16_END,
  S17_END,
  S3_END,
  S4_END,
  S9_END,
  getActiveDay13Subtitle,
} from "./timeline";

const pill = (border: string): React.CSSProperties => ({
  backgroundColor: "rgba(8, 12, 22, 0.86)",
  border: `2.5px solid ${border}`,
  boxShadow: "0 4px 12px rgba(0,0,0,0.45)",
  borderRadius: 10,
});

export const Day13Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = getActiveDay13Subtitle(frame);

  // Brief white-orange flare flash right on Agni-5 depot detonation (Shot 13)
  const boomAge = frame - S13_IMPACT;
  const boomFlash = boomAge >= 0 && boomAge < 10 ? (1 - boomAge / 10) * 0.65 : 0;

  // Shot 4 fading pill opacity (0 -> 1 -> 0)
  let s4Opacity = 0;
  if (frame >= S3_END && frame < S4_END) {
    const t = (frame - S3_END) / Math.max(1, S4_END - S3_END);
    s4Opacity = t < 0.15 ? t / 0.15 : t > 0.82 ? (1 - t) / 0.18 : 1;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Arial, Helvetica, sans-serif" }}>
      {boomFlash > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: boomAge < 3 ? "#FFFFFF" : "#FF9F43", opacity: boomFlash }} />
      )}

      {/* Compact top series tag */}
      <div style={{ position: "absolute", top: 186, left: 96, right: 96, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ padding: "6px 14px", ...pill("#FF9933"), color: "#F8FAFC", fontSize: 18, fontWeight: 800, letterSpacing: 1.1 }}>
          <span style={{ color: "#FF9933" }}>DAY 13</span> · MEGA BATTLE
        </div>
        <div style={{ padding: "6px 12px", ...pill(frame >= S15_END ? "#00f2ff" : "#EF4444"), color: frame >= S15_END ? "#67E8F9" : "#FCA5A5", fontSize: 16, fontWeight: 800, letterSpacing: 0.9 }}>
          {frame >= S15_END ? "KALI-5000 LOCKED" : "4 vs 3 LIVE"}
        </div>
      </div>

      {/* Shot-specific crisp top pill banners */}
      <div style={{ position: "absolute", top: 248, left: 96, right: 96, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {s4Opacity > 0.01 && (
          <div style={{ opacity: s4Opacity, padding: "9px 18px", ...pill("#00e676"), color: "#E2E8F0", fontSize: 19, fontWeight: 800, letterSpacing: 0.6, textAlign: "center" }}>
            4 vs 3: IND · RUS · IRN &nbsp;vs&nbsp; USA · ISR · CHN · PAK &nbsp;|&nbsp; <span style={{ color: "#34D399" }}>33,200+ / 40,000</span>
          </div>
        )}

        {frame >= S9_END && frame < S10_END && (
          <div style={{ padding: "9px 18px", ...pill("#00e676"), color: "#A7F3D0", fontSize: 20, fontWeight: 800, letterSpacing: 0.7, textAlign: "center" }}>
            INTEL: ENEMY RADAR BLINDED — GUMNAM BHAI
          </div>
        )}

        {frame >= S15_END && frame < S16_END && (
          <div style={{ padding: "9px 18px", ...pill("#EF4444"), color: "#FCA5A5", fontSize: 21, fontWeight: 800, letterSpacing: 0.9, textAlign: "center" }}>
            KALI-5000 | LOCKED — TARGET: 40,000
          </div>
        )}

        {frame >= S16_END && frame < S17_END && (
          <div style={{ padding: "9px 20px", ...pill("#00f2ff"), color: "#E0F2FE", fontSize: 22, fontWeight: 800, letterSpacing: 0.8, textAlign: "center" }}>
            CURRENT: <span style={{ color: "#FDE047" }}>33,200+</span> &nbsp;→&nbsp; UNLOCK AT: <span style={{ color: "#38BDF8" }}>40,000</span>
          </div>
        )}
      </div>

      {/* Bottom non-blocking CTA + crisp subtitle */}
      <div style={{ position: "absolute", bottom: 186, left: 96, right: 96, display: "flex", flexDirection: "column", alignItems: "center", gap: 9 }}>
        {frame >= S17_END && frame < DAY13_MEGA_FRAMES && (
          <div style={{ padding: "9px 20px", ...pill("#FF9933"), color: "#FDE047", fontSize: 20, fontWeight: 800, letterSpacing: 0.9, textAlign: "center" }}>
            FOLLOW NOW · SHARE · COMMENT &quot;JAI HIND&quot;
          </div>
        )}

        {sub && (
          <div
            style={{
              padding: "8px 16px",
              ...pill(sub.emphasis === "alert" ? "#EF4444" : sub.emphasis === "gold" ? "#FACC15" : sub.emphasis === "hero" ? "#38BDF8" : "#64748B"),
              color: sub.emphasis === "gold" ? "#FEF08A" : "#F8FAFC",
              fontSize: 21,
              fontWeight: 800,
              textAlign: "center",
              lineHeight: 1.25,
            }}
          >
            {sub.text}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
