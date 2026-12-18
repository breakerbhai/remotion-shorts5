// Animated HUD, Safe-Zone Badges & 105-Follower Pop-Up Cascade for Day2IndiaKiFauj (1080x1920)
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import followersData from "../../data/followers.json";
import { CUTS } from "./timeline";

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface CascadeItem {
  label: string;
  spawnFrame: number;
  laneX: number; // percent 8..62
  startY: number; // px from top
  risePx: number;
  accent: string;
}

const ACCENTS = ["#FF9933", "#FFFFFF", "#138808"] as const;

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Build 105-item cascade from verified followers.json (93 handles) + #94..#105 FAUJ badges
  const cascadeItems = useMemo<CascadeItem[]>(() => {
    const rawList = followersData as string[];
    const items: CascadeItem[] = [];
    const total = 105;
    const span = CUTS.S4_END - CUTS.S4_PHASE_B - 14; // ~178 frames of rapid pop-pop-pop
    for (let i = 0; i < total; i++) {
      const name = i < rawList.length ? `@${rawList[i]}` : `🇮🇳 FAUJI #${i + 1}`;
      const lane = i % 3;
      const laneBase = lane === 0 ? 7 : lane === 1 ? 35 : 62;
      const jitterX = (seeded(i, 5) - 0.5) * 8;
      items.push({
        label: name,
        spawnFrame: CUTS.S4_PHASE_B + Math.floor((i / total) * span),
        laneX: Math.max(4, Math.min(68, laneBase + jitterX)),
        startY: 1320 + (i % 4) * 58 + seeded(i, 9) * 30,
        risePx: 440 + seeded(i, 13) * 140,
        accent: ACCENTS[i % ACCENTS.length],
      });
    }
    return items;
  }, []);

  // Scene 1: Top safe-zone stats badge ("11.9K VIEWS | 105 FOLLOWS")
  const showS1 = frame >= CUTS.S1_START && frame < CUTS.S1_END;
  const s1Pop = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  // Scene 2: Subtle China Enemy Tag
  const showS2 = frame >= CUTS.S2_START && frame < CUTS.S2_END;
  const s2Pop = spring({
    frame: Math.max(0, frame - CUTS.S2_START),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  // Scene 3: Tank Unlock Banner + Hero Golden Rim Glow when turning proud
  const s3Glow =
    frame >= CUTS.S3_PROUD && frame < CUTS.S4_START
      ? interpolate(frame, [CUTS.S3_PROUD, CUTS.S3_PROUD + 20, CUTS.S4_START - 12, CUTS.S4_START], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const showTankUnlock = frame >= CUTS.S3_TANK && frame < CUTS.S4_START;
  const tankUnlockPop = spring({
    frame: Math.max(0, frame - CUTS.S3_TANK),
    fps,
    config: { damping: 12, stiffness: 185 },
  });

  // Scene 4: Live 105 Army Counter Badge (top safe-zone)
  const showS4Counter = frame >= CUTS.S4_START && frame < CUTS.S5_START;
  const s4CounterPop = spring({
    frame: Math.max(0, frame - CUTS.S4_START),
    fps,
    config: { damping: 13, stiffness: 180 },
  });
  const poppedHandlesCount =
    frame < CUTS.S4_PHASE_B
      ? Math.min(11, Math.max(1, Math.floor(((frame - CUTS.S4_START) / (CUTS.S4_PHASE_B - CUTS.S4_START)) * 11) + 1))
      : Math.min(105, 11 + Math.floor(((frame - CUTS.S4_PHASE_B) / (CUTS.S4_END - CUTS.S4_PHASE_B)) * 94));

  // Scene 5: Clean Bottom Safe-Zone CTA Badge ('FOLLOW + COMMENT "INDIA" | DAY 3: NEXT UNLOCK')
  const showS5Cta = frame >= CUTS.S5_START + 10;
  const s5CtaPop = spring({
    frame: Math.max(0, frame - (CUTS.S5_START + 10)),
    fps,
    config: { damping: 12, stiffness: 180 },
  });
  const s5Pulse = 1 + Math.sin(Math.max(0, frame - CUTS.S5_START) * 0.18) * 0.02;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0) 64%, rgba(12,10,8,0.28) 100%)",
        }}
      />

      {/* Scene 3 golden pride rim glow */}
      {s3Glow > 0 && (
        <AbsoluteFill
          style={{
            opacity: s3Glow,
            background:
              "radial-gradient(circle at 50% 46%, rgba(255,153,51,0.16) 0%, rgba(255,183,77,0.06) 52%, rgba(0,0,0,0) 82%)",
          }}
        />
      )}

      {/* Scene 1: Top safe-zone Day 2 Stats Badge */}
      {showS1 && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s1Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #18181B 0%, #27272A 100%)",
              border: "4px solid #111111",
              boxShadow: "0 10px 26px rgba(0,0,0,0.55), inset 0 0 0 3px #FF9933",
              borderRadius: 22,
              padding: "14px 32px",
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 38,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.5,
                textShadow: "0 3px 0 #111111",
              }}
            >
              11.9K VIEWS <span style={{ color: "#FF9933" }}>|</span>{" "}
              <span style={{ color: "#4ADE80" }}>105 FOLLOWS</span>
            </span>
          </div>
        </div>
      )}

      {/* Scene 2: Enemy Threat Badge */}
      {showS2 && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s2Pop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #DC2626 0%, #991B1B 100%)",
              border: "4px solid #111111",
              borderRadius: 22,
              padding: "12px 32px",
              boxShadow: "0 10px 26px rgba(0,0,0,0.55)",
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 36,
                fontWeight: 900,
                color: "#FEF08A",
                letterSpacing: 1.5,
                textShadow: "0 3px 0 #111111",
              }}
            >
              DAY 2 CHALLENGE · 105 VS ARMY
            </span>
          </div>
        </div>
      )}

      {/* Scene 3: First Heavy Battle Tank Unlock Banner */}
      {showTankUnlock && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 48,
            right: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${tankUnlockPop})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(90deg, #FF9933 0%, #F59E0B 50%, #138808 100%)",
              border: "4px solid #111111",
              borderRadius: 22,
              padding: "14px 34px",
              boxShadow: "0 12px 28px rgba(0,0,0,0.58)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 36,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.4,
                textShadow: "0 3px 0 #111111",
              }}
            >
              UNLOCKED: HEAVY BATTLE TANK
            </div>
          </div>
        </div>
      )}

      {/* Scene 4: Top Safe-Zone Live 105 Fauj Counter */}
      {showS4Counter && (
        <div
          style={{
            position: "absolute",
            top: 108,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s4CounterPop})`,
          }}
        >
          <div
            style={{
              background: "rgba(17, 17, 17, 0.88)",
              border: "3px solid #FF9933",
              borderRadius: 20,
              padding: "10px 30px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.55)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span
              style={{
                fontFamily: "Arial, sans-serif",
                fontSize: 22,
                fontWeight: 900,
                color: "#FF9933",
                letterSpacing: 2,
              }}
            >
              INDIA KI FAUJ
            </span>
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 42,
                fontWeight: 900,
                color: "#FFFFFF",
              }}
            >
              {poppedHandlesCount}
            </span>
          </div>
        </div>
      )}

      {/* Scene 4 Phase B: Rapid Cascading Pop-Up Animation of ALL 105 Follower Handles */}
      {frame >= CUTS.S4_PHASE_B && frame < CUTS.S5_START + 55 && (
        <AbsoluteFill>
          {cascadeItems.map((item, idx) => {
            const dt = frame - item.spawnFrame;
            const life = 54;
            if (dt < 0 || dt > life) return null;
            const u = dt / life;
            // Crisp bounce pop-in over first 10 frames
            const popScale =
              dt < 10
                ? interpolate(dt, [0, 6, 10], [0.25, 1.16, 1.0], { extrapolateRight: "clamp" })
                : 1.0;
            const opacity =
              dt < 5
                ? dt / 5
                : u > 0.72
                  ? interpolate(u, [0.72, 1.0], [1, 0], { extrapolateRight: "clamp" })
                  : 1;
            const y = item.startY - u * item.risePx;

            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${item.laneX}%`,
                  top: y,
                  opacity,
                  transform: `scale(${popScale})`,
                  transformOrigin: "center bottom",
                  background: "rgba(17, 17, 17, 0.88)",
                  border: `3px solid ${item.accent}`,
                  borderRadius: 999,
                  padding: "6px 16px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.48)",
                  whiteSpace: "nowrap",
                  maxWidth: 340,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <span
                  style={{
                    fontFamily: "Arial Black, Arial, sans-serif",
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: 0.4,
                    textShadow: "0 2px 0 #000000",
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Scene 5: Bottom Safe-Zone CTA Badge */}
      {showS5Cta && (
        <div
          style={{
            position: "absolute",
            bottom: 136,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${s5CtaPop * s5Pulse})`,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #FF9933 0%, #EA580C 48%, #138808 100%)",
              border: "5px solid #111111",
              borderRadius: 26,
              padding: "18px 28px",
              boxShadow: "0 16px 36px rgba(0,0,0,0.68)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 34,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.1,
                lineHeight: 1.2,
                textShadow: "0 4px 0 #111111, 0 0 16px rgba(0,0,0,0.45)",
              }}
            >
              FOLLOW + COMMENT &quot;INDIA&quot;
              <br />
              <span style={{ color: "#FEF08A", fontSize: 30 }}>DAY 3: NEXT UNLOCK</span>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
