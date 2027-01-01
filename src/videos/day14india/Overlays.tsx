// DAY 14 INDIA KI FAUJ — CRISP MOBILE-READABLE HUD & SYNCED SUBTITLES (ZERO URLs, ZERO BLUR!)
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { PROP_REGISTRY, STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  CHUNKS,
  DAY14_INDIA_FRAMES,
  SIM_VAPOR_FRAME,
  getActiveDay14Caption,
} from "./timeline";
import followersData from "../../data/followers.json";

const HP = STYLE_LOCK.hudPalette;
const SZ = STYLE_LOCK.safeZones;
const INK = STYLE_LOCK.inkColor;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeOut = Easing.out(Easing.cubic);

export const CURRENT_FOLLOWERS_DAY14 = 36800;
export const TARGET_FOLLOWERS_DAY14 = 40000;
export const REMAINING_FOLLOWERS_DAY14 = TARGET_FOLLOWERS_DAY14 - CURRENT_FOLLOWERS_DAY14; // 3,200

const panel = (border: string): React.CSSProperties => ({
  backgroundColor: HP.panelBg,
  border: `${STYLE_LOCK.strokeBase.hudBorder}px solid ${border}`,
  borderRadius: 12,
  boxShadow: `0 6px 18px ${HP.panelShadow}`,
});

