// Top-Left Time Badges, Milestone Glassmorphic Card (400+ Followers / 40K+ Views), Morning Wipe & Safe-Zone CTA Buttons
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CUTS } from "./timeline";

function getTimeBadge(frame: number): { label: string; accent: string; start: number } | null {
  if (frame >= CUTS.S3_START && frame < CUTS.S3_MORNING) {
    return { label: "1:00 AM", accent: "#38BDF8", start: CUTS.S3_START };
  }
  if (frame >= CUTS.S3_MORNING && frame < CUTS.S4_START) {
    return { label: "7:00 AM", accent: "#F59E0B", start: CUTS.S3_MORNING };
  }
  if (frame >= CUTS.S4_START && frame < CUTS.S5_START) {
    return { label: "10:00 AM", accent: "#FACC15", start: CUTS.S4_START };
  }
  if (frame >= CUTS.S5_START && frame < CUTS.S6_START) {
    return { label: "3:00 PM → 7:00 PM", accent: "#FB923C", start: CUTS.S5_START };
  }
  return null;
}

interface BeatPop {
  label: string;
  accent: string;
  start: number;
  end: number;
}

function getBeatPop(frame: number): BeatPop | null {
  const beats: BeatPop[] = [
    // Bedroom phone swipe animations (0:17 - 0:22 / frames 520-668)
    { label: "↻ REFRESHING...", accent: "#38BDF8", start: 520, end: 562 },
    { label: "↻ +800 VIEWS", accent: "#38BDF8", start: 578, end: 620 },
    { label: "↻ +2.4K VIEWS", accent: "#5CC8FF", start: 632, end: 672 },
    { label: "☀️ STILL GROWING!", accent: "#F59E0B", start: 724, end: 774 },
    // Karkhana sneak checks (0:27 - 0:32)
    { label: "👀 SNEAK CHECK", accent: "#FACC15", start: 834, end: 876 },
    { label: "📱 +1.5K MORE!", accent: "#4ADE80", start: 891, end: 932 },
    { label: "🔥 VIRAL PUSH", accent: "#FB923C", start: 945, end: 984 },
    // Delayed until final cushion is fully seated at 0:35 (frame 1050)
    { label: "🛋️ SOFA DONE ✓", accent: "#22C55E", start: 1050, end: 1155 },
  ];
  for (const b of beats) {
    if (frame >= b.start && frame < b.end) return b;
  }
  return null;
}

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Top-left time badge
  const timeBadge = getTimeBadge(frame);
  const badgePop = timeBadge
    ? spring({
        frame: Math.max(0, frame - timeBadge.start),
        fps,
        config: { damping: 13, stiffness: 200 },
      })
    : 0;

  // Beat-synced pop-in pill badge (top-right / top-center clear of time badge)
  const beatPop = getBeatPop(frame);
  const beatSpring = beatPop
    ? spring({
        frame: Math.max(0, frame - beatPop.start),
        fps,
        config: { damping: 11, stiffness: 240 },
      })
    : 0;

  // Scene 2: Pop-in glassmorphic milestone card (400+ FOLLOWERS, 40,000+ VIEWS)
  const showMilestone = frame >= CUTS.S2_START + 12 && frame < CUTS.S3_START;
  const cardPop = spring({
    frame: Math.max(0, frame - (CUTS.S2_START + 12)),
    fps,
    config: { damping: 11, stiffness: 185 },
  });
  const viewsPop = spring({
    frame: Math.max(0, frame - (CUTS.S2_JUMP - 10)),
    fps,
    config: { damping: 10, stiffness: 200 },
  });
  const cardFloat = Math.sin(frame * 0.09) * 6;

  // Scene 3 Morning Fast Wipe (690-704)
  const showWipe = frame >= CUTS.S3_MORNING && frame < CUTS.S3_MORNING + 16;
  const wipeX = showWipe
    ? interpolate(frame, [CUTS.S3_MORNING, CUTS.S3_MORNING + 16], [-1150, 1200], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Scene 6: Safe-zone animated FOLLOW & SHARE buttons
  const showFollow = frame >= CUTS.S6_FOLLOW;
  const showShare = frame >= CUTS.S6_SHARE;
  const followPop = spring({
    frame: Math.max(0, frame - CUTS.S6_FOLLOW),
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const sharePop = spring({
    frame: Math.max(0, frame - CUTS.S6_SHARE),
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const ctaPulse = 1 + Math.sin(frame * 0.22) * 0.035;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle cinematic radial vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 48%, rgba(0,0,0,0) 60%, rgba(8,12,20,0.28) 100%)",
        }}
      />

      {/* Top-Left Time Badge Overlays (1:00 AM, 7:00 AM, 10:00 AM, 3:00 PM -> 7:00 PM) */}
      {timeBadge && (
        <div
          style={{
            position: "absolute",
            top: 66,
            left: 44,
            transform: `scale(${badgePop})`,
            transformOrigin: "top left",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              background: "rgba(15, 23, 42, 0.88)",
              border: "4px solid #111111",
              borderRadius: 20,
              padding: "12px 24px",
              boxShadow: "0 10px 26px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                backgroundColor: timeBadge.accent,
                border: "3px solid #111111",
              }}
            />
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 38,
                fontWeight: 900,
                color: "#F8FAFC",
                letterSpacing: 1.2,
              }}
            >
              {timeBadge.label}
            </span>
          </div>
        </div>
      )}

      {/* Beat-Synced Top-Right Pop-In Pill Badges */}
      {beatPop && (
        <div
          style={{
            position: "absolute",
            top: 158,
            right: 44,
            transform: `scale(${beatSpring}) translateY(${(1 - beatSpring) * -18}px)`,
            transformOrigin: "top right",
          }}
        >
          <div
            style={{
              background: "rgba(15, 23, 42, 0.9)",
              border: `4px solid ${beatPop.accent}`,
              borderRadius: 20,
              padding: "10px 22px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
            }}
          >
            <span
              style={{
                fontFamily: "Arial Black, Impact, sans-serif",
                fontSize: 30,
                fontWeight: 900,
                color: beatPop.accent,
                letterSpacing: 0.8,
              }}
            >
              {beatPop.label}
            </span>
          </div>
        </div>
      )}

      {/* Scene 2: Pop-in Glassmorphic Milestone Card */}
      {showMilestone && (
        <div
          style={{
            position: "absolute",
            top: 120 + cardFloat,
            right: 48,
            left: 48,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${cardPop})`,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 760,
              background: "linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(30,41,59,0.74) 100%)",
              backdropFilter: "blur(14px)",
              border: "4px solid rgba(255,255,255,0.28)",
              borderRadius: 28,
              padding: "22px 30px",
              boxShadow: "0 18px 42px rgba(0,0,0,0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#E2E8F0",
                  letterSpacing: 1,
                }}
              >
                400+ FOLLOWERS
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 52,
                  fontWeight: 900,
                  color: "#4ADE80",
                  marginTop: 6,
                  transform: `scale(${0.85 + viewsPop * 0.15})`,
                  transformOrigin: "left center",
                  textShadow: "0 4px 14px rgba(34,197,94,0.4)",
                }}
              >
                40,000+ VIEWS
              </div>
            </div>

            {/* Green Upward Arrow Badge */}
            <div
              style={{
                width: 94,
                height: 94,
                borderRadius: 24,
                background: "linear-gradient(135deg, #22C55E 0%, #16A34A 100%)",
                border: "4px solid #111111",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 24px rgba(34,197,94,0.45)",
              }}
            >
              <span
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 58,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1,
                }}
              >
                ↑
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Scene 3 Morning Sunlight Wipe */}
      {showWipe && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: wipeX,
            width: 340,
            background: "linear-gradient(90deg, rgba(255,216,168,0) 0%, rgba(255,232,190,0.92) 50%, rgba(255,216,168,0) 100%)",
            transform: "skewX(-14deg)",
          }}
        />
      )}

      {/* Scene 6: Safe-zone animated FOLLOW & SHARE CTA buttons */}
      {(showFollow || showShare) && (
        <div
          style={{
            position: "absolute",
            bottom: 148,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 28,
          }}
        >
          {showFollow && (
            <div
              style={{
                transform: `scale(${followPop * (showShare ? 1 : ctaPulse)})`,
                background: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
                border: "5px solid #111111",
                borderRadius: 24,
                padding: "18px 48px",
                boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
              }}
            >
              <span
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 2,
                }}
              >
                FOLLOW
              </span>
            </div>
          )}

          {showShare && (
            <div
              style={{
                transform: `scale(${sharePop * ctaPulse})`,
                background: "linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)",
                border: "5px solid #111111",
                borderRadius: 24,
                padding: "18px 48px",
                boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
              }}
            >
              <span
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 2,
                }}
              >
                SHARE
              </span>
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
