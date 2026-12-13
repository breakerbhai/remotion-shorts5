// Day 8 Overlays: 3D Extruded Titles (DAY 8 / 30, 9:00 AM DEFECT ALERT, 9:45 AM, 1:30 PM, +₹270, 5:00 PM),
// Scene 6 Upper-Half Debate Split Cards ("19 SAAL KI UMAR: ADMISSION MILEGA?" HAAN? vs NAHI?) + Comment Bar UI,
// and Borderless Bold White & Yellow Outlined Hinglish Subtitles at top: 76% (NO black pill box!).
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, DEFECT_MONO_AT, DEFECT_MONO_END, clamp01, smooth } from "./story";
import { VO_DATA } from "./voData";

const FONT_UI = "'Day8Display', 'Barlow Semi Condensed', sans-serif";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Day8Display';
      src: url('${staticFile("day8/fonts/BarlowSemiCondensed-ExtraBold.ttf")}') format('truetype');
      font-weight: 800;
      font-display: block;
    }
  `}</style>
);

const INK_SHADOW = "0 6px 0 #0b0a0c, 0 12px 24px rgba(0,0,0,0.55)";

const ExtrudedTitle: React.FC<{
  text: string;
  size?: number;
  color?: string;
  stroke?: number;
  depth?: number;
  rotateDeg?: number;
}> = ({ text, size = 56, color = "#FFD43B", stroke = 5, depth = 6, rotateDeg = 0 }) => {
  const layers = Array.from({ length: depth }, (_, i) => i + 1);
  return (
    <div style={{
      position: "relative",
      display: "inline-block",
      fontFamily: FONT_UI,
      fontSize: size,
      fontWeight: 900,
      letterSpacing: 2.2,
      lineHeight: 1.05,
      transform: `perspective(500px) rotateX(10deg) rotate(${rotateDeg}deg)`,
      filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))",
    }}>
      {layers.map((d) => (
        <span key={d} style={{
          position: "absolute", left: 0, top: d * 1.6,
          color: "#0b0a0c", WebkitTextStroke: `${stroke + 2}px #0b0a0c`,
          paintOrder: "stroke fill", zIndex: d, whiteSpace: "nowrap",
        }}>{text}</span>
      ))}
      <span style={{
        position: "relative", zIndex: depth + 4,
        color, WebkitTextStroke: `${stroke}px #0b0a0c`,
        paintOrder: "stroke fill", whiteSpace: "nowrap",
      }}>{text}</span>
    </div>
  );
};

/** Top 3D Extruded DAY 8 / 30 Header */
const TopDayHeader: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const pop = t >= 7.65 && t < 9.5
    ? spring({ frame: Math.max(0, Math.round((t - 7.65) * fps)), fps, config: { damping: 11, stiffness: 190 } })
    : 1;
  const floatY = Math.sin((f / fps) * 2.2) * 4;
  return (
    <div style={{
      position: "absolute", top: 48, left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `translateY(${floatY}px) scale(${0.86 + 0.16 * pop})`,
    }}>
      <ExtrudedTitle text="DAY 8 / 30" size={64} color="#FFD43B" stroke={6} depth={7} />
    </div>
  );
};

