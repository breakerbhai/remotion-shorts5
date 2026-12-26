// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") ZERO-BLUR OVERLAYS
// STRICT RULES:
// - ZERO backdropFilter, ZERO backdrop-filter, ZERO CSS blur() anywhere.
// - Zero-lag badges synced 6-12 frames ahead of every spoken cue.
// - ALL HUD cards, counters, progress bar, subtitles & badges inside [0.08..0.92] safe zone (>= 92px X, >= 158px Y).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import followersRaw from "../../data/followers.json";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { getActiveDay8Subtitle, getDay8Shot } from "./timeline";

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

const LockIconSvg: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <path
      d="M12 17 V12 A8 8 0 0 1 28 12 V17"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <rect x="7" y="17" width="26" height="19" rx="4" fill="#FFFFFF" stroke="#111111" strokeWidth="2.5" />
    <circle cx="20" cy="25" r="3" fill="#DC2626" />
    <rect x="18.5" y="26" width="3" height="5" fill="#DC2626" />
  </svg>
);

export const Day8Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = getDay8Shot(frame);
  const subtitle = getActiveDay8Subtitle(frame);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.025;
  const likesPop = frame >= 96 && frame < 198 ? spring2ndOrder((frame - 96) / 12) : 1;
  const russiaPop = frame >= 198 && frame < 294 ? spring2ndOrder((frame - 198) / 14) : 1;
  const commanderPop = frame >= 552 && frame < 812 ? spring2ndOrder((frame - 552) / 14) : 1;
  const lockPop = frame >= 1105 && frame < 1376 ? spring2ndOrder((frame - 1105) / 12) : 1;

  const show16kHud = frame >= 920 && frame < 1105;
  const tickerShift = -(((Math.max(0, frame - 920)) * 9) % 3400);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Beat 2 Subtle Crisp Threat Frame (zero blur) */}
      {frame >= 294 && frame < 498 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "10px solid #DC2626",
            boxSizing: "border-box",
            opacity: 0.45 + 0.3 * Math.sin(frame * 0.35),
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
            DAY 8
          </span>
          <span style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 800, letterSpacing: 0.9 }}>
            DIGITAL ARMY
          </span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            ...cardStyle("#0F172A", "#FFD700"),
            color: "#FFD700",
            fontSize: 21,
            fontWeight: 900,
            letterSpacing: 1.1,
          }}
        >
          16K+ • TARGET 25K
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
        {/* BEAT 1a: Cover Hook */}
        {frame < 96 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 22px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#DC2626", "#FFD700"),
              color: "#FFFFFF",
              fontSize: 31,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            <TirangaSvg />
            <span>16,000+ DIGITAL ARMY READY!</span>
          </div>
        )}

        {/* BEAT 1b: Frame 96 — "5,000 LIKES DONE!" pops right before "5,000 likes" */}
        {frame >= 96 && frame < 198 && (
          <div
            style={{
              padding: "14px 30px",
              transform: `scale(${likesPop})`,
              ...cardStyle("#FACC15", "#111111"),
              color: "#111111",
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: 1.6,
              textAlign: "center",
            }}
          >
            5,000 LIKES DONE! 🔥
          </div>
        )}

        {/* BEAT 1c: Frame 198..294 — Russia Ally Entry */}
        {frame >= 198 && frame < 294 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${russiaPop})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#FFFFFF",
              fontSize: 33,
              fontWeight: 900,
              letterSpacing: 1.3,
              textAlign: "center",
            }}
          >
            <TirangaSvg />
            <span>RUSSIA ALLY ENTRY!</span>
            <RussiaFlagSvg />
          </div>
        )}

        {/* BEAT 2: Heavy 3-Nation Enemy Ridge */}
        {frame >= 294 && frame < 498 && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#991B1B", "#FFD700"),
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            3-NATION RIDGE: PAK • CHN • USA
          </div>
        )}

        {/* BEAT 3: Tank Commander @asifrider.12 Hero Entry */}
        {frame >= 498 && frame < 812 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 22px",
              transform: `scale(${frame >= 552 ? commanderPop : pulseScale})`,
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
              {frame >= 552
                ? "TANK COMMANDER: @asifrider.12"
                : "ARJUN MBT ADVANCING..."}
            </span>
          </div>
        )}

        {/* BEAT 4a: Russia Ka Saath */}
        {shot.beat === "beat4_russia_ally" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#FFFFFF",
              fontSize: 33,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            <RussiaFlagSvg />
            <span>RUSSIA KA SAATH!</span>
          </div>
        )}

        {/* BEAT 4b: BrahMos Isolated */}
        {shot.beat === "beat4_brahmos" && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#22C55E"),
              color: "#4ADE80",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.3,
            }}
          >
            BRAHMOS KI SPEED ✅
          </div>
        )}

        {/* BEAT 4c: S-400 Isolated */}
        {shot.beat === "beat4_s400" && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#7DD3FC",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.3,
            }}
          >
            S-400 KA SHIELD ✅
          </div>
        )}

        {/* BEAT 4d: 16,000+ JOINED HUD Counter + Live Followers Strip */}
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
                padding: "12px 30px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#15803D", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 40,
                fontWeight: 900,
                letterSpacing: 1.6,
              }}
            >
              16,000+ JOINED 🇮🇳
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

        {/* BEAT 5a: Agni-5 Locked + 16,000+ / 25,000 Digital Jawan Progress Bar */}
        {frame >= 1105 && frame < 1376 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              transform: `scale(${lockPop})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 24px",
                ...cardStyle("#DC2626", "#111111"),
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              <LockIconSvg />
              <span>AGNI-5: LOCKED</span>
            </div>

            <div
              style={{
                width: "100%",
                padding: "14px 18px",
                ...cardStyle("#0F172A", "#FACC15"),
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  color: "#FFFFFF",
                  fontSize: 25,
                  fontWeight: 900,
                  letterSpacing: 0.8,
                }}
              >
                <span>16,000+ / 25,000 DIGITAL JAWAN</span>
                <span style={{ color: "#FACC15" }}>64%</span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: 28,
                  backgroundColor: "#1E293B",
                  border: "3px solid #111111",
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: "64%",
                    height: "100%",
                    background: "linear-gradient(90deg, #FF9933 0%, #FACC15 100%)",
                    borderRight: "4px solid #111111",
                  }}
                />
              </div>

              <div
                style={{
                  color: "#FACC15",
                  fontSize: 23,
                  fontWeight: 900,
                  textAlign: "center",
                  letterSpacing: 0.8,
                }}
              >
                ~9,000 AUR CHAHIYE — AGNI-5 UNLOCK
              </div>
            </div>
          </div>
        )}

        {/* BEAT 5b: Ending Dual Hero Pose CTA */}
        {frame >= 1376 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                padding: "12px 26px",
                transform: `scale(${pulseScale})`,
                ...cardStyle(frame >= 1485 ? "#FF9933" : "#DC2626", "#FFD700"),
                color: frame >= 1485 ? "#111111" : "#FFFFFF",
                fontSize: frame >= 1485 ? 42 : 30,
                fontWeight: 900,
                letterSpacing: 1.4,
                textAlign: "center",
              }}
            >
              {frame >= 1485 ? "JAI HIND! 🇮🇳" : "FOLLOW KARO • AGLA COMMANDER TUM!"}
            </div>
          </div>
        )}
      </div>

      {/* CRISP VOICEOVER SUBTITLES strictly inside [0.08..0.92] safe zone */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 214,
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
              fontSize: 28,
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
