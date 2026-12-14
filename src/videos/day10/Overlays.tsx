// Day 10 Overlays:
// - Single clean 3D Extruded Header ("DAY 10 / 30") in top safe zone
// - Beat Stamps for key story beats ("9:30 PM • WAPAS CALL", "10x 18×18\" CUSHIONS", "3:30 PM • GAADI AAYI", "38 CUSHIONS LOADED", etc.)
// - Clean Outro CTA (Beat 8): "COMMENT: WORK • DAY 11 KAL!"
// - Borderless Bold White & Yellow Outlined Hinglish Subtitles at top: 76%
import React from "react";
import { AbsoluteFill, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, clamp01, smooth } from "./story";
import { VO_DATA } from "./voData";

const FONT_UI = "'Day10Display', 'Barlow Semi Condensed', sans-serif";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Day10Display';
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

/** Single Top 3D Extruded DAY 10 / 30 Header */
const TopDayHeader: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, f), fps, config: { damping: 11, stiffness: 190 } });
  const floatY = Math.sin((f / fps) * 2.2) * 3.5;
  return (
    <div style={{
      position: "absolute", top: "4.6%", left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `translateY(${floatY}px) scale(${f < 20 ? 0.88 + 0.08 * pop : 0.90})`,
    }}>
      <ExtrudedTitle text="DAY 10 / 30" size={62} color="#FFD43B" stroke={6} depth={7} />
    </div>
  );
};

/** Beat Stamps inside upper safe zone + Clean Outro CTA */
const SceneBeatOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();

  // Beat 1 (0..204): 9:30 PM Night Call
  if (f < 204) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="9:30 PM • WAPAS CALL" size={44} color="#ff8787" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 2a (204..296): Cash Hope
  if (f >= 204 && f < 296) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="SHAYAD PAISE MILENGE?" size={42} color="#69db7c" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 2b-c (296..492): 3 Chair Cushions Twist
  if (f >= 296 && f < 492) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text={f >= 446 ? "DIMAG KHARAB!" : "9:30 PM • 3 CHAIR CUSHIONS"} size={42} color="#ffa94d" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 3 (492..588): Crafting 3 Cushions
  if (f >= 492 && f < 588) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="PLY + FOAM • 3/3 DONE" size={44} color="#ffd43b" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 4 (588..775): Berhampore Night Ride & Hotel
  if (f >= 588 && f < 775) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text={f < 668 ? "BERHAMPORE • NIGHT RIDE" : "SHAHI HOTEL • MAST KHANA"} size={42} color="#ffe066" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 5 (775..1094): Next Morning Toto Tyre Joke
  if (f >= 775 && f < 1094) {
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text={f >= 995 && f < 1055 ? "BOLA: KHEL RAHA HOON!" : "AGLI SUBAH • TOTO PUNCTURE"} size={42} color="#74c0fc" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 6 (1094..1224): 10 x 18x18" Cushions Callout
  if (f >= 1094 && f < 1224) {
    const pop = spring({ frame: Math.max(0, f - 1100), fps, config: { damping: 12, stiffness: 180 } });
    return (
      <div style={{
        position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center",
        transform: `scale(${0.88 + 0.14 * pop})`,
      }}>
        <ExtrudedTitle text='10x 18×18" CUSHIONS' size={46} color="#ffa94d" stroke={6} depth={5} />
      </div>
    );
  }
  // Beat 7 (1224..1445): 3:30 PM Truck Loading Rush & 38 Cushions Counter
  if (f >= 1224 && f < 1445) {
    const loadU = smooth((f - 1326) / 96);
    const count = Math.min(38, Math.floor(loadU * 39));
    return (
      <div style={{ position: "absolute", top: "10.8%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle
          text={f < 1326 ? "3:30 PM • GAADI AA GAYI!" : `${count} / 38 CUSHIONS LOADED`}
          size={44}
          color={f < 1326 ? "#ff8787" : "#69db7c"}
          stroke={6}
          depth={5}
        />
      </div>
    );
  }
  // Beat 8 Outro (1445..1598): Clean Question + Bold CTA
  const pop = spring({ frame: Math.max(0, f - 1506), fps, config: { damping: 12, stiffness: 175 } });
  return (
    <>
      <div style={{
        position: "absolute", top: "10.6%", left: 48, right: 48, textAlign: "center",
        fontFamily: FONT_UI, fontSize: 40, fontWeight: 900, lineHeight: 1.12,
        color: "#FFFFFF", WebkitTextStroke: "5px #000000", paintOrder: "stroke fill",
        filter: "drop-shadow(0 6px 0 #000000) drop-shadow(0 12px 18px rgba(0,0,0,0.65))",
      }}>
        NIKALTE TIME KAAM MILA HAI?
      </div>
      {f >= 1500 && (
        <div style={{
          position: "absolute", top: "15.2%", left: 0, right: 0, display: "flex", justifyContent: "center",
          transform: `scale(${0.86 + 0.16 * pop})`,
        }}>
          <ExtrudedTitle text="COMMENT: WORK • DAY 11 KAL!" size={46} color="#69db7c" stroke={6} depth={6} />
        </div>
      )}
    </>
  );
};

/** Borderless Bold White & Yellow Outlined Subtitles at top: 76% */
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