/** Story Time & Beat Stamps (strictly inside top safe zone, never blocking faces) */
const SceneBeatOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t >= 9.26 && t < 17.07) {
    const isDefect = f >= DEFECT_MONO_AT && f < DEFECT_MONO_END;
    return (
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle
          text={isDefect ? "⚠ DEFECT ALERT!" : "9:00 AM • WHATSAPP VIDEO"}
          size={isDefect ? 56 : 44}
          color={isDefect ? "#ff4d4d" : "#69db7c"}
          stroke={6}
          depth={5}
          rotateDeg={isDefect ? -2 : 0}
        />
      </div>
    );
  }
  if (t >= 17.07 && t < 31.10) {
    return (
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="9:45 AM • EMPTY WORKSHOP" size={44} color="#FFD43B" stroke={6} depth={5} />
      </div>
    );
  }
  if (t >= 39.20 && t < 42.20) {
    return (
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="RAAT KO SCREW JUGAAD!" size={44} color="#8ce99a" stroke={6} depth={5} />
      </div>
    );
  }
  if (t >= 44.47 && t < 47.30) {
    return (
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="1:30 PM • 2-SEATER PACKED" size={44} color="#69db7c" stroke={6} depth={5} />
      </div>
    );
  }
  if (t >= 55.30 && t < 61.36) {
    return (
      <div style={{ position: "absolute", top: 146, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="5:00 PM • MAIDAN KITES" size={46} color="#ffd8a8" stroke={6} depth={5} />
      </div>
    );
  }
  return null;
};

/** Scene 6 (69.30s - 76.625s): Upper-Half Debate Split Cards + Animated Comment Bar UI */
const DebateCtaOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 69.30) return null;
  const loc = t - 69.30;
  const enter = smooth(loc / 0.28);
  const fadeOutCards = t >= 73.80 ? Math.max(0, 1 - (t - 73.80) / 0.5) : 1;
  const leftPop = smooth((loc - 1.2) / 0.3);
  const rightPop = smooth((loc - 2.0) / 0.3);
  const barPop = spring({ frame: Math.max(0, Math.round((loc - 0.25) * fps)), fps, config: { damping: 14, stiffness: 165 } });
  const typedLen = Math.floor(interpolate(loc, [0.4, 3.2], [0, 13], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sampleText = "HAAN MILEGA!";
  const shownText = sampleText.slice(0, typedLen) + (Math.floor(loc * 3) % 2 === 0 ? "|" : "");

  return (
    <AbsoluteFill style={{ opacity: enter, pointerEvents: "none" }}>
      {fadeOutCards > 0 && (
        <div style={{ opacity: fadeOutCards }}>
          <div style={{ position: "absolute", top: 132, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <ExtrudedTitle text="19 SAAL KI UMAR: ADMISSION?" size={40} color="#ffffff" stroke={5} depth={4} />
          </div>

          <div style={{
            position: "absolute", top: 204, height: 185, left: 38, width: 446,
            background: "#2b8a3e", border: "6px solid #0b0a0c", borderRadius: 24, padding: "14px 16px",
            textAlign: "center", boxShadow: INK_SHADOW,
            display: "flex", flexDirection: "column", justifyContent: "center",
            transform: `scale(${0.92 + 0.10 * leftPop})`,
          }}>
            <div style={{ fontFamily: FONT_UI, fontSize: 24, color: "#FFD43B", marginBottom: 4 }}>OPTION A</div>
            <div style={{ fontFamily: FONT_UI, fontSize: 48, color: "#ffffff", lineHeight: 1.1 }}>HAAN? ✅</div>
          </div>

          <div style={{
            position: "absolute", top: 204, height: 185, right: 38, width: 446,
            background: "#c92a2a", border: "6px solid #0b0a0c", borderRadius: 24, padding: "14px 16px",
            textAlign: "center", boxShadow: INK_SHADOW,
            display: "flex", flexDirection: "column", justifyContent: "center",
            transform: `scale(${0.92 + 0.10 * rightPop})`,
          }}>
            <div style={{ fontFamily: FONT_UI, fontSize: 24, color: "#FFD43B", marginBottom: 4 }}>OPTION B</div>
            <div style={{ fontFamily: FONT_UI, fontSize: 48, color: "#ffffff", lineHeight: 1.1 }}>NAHI? ❌</div>
          </div>

          <div style={{
            position: "absolute", top: 254, left: "50%", transform: "translateX(-50%)",
            width: 84, height: 84, borderRadius: "50%",
            background: "#FFD43B", border: "6px solid #0b0a0c", boxShadow: INK_SHADOW,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: FONT_UI, fontSize: 36, color: "#0b0a0c",
          }}>VS</div>
        </div>
      )}

      {/* Animated Bottom Comment Bar UI */}
      <div style={{
        position: "absolute", bottom: "3.2%", left: 64, right: 64,
        background: "#13161f", border: "4px solid #0b0a0c", borderRadius: 40,
        padding: "12px 22px", boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", gap: 18,
        transform: `translateY(${(1 - barPop) * 32}px) scale(${0.9 + 0.1 * barPop})`,
      }}>
        <div style={{
          width: 46, height: 46, borderRadius: "50%", background: "#3b4048", border: "3px solid #FFD43B",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: FONT_UI, fontSize: 24, color: "#FFD43B", flexShrink: 0,
        }}>A</div>
        <div style={{ flex: 1, fontFamily: FONT_UI, fontSize: 28, color: "#e8ecf4" }}>
          {typedLen > 0 ? shownText : "Haan ya Na comment karo..."}
        </div>
        <div style={{
          background: "#FFD43B", color: "#0b0a0c", borderRadius: 24, padding: "8px 20px",
          fontFamily: FONT_UI, fontSize: 24,
        }}>POST ➔</div>
      </div>
    </AbsoluteFill>
  );
};

/** Borderless Bold White & Yellow Outlined Subtitles at top: 76% (NO dark pill box!) */
const CaptionsOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const active = VO_DATA.captionChunks.find((c) => t >= c.start && t < c.end);
  if (!active) return null;
  const ageF = (t - active.start) * FPS;
  const pop = ageF < 4 ? 1.08 - 0.08 * clamp01(ageF / 4) : 1.0;

  return (
    <div style={{
      position: "absolute", top: "76%", left: 44, right: 44,
      display: "flex", justifyContent: "center", alignItems: "center",
      pointerEvents: "none", transform: `scale(${pop})`,
    }}>
      <div style={{
        textAlign: "center",
        lineHeight: 1.24,
        letterSpacing: "0.5px",
        fontFamily: FONT_UI,
        fontSize: 62,
        fontWeight: 900,
        filter: "drop-shadow(0 6px 0 #000000) drop-shadow(0 12px 18px rgba(0,0,0,0.65))",
      }}>
        {active.tokens.map((tok, i) => {
          const isActiveWord = t >= tok.start && t < tok.end;
          const color = isActiveWord ? "#FFD43B" : tok.highlight ? "#FFE066" : "#FFFFFF";
          return (
            <span key={i} style={{
              color,
              display: "inline-block",
              WebkitTextStroke: "5px #000000",
              paintOrder: "stroke fill",
              transform: isActiveWord ? "scale(1.07)" : "scale(1)",
              marginRight: i < active.tokens.length - 1 ? 20 : 0,
            }}>
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <FontStyles />
      <TopDayHeader f={f} />
      <SceneBeatOverlay f={f} />
      <DebateCtaOverlay f={f} />
      <CaptionsOverlay f={f} />
    </AbsoluteFill>
  );
};
