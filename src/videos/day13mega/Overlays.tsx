// DAY 13 MEGA BATTLE — PREMIUM TACTICAL HUD, FOLLOWER RECOGNITION BOARD & COUNTERS (ZERO BLUR!)
// - Bold mobile-readable typography with distinct styles per cue type
// - Exact Follower Recognition Board sourced verbatim from src/data/followers.json
// - Shots 16-17: STRICTLY ONE clean top pill (KALI-5000 | LOCKED — TARGET: 40,000)
// - Shot 18: STRICTLY ONE clean bottom CTA bar (FOLLOW NOW · SHARE · COMMENT "JAI HIND")

import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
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
import {
  APPROVED_FEATURED_FOLLOWERS,
  CURRENT_FOLLOWER_COUNT,
  TARGET_FOLLOWER_COUNT,
} from "./followerBoard";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeOutCubic = Easing.out(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const panel = (border: string): React.CSSProperties => ({
  backgroundColor: "rgba(8, 12, 22, 0.90)",
  border: `2.5px solid ${border}`,
  boxShadow: "0 6px 18px rgba(0,0,0,0.52)",
  borderRadius: 12,
  position: "relative",
  overflow: "hidden",
});

const LightSweep: React.FC<{ progress: number }> = ({ progress }) => (
  <div
    style={{
      position: "absolute",
      top: -40,
      bottom: -40,
      left: lerp(-240, 1080, progress),
      width: 110,
      transform: "skewX(-22deg)",
      background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)",
      pointerEvents: "none",
    }}
  />
);