export const Day14Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = getActiveDay14Caption(frame);

  // Brief impact flash on vaporization strike in Chunk 09
  const vapAge = frame - SIM_VAPOR_FRAME;
  const vapFlash = vapAge >= 0 && vapAge < 6 ? (1 - vapAge / 6) * 0.28 : 0;

  const inC1 = frame < CHUNKS.C1_END;
  const inC3 = frame >= CHUNKS.C3_START && frame < CHUNKS.C3_END;
  const inC5 = frame >= CHUNKS.C5_START && frame < CHUNKS.C5_END;
  const inC7 = frame >= CHUNKS.C7_START && frame < CHUNKS.C7_END;
  const inC8 = frame >= CHUNKS.C8_START && frame < CHUNKS.C8_END;
  const inC10 = frame >= CHUNKS.C10_START && frame < DAY14_INDIA_FRAMES;

  const c8Progress = inC8 ? easeOut(clamp((frame - CHUNKS.C8_START) / 54, 0, 1)) : 0;
  // Lock exact numeric parity: 36.8K / 40.0K & 3,200 REMAINING across HUD & caption!
  const fillPct = 80 + (CURRENT_FOLLOWERS_DAY14 / TARGET_FOLLOWERS_DAY14 * 100 - 80) * c8Progress;

  const featured = (followersData as string[]).slice(0, 3);
  const statusText = inC5
    ? "RADAR RED"
    : inC7
    ? "LOCKED"
    : inC8
    ? "+3,200 NEEDED"
    : inC10
    ? "DUTY REPORT"
    : "LIVE ALERT";
  const statusCol = inC7 || inC8 ? HP.accentAmber : inC10 ? HP.accentSuccess : HP.accentAlert;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Arial, Helvetica, sans-serif" }}>
      {vapFlash > 0.01 && (
        <div style={{ position: "absolute", inset: 0, backgroundColor: vapAge < 2 ? HP.accentWhite : HP.accentBeamFlash, opacity: vapFlash }} />
      )}

      {/* Subtle top header strip */}
      <div style={{ position: "absolute", top: SZ.topHeaderPx9x16, left: SZ.hudSideMarginPx, right: SZ.hudSideMarginPx, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ ...panel(HP.accentSaffron), padding: "8px 18px", color: HP.textPrimary, fontSize: 20, fontWeight: 900, letterSpacing: 1.2 }}>
          <span style={{ color: HP.accentSaffron }}>DAY 14</span> · INDIA KI FAUJ
        </div>
        <div style={{ ...panel(statusCol), padding: "8px 16px", color: statusCol, fontSize: 18, fontWeight: 900, letterSpacing: 1.0 }}>
          {statusText}
        </div>
      </div>

      {/* Chunk 01 subtle targeting reticle */}
      {inC1 && (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: 0.42 }}>
          <circle cx="540" cy="960" r="185" fill="none" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="3" strokeDasharray="24 14" />
          <line x1="330" y1="960" x2="400" y2="960" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="3" />
          <line x1="680" y1="960" x2="750" y2="960" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="3" />
          <line x1="540" y1="750" x2="540" y2="820" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="3" />
          <line x1="540" y1="1100" x2="540" y2="1170" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="3" />
        </svg>
      )}

      {/* Chunk 05 crimson radar sweep lock rings (centered cleanly with degree ticks!) */}
      {inC5 && (
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: 0.56 }}>
          <circle cx="540" cy="960" r="245" fill="none" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="4" />
          <circle cx="540" cy="960" r="165" fill="none" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="2.5" strokeDasharray="16 12" />
          <line x1="275" y1="960" x2="805" y2="960" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="2" opacity="0.65" />
          <line x1="540" y1="695" x2="540" y2="1225" stroke={PROP_REGISTRY.radar_dish.alertBlip} strokeWidth="2" opacity="0.65" />
          <circle cx="540" cy="960" r={100 + ((frame - CHUNKS.C5_START) % 30) * 10} fill="none" stroke={PROP_REGISTRY.radar_dish.sweepGlow} strokeWidth="3.5" opacity={1 - (((frame - CHUNKS.C5_START) % 30) / 30)} />
          <text x="540" y="665" textAnchor="middle" fill={PROP_REGISTRY.radar_dish.sweepGlow} fontSize="27" fontWeight="900" letterSpacing="3">
            RADAR WARNING · MULTIPLE TRACKS
          </text>
        </svg>
      )}

      {/* Chunk-specific crisp contextual badge */}
      <div style={{ position: "absolute", top: SZ.badgeTopPx9x16, left: SZ.hudSideMarginPx, right: SZ.hudSideMarginPx, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        {inC3 && (
          <div style={{ ...panel(HP.accentAlert), padding: "10px 24px", color: HP.accentAlertSoft, fontSize: 23, fontWeight: 900, letterSpacing: 1.4 }}>
            CHINA SECTOR · CRITICAL DAMAGE
          </div>
        )}

        {inC7 && (
          <div style={{ ...panel(HP.accentAmber), padding: "12px 26px", color: HP.accentWarnText, fontSize: 24, fontWeight: 900, letterSpacing: 1.4 }}>
            KAALI-5000 · CONTAINMENT LOCK ACTIVE
          </div>
        )}

        {inC8 && (
          <div style={{ ...panel(HP.accentSaffron), width: "100%", maxWidth: 880, padding: "16px 24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ color: HP.textPrimary, fontSize: 25, fontWeight: 900 }}>
                36.8K / 40.0K
              </span>
              <span style={{ color: HP.accentAmber, fontSize: 24, fontWeight: 900 }}>
                {REMAINING_FOLLOWERS_DAY14.toLocaleString("en-US")} REMAINING
              </span>
            </div>
            <div style={{ height: 18, width: "100%", backgroundColor: HP.accentBarTrack, borderRadius: 9, overflow: "hidden", border: `2px solid ${INK}` }}>
              <div style={{ height: "100%", width: `${clamp(fillPct, 0, 100)}%`, background: `linear-gradient(90deg, ${HP.accentSaffron} 0%, ${HP.accentAmber} 55%, ${HP.accentSuccess} 100%)` }} />
            </div>
            <div style={{ marginTop: 8, color: HP.textMuted, fontSize: 17, fontWeight: 700, textAlign: "center" }}>
              ACTIVE SQUAD: {featured.map((u) => (u.startsWith("@") ? u : `@${u}`)).join(" · ")}
            </div>
          </div>
        )}

        {inC10 && (
          <div style={{ ...panel(HP.accentSuccess), padding: "14px 30px", textAlign: "center" }}>
            <div style={{ color: HP.accentSuccessBright, fontSize: 32, fontWeight: 900, letterSpacing: 2.0 }}>
              JAI HIND!
            </div>
            <div style={{ color: HP.textPrimary, fontSize: 21, fontWeight: 800, marginTop: 4 }}>
              COMMENT NAME + JAI HIND · DUTY REPORT
            </div>
          </div>
        )}
      </div>

      {/* Crisp Hinglish Subtitle Bar at safe bottom zone (ZERO URLs!) */}
      {cue && (
        <div
          style={{
            position: "absolute",
            bottom: SZ.bottomSubtitlePx9x16,
            left: SZ.sideMarginPx,
            right: SZ.sideMarginPx,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontSize: 48,
              fontWeight: 900,
              lineHeight: 1.18,
              color: HP.accentWhite,
              WebkitTextStroke: `${STYLE_LOCK.strokeBase.subtitleStroke}px ${INK}`,
              paintOrder: "stroke fill",
              textShadow: `0 5px 0 ${INK}, 0 10px 20px rgba(0,0,0,0.75)`,
              borderBottom: `6px solid ${cue.accent ?? HP.accentSaffron}`,
              paddingBottom: 6,
            }}
          >
            {cue.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
