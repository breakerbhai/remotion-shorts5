// Day 9 Overlays:
// - Single clean 3D Extruded Header ("DAY 9 / 30") in top safe zone (zero duplicate bottom title)
// - Clean Outro (Cut 12): borderless "BHOOKH MAAR KAR MEHNAT KI HAI?" + clean "DAY 10 • FOLLOW" 3D badge (NO fake comment bar!)
// - Borderless Bold White & Yellow Outlined Hinglish Subtitles at top: 76% (NO black pill box!)
import React from "react";
import { AbsoluteFill, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, clamp01 } from "./story";
import { VO_DATA } from "./voData";

const FONT_UI = "'Day9Display', 'Barlow Semi Condensed', sans-serif";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Day9Display';
      src: url('${staticFile("day9/fonts/BarlowSemiCondensed-ExtraBold.ttf")}') format('truetype');
      font-weight: 800;
      font-display: block;
    }
  `}</style>
);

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
      letterSpacing: 2.0,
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

/** Single Top 3D Extruded DAY 9 / 30 Header (top: 8%–18%, zero duplicate bottom title) */
const TopDayHeader: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const isCut4 = f >= 127 && f < 163;
  const pop = isCut4
    ? spring({ frame: Math.max(0, f - 127), fps, config: { damping: 11, stiffness: 190 } })
    : 1;
  const floatY = Math.sin((f / fps) * 2.2) * 3.5;
  return (
    <div style={{
      position: "absolute", top: "4.6%", left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `translateY(${floatY}px) scale(${isCut4 ? 0.96 + 0.14 * pop : 0.90})`,
    }}>
      <ExtrudedTitle text="DAY 9 / 30" size={62} color="#FFD43B" stroke={6} depth={7} />
    </div>
  );
};

/** Time/Beat Stamps inside upper safe zone (Cut 5..11) + Clean Outro Header & Badge (Cut 12) */
const SceneBeatOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  // Cut 5a (163..236): 9:00 AM Order
  if (f >= 163 && f < 236) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="9:00 AM • SOFA DEADLINE" size={44} color="#ff8787" stroke={6} depth={5} />
      </div>
    );
  }
  // Cut 5b (236..293): 7:00 AM Monsoon Rain
  if (f >= 236 && f < 293) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="7:00 AM • TEZ BAARISH" size={44} color="#74c0fc" stroke={6} depth={5} />
      </div>
    );
  }
  // Cut 6 (293..372): 10:00 AM Confrontation
  if (f >= 293 && f < 372) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="10:00 AM • KARKHAANA" size={44} color="#ffa94d" stroke={6} depth={5} />
      </div>
    );
  }
  // Cut 8 (442..530): 1:30 PM Tez Bhookh
  if (f >= 442 && f < 530) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="1:30 PM • TEZ BHOOKH!" size={46} color="#ff922b" stroke={6} depth={5} />
      </div>
    );
  }
  // Cut 12 Outro (811..934): Clean top borderless text + DAY 10 & FOLLOW 3D badge (NO fake comment bar!)
  if (f >= 811) {
    const pop = spring({ frame: Math.max(0, f - 865), fps, config: { damping: 12, stiffness: 175 } });
    return (
      <>
        <div style={{
          position: "absolute", top: "10.6%", left: 48, right: 48, textAlign: "center",
          fontFamily: FONT_UI, fontSize: 42, fontWeight: 900, lineHeight: 1.12,
          color: "#FFFFFF", WebkitTextStroke: "5px #000000", paintOrder: "stroke fill",
          filter: "drop-shadow(0 6px 0 #000000) drop-shadow(0 12px 18px rgba(0,0,0,0.65))",
        }}>
          BHOOKH MAAR KAR MEHNAT KI HAI?
        </div>
        {f >= 860 && (
          <div style={{
            position: "absolute", top: "15.2%", left: 0, right: 0, display: "flex", justifyContent: "center",
            transform: `scale(${0.85 + 0.17 * pop})`,
          }}>
            <ExtrudedTitle text="DAY 10 • FOLLOW!" size={52} color="#69db7c" stroke={6} depth={6} />
          </div>
        )}
      </>
    );
  }
  return null;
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
        lineHeight: 1.22,
        letterSpacing: "0.5px",
        fontFamily: FONT_UI,
        fontSize: 60,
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
              marginRight: i < active.tokens.length - 1 ? 18 : 0,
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
      <CaptionsOverlay f={f} />
    </AbsoluteFill>
  );
};