export const Day13Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = getActiveDay13Subtitle(frame);

  // Crisp brief amber flare on exact f6000 Agni-5 depot detonation (NO flat white washout)
  const boomAge = frame - S13_IMPACT;
  const boomFlash = boomAge >= 0 && boomAge < 5 ? (1 - boomAge / 5) * 0.22 : 0;

  // Opening title reveal (00:00-00:15 / f0-f450)
  let openTitleOp = 0;
  if (frame < 450) {
    openTitleOp = frame < 24 ? frame / 24 : frame > 395 ? (450 - frame) / 55 : 1;
  }

  // Shot 4 Follower Recognition Board & Counter (S3_END..S4_END = 00:55-01:15)
  const inS4 = frame >= S3_END && frame < S4_END;
  let s4Opacity = 0;
  if (inS4) {
    const t = (frame - S3_END) / Math.max(1, S4_END - S3_END);
    s4Opacity = t < 0.08 ? t / 0.08 : t > 0.9 ? (1 - t) / 0.1 : 1;
  }
  const s4Local = Math.max(0, frame - S3_END);
  const s4Count = Math.round(
    lerp(25000, CURRENT_FOLLOWER_COUNT, easeOutCubic(clamp(s4Local / 90, 0, 1)))
  );

  // Shot 17 animated bottom progress bar counter (04:25-04:58)
  const inS17 = frame >= S16_END && frame < S17_END;
  const s17Local = Math.max(0, frame - S16_END);
  const s17Count = Math.round(
    lerp(28000, CURRENT_FOLLOWER_COUNT, easeOutCubic(clamp(s17Local / 95, 0, 1)))
  );
  const s17Pct = Math.round((s17Count / TARGET_FOLLOWER_COUNT) * 100);

  const inKaliTop = frame >= S15_END && frame < S17_END;
  const inShot18 = frame >= S17_END && frame < DAY13_MEGA_FRAMES;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Arial, Helvetica, sans-serif" }}>
      {boomFlash > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: boomAge < 3 ? "#FFFFFF" : "#FF9F43", opacity: boomFlash }} />
      )}

      {/* Compact top series tag (hidden duplicate top-right badge during KALI-5000 Shots 16-17!) */}
      <div style={{ position: "absolute", top: 186, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ padding: "7px 16px", ...panel("#FF9933"), color: "#F8FAFC", fontSize: 19, fontWeight: 900, letterSpacing: 1.2 }}>
          <span style={{ color: "#FF9933" }}>DAY 13</span> · MEGA BATTLE
        </div>
        {!inKaliTop && (
          <div style={{ padding: "7px 14px", ...panel("#EF4444"), color: "#FCA5A5", fontSize: 17, fontWeight: 900, letterSpacing: 1.0 }}>
            4 vs 3 LIVE
          </div>
        )}
      </div>

      {/* Shot-specific crisp top pill zone */}
      <div style={{ position: "absolute", top: 248, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {/* Opening Headline Reveal (00:00-00:15) */}
        {openTitleOp > 0.01 && (
          <div
            style={{
              opacity: openTitleOp,
              padding: "12px 26px",
              ...panel("#FACC15"),
              textAlign: "center",
            }}
          >
            <div style={{ color: "#FACC15", fontSize: 28, fontWeight: 900, letterSpacing: 1.8 }}>
              4 vs 3: MAHAYUDDH
            </div>
            <div style={{ color: "#E2E8F0", fontSize: 18, fontWeight: 800, letterSpacing: 1.0, marginTop: 4 }}>
              IND · RUS · IRN &nbsp;vs&nbsp; USA · ISR · CHN · PAK
            </div>
            <LightSweep progress={(frame % 110) / 110} />
          </div>
        )}

        {/* Shot 4 Top Live Metallic Counter */}
        {s4Opacity > 0.01 && (
          <div style={{ opacity: s4Opacity, padding: "12px 24px", ...panel("#10b981"), textAlign: "center", width: "100%" }}>
            <div style={{ color: "#34D399", fontSize: 17, fontWeight: 900, letterSpacing: 1.8 }}>
              DIGITAL JAWAN FORCE · 4 vs 3
            </div>
            <div style={{ color: "#FDE047", fontSize: 38, fontWeight: 900, letterSpacing: 1.5, marginTop: 2 }}>
              {s4Count.toLocaleString("en-US")}+ <span style={{ color: "#94A3B8", fontSize: 26 }}>/ {TARGET_FOLLOWER_COUNT.toLocaleString("en-US")}</span>
            </div>
            <LightSweep progress={(s4Local % 84) / 84} />
          </div>
        )}

        {/* Shot 10 Radar Blinded Intel Pill */}
        {frame >= S9_END && frame < S10_END && (
          <div style={{ padding: "10px 22px", ...panel("#00e676"), color: "#A7F3D0", fontSize: 21, fontWeight: 900, letterSpacing: 0.9, textAlign: "center" }}>
            INTEL: ENEMY RADAR BLINDED — GUMNAM BHAI
          </div>
        )}

        {/* Shots 16-17: STRICTLY ONE clean top pill! */}
        {inKaliTop && (
          <div style={{ padding: "11px 26px", ...panel("#00f2ff"), color: "#E0F2FE", fontSize: 22, fontWeight: 900, letterSpacing: 1.1, textAlign: "center" }}>
            KALI-5000 | LOCKED — TARGET: 40,000
          </div>
        )}
      </div>

      {/* Bottom Zone: Follower Recognition Board (Shot 4), Progress Bar (Shot 17), Single CTA (Shot 18), or Subtitle */}
      <div style={{ position: "absolute", bottom: 168, left: 72, right: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {/* Shot 4 Premium Follower Recognition Board (exact names from src/data/followers.json!) */}
        {s4Opacity > 0.01 && (
          <div style={{ opacity: s4Opacity, width: "100%", padding: "14px 18px", ...panel("#FACC15") }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, borderBottom: "1.5px solid rgba(250,204,21,0.35)", paddingBottom: 6 }}>
              <span style={{ color: "#FACC15", fontSize: 16, fontWeight: 900, letterSpacing: 1.5 }}>
                FOLLOWER RECOGNITION BOARD
              </span>
              <span style={{ color: "#34D399", fontSize: 14, fontWeight: 800, letterSpacing: 0.8 }}>
                VERIFIED ROSTER
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px" }}>
              {APPROVED_FEATURED_FOLLOWERS.map((f, idx) => {
                const reveal = clamp((s4Local - idx * 8) / 14, 0, 1);
                return (
                  <div
                    key={f.serial}
                    style={{
                      opacity: reveal,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "6px 10px",
                      borderRadius: 8,
                      backgroundColor: "rgba(30, 41, 59, 0.85)",
                      border: "1.5px solid rgba(250, 204, 21, 0.48)",
                    }}
                  >
                    <span style={{ color: "#FACC15", fontSize: 15, fontWeight: 900 }}>{f.serialLabel}</span>
                    <span style={{ color: "#F8FAFC", fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {f.handle}
                    </span>
                  </div>
                );
              })}
            </div>
            <LightSweep progress={((s4Local + 30) % 100) / 100} />
          </div>
        )}

        {/* Shot 17 Animated Bottom Unlock Counter Bar */}
        {inS17 && (
          <div style={{ width: "100%", padding: "12px 18px", ...panel("#00f2ff") }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ color: "#FDE047", fontSize: 22, fontWeight: 900 }}>
                {s17Count.toLocaleString("en-US")}+ <span style={{ color: "#94A3B8", fontSize: 17 }}>/ 40,000</span>
              </span>
              <span style={{ color: "#38BDF8", fontSize: 18, fontWeight: 900 }}>{s17Pct}% UNLOCKED</span>
            </div>
            <div style={{ width: "100%", height: 14, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
              <div style={{ width: `${s17Pct}%`, height: "100%", background: "linear-gradient(90deg, #FF9933, #FACC15, #00f2ff)" }} />
            </div>
          </div>
        )}

        {/* Shot 18: STRICTLY ONE clean bottom CTA bar! */}
        {inShot18 ? (
          <div style={{ padding: "13px 26px", ...panel("#FF9933"), color: "#FDE047", fontSize: 22, fontWeight: 900, letterSpacing: 1.1, textAlign: "center" }}>
            FOLLOW NOW · SHARE · COMMENT &quot;JAI HIND&quot;
            <LightSweep progress={((frame - S17_END) % 90) / 90} />
          </div>
        ) : (
          !inS4 &&
          !inS17 &&
          sub && (
            <div
              style={{
                padding: "10px 20px",
                ...panel(sub.emphasis === "alert" ? "#EF4444" : sub.emphasis === "gold" ? "#FACC15" : sub.emphasis === "hero" ? "#38BDF8" : "#64748B"),
                color: sub.emphasis === "gold" ? "#FEF08A" : "#F8FAFC",
                fontSize: 22,
                fontWeight: 900,
                textAlign: "center",
                lineHeight: 1.25,
              }}
            >
              {sub.text}
            </div>
          )
        )}
      </div>
    </AbsoluteFill>
  );
};
