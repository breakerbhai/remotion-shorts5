// 5-Phase Kinetic Military HUD, Weapon Unlocks, 25K Mission Bar & Synced Captions
// Strictly compliant with 1080x1920 (9:16) mobile safe zones (top >= 110px, bottom >= 240px, sides >= 48px)
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import followersData from "../../data/followers.json";
import { CUTS } from "./timeline";

interface CaptionLine {
  start: number;
  end: number;
  text: string;
  accent?: string;
}

const CAPTIONS: readonly CaptionLine[] = [
  { start: 0, end: 105, text: "EMERGENCY! SABHI JAWAN SAVDHAN HO JAYEN!", accent: "#EF4444" },
  { start: 105, end: 180, text: "BORDER PAR KHATRE KA ALERT JARI HO CHUKA HAI!", accent: "#F87171" },
  { start: 180, end: 328, text: "10,000+ JAWAN! TARGET POORA HO CHUKA HAI 🇮🇳", accent: "#22C55E" },
  { start: 328, end: 462, text: "S-400 SUDARSHAN CHAKRA SYSTEM UNLOCK! 🔓", accent: "#FACC15" },
  { start: 462, end: 542, text: "BRAHMOS • RAFALE • S-400 — NEW DEFENSE LEVEL!", accent: "#38BDF8" },
  { start: 542, end: 724, text: "NAYI CHUNAUTI: B-2 STEALTH BOMBER THREAT ⚠️", accent: "#EF4444" },
  { start: 724, end: 868, text: "NEXT TARGET: 25,000 FOLLOWERS → AGNI-5 🚀", accent: "#FACC15" },
  { start: 868, end: 960, text: "KYA HAMARI FAUJ MISSION POORA KAR PAYEGI?", accent: "#FFFFFF" },
  { start: 960, end: 1172, text: "CHAHIYE EK JASOOS! MAX SHARE + COMMENT ❤️", accent: "#FACC15" },
  { start: 1172, end: 1320, text: "MILEGA USERNAME PAR GOLDEN JASOOS TITLE 👑", accent: "#FDE047" },
  { start: 1320, end: 1450, text: "JAWANON, MISSION ABHI BAAKI HAI!", accent: "#FF9933" },
  { start: 1450, end: 1590, text: "APNI TAQAT DIKHAO — BHARAT MATA KI JAI! 🇮🇳", accent: "#22C55E" },
];

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFollowers = (followersData as string[]).length;

  const inS1 = frame < CUTS.S2_START;
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S3_START;
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S4_START;
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S5_START;
  const inS5 = frame >= CUTS.S5_START;

  const alertStrobe = inS1
    ? 0.14 + 0.2 * Math.abs(Math.sin(frame * 0.44))
    : inS3 && frame < 720
      ? 0.08 + 0.12 * Math.abs(Math.sin(frame * 0.38))
      : 0;

  const popS1 = spring({ frame, fps, config: { damping: 13, stiffness: 185 } });
  const popS2 = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 180 } });
  const popS3 = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 13, stiffness: 180 } });
  const popS4 = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 13, stiffness: 180 } });
  const popS5 = spring({ frame: Math.max(0, frame - CUTS.S5_START), fps, config: { damping: 13, stiffness: 180 } });

  const progressPct = inS3
    ? interpolate(frame, [CUTS.S3_START + 120, CUTS.S3_START + 250], [0, (totalFollowers / 25000) * 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : (totalFollowers / 25000) * 100;

  const activeCaption = CAPTIONS.find((c) => frame >= c.start && frame < c.end) ?? CAPTIONS[CAPTIONS.length - 1];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle grounded vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 94% 84% at 50% 48%, rgba(0,0,0,0) 62%, rgba(8,10,14,0.42) 100%)",
        }}
      />

      {/* Red Alert Edge Strobe */}
      {alertStrobe > 0 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 110px rgba(220, 38, 38, ${alertStrobe * 1.4})`,
            background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 54%, rgba(220,38,38,${alertStrobe}) 100%)`,
          }}
        />
      )}

      {/* TOP SAFE-ZONE HUD (top >= 115px, sides >= 56px) */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {/* Phase 1 (0..180): Red Alert Frontline Banner */}
        {inS1 && (
          <div
            style={{
              transform: `scale(${popS1})`,
              background: "linear-gradient(135deg, rgba(185,28,28,0.95) 0%, rgba(69,10,10,0.95) 100%)",
              border: "3px solid #FCA5A5",
              borderRadius: 18,
              padding: "14px 28px",
              textAlign: "center",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
            }}
          >
            <div style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 40, color: "#FFFFFF", letterSpacing: 1.5 }}>
              🚨 BORDER RED ALERT
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 800, color: "#FDE047", marginTop: 4 }}>
              {totalFollowers.toLocaleString("en-IN")} JAWANS ON FRONTLINE 🇮🇳
            </div>
          </div>
        )}

        {/* Phase 2 (180..540): 10K Target + S-400 / BrahMos / Rafale Unlocked */}
        {inS2 && (
          <div
            style={{
              transform: `scale(${popS2})`,
              background: "linear-gradient(135deg, rgba(15,23,42,0.94) 0%, rgba(20,83,45,0.94) 100%)",
              border: "3px solid #4ADE80",
              borderRadius: 18,
              padding: "14px 28px",
              textAlign: "center",
              boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
            }}
          >
            <div style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 38, color: "#4ADE80", letterSpacing: 1 }}>
              ✅ 10,000+ TARGET COMPLETE
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 23, fontWeight: 900, color: "#FACC15", marginTop: 6 }}>
              🔓 S-400 SUDARSHAN CHAKRA • BRAHMOS • RAFALE
            </div>
          </div>
        )}

        {/* Phase 3 (540..960): B-2 Threat + 25,000 Target Progress Bar -> Agni-5 */}
        {inS3 && (
          <div
            style={{
              transform: `scale(${popS3})`,
              width: "100%",
              maxWidth: 880,
              background: "rgba(12, 15, 22, 0.92)",
              border: "3px solid #F59E0B",
              borderRadius: 18,
              padding: "14px 26px",
              textAlign: "center",
              boxShadow: "0 12px 30px rgba(0,0,0,0.7)",
            }}
          >
            <div style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 34, color: "#F87171" }}>
              ⚠️ B-2 STEALTH THREAT DETECTED
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 22, fontWeight: 900, color: "#FACC15", marginTop: 6 }}>
              NEXT MISSION: 25,000 FOLLOWERS → 🔒 AGNI-5
            </div>
            <div
              style={{
                marginTop: 10,
                height: 22,
                width: "100%",
                background: "#1E293B",
                borderRadius: 999,
                overflow: "hidden",
                border: "2px solid #475569",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progressPct.toFixed(1)}%`,
                  background: "linear-gradient(90deg, #FF9933 0%, #FACC15 100%)",
                }}
              />
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 19, fontWeight: 800, color: "#E2E8F0", marginTop: 6 }}>
              {totalFollowers.toLocaleString("en-IN")} / 25,000 FOLLOWERS ({progressPct.toFixed(1)}%)
            </div>
          </div>
        )}

        {/* Phase 4 (960..1320): Golden Jasoos Title Callout */}
        {inS4 && (
          <div
            style={{
              transform: `scale(${popS4})`,
              background: "linear-gradient(135deg, rgba(120,53,15,0.95) 0%, rgba(17,24,39,0.95) 100%)",
              border: "3px solid #FACC15",
              borderRadius: 18,
              padding: "14px 28px",
              textAlign: "center",
              boxShadow: "0 12px 30px rgba(0,0,0,0.7)",
            }}
          >
            <div style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 38, color: "#FDE047", letterSpacing: 1 }}>
              👑 GOLDEN JASOOS TITLE
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 23, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
              MAX SHARE + COMMENT ❤️ TO WIN BADGE
            </div>
          </div>
        )}

        {/* Phase 5 (1320..1590): Climax Hero Hold */}
        {inS5 && (
          <div
            style={{
              transform: `scale(${popS5})`,
              background: "linear-gradient(135deg, rgba(18,24,36,0.94) 0%, rgba(30,41,59,0.94) 100%)",
              border: "3px solid #FF9933",
              borderRadius: 18,
              padding: "14px 30px",
              textAlign: "center",
              boxShadow: "0 12px 30px rgba(0,0,0,0.7)",
            }}
          >
            <div style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 40, color: "#FFFFFF", letterSpacing: 1.5 }}>
              🇮🇳 INDIA KI FAUJ: {totalFollowers.toLocaleString("en-IN")} STRONG
            </div>
            <div style={{ fontFamily: "Arial, sans-serif", fontSize: 24, fontWeight: 900, color: "#4ADE80", marginTop: 4 }}>
              TARGET: 25,000 FOLLOWERS • AGNI-5
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM SAFE-ZONE CAPTIONS (bottom >= 260px, well clear of Reels/Shorts UI) */}
      <div
        style={{
          position: "absolute",
          bottom: 265,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: "rgba(9, 11, 16, 0.86)",
            border: `2.5px solid ${activeCaption.accent ?? "#FACC15"}`,
            borderRadius: 14,
            padding: "12px 24px",
            textAlign: "center",
            boxShadow: "0 8px 22px rgba(0,0,0,0.68)",
          }}
        >
          <span
            style={{
              fontFamily: "Arial Black, Impact, sans-serif",
              fontSize: 31,
              fontWeight: 900,
              color: activeCaption.accent ?? "#FFFFFF",
              letterSpacing: 0.6,
              textShadow: "0 2px 6px rgba(0,0,0,0.9)",
            }}
          >
            {activeCaption.text}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
