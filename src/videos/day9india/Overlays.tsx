// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") ZERO-BLUR OVERLAYS
// STRICT RULES:
// - ZERO backdropFilter, ZERO backdrop-filter, ZERO CSS blur() anywhere.
// - Crisp #111111 ink borders + solid hard drop shadows.
// - ALL HUD cards, badges, subtitles & pills inside [0.08..0.92] safe zone (>= 92px X, >= 158px Y).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import followersRaw from "../../data/followers.json";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { getActiveDay9Subtitle, getDay9Shot } from "./timeline";

const INK = "#111111";

const TICKER_HANDLES = (followersRaw as string[])
  .filter((u) => /^[a-z0-9._]{4,15}$/i.test(u.trim()))
  .slice(0, 42);

const cardStyle = (bg: string, accent = INK): React.CSSProperties => ({
  backgroundColor: bg,
  border: `4px solid ${accent}`,
  boxShadow: "6px 6px 0px #111111",
  borderRadius: 14,
});

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 46,
  height = 30,
}) => (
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

const RussiaFlagSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 46,
  height = 30,
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 60 40"
    style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}
  >
    <rect width="60" height="13.4" y="0" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="13.3" fill="#0039A6" />
    <rect width="60" height="13.4" y="26.6" fill="#D52B1E" />
  </svg>
);

const YouTubePlaySvg: React.FC = () => (
  <svg width="44" height="32" viewBox="0 0 44 32" style={{ flexShrink: 0 }}>
    <rect x="2" y="2" width="40" height="28" rx="8" fill="#FF0000" stroke="#111111" strokeWidth="3" />
    <polygon points="18,10 18,22 29,16" fill="#FFFFFF" />
  </svg>
);

