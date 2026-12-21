// 10-Scene Kinetic HUD, Emergency Strobe, Radar Sweeps, 10K+ Counter, 25K Progress Bar,
// Floating Share/Red-Heart UI, Golden Jasoos Metallic Badge & Final Golden Light Sweep
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import type { NpcEntry } from "./crowdLayout";
import { CUTS } from "./timeline";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFollowers = (followersData as string[]).length;

  const searchSamples = useMemo(() => {
    const list = npcsData as NpcEntry[];
    return [0, 14, 15, 5, 138, 19, 40].map((idx) => list[idx % list.length]);
  }, []);

  // Scene 1 (0..90): Emergency Strobe + EMERGENCY ALERT card
  const inS1 = frame >= CUTS.S1_START && frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 13, stiffness: 210 } });

  // Scene 2 (90..186): Border Alert + Drone Dive Radar Pulse (136..186)
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S2_END;
  const inS2Radar = frame >= 136 && frame < CUTS.S2_END;
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 185 } });

  // Scene 3 (186..330): Golden 10,000+ Counter -> TARGET COMPLETED flash card
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S3_END;
  const s3Pop = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 13, stiffness: 180 } });
  const animatedArmyCount = Math.round(
    interpolate(frame, [CUTS.S3_START + 6, CUTS.S3_START + 86], [1000, totalFollowers], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const showTargetDone = frame >= 278 && frame < CUTS.S4_START;
  const donePop = spring({ frame: Math.max(0, frame - 278), fps, config: { damping: 11, stiffness: 220 } });

  // Scene 4 (330..465): S-400 SUDARSHAN CHAKRA UNLOCKED
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S4_END;
  const s4Pop = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 12, stiffness: 185 } });

  // Scene 5 (465..645): 4 Fast Cuts (BrahMos -> Rafale -> S-400 Radar -> Digital Defence Glow)
  const inS5 = frame >= CUTS.S5_START && frame < CUTS.S5_END;
  const inS5Radar = frame >= 560 && frame < 605;
  const inS5Glow = frame >= 605 && frame < CUTS.S5_END;
  const s5Label =
    frame < 510
      ? { title: "🚀 BRAHMOS SUPERSONIC", sub: "PRECISION STRIKE LAUNCHPAD ACTIVE", col: "#FACC15" }
      : frame < 560
        ? { title: "✈️ IAF RAFALE FLYOVER", sub: "AIR SUPERIORITY SQUADRON DEPLOYED", col: "#FF9933" }
        : frame < 605
          ? { title: "📡 S-400 RADAR LOCK", sub: "360° SUDARSHAN CHAKRA TRACKING", col: "#4ADE80" }
          : { title: "⚡ DIGITAL DEFENCE STRENGTH", sub: "NEXT-LEVEL AIR & BORDER SHIELD ACTIVE", col: "#38BDF8" };

  // Scene 6 (645..867): Snap-zoom warning -> B-2 Stealth Bomber Radar Warning
  const inS6 = frame >= CUTS.S6_START && frame < CUTS.S6_END;
  const inS6Radar = frame >= 705 && frame < CUTS.S6_END;
  const s6Pop = spring({ frame: Math.max(0, frame - CUTS.S6_START), fps, config: { damping: 13, stiffness: 200 } });

  // Scene 7 (867..1072): 25,000 Progress Bar + NEXT UNLOCK: AGNI-5
  const inS7 = frame >= CUTS.S7_START && frame < CUTS.S7_END;
  const s7Pop = spring({ frame: Math.max(0, frame - CUTS.S7_START), fps, config: { damping: 12, stiffness: 195 } });
  const targetPct = Math.min(100, (totalFollowers / 25000) * 100);
  const progressFill = inS7
    ? interpolate(frame, [CUTS.S7_START + 8, CUTS.S7_START + 62], [0, targetPct], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetPct;
  const showAgniBadge = frame >= 995 && frame < CUTS.S8_START;
  const agniPop = spring({ frame: Math.max(0, frame - 995), fps, config: { damping: 12, stiffness: 200 } });

  // Scene 8 (1072..1174): Mission Question Banner
  const inS8 = frame >= CUTS.S8_START && frame < CUTS.S8_END;
  const s8Pop = spring({ frame: Math.max(0, frame - CUTS.S8_START), fps, config: { damping: 13, stiffness: 185 } });

  // Scene 9 (1174..1446): Secret JASOOS Whisper -> Floating Share & Red Hearts UI -> Golden Jasoos Title
  const inS9 = frame >= CUTS.S9_START && frame < CUTS.S9_END;
  const inS9Whisper = frame >= CUTS.S9_START && frame < 1240;
  const inS9Share = frame >= 1240 && frame < 1370;
  const inS9Golden = frame >= 1370 && frame < CUTS.S10_START;
  const s9Pop = spring({ frame: Math.max(0, frame - CUTS.S9_START), fps, config: { damping: 13, stiffness: 185 } });
  const s9Dt = Math.max(0, frame - 1240);
  const searchIdx = Math.floor(s9Dt / 34) % searchSamples.length;
  const activeNpc = searchSamples[searchIdx];
  const typingU = Math.min(1, (s9Dt % 34) / 14);
  const typedHandle = `@${activeNpc.username}`.slice(
    0,
    Math.max(1, Math.ceil(`@${activeNpc.username}`.length * typingU))
  );
  const showMatch = (s9Dt % 34) >= 12;

  // Scene 10 (1446..1590): Mission Abhi Baaki Hai -> Bharat Mata Ki Jai + Golden Light Sweep
  const inS10 = frame >= CUTS.S10_START;
  const s10Pop = spring({ frame: Math.max(0, frame - CUTS.S10_START), fps, config: { damping: 12, stiffness: 185 } });
  const showJai = frame >= 1512;
  const jaiPop = spring({ frame: Math.max(0, frame - 1512), fps, config: { damping: 12, stiffness: 195 } });
  const sweepX = showJai
    ? interpolate(frame, [1512, 1590], [-45, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : -45;

  const redStrobe =
    inS1 || inS2
      ? 0.14 + 0.22 * Math.abs(Math.sin(frame * 0.45))
      : inS6
        ? 0.1 + 0.16 * Math.abs(Math.sin(frame * 0.48))
        : inS9Whisper
          ? 0.24 + 0.1 * Math.sin(frame * 0.3)
          : 0;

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

      {/* Red Strobe Alert Overlay (Scenes 1, 2, 6, 9A) */}
      {redStrobe > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 115px rgba(239, 68, 68, ${redStrobe * 1.45})`,
            background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 50%, rgba(220,38,38,${redStrobe}) 100%)`,
          }}
        />
      )}

      {/* Radar Pulse Overlay (Scene 2B, Scene 5C, Scene 6B/6C) */}
      {(inS2Radar || inS5Radar || inS6Radar) && (
        <AbsoluteFill
          style={{
            backgroundImage: inS5Radar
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
              border: inS5Radar ? "3px solid rgba(74,222,128,0.55)" : "3px solid rgba(239,68,68,0.55)",
              background: inS5Radar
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
              border: inS5Radar ? "2px dashed rgba(74,222,128,0.65)" : "2px dashed rgba(248,113,113,0.65)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Scene 1: EMERGENCY ALERT Card */}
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
                letterSpacing: 2.5,
                marginTop: 4,
              }}
            >
              INDIA KI FAUJ • HIGH ALERT DAY 3
            </div>
          </div>
        </div>
      )}

      {/* Scene 2: BORDER ALERT Card */}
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
                fontSize: 40,
                fontWeight: 900,
                color: "#FACC15",
                letterSpacing: 1.5,
                textShadow: "0 4px 0 #111111",
              }}
            >
              ⚠️ BORDER PAR KHATRA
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
              SABHI JAWAN TURANT SAVDHAN HO JAYEN
            </div>
          </div>
        </div>
      )}

      {/* Scene 3: Golden 10,000+ Counter + TARGET COMPLETED Flash Card */}
      {inS3 && (
        <>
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
                background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
                border: "5px solid #111111",
                boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #FACC15",
                borderRadius: 24,
                padding: "16px 34px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 48,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                {animatedArmyCount.toLocaleString("en-IN")}+ JAWANS 🇮🇳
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
                10,000 SE ZYADA FAUJI DEPLOYED
              </div>
            </div>
          </div>

          {showTargetDone && (
            <div
              style={{
                position: "absolute",
                bottom: 300,
                left: 56,
                right: 56,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${donePop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #15803D 0%, #14532D 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #86EFAC",
                  borderRadius: 22,
                  padding: "14px 34px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: 2,
                    textShadow: "0 3px 0 #111111",
                  }}
                >
                  ✅ 10,000 TARGET COMPLETED!
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scene 4: S-400 UNLOCKED Shield Card */}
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
              background: "linear-gradient(135deg, #14532D 0%, #18181B 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #4ADE80",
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
              🔓 S-400 UNLOCKED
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
              SUDARSHAN CHAKRA AIR DEFENCE ACTIVE
            </div>
          </div>
        </div>
      )}

      {/* Scene 5: BrahMos, Rafale, S-400 Radar -> Digital Defence Strength Glow Card */}
      {inS5 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 118,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                background: inS5Glow
                  ? "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)"
                  : "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
                border: "5px solid #111111",
                boxShadow: inS5Glow
                  ? "0 0 36px rgba(56,189,248,0.85), inset 0 0 0 3px #38BDF8"
                  : `0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px ${s5Label.col}`,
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
                  color: s5Label.col,
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                {s5Label.title}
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
                {s5Label.sub}
              </div>
            </div>
          </div>

          {inS5Glow && (
            <div
              style={{
                position: "absolute",
                bottom: 295,
                left: 60,
                right: 60,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(15, 23, 42, 0.9)",
                  border: "4px solid #38BDF8",
                  boxShadow: "0 0 32px rgba(56,189,248,0.65)",
                  borderRadius: 20,
                  padding: "14px 30px",
                  textAlign: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "Arial Black, sans-serif",
                    fontSize: 28,
                    fontWeight: 900,
                    color: "#E0F2FE",
                    letterSpacing: 1.5,
                  }}
                >
                  BRAHMOS • RAFALE • S-400 NETWORK ONLINE
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scene 6: Snap-Zoom Alert -> B-2 Stealth Bomber Radar Warning */}
      {inS6 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s6Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #7F1D1D 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.7), inset 0 0 0 3px #EF4444",
              borderRadius: 22,
              padding: "15px 32px",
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
              {inS6Radar ? "⚠️ B-2 STEALTH BOMBER" : "⚠️ LEKIN RUKO!"}
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 20,
                fontWeight: 800,
                color: "#FEE2E2",
                letterSpacing: 1.8,
                marginTop: 4,
              }}
            >
              {inS6Radar ? "UNKNOWN STEALTH SIGNATURE DETECTED" : "NAYI CHUNAUTI SAMNE AA RAHI HAI"}
            </div>
          </div>
        </div>
      )}

      {/* Scene 7: 25,000 Progress Bar + Golden NEXT UNLOCK: AGNI-5 Badge */}
      {inS7 && (
        <>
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
                background: "linear-gradient(135deg, #991B1B 0%, #450A0A 100%)",
                border: "5px solid #111111",
                boxShadow: "0 12px 28px rgba(0,0,0,0.68), inset 0 0 0 3px #FACC15",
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
                  color: "#FACC15",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                TARGET: 25,000 FOLLOWERS 🎯
              </div>
              <div
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#FEF08A",
                  letterSpacing: 1.8,
                  marginTop: 4,
                }}
              >
                SABSE BADA HATHIYAR UNLOCK HOGA!
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 300,
              left: 64,
              right: 64,
              background: "rgba(17, 17, 17, 0.92)",
              border: "4px solid #111111",
              boxShadow: "0 12px 30px rgba(0,0,0,0.65), inset 0 0 0 2px #FF9933",
              borderRadius: 22,
              padding: "18px 24px",
              transform: `scale(${s7Pop})`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                {totalFollowers.toLocaleString("en-IN")} / 25,000
              </span>
              <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 23, fontWeight: 900, color: "#FACC15" }}>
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

          {showAgniBadge && (
            <div
              style={{
                position: "absolute",
                bottom: 430,
                left: 80,
                right: 80,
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
                  padding: "12px 28px",
                  textAlign: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 34,
                    fontWeight: 900,
                    color: "#111111",
                    letterSpacing: 1.5,
                  }}
                >
                  🚀 NEXT UNLOCK: AGNI-5
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scene 8: Kya Hamari Fauj Ye Mission Poora Kar Payegi? */}
      {inS8 && (
        <div
          style={{
            position: "absolute",
            top: 122,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s8Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #FF9933",
              borderRadius: 24,
              padding: "16px 30px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 36,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.2,
                textShadow: "0 3px 0 #111111",
              }}
            >
              KYA HAMARI FAUJ MISSION POORA KAR PAYEGI? 🇮🇳
            </div>
          </div>
        </div>
      )}

      {/* Scene 9: Secret JASOOS Whisper -> Floating Share & Red Hearts UI -> Golden Jasoos Title */}
      {inS9 && (
        <>
          {inS9Whisper && (
            <div
              style={{
                position: "absolute",
                top: 126,
                left: 56,
                right: 56,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s9Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #450A0A 0%, #18181B 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.8), inset 0 0 0 3px #EF4444",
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
                    color: "#FCA5A5",
                    letterSpacing: 2,
                    textShadow: "0 4px 0 #111111",
                  }}
                >
                  🕵️ CHAHIYE EK JASOOS!
                </div>
              </div>
            </div>
          )}

          {inS9Share && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 118,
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
                    padding: "16px 24px",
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
                    }}
                  >
                    📤 MAX SHARE + ❤️ RED HEARTS IN COMMENTS
                  </div>
                  <div
                    style={{
                      background: "#FFFDF5",
                      border: "3px solid #111111",
                      borderRadius: 16,
                      padding: "12px 18px",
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
                        marginTop: 10,
                        background: "rgba(234, 179, 8, 0.22)",
                        border: "2px solid #FACC15",
                        borderRadius: 12,
                        padding: "8px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                        🪖 {activeNpc.name}
                      </span>
                      <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 18, color: "#FACC15" }}>
                        TOP JASOOS 👑
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: 290,
                  left: 48,
                  right: 48,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    background: "linear-gradient(135deg, #DC2626 0%, #EA580C 100%)",
                    border: "5px solid #111111",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
                    borderRadius: 22,
                    padding: "14px 26px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "Arial Black, Impact, sans-serif",
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      textShadow: "0 3px 0 #111111",
                    }}
                  >
                    📤 SHARE + COMMENT ❤️❤️❤️
                  </div>
                </div>
              </div>
            </>
          )}

          {inS9Golden && (
            <div
              style={{
                position: "absolute",
                top: 120,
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
                  USERNAME KE UPAR GOLDEN BADGE!
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scene 10: MISSION ABHI BAAKI HAI -> BHARAT MATA KI JAI + Golden Light Sweep */}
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
              top: 124,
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
                padding: "16px 34px",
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
                MISSION ABHI BAAKI HAI! 🇮🇳
              </div>
            </div>
          </div>

          {showJai && (
            <div
              style={{
                position: "absolute",
                bottom: 300,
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
