// 7-Scene Kinetic HUD, Red Alert Overlays, Satellite Radar, Progress Bar & Live Search UI
// Copied from Day 2's exact layout & comic-toon styling (1080x1920 safe-zone compliant),
// with Day 3's script, follower milestone (10,406 -> 25,000), and Golden Jasoos CTA text.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import type { NpcEntry } from "../day2india/crowdLayout";
import { CUTS } from "./timeline";

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFollowers = (followersData as string[]).length;

  const searchSamples = useMemo(() => {
    const list = npcsData as NpcEntry[];
    return [0, 14, 15, 5, 138, 19, 40].map((idx) => list[idx % list.length]);
  }, []);

  // Scene 1 (0..180): Red Alert Strobe + "🚨 RED ALERT: DAY 3"
  const inS1 = frame >= CUTS.S1_START && frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  const redStrobe =
    inS1
      ? 0.14 + 0.22 * Math.abs(Math.sin(frame * 0.42))
      : frame >= CUTS.S4_START && frame < CUTS.S6_START
        ? 0.10 + 0.16 * Math.abs(Math.sin(frame * 0.48))
        : 0;

  // Scene 2 (180..360): "10,000+ JAWANS DEPLOYED 🇮🇳"
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S2_END;
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 175 } });

  // Scene 3 (360..540): "S-400 • BRAHMOS • RAFALE UNLOCKED 🔓"
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S3_END;
  const s3Pop = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 13, stiffness: 175 } });

  // Scene 4 (540..760): Red Radar Grid Overlay + "B-2 STEALTH THREAT ⚠️"
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S4_END;
  const s4Pop = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 13, stiffness: 185 } });
  const radarAngle = ((frame - CUTS.S4_START) * 5.2) % 360;

  // Scene 5 (760..960): "25,000 = AGNI-5 UNLOCK 🚀" + Glowing Progress Bar
  const inS5 = frame >= CUTS.S5_START && frame < CUTS.S5_END;
  const s5Pop = spring({ frame: Math.max(0, frame - CUTS.S5_START), fps, config: { damping: 12, stiffness: 195 } });
  const targetPct = Math.min(100, (totalFollowers / 25000) * 100);
  const progressFill = inS5
    ? interpolate(frame, [CUTS.S5_START + 10, CUTS.S5_START + 55], [0, targetPct], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetPct;

  // Scene 6 (960..1320): Floating UI Search Bar Mockup + "👑 GOLDEN JASOOS TITLE | MAX SHARE + COMMENT ❤️"
  const inS6 = frame >= CUTS.S6_START && frame < CUTS.S6_END;
  const s6Pop = spring({ frame: Math.max(0, frame - CUTS.S6_START), fps, config: { damping: 13, stiffness: 180 } });
  const s6Dt = Math.max(0, frame - CUTS.S6_START);
  const searchIdx = Math.floor(s6Dt / 42) % searchSamples.length;
  const activeNpc = searchSamples[searchIdx];
  const typingU = Math.min(1, (s6Dt % 42) / 18);
  const typedHandle = `@${activeNpc.username}`.slice(
    0,
    Math.max(1, Math.ceil(`@${activeNpc.username}`.length * typingU))
  );
  const showMatch = (s6Dt % 42) >= 16;

  // Scene 7 (1320..1590): "MISSION ABHI BAAKI HAI! 🇮🇳" + "BHARAT MATA KI JAI!"
  const inS7 = frame >= CUTS.S7_START;
  const s7Pop = spring({ frame: Math.max(0, frame - CUTS.S7_START), fps, config: { damping: 12, stiffness: 180 } });
  const showJai = frame >= CUTS.S7_START + 110;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Cinematic vignette (exact Day 2 style) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0) 64%, rgba(12,10,8,0.32) 100%)",
        }}
      />

      {/* Red Alert Flashing Edge Strobe (Scene 1, 4 & 5) */}
      {redStrobe > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 110px rgba(239, 68, 68, ${redStrobe * 1.4})`,
            background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 52%, rgba(220,38,38,${redStrobe}) 100%)`,
          }}
        />
      )}

      {/* Scene 4 Red Satellite Radar Grid Overlay */}
      {inS4 && (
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
              border: "3px solid rgba(239, 68, 68, 0.55)",
              boxShadow: "inset 0 0 40px rgba(239, 68, 68, 0.18)",
              background: `conic-gradient(from ${radarAngle}deg, rgba(239,68,68,0.34) 0deg, rgba(239,68,68,0) 52deg, rgba(239,68,68,0) 360deg)`,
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
              border: "2px dashed rgba(248, 113, 113, 0.65)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Scene 1 Kinetic Header: "🚨 RED ALERT: DAY 3" */}
      {inS1 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 52,
            right: 52,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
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
              🚨 RED ALERT: DAY 3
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
              SABHI JAWAN SAVDHAN • BORDER ALERT
            </div>
          </div>
        </div>
      )}

      {/* Scene 2 Kinetic Header: "10,000+ JAWANS DEPLOYED 🇮🇳" */}
      {inS2 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s2Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.6), inset 0 0 0 3px #FF9933",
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
              {totalFollowers.toLocaleString("en-IN")} JAWANS DEPLOYED 🇮🇳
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
              10,000+ TARGET POORA HO CHUKA HAI ✅
            </div>
          </div>
        </div>
      )}

      {/* Scene 3 Kinetic Header: "S-400 • BRAHMOS • RAFALE 🔓" */}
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
              🔓 S-400 • BRAHMOS • RAFALE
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
              SUDARSHAN CHAKRA DEFENSE UNLOCKED!
            </div>
          </div>
        </div>
      )}

      {/* Scene 4 Kinetic Header: "B-2 STEALTH THREAT ⚠️" */}
      {inS4 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s4Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #7F1D1D 100%)",
              border: "5px solid #111111",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65), inset 0 0 0 3px #EF4444",
              borderRadius: 22,
              padding: "15px 34px",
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
              B-2 STEALTH THREAT ⚠️
            </div>
            <div
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 21,
                fontWeight: 800,
                color: "#FEE2E2",
                letterSpacing: 1.8,
                marginTop: 4,
              }}
            >
              NAYI CHUNAUTI • BORDER RADAR ALERT
            </div>
          </div>
        </div>
      )}

      {/* Scene 5 Unlock Goal HUD: "25,000 = AGNI-5 🚀" + Glowing Progress Bar */}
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
              transform: `scale(${s5Pop})`,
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
                  fontSize: 42,
                  fontWeight: 900,
                  color: "#FACC15",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                25,000 = AGNI-5 MISSILE 🚀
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
                KYA HAMARI FAUJ MISSION POORA KAR PAYEGI?
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 300,
              left: 64,
              right: 64,
              background: "rgba(17, 17, 17, 0.9)",
              border: "4px solid #111111",
              boxShadow: "0 12px 30px rgba(0,0,0,0.65), inset 0 0 0 2px #FF9933",
              borderRadius: 22,
              padding: "18px 24px",
              transform: `scale(${s5Pop})`,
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
              <span
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 25,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                {totalFollowers.toLocaleString("en-IN")} / 25,000 FOLLOWERS
              </span>
              <span
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#FACC15",
                }}
              >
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
                  boxShadow: "0 0 18px rgba(250,204,21,0.8)",
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Scene 6: Floating UI Search Bar Mockup + "👑 GOLDEN JASOOS TITLE | MAX SHARE + COMMENT ❤️" */}
      {inS6 && (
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
              gap: 14,
              transform: `scale(${s6Pop})`,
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
                👑 CHAHIYE EK JASOOS • GOLDEN JASOOS TITLE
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
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 28,
                    fontWeight: 900,
                    color: "#111111",
                  }}
                >
                  🔍 {typedHandle}
                </span>
                <span
                  style={{
                    fontFamily: "Arial Black, sans-serif",
                    fontSize: 18,
                    color: "#111111",
                    background: "#FACC15",
                    padding: "6px 14px",
                    borderRadius: 10,
                  }}
                >
                  JASOOS 👑
                </span>
              </div>
              {showMatch && (
                <div
                  style={{
                    marginTop: 10,
                    background: "rgba(234, 179, 8, 0.2)",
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
                    GOLDEN JASOOS 👑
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
              transform: `scale(${s6Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #FF9933 0%, #EA580C 100%)",
                border: "5px solid #111111",
                boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
                borderRadius: 22,
                padding: "16px 26px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 32,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 1,
                  textShadow: "0 3px 0 #111111",
                }}
              >
                MAX SHARE + COMMENT ❤️ = GOLDEN JASOOS 👑
              </div>
            </div>
          </div>
        </>
      )}

      {/* Scene 7: "MISSION ABHI BAAKI HAI! 🇮🇳" + "BHARAT MATA KI JAI!" */}
      {inS7 && (
        <>
          <div
            style={{
              position: "absolute",
              top: 124,
              left: 48,
              right: 48,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s7Pop})`,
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
