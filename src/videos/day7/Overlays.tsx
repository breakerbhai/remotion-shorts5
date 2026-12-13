// Reference-Style Overlays: 3D Extruded Bold Titles with Thick Black Outlines (no flat HTML pill bars)
// + Borderless Bold White & Yellow Outlined Subtitles at top: 76% (zero dark pill background).
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, MONO_END, MONO_FLASH_AT, clamp01, smooth } from "./story";
import { VO_DATA } from "./voData";

const FONT_UI = "'Day7Display', 'Barlow Semi Condensed', sans-serif";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Day7Display';
      src: url('${staticFile("day7/fonts/BarlowSemiCondensed-ExtraBold.ttf")}') format('truetype');
      font-weight: 800;
      font-display: block;
    }
  `}</style>
);

const INK_SHADOW = "0 6px 0 #0b0a0c, 0 12px 24px rgba(0,0,0,0.55)";

/** Reusable 3D Extruded Bold Text with thick black outline (zero flat HTML pill bar) */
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
      letterSpacing: 2.5,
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

/** Top 3D Extruded DAY 7 / 30 Header */
const TopDayHeader: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 13, stiffness: 180 } });
  const floatY = Math.sin((f / fps) * 2.2) * 4;
  return (
    <div style={{
      position: "absolute", top: 52, left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `translateY(${floatY}px) scale(${0.85 + 0.15 * pop})`,
    }}>
      <ExtrudedTitle text="DAY 7 / 30" size={64} color="#FFD43B" stroke={6} depth={7} />
    </div>
  );
};

/** Scene 1: 3D Extruded CRACK! & RENDER STUCK! */
const Scene1HookOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t >= 5.65) return null;
  if (t >= 1.4 && t < 3.05) {
    const pop = smooth((t - 1.4) / 0.16);
    return (
      <div style={{
        position: "absolute", top: 155, left: 0, right: 0, display: "flex", justifyContent: "center",
        transform: `scale(${0.75 + 0.25 * pop})`,
      }}>
        <ExtrudedTitle text="⚡ CRACK! JOINT TOOTA" size={56} color="#ff4d4d" stroke={6} depth={6} rotateDeg={-3} />
      </div>
    );
  }
  if (t >= 3.1 && t < 5.65) {
    return (
      <div style={{ position: "absolute", top: 155, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="⚠ RENDER STUCK 42%" size={50} color="#ff5c5c" stroke={6} depth={5} />
      </div>
    );
  }
  return null;
};

/** Scene 2: 3D Extruded Time Stamps */
const Scene2ClockOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t < 7.2 || t >= 19.1) return null;
  let label = "8:00 AM • DAY 6 RENDER";
  let col = "#ffffff";
  if (t >= 11.4 && t < 16.3) { label = "10:00 → 12:00 • BRICKS"; col = "#FFD43B"; }
  else if (t >= 16.3) { label = "JUMMA KI NAMAZ"; col = "#8ce99a"; }
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <ExtrudedTitle text={label} size={46} color={col} stroke={5} depth={5} />
    </div>
  );
};

/** Scene 3: 1:00 PM Seth Calling */
const SethCallOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t < 19.1 || t >= 23.2) return null;
  const vib = Math.sin(t * 42) * 5;
  return (
    <div style={{
      position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center",
      transform: `translateX(${vib}px)`,
    }}>
      <ExtrudedTitle text="📞 SETH CALL • 1:00 PM" size={50} color="#69db7c" stroke={6} depth={5} />
    </div>
  );
};

/** Scene 4: Dramatic B&W KHATAK & 4:00 PM LOADED */
const Scene4ShockOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (f >= MONO_FLASH_AT && f < MONO_END) {
    return (
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        boxShadow: "inset 0 0 0 14px #0b0a0c, inset 0 0 110px rgba(0,0,0,0.55)",
      }}>
        <div style={{ position: "absolute", top: 155, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <ExtrudedTitle text="⚡ KHATAK! JOINT TOOTA!" size={54} color="#ff4d4d" stroke={6} depth={6} rotateDeg={-2} />
        </div>
      </div>
    );
  }
  if (t >= 39.5 && t < 41.6) {
    return (
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ExtrudedTitle text="4:00 PM • LOADED ✓" size={52} color="#69db7c" stroke={6} depth={5} />
      </div>
    );
  }
  return null;
};

/** Scene 5: Split Debate Cards (3 MISTRI KI GALTI? vs MERI GALTI?) + Bottom Comment Bar */
const SplitDebateOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 41.6 || t >= 47.25) return null;
  const loc = t - 41.6;
  const enter = smooth(loc / 0.3);
  const exit = t > 46.8 ? (47.25 - t) / 0.45 : 1;
  const op = enter * exit;
  const leftPop = smooth((loc - 1.6) / 0.35);
  const rightPop = smooth((loc - 3.2) / 0.35);
  const barPop = spring({ frame: Math.max(0, Math.round((loc - 0.3) * fps)), fps, config: { damping: 14, stiffness: 160 } });
  const typedLen = Math.floor(interpolate(loc, [0.4, 3.4], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sampleText = "3 mistri ki galti!";
  const shownText = sampleText.slice(0, typedLen) + (Math.floor(loc * 3) % 2 === 0 ? "|" : "");

  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: 175, height: 210, left: 36, width: 450,
        background: "#c94a38", border: "6px solid #0b0a0c", borderRadius: 24, padding: "18px 16px",
        textAlign: "center", boxShadow: INK_SHADOW,
        display: "flex", flexDirection: "column", justifyContent: "center",
        transform: `scale(${0.92 + 0.10 * leftPop})`,
      }}>
        <div style={{ fontFamily: FONT_UI, fontSize: 26, color: "#FFD43B", marginBottom: 6 }}>OPTION A</div>
        <div style={{ fontFamily: FONT_UI, fontSize: 40, color: "#ffffff", lineHeight: 1.15 }}>
          3 MISTRI KI GALTI?
        </div>
      </div>

      <div style={{
        position: "absolute", top: 175, height: 210, right: 36, width: 450,
        background: "#2d6a4f", border: "6px solid #0b0a0c", borderRadius: 24, padding: "18px 16px",
        textAlign: "center", boxShadow: INK_SHADOW,
        display: "flex", flexDirection: "column", justifyContent: "center",
        transform: `scale(${0.92 + 0.10 * rightPop})`,
      }}>
        <div style={{ fontFamily: FONT_UI, fontSize: 26, color: "#FFD43B", marginBottom: 6 }}>OPTION B</div>
        <div style={{ fontFamily: FONT_UI, fontSize: 40, color: "#ffffff", lineHeight: 1.15 }}>
          MERI GALTI?
        </div>
      </div>

      <div style={{
        position: "absolute", top: 236, left: "50%", transform: "translateX(-50%)",
        width: 88, height: 88, borderRadius: "50%",
        background: "#FFD43B", border: "6px solid #0b0a0c", boxShadow: INK_SHADOW,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FONT_UI, fontSize: 40, color: "#0b0a0c",
      }}>VS</div>

      <div style={{
        position: "absolute", bottom: "3.5%", left: 68, right: 68,
        background: "#13161f", border: "4px solid #0b0a0c", borderRadius: 40,
        padding: "12px 22px", boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", gap: 18,
        transform: `translateY(${(1 - barPop) * 32}px) scale(${0.9 + 0.1 * barPop})`,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: "50%", background: "#3b4048", border: "3px solid #FFD43B",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: FONT_UI, fontSize: 24, color: "#FFD43B", flexShrink: 0,
        }}>A</div>
        <div style={{ flex: 1, fontFamily: FONT_UI, fontSize: 30, color: "#e8ecf4" }}>
          {typedLen > 0 ? shownText : "Comment mein batao..."}
        </div>
        <div style={{
          background: "#FFD43B", color: "#0b0a0c", borderRadius: 24, padding: "8px 20px",
          fontFamily: FONT_UI, fontSize: 24,
        }}>POST ➔</div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: 3D Extruded Night Milestones */
const Scene6NightOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t < 47.25 || t >= 57.85) return null;
  let text = "⚠ TOKENS EXHAUSTED!";
  let col = "#ff4d4d";
  if (t >= 50.35 && t < 53.9) { text = "8:30 PM • UPLOADED ✓"; col = "#69db7c"; }
  else if (t >= 53.9) { text = "9:15 PM • REC DAY 7"; col = "#FFD43B"; }
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <ExtrudedTitle text={text} size={50} color={col} stroke={6} depth={5} />
    </div>
  );
};

/** Scene 7: 3D Extruded DAY 8 + Glowing Heart CTA */
const OutroCtaOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 62.4) return null;
  const pop = spring({ frame: Math.max(0, Math.round((t - 62.4) * fps)), fps, config: { damping: 12, stiffness: 170 } });
  const pulse = 1 + 0.05 * Math.sin((f / fps) * 6.5);
  return (
    <div style={{
      position: "absolute", top: 160, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      pointerEvents: "none", transform: `scale(${pop})`,
    }}>
      <ExtrudedTitle text="DAY 8 COMING NEXT" size={48} color="#FFD43B" stroke={6} depth={5} />
      <div style={{
        background: "linear-gradient(180deg, #ff4d6d 0%, #d92638 100%)",
        color: "#ffffff", border: "5px solid #0b0a0c", borderRadius: 50,
        padding: "12px 42px", fontFamily: FONT_UI, fontSize: 44,
        boxShadow: "0 8px 0 #0b0a0c, 0 16px 28px rgba(0,0,0,0.55)", transform: `scale(${pulse})`,
      }}>
        ❤️ Comment + Follow
      </div>
    </div>
  );
};

/** Borderless Bold Outlined Subtitles at top: 76% (NO dark rectangle pill box!) */
const CaptionsOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const active = VO_DATA.captionChunks.find((c) => t >= c.start && t < c.end);
  if (!active) return null;
  const ageF = (t - active.start) * FPS;
  const pop = ageF < 4 ? 1.08 - 0.08 * clamp01(ageF / 4) : 1.0;

  return (
    <div style={{
      position: "absolute", top: "76%", left: 48, right: 48,
      display: "flex", justifyContent: "center", alignItems: "center",
      pointerEvents: "none", transform: `scale(${pop})`,
    }}>
      <div style={{
        textAlign: "center",
        lineHeight: 1.25,
        letterSpacing: "0.5px",
        fontFamily: FONT_UI,
        fontSize: 64,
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
              transform: isActiveWord ? "scale(1.10)" : "scale(1)",
              marginRight: i < active.tokens.length - 1 ? 16 : 0,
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
      <Scene1HookOverlay f={f} />
      <Scene2ClockOverlay f={f} />
      <SethCallOverlay f={f} />
      <Scene4ShockOverlay f={f} />
      <SplitDebateOverlay f={f} />
      <Scene6NightOverlay f={f} />
      <OutroCtaOverlay f={f} />
      <CaptionsOverlay f={f} />
    </AbsoluteFill>
  );
};