export const Day9Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = getDay9Shot(frame);
  const subtitle = getActiveDay9Subtitle(frame);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.025;
  const commanderPop = frame >= 571 && frame < 735 ? spring2ndOrder((frame - 571) / 14) : 1;
  const rafalePop = frame >= 1030 && frame < 1122 ? spring2ndOrder((frame - 1030) / 12) : 1;
  const brahmosPop = frame >= 1122 && frame < 1245 ? spring2ndOrder((frame - 1122) / 12) : 1;
  const liveWarPop = frame >= 1245 && frame < 1585 ? spring2ndOrder((frame - 1245) / 12) : 1;
  const subPop = frame >= 1485 && frame < 1585 ? spring2ndOrder((frame - 1485) / 12) : 1;

  const show16kHud = frame >= 825 && frame < 948;
  const tickerShift = -(((Math.max(0, frame - 825)) * 9) % 3400);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Beat 1 Night Raid Red Threat Border (zero blur) */}
      {frame < 270 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "10px solid #DC2626",
            boxSizing: "border-box",
            opacity: 0.42 + 0.35 * Math.sin(frame * 0.45),
          }}
        />
      )}

      {/* Top Series Header strictly inside [0.08..0.92] safe zone */}
      <div
        style={{
          position: "absolute",
          top: 158,
          left: 92,
          right: 92,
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
            ...cardStyle("#111111", "#FF9933"),
            boxShadow: "4px 4px 0px #FF9933",
          }}
        >
          <span style={{ color: "#FF9933", fontSize: 22, fontWeight: 900, letterSpacing: 1.4 }}>
            DAY 9
          </span>
          <span style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 800, letterSpacing: 0.9 }}>
            NIGHT RAID
          </span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            ...cardStyle("#0F172A", "#EF4444"),
            color: "#FACC15",
            fontSize: 21,
            fontWeight: 900,
            letterSpacing: 1.1,
          }}
        >
          1 TARIKH • LIVE WAR
        </div>
      </div>

      {/* MAIN BEAT HUD BADGES (Top Safe Band y = 232px) */}
      <div
        style={{
          position: "absolute",
          top: 232,
          left: 92,
          right: 92,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* BEAT 1: Pakistan Night Raid Hook */}
        {frame < 270 && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#991B1B", "#FACC15"),
              color: "#FFFFFF",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.3,
              textAlign: "center",
            }}
          >
            {frame >= 92
              ? "⚠️ PAKISTAN MISSILE LAUNCH DETECTED!"
              : "🌙 NIGHT RAID: PAKISTAN RIDGE"}
          </div>
        )}

        {/* BEAT 2: S-400 Shield & Mid-Air Intercepts */}
        {frame >= 270 && frame < 540 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle(frame >= 380 ? "#0F172A" : "#075985", "#38BDF8"),
              color: frame >= 380 ? "#FACC15" : "#E0F2FE",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.3,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={40} height={26} />
            <span>
              {frame >= 380
                ? "💥 S-400 INTERCEPT: 8/8 DESTROYED!"
                : "🛡️ S-400 AIR DEFENCE LOCKED ON!"}
            </span>
          </div>
        )}

        {/* BEAT 3a: Tank Commander @asifrider.12 */}
        {frame >= 540 && frame < 735 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 22px",
              transform: `scale(${frame >= 571 ? commanderPop : pulseScale})`,
              ...cardStyle("#FFFFFF", "#111111"),
              color: "#111111",
              fontSize: 29,
              fontWeight: 900,
              letterSpacing: 0.9,
              textAlign: "center",
            }}
          >
            <TirangaSvg width={40} height={26} />
            <span>
              {frame >= 571
                ? "TANK COMMANDER: @asifrider.12"
                : "ARJUN MBT ADVANCING..."}
            </span>
          </div>
        )}

        {/* BEAT 3b: India + Russia Flags Reveal */}
        {frame >= 735 && frame < 825 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#FFFFFF",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg />
            <span>INDIA + RUSSIA ALLIANCE</span>
            <RussiaFlagSvg />
          </div>
        )}

        {/* BEAT 3c: 16,000+ Digital Army */}
        {show16kHud && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                padding: "12px 28px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#15803D", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              16,000+ DIGITAL JAWAN 🇮🇳
            </div>

            <div
              style={{
                width: "100%",
                overflow: "hidden",
                ...cardStyle("#0F172A", "#FF9933"),
                padding: "8px 0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  whiteSpace: "nowrap",
                  transform: `translateX(${tickerShift}px)`,
                  paddingLeft: 16,
                }}
              >
                {[...TICKER_HANDLES, ...TICKER_HANDLES].map((u, idx) => (
                  <span
                    key={`${u}_${idx}`}
                    style={{
                      backgroundColor: "#FFFFFF",
                      border: "3px solid #111111",
                      borderRadius: 10,
                      padding: "4px 12px",
                      color: "#111111",
                      fontFamily: "monospace",
                      fontSize: 19,
                      fontWeight: 900,
                    }}
                  >
                    @{u}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BEAT 4: Recruitment Badges — VACANT: RAFALE PILOT & VACANT: BRAHMOS CHIEF */}
        {frame >= 948 && frame < 1122 && (
          <div
            style={{
              padding: "14px 26px",
              transform: `scale(${rafalePop})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#38BDF8",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
              textAlign: "center",
            }}
          >
            VACANT: RAFALE PILOT ✈️
          </div>
        )}

        {frame >= 1122 && frame < 1245 && (
          <div
            style={{
              padding: "14px 26px",
              transform: `scale(${brahmosPop})`,
              ...cardStyle("#0F172A", "#EF4444"),
              color: "#FACC15",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
              textAlign: "center",
            }}
          >
            VACANT: BRAHMOS CHIEF 🚀
          </div>
        )}

        {/* BEAT 5: 1 TARIKH: LIVE WAR -> SIRF YOUTUBE PAR! + LINK IN BIO SUBSCRIBE NOW */}
        {frame >= 1245 && frame < 1585 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              transform: `scale(${liveWarPop})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                ...cardStyle("#DC2626", "#FACC15"),
                color: "#FFFFFF",
                fontSize: 36,
                fontWeight: 900,
                letterSpacing: 1.5,
                textAlign: "center",
              }}
            >
              <span>🔴 1 TARIKH: LIVE WAR</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 24px",
                ...cardStyle("#FFFFFF", "#111111"),
                color: "#111111",
                fontSize: 33,
                fontWeight: 900,
                letterSpacing: 1.3,
                textAlign: "center",
              }}
            >
              <YouTubePlaySvg />
              <span>SIRF YOUTUBE PAR!</span>
            </div>

            {frame >= 1485 && (
              <div
                style={{
                  padding: "12px 28px",
                  transform: `scale(${subPop * pulseScale})`,
                  ...cardStyle("#FACC15", "#111111"),
                  color: "#111111",
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: 1.4,
                  textAlign: "center",
                }}
              >
                LINK IN BIO 👆 SUBSCRIBE NOW
              </div>
            )}
          </div>
        )}

        {/* BEAT 6: Dual Hero CTA Header */}
        {frame >= 1585 && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle(frame >= 1800 ? "#FF9933" : "#0F172A", "#FFD700"),
              color: frame >= 1800 ? "#111111" : "#FFFFFF",
              fontSize: frame >= 1800 ? 40 : 29,
              fontWeight: 900,
              letterSpacing: 1.3,
              textAlign: "center",
            }}
          >
            {frame >= 1800 ? "JAI HIND! 🇮🇳" : "@indiakifauj × @asifrider.12"}
          </div>
        )}
      </div>

      {/* BEAT 6 CLEAN BOTTOM PILL CTA (strictly inside safe zone) */}
      {shot.beat === "beat6_swoop_cta" || shot.beat === "beat6_jai_hind_cta" ? (
        <div
          style={{
            position: "absolute",
            bottom: 306,
            left: 92,
            right: 92,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#FF9933", "#111111"),
              color: "#111111",
              fontSize: 29,
              fontWeight: 900,
              letterSpacing: 1.1,
              textAlign: "center",
            }}
          >
            SHARE + COMMENT NAME → JAI HIND! 🇮🇳
          </div>
        </div>
      ) : null}

      {/* CRISP VOICEOVER SUBTITLES strictly inside [0.08..0.92] safe zone */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 196,
            left: 92,
            right: 92,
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
              fontSize: 27,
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
