// 7-Scene Kinetic HUD for Day4IndiaKiFauj (2130 frames @ 30fps):
// - Red strobe EMERGENCY! EMERGENCY! + impact flash
// - 1 Lakh Threat / 20,000+ Enemy Radar HUD
// - Golden Jasoos (@gumnaam_a_333) Entry card
// - China + Pakistan + USA JOINED alert HUD
// - 10,406 / 25,000 Counter + FOLLOW = ADMISSION + Agni-5 silhouette unlock preview
// - Face-Off (10,406 vs 1,00,000+) & Day 5 Final Secret File cliffhanger
// - Comment Bait ("KIS DESH KO BULAYEIN? YA HUM AKELE KAAFI HAIN?") + blinking comment icon + JAI HIND!
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import followersData from "../../data/followers.json";
import { CUTS, MISSILE_IMPACT_FRAME } from "./timeline";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFollowers = (followersData as string[]).length;

  const inS1 = frame >= CUTS.S1_START && frame < CUTS.S2_START;
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S3_START;
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S4_START;
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S5_START;
  const inS5 = frame >= CUTS.S5_START && frame < CUTS.S6_START;
  const inS6 = frame >= CUTS.S6_START && frame < CUTS.S7_START;
  const inS7 = frame >= CUTS.S7_START;

  const s1Pop = spring({ frame, fps, config: { damping: 13, stiffness: 210 } });
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 185 } });
  const s3Pop = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 12, stiffness: 190 } });
  const s4Pop = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 12, stiffness: 200 } });
  const s5Pop = spring({ frame: Math.max(0, frame - CUTS.S5_START), fps, config: { damping: 12, stiffness: 195 } });
  const s6Pop = spring({ frame: Math.max(0, frame - CUTS.S6_START), fps, config: { damping: 13, stiffness: 185 } });
  const s7Pop = spring({ frame: Math.max(0, frame - CUTS.S7_START), fps, config: { damping: 13, stiffness: 190 } });

  // Missile impact flash in Scene 1
  const impactFlash =
    frame >= MISSILE_IMPACT_FRAME && frame < MISSILE_IMPACT_FRAME + 14
      ? Math.pow(1 - (frame - MISSILE_IMPACT_FRAME) / 14, 1.8) * 0.72
      : 0;

  // Red strobe on emergencies & threats
  const redStrobe = inS1
    ? 0.16 + 0.24 * Math.abs(Math.sin(frame * 0.5))
    : inS2
      ? 0.1 + 0.15 * Math.abs(Math.sin(frame * 0.42))
      : inS4
        ? 0.14 + 0.2 * Math.abs(Math.sin(frame * 0.48))
        : frame >= 1620 && frame < CUTS.S7_START
          ? 0.22 + 0.1 * Math.sin(frame * 0.3)
          : 0;

  const radarAngle = (frame * 5.6) % 360;
  const targetPct = Math.min(100, (totalFollowers / 25000) * 100);
  const progressFill = inS5
    ? interpolate(frame, [CUTS.S5_START + 10, CUTS.S5_START + 90], [0, targetPct], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetPct;
  const agniPop = spring({ frame: Math.max(0, frame - 1210), fps, config: { damping: 12, stiffness: 205 } });

  const inS6Cliffhanger = frame >= 1620 && frame < CUTS.S7_START;
  const showJai = frame >= 1950;
  const jaiPop = spring({ frame: Math.max(0, frame - 1950), fps, config: { damping: 12, stiffness: 195 } });
  const sweepX = showJai
    ? interpolate(frame, [1950, 2130], [-45, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : -45;
  const commentBlink = Math.sin(frame * 0.45) > -0.25 ? 1 : 0.35;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0) 64%, rgba(12,10,8,0.34) 100%)",
        }}
      />

      {/* Red Strobe Alert */}
      {redStrobe > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 120px rgba(239, 68, 68, ${redStrobe * 1.45})`,
            background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 50%, rgba(220,38,38,${redStrobe}) 100%)`,
          }}
        />
      )}

      {/* Scene 1 Missile Impact Flash */}
      {impactFlash > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(255,247,204,${impactFlash}) 0%, rgba(255,107,26,${impactFlash * 0.65}) 45%, rgba(0,0,0,0) 85%)`,
          }}
        />
      )}

      {/* Radar Grid Overlay on Enemy Scans (S2 & S4) */}
      {(inS2 || inS4) && (
        <AbsoluteFill
          style={{
            backgroundImage:
              "linear-gradient(rgba(239,68,68,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.16) 1px, transparent 1px)",
            backgroundSize: "90px 90px",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 720,
              height: 720,
              marginLeft: -360,
              marginTop: -360,
              borderRadius: "50%",
              border: "3px solid rgba(239,68,68,0.52)",
              background: `conic-gradient(from ${radarAngle}deg, rgba(239,68,68,0.3) 0deg, rgba(239,68,68,0) 54deg, rgba(239,68,68,0) 360deg)`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* SCENE 1 (0..180): EMERGENCY! EMERGENCY! (clean top card only) */}
      {inS1 && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s1Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #DC2626 0%, #7F1D1D 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #FCA5A5",
              borderRadius: 24,
              padding: "16px 34px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111",
              }}
            >
              🚨 EMERGENCY! EMERGENCY!
            </div>
            <div
              style={{
                fontFamily: "Arial Black, sans-serif",
                fontSize: 22,
                fontWeight: 900,
                color: "#FEF08A",
                letterSpacing: 2,
                marginTop: 4,
              }}
            >
              {frame >= MISSILE_IMPACT_FRAME ? "💥 ENEMY MISSILE STRIKE AT BORDER!" : "INDIA KI FAUJ • DAY 4 ALERT"}
            </div>
          </div>
        </div>
      )}

      {/* SCENE 2 (180..450): 1 LAKH THREAT / 20,000+ RENDERED */}
      {inS2 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 116,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s2Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #991B1B 0%, #18181B 100%)",
                border: "5px solid #111111",
                boxShadow: "0 12px 28px rgba(0,0,0,0.7), inset 0 0 0 3px #F87171",
                borderRadius: 24,
                padding: "16px 32px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 42,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                ⚠️ 1,00,000 ENEMY THREAT!
              </div>
              <div
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: 1.6,
                  marginTop: 4,
                }}
              >
                20,000+ SOLDIERS • TANKS & MISSILES EVERY 25M
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 290,
              left: 72,
              right: 72,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                background: "rgba(17, 17, 17, 0.9)",
                border: "4px solid #EF4444",
                borderRadius: 18,
                padding: "12px 26px",
                textAlign: "center",
              }}
            >
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FCA5A5" }}>
                ✈️ FIGHTER JETS & BALLISTIC MISSILES LOCKED
              </span>
            </div>
          </div>
        </>
      )}

      {/* SCENE 3 (450..780): GOLDEN JASOOS ENTRY (@gumnaam_a_333) */}
      {inS3 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 116,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s3Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #78350F 0%, #FACC15 50%, #92400E 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 34px rgba(250,204,21,0.5), inset 0 0 0 3px #FFFBEB",
                borderRadius: 24,
                padding: "16px 32px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 40,
                  fontWeight: 900,
                  color: "#111111",
                  letterSpacing: 1.5,
                }}
              >
                👑 GOLDEN JASOOS RETURNS!
              </div>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 26,
                  fontWeight: 900,
                  color: "#7F1D1D",
                  marginTop: 4,
                }}
              >
                @gumnaam_a_333 • SECRET INTEL
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 290,
              left: 72,
              right: 72,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                background: "rgba(24, 24, 27, 0.92)",
                border: "4px solid #FACC15",
                borderRadius: 20,
                padding: "12px 26px",
                textAlign: "center",
              }}
            >
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FEF08A" }}>
                📁 BORDER KE US PAAR SE KHUFIA KHABAR!
              </span>
            </div>
          </div>
        </>
      )}

      {/* SCENE 4 (780..1080): AMERICA REVEAL (USA JOINED) */}
      {inS4 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 116,
              left: 44,
              right: 44,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s4Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #1E3A8A 0%, #991B1B 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 32px rgba(0,0,0,0.75), inset 0 0 0 3px #FACC15",
                borderRadius: 24,
                padding: "16px 30px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 42,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                🚨 USA JOINED!
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 21,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.4,
                  marginTop: 4,
                }}
              >
                CHINA + PAKISTAN + AMERICA DEFENSE SYSTEM
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 290,
              left: 60,
              right: 60,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                background: "rgba(15, 23, 42, 0.92)",
                border: "4px solid #38BDF8",
                boxShadow: "0 0 28px rgba(56,189,248,0.55)",
                borderRadius: 20,
                padding: "12px 26px",
                textAlign: "center",
              }}
            >
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#E0F2FE" }}>
                🇺🇸 B-2 STEALTH + HEAVY MISSILE DEFENSE
              </span>
            </div>
          </div>
        </>
      )}

      {/* SCENE 5 (1080..1380): MID-VIDEO CTA (10,406 / 25,000 + FOLLOW = ADMISSION + AGNI-5) */}
      {inS5 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 116,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s5Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FF9933 0%, #EA580C 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 30px rgba(0,0,0,0.65), inset 0 0 0 3px #FFFBEB",
                borderRadius: 24,
                padding: "16px 32px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 42,
                  fontWeight: 900,
                  color: "#111111",
                  letterSpacing: 1.5,
                }}
              >
                🇮🇳 FOLLOW = ADMISSION
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 1.6,
                  textShadow: "0 2px 0 #111111",
                  marginTop: 4,
                }}
              >
                25,000 TARGET PAR AGNI-5 UNLOCK HOGA!
              </div>
            </div>
          </div>

          {/* 10,406 / 25,000 Progress Bar */}
          <div
            style={{
              position: "absolute",
              bottom: 295,
              left: 60,
              right: 60,
              background: "rgba(17, 17, 17, 0.94)",
              border: "4px solid #111111",
              boxShadow: "0 12px 30px rgba(0,0,0,0.68), inset 0 0 0 2px #FF9933",
              borderRadius: 22,
              padding: "18px 24px",
              transform: `scale(${s5Pop})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                {totalFollowers.toLocaleString("en-IN")} / 25,000
              </span>
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 24, fontWeight: 900, color: "#FACC15" }}>
                AGNI-5 🔒
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 28,
                background: "#27272A",
                borderRadius: 14,
                border: "3px solid #111111",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressFill}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #FF9933 0%, #FACC15 65%, #22C55E 100%)",
                  boxShadow: "0 0 18px rgba(250,204,21,0.85)",
                }}
              />
            </div>
          </div>

          {frame >= 1210 && (
            <div
              style={{
                position: "absolute",
                bottom: 430,
                left: 72,
                right: 72,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${agniPop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #FDE047 0%, #D97706 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 10px 26px rgba(0,0,0,0.7)",
                  borderRadius: 20,
                  padding: "12px 26px",
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 32, fontWeight: 900, color: "#111111" }}>
                  🚀 AGNI-5 SILHOUETTE UNLOCK PREVIEW
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* SCENE 6 (1380..1740): FACE-OFF & DAY 5 CLIFFHANGER */}
      {inS6 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 118,
              left: 44,
              right: 44,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s6Pop})`,
            }}
          >
            <div
              style={{
                background: inS6Cliffhanger
                  ? "linear-gradient(135deg, #450A0A 0%, #18181B 100%)"
                  : "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
                border: "5px solid #111111",
                boxShadow: inS6Cliffhanger
                  ? "0 14px 32px rgba(239,68,68,0.45), inset 0 0 0 3px #FACC15"
                  : "0 12px 28px rgba(0,0,0,0.7), inset 0 0 0 3px #FF9933",
                borderRadius: 24,
                padding: "16px 30px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 38,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.4,
                  textShadow: "0 3px 0 #111111",
                }}
              >
                {inS6Cliffhanger ? "📁 @gumnaam_a_333 SECRET FILE" : "🇮🇳 10,406 VS 1,00,000+ ⚔️"}
              </div>
              <div
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: 1.4,
                  marginTop: 4,
                }}
              >
                {inS6Cliffhanger ? "EK AAKHIRI RAAZ JO KAL SAB PALAT DEGA!" : "3 SUPERPOWERS VS LONE INDIAN ARMY"}
              </div>
            </div>
          </div>

          {inS6Cliffhanger && (
            <div
              style={{
                position: "absolute",
                bottom: 295,
                left: 80,
                right: 80,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(17,17,17,0.92)",
                  border: "4px solid #EF4444",
                  borderRadius: 20,
                  padding: "12px 28px",
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 28, fontWeight: 900, color: "#FCA5A5" }}>
                  ⏳ DAY 5 FILE REVEAL COMING...
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* SCENE 7 (1740..2130): COMMENT BAIT & JAI HIND! CLOSE */}
      {inS7 && (
        <>
          {showJai && (
            <AbsoluteFill
              style={{
                background: `linear-gradient(110deg, rgba(255,227,168,0) ${sweepX - 24}%, rgba(255,227,168,0.34) ${sweepX}%, rgba(255,227,168,0) ${sweepX + 24}%)`,
              }}
            />
          )}

          <div
            style={{
              position: "absolute",
              top: 116,
              left: 44,
              right: 44,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s7Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 30px rgba(0,0,0,0.7), inset 0 0 0 3px #FF9933",
                borderRadius: 24,
                padding: "18px 28px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.2,
                  lineHeight: 1.22,
                  textShadow: "0 3px 0 #111111",
                }}
              >
                KIS DESH KO BULAYEIN? YA HUM AKELE KAAFI HAIN?
              </div>
              <div
                style={{
                  marginTop: 10,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#DC2626",
                  border: "3px solid #111111",
                  borderRadius: 14,
                  padding: "6px 18px",
                  opacity: commentBlink,
                }}
              >
                <span style={{ fontSize: 24 }}>💬</span>
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 22, fontWeight: 900, color: "#FFFFFF" }}>
                  COMMENT NOW!
                </span>
              </div>
            </div>
          </div>

          {showJai && (
            <div
              style={{
                position: "absolute",
                bottom: 295,
                left: 56,
                right: 56,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${jaiPop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 30px rgba(0,0,0,0.72)",
                  borderRadius: 22,
                  padding: "14px 44px",
                }}
              >
                <span
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 48,
                    fontWeight: 900,
                    color: "#111111",
                    letterSpacing: 3,
                  }}
                >
                  JAI HIND! 🇮🇳
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
