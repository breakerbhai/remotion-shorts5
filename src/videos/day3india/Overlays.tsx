// 10-Scene Kinetic HUD synced to exact 48.2s (1446 frames @ 30fps) audio:
// - Emergency Strobe, Radar Sweeps, S-400 Active, Missile Action
// - Dramatic KALI 5000 reveal (pure typography/HUD — zero extra 3D models!)
// - Clean unobstructed close-up framing for Indian Jawans white chest nameplates (S6 & S9)
// - 37,000 JAWANS counter (S7) -> 37,000 to 40,000 target progression (S8)
// - Existing share UI, red-heart UI & Golden Jasoos title (S9) -> Final golden sweep (S10)
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import npcsData from "../../data/npcs.json";
import type { NpcEntry } from "./crowdLayout";
import { CUTS } from "./timeline";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const searchSamples = useMemo(() => {
    const list = npcsData as NpcEntry[];
    return [0, 14, 15, 5, 138, 19, 40].map((idx) => list[idx % list.length]);
  }, []);

  // Scene 01 (0..120 | 00:00–00:04): Emergency Opening
  const inS1 = frame >= CUTS.S1_START && frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 13, stiffness: 210 } });

  // Scene 02 (120..270 | 00:04–00:09): Enemy Force
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S2_END;
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 185 } });

  // Scene 03 (270..420 | 00:09–00:14): S-400 Defence
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S3_END;
  const s3Pop = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 12, stiffness: 190 } });

  // Scene 04 (420..570 | 00:14–00:19): Missile Action
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S4_END;
  const s4Pop = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 12, stiffness: 195 } });

  // Scene 05 (570..720 | 00:19–00:24): KALI 5000 Reveal (bold dramatic HUD typography)
  const inS5 = frame >= CUTS.S5_START && frame < CUTS.S5_END;
  const s5Pop = spring({ frame: Math.max(0, frame - CUTS.S5_START), fps, config: { damping: 11, stiffness: 185 } });
  const kaliBigPop = spring({ frame: Math.max(0, frame - (CUTS.S5_START + 22)), fps, config: { damping: 10, stiffness: 200 } });
  const kaliGlowPulse = inS5 ? 0.65 + 0.35 * Math.sin(frame * 0.28) : 0;

  // Scene 06 (720..870 | 00:24–00:29): Indian Jawans close-up (keep center/lower clear!)
  const inS6 = frame >= CUTS.S6_START && frame < CUTS.S6_END;
  const s6Pop = spring({ frame: Math.max(0, frame - CUTS.S6_START), fps, config: { damping: 13, stiffness: 185 } });

  // Scene 07 (870..1020 | 00:29–00:34): Massive Army Formation — 37,000 JAWANS counter
  const inS7 = frame >= CUTS.S7_START && frame < CUTS.S7_END;
  const s7Pop = spring({ frame: Math.max(0, frame - CUTS.S7_START), fps, config: { damping: 12, stiffness: 185 } });
  const animated37k = Math.round(
    interpolate(frame, [CUTS.S7_START + 4, CUTS.S7_START + 72], [10406, 37000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Scene 08 (1020..1170 | 00:34–00:39): 40,000 Target (37,000 -> 40,000) + KALI 5000 unlock target
  const inS8 = frame >= CUTS.S8_START && frame < CUTS.S8_END;
  const s8Pop = spring({ frame: Math.max(0, frame - CUTS.S8_START), fps, config: { damping: 12, stiffness: 190 } });
  const animatedTarget = Math.round(
    interpolate(frame, [CUTS.S8_START + 10, CUTS.S8_START + 105], [37000, 40000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const progressPct = interpolate(frame, [CUTS.S8_START + 10, CUTS.S8_START + 105], [92.5, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Scene 09 (1170..1320 | 00:39–00:44): Jawans & Engagement (Share UI, Red Hearts & Golden Jasoos)
  const inS9 = frame >= CUTS.S9_START && frame < CUTS.S9_END;
  const inS9Share = frame >= CUTS.S9_START && frame < 1260;
  const inS9Golden = frame >= 1260 && frame < CUTS.S10_START;
  const s9Dt = Math.max(0, frame - CUTS.S9_START);
  const searchIdx = Math.floor(s9Dt / 30) % searchSamples.length;
  const activeNpc = searchSamples[searchIdx];
  const typingU = Math.min(1, (s9Dt % 30) / 12);
  const typedHandle = `@${activeNpc.username}`.slice(
    0,
    Math.max(1, Math.ceil(`@${activeNpc.username}`.length * typingU))
  );
  const showMatch = (s9Dt % 30) >= 11;

  // Scene 10 (1320..1446 | 00:44–00:48.2): Final Army Shot + Golden Light Sweep
  const inS10 = frame >= CUTS.S10_START;
  const s10Pop = spring({ frame: Math.max(0, frame - CUTS.S10_START), fps, config: { damping: 12, stiffness: 185 } });
  const showJai = frame >= 1368;
  const jaiPop = spring({ frame: Math.max(0, frame - 1368), fps, config: { damping: 12, stiffness: 195 } });
  const sweepX = showJai
    ? interpolate(frame, [1368, 1446], [-45, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : -45;

  const redStrobe =
    inS1 || inS2
      ? 0.14 + 0.22 * Math.abs(Math.sin(frame * 0.45))
      : inS4
        ? 0.08 + 0.14 * Math.abs(Math.sin(frame * 0.5))
        : inS8
          ? 0.12 + 0.18 * Math.abs(Math.sin(frame * 0.46))
          : 0;

  const showRadar = inS2 || inS3 || inS8;
  const radarGreen = inS3;
  const radarAngle = (frame * 5.6) % 360;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0) 64%, rgba(12,10,8,0.34) 100%)",
        }}
      />

      {/* Red Strobe Alert Overlay (Scenes 1, 2, 4, 8) */}
      {redStrobe > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 115px rgba(239, 68, 68, ${redStrobe * 1.45})`,
            background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 50%, rgba(220,38,38,${redStrobe}) 100%)`,
          }}
        />
      )}

      {/* Existing Radar Grid & Sweep Overlay (Scenes 2, 3, 8) */}
      {showRadar && (
        <AbsoluteFill
          style={{
            backgroundImage: radarGreen
              ? "linear-gradient(rgba(74,222,128,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.16) 1px, transparent 1px)"
              : "linear-gradient(rgba(239,68,68,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.18) 1px, transparent 1px)",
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
              border: radarGreen ? "3px solid rgba(74,222,128,0.55)" : "3px solid rgba(239,68,68,0.55)",
              background: radarGreen
                ? `conic-gradient(from ${radarAngle}deg, rgba(74,222,128,0.32) 0deg, rgba(74,222,128,0) 54deg, rgba(74,222,128,0) 360deg)`
                : `conic-gradient(from ${radarAngle}deg, rgba(239,68,68,0.35) 0deg, rgba(239,68,68,0) 54deg, rgba(239,68,68,0) 360deg)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 360,
              height: 360,
              marginLeft: -180,
              marginTop: -180,
              borderRadius: "50%",
              border: radarGreen ? "2px dashed rgba(74,222,128,0.65)" : "2px dashed rgba(248,113,113,0.65)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Scene 01: EMERGENCY OPENING */}
      {inS1 && (
        <div
          style={{
            position: "absolute",
            top: 120,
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
              padding: "16px 36px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 48,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 2,
                textShadow: "0 4px 0 #111111",
              }}
            >
              🚨 EMERGENCY ALERT
            </div>
            <div
              style={{
                fontFamily: "Arial Black, sans-serif",
                fontSize: 22,
                fontWeight: 900,
                color: "#FEF08A",
                letterSpacing: 2.2,
                marginTop: 4,
              }}
            >
              MISSILE & DRONE ATTACK DETECTED
            </div>
          </div>
        </div>
      )}

      {/* Scene 02: ENEMY FORCE */}
      {inS2 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s2Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #991B1B 0%, #18181B 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #F87171",
              borderRadius: 22,
              padding: "15px 34px",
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
              ⚠️ DUSHMAN KA HAMLA
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 21,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: 2,
                marginTop: 4,
              }}
            >
              6 TANKS • 280 SOLDIERS • 5 JETS
            </div>
          </div>
        </div>
      )}

      {/* Scene 03: S-400 DEFENCE */}
      {inS3 && (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s3Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #14532D 0%, #18181B 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #4ADE80",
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
                color: "#FACC15",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111",
              }}
            >
              🛡️ S-400 ACTIVE
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 21,
                fontWeight: 800,
                color: "#4ADE80",
                letterSpacing: 2,
                marginTop: 4,
              }}
            >
              SUDARSHAN CHAKRA DEFENCE LOCKED
            </div>
          </div>
        </div>
      )}

      {/* Scene 04: MISSILE ACTION */}
      {inS4 && (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s4Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #FF9933",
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
                color: "#FF9933",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111",
              }}
            >
              🚀 MISSILE LAUNCH
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 20,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: 1.8,
                marginTop: 4,
              }}
            >
              EK BHI MISSILE BACHKAR NAHI NIKLEGI
            </div>
          </div>
        </div>
      )}

      {/* Scene 05: KALI 5000 REVEAL (Pure HUD & bold dramatic typography — NO new 3D model!) */}
      {inS5 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s5Pop})`,
            }}
          >
            <div
              style={{
                background: "rgba(15, 23, 42, 0.92)",
                border: "4px solid #38BDF8",
                boxShadow: `0 0 ${26 + kaliGlowPulse * 20}px rgba(56,189,248,0.75)`,
                borderRadius: 20,
                padding: "12px 30px",
                textAlign: "center",
              }}
            >
              <span
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#E0F2FE",
                  letterSpacing: 2.6,
                }}
              >
                ⚡ COMING NEXT — FUTURISTIC LASER WEAPON
              </span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: "40%",
              left: 40,
              right: 40,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${Math.max(0.01, kaliBigPop)})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #0F172A 100%)",
                border: "6px solid #111111",
                boxShadow: `0 0 ${38 + kaliGlowPulse * 34}px rgba(56,189,248,0.92), inset 0 0 0 4px #38BDF8`,
                borderRadius: 28,
                padding: "26px 46px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 96,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 4,
                  lineHeight: 1.0,
                  textShadow: "0 6px 0 #111111, 0 0 28px rgba(56,189,248,0.95)",
                }}
              >
                KALI 5000
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 25,
                  fontWeight: 900,
                  color: "#E0F2FE",
                  letterSpacing: 2.5,
                  marginTop: 12,
                }}
              >
                NA GOLI, NA MISSILE — SEEDHA LASER ATTACK
              </div>
            </div>
          </div>
        </>
      )}

      {/* Scene 06: INDIAN JAWANS (Minimal top header so soldier faces & white chest nameplates stay 100% clear) */}
      {inS6 && (
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 56,
            right: 56,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s6Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "4px solid #111111",
              boxShadow: "0 10px 24px rgba(0,0,0,0.6), inset 0 0 0 2px #FF9933",
              borderRadius: 20,
              padding: "12px 32px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 38,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 2,
                textShadow: "0 3px 0 #111111",
              }}
            >
              🇮🇳 INDIAN JAWANS
            </div>
          </div>
        </div>
      )}

      {/* Scene 07: MASSIVE ARMY FORMATION — 37,000 JAWANS Counter */}
      {inS7 && (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s7Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #FACC15",
              borderRadius: 24,
              padding: "16px 36px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 52,
                fontWeight: 900,
                color: "#FACC15",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111",
              }}
            >
              {animated37k.toLocaleString("en-IN")} JAWANS 🇮🇳
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 21,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: 2.2,
                marginTop: 4,
              }}
            >
              MASSIVE INDIAN ARMY FORMATION
            </div>
          </div>
        </div>
      )}

      {/* Scene 08: 40,000 TARGET (37,000 -> 40,000 Progression + KALI 5000 Unlock Target) */}
      {inS8 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 118,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s8Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #991B1B 0%, #450A0A 100%)",
                border: "5px solid #111111",
                boxShadow: "0 12px 28px rgba(0,0,0,0.7), inset 0 0 0 3px #FACC15",
                borderRadius: 24,
                padding: "16px 32px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                KALI 5000 UNLOCK TARGET
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#FEF08A",
                  letterSpacing: 2,
                  marginTop: 4,
                }}
              >
                37,000 → 40,000 JAWANS
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 300,
              left: 60,
              right: 60,
              background: "rgba(17, 17, 17, 0.94)",
              border: "5px solid #111111",
              boxShadow: "0 12px 30px rgba(0,0,0,0.7), inset 0 0 0 3px #FF9933",
              borderRadius: 22,
              padding: "20px 26px",
              transform: `scale(${s8Pop})`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
                {animatedTarget.toLocaleString("en-IN")} / 40,000
              </span>
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 24, fontWeight: 900, color: "#38BDF8" }}>
                KALI 5000 ⚡
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 30,
                background: "#27272A",
                borderRadius: 15,
                border: "3px solid #111111",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #FF9933 0%, #FACC15 58%, #22C55E 100%)",
                  boxShadow: "0 0 20px rgba(250,204,21,0.9)",
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Scene 09: JAWANS AND ENGAGEMENT (Share UI, Red Hearts & Golden Jasoos Title) */}
      {inS9 && (
        <>
          {inS9Share && (
            <div
              style={{
                position: "absolute",
                top: 94,
                left: 48,
                right: 48,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  background: "rgba(24, 24, 27, 0.94)",
                  border: "4px solid #111111",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.65), inset 0 0 0 3px #FACC15",
                  borderRadius: 24,
                  padding: "14px 22px",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial, sans-serif",
                    fontSize: 19,
                    fontWeight: 900,
                    color: "#FACC15",
                    letterSpacing: 1.5,
                    marginBottom: 8,
                    textAlign: "center",
                  }}
                >
                  📤 FOLLOW • COMMENT NAME • SHARE ❤️❤️❤️
                </div>
                <div
                  style={{
                    background: "#FFFFFF",
                    border: "3px solid #111111",
                    borderRadius: 14,
                    padding: "10px 18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontFamily: "monospace", fontSize: 27, fontWeight: 900, color: "#111111" }}>
                    🔍 {typedHandle}
                  </span>
                  <span
                    style={{
                      fontFamily: "Arial Black, sans-serif",
                      fontSize: 18,
                      color: "#FFFFFF",
                      background: "#DC2626",
                      padding: "6px 14px",
                      borderRadius: 10,
                    }}
                  >
                    ❤️ SHARE
                  </span>
                </div>
                {showMatch && (
                  <div
                    style={{
                      marginTop: 8,
                      background: "rgba(234, 179, 8, 0.24)",
                      border: "2px solid #FACC15",
                      borderRadius: 12,
                      padding: "6px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                      🪖 {activeNpc.name}
                    </span>
                    <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 18, color: "#FACC15" }}>
                      GOLDEN JASOOS 👑
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {inS9Golden && (
            <div
              style={{
                position: "absolute",
                top: 110,
                left: 52,
                right: 52,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #78350F 0%, #FACC15 50%, #92400E 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 36px rgba(250,204,21,0.55), inset 0 0 0 3px #FFFBEB",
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
                  👑 GOLDEN JASOOS TITLE
                </div>
                <div
                  style={{
                    fontFamily: "Arial Black, sans-serif",
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#7F1D1D",
                    letterSpacing: 1.5,
                    marginTop: 4,
                  }}
                >
                  FOLLOW • COMMENT • SHARE ❤️❤️❤️
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scene 10: FINAL ARMY SHOT — JAY HIND! / BHARAT MATA KI JAI! + Golden Light Sweep */}
      {inS10 && (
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
              top: 120,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s10Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 32px rgba(0,0,0,0.65)",
                borderRadius: 24,
                padding: "16px 38px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#111111",
                  letterSpacing: 2,
                }}
              >
                JAY HIND! 🇮🇳
              </div>
            </div>
          </div>

          {showJai && (
            <div
              style={{
                position: "absolute",
                bottom: 290,
                left: 52,
                right: 52,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${jaiPop})`,
              }}
            >
              <div
                style={{
                  background: "rgba(17, 17, 17, 0.92)",
                  border: "4px solid #FF9933",
                  boxShadow: "0 12px 28px rgba(0,0,0,0.7)",
                  borderRadius: 20,
                  padding: "14px 36px",
                }}
              >
                <span
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 42,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: 2,
                    textShadow: "0 3px 0 #111111",
                  }}
                >
                  BHARAT MATA KI JAI! 🇮🇳
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
