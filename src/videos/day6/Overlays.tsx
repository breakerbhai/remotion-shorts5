// Crisp 2D/3D-styled UI overlays & synced 2-4 word Hindi captions for Day 6 short.
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, MONO_END, MONO_FLASH_AT, clamp01, smooth } from "./story";
import { VO_DATA } from "./voData";

const FONT_HI = "'Day6Devanagari', 'Noto Sans Devanagari', sans-serif";
const FONT_EN = "'Day6Display', 'Barlow Semi Condensed', sans-serif";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Day6Devanagari';
      src: url('${staticFile("day6/fonts/NotoSansDevanagari-VF.ttf")}') format('truetype');
      font-weight: 100 900;
      font-display: block;
    }
    @font-face {
      font-family: 'Day6Display';
      src: url('${staticFile("day6/fonts/BarlowSemiCondensed-ExtraBold.ttf")}') format('truetype');
      font-weight: 800;
      font-display: block;
    }
  `}</style>
);

const INK_SHADOW = "0 6px 0 #241726, 0 12px 24px rgba(15,10,20,0.45)";

/** Top 3D Extruded Header: DAY 6 */
const TopDayHeader: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 14, stiffness: 180 } });
  const floatY = Math.sin((f / fps) * 2.2) * 3;
  const extrudeLayers = [1, 2, 3, 4, 5, 6];
  return (
    <div style={{
      position: "absolute", top: 64, left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `translateY(${floatY}px) scale(${0.85 + 0.15 * pop})`,
    }}>
      <div style={{
        position: "relative",
        padding: "12px 38px 14px",
        borderRadius: 22,
        background: "linear-gradient(180deg, #ffdf5e 0%, #f5a623 100%)",
        border: "5px solid #241726",
        boxShadow: "0 8px 0 #241726, 0 16px 28px rgba(0,0,0,0.45)",
        transform: "perspective(500px) rotateX(8deg)",
      }}>
        <div style={{ position: "relative", fontFamily: FONT_EN, fontSize: 56, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
          {extrudeLayers.map((d) => (
            <span key={d} style={{
              position: "absolute", left: 0, top: d * 1.4, color: "#241726", WebkitTextStroke: "4px #241726", zIndex: d,
            }}>DAY 6</span>
          ))}
          <span style={{
            position: "relative", zIndex: 10, color: "#ffffff", WebkitTextStroke: "3px #241726",
            textShadow: "0 2px 0 #241726",
          }}>DAY 6</span>
        </div>
      </div>
    </div>
  );
};

/** Scene 1 Hook floating comparison pills */
const HookScaleOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t >= 5.15) return null;
  const op = t < 0.35 ? t / 0.35 : t > 4.5 ? (5.15 - t) / 0.65 : 1;
  const popR = smooth((t - 1.6) / 0.35);
  return (
    <div style={{ position: "absolute", top: 210, left: 48, right: 48, display: "flex", justifyContent: "space-between", opacity: op, pointerEvents: "none" }}>
      <div style={{
        background: "#d93d32", color: "#fff", border: "4px solid #241726", borderRadius: 18,
        padding: "10px 22px", boxShadow: INK_SHADOW, transform: "rotate(-3deg)",
      }}>
        <div style={{ fontFamily: FONT_HI, fontSize: 26, fontWeight: 800, opacity: 0.9 }}>ईएमआई</div>
        <div style={{ fontFamily: FONT_EN, fontSize: 42, fontWeight: 900, color: "#FFD43B" }}>₹12,000</div>
      </div>
      <div style={{
        background: "#2f8a57", color: "#fff", border: "4px solid #241726", borderRadius: 18,
        padding: "10px 22px", boxShadow: INK_SHADOW, transform: `rotate(3deg) scale(${0.6 + 0.4 * popR})`, opacity: popR,
      }}>
        <div style={{ fontFamily: FONT_HI, fontSize: 26, fontWeight: 800, opacity: 0.9 }}>जेब में</div>
        <div style={{ fontFamily: FONT_EN, fontSize: 42, fontWeight: 900, color: "#fff" }}>₹6,000</div>
      </div>
    </div>
  );
};

/** Scene 3a: Red SEAT NOT READY rubber stamp slam at 15.20s */
const SeatStampOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t < 15.15 || t >= 16.85) return null;
  const age = t - 15.15;
  const sc = age < 0.2 ? 1.8 - 0.8 * smooth(age / 0.2) : 1.0;
  const op = age < 0.1 ? age / 0.1 : t > 16.45 ? (16.85 - t) / 0.4 : 1;
  return (
    <div style={{
      position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", opacity: op, transform: `scale(${sc}) rotate(-8deg)`,
    }}>
      <div style={{
        background: "rgba(255, 245, 240, 0.94)",
        border: "8px solid #d92626",
        borderRadius: 18,
        padding: "14px 34px",
        boxShadow: "0 10px 0 #241726, 0 18px 32px rgba(0,0,0,0.45)",
      }}>
        <div style={{
          border: "4px dashed #d92626", borderRadius: 10, padding: "8px 20px",
          fontFamily: FONT_EN, fontSize: 54, fontWeight: 900, color: "#d92626", letterSpacing: 2,
        }}>
          SEAT NOT READY
        </div>
      </div>
    </div>
  );
};

/** Scene 4: Monochrome Pause-World comic frame */
const MonoPauseOverlay: React.FC<{ f: number }> = ({ f }) => {
  if (f < MONO_FLASH_AT || f >= MONO_END) return null;
  return (
    <div style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      boxShadow: "inset 0 0 0 16px #18181c, inset 0 0 120px rgba(0,0,0,0.55)",
    }}>
      <div style={{
        position: "absolute", top: 205, right: 54, background: "#141418", color: "#fff",
        border: "4px solid #ffffff", borderRadius: 14, padding: "8px 20px",
        fontFamily: FONT_HI, fontSize: 30, fontWeight: 800,
      }}>
        ⏸ पॉज़: सेठ क्या बोलेगा?!
      </div>
    </div>
  );
};

/** Scene 5: Split Debate Screen (यहीं रुकते? vs निकल जाते?) + Floating Dark-Mode Comment Bar */
const SplitDebateOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 34.30 || t >= 39.35) return null;
  const loc = t - 34.30;
  const enter = smooth(loc / 0.35);
  const exit = t > 38.90 ? (39.35 - t) / 0.45 : 1;
  const op = enter * exit;
  const leftPop = smooth((loc - 2.2) / 0.35);
  const rightPop = smooth((loc - 3.0) / 0.35);
  const barPop = spring({ frame: Math.max(0, Math.round((loc - 0.35) * fps)), fps, config: { damping: 14, stiffness: 160 } });
  const typedLen = Math.floor(interpolate(loc, [0.5, 3.2], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sampleText = "मैं होता तो रुकता...";
  const shownText = sampleText.slice(0, typedLen) + (Math.floor(loc * 3) % 2 === 0 ? "|" : "");

  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>
      {/* Upper-half split panels so vertical VS line never crosses Protagonist's face */}
      <div style={{
        position: "absolute", top: 200, height: 220, left: 36, width: 450,
        background: "#2d6a4f", border: "5px solid #241726", borderRadius: 24, padding: "22px 18px",
        textAlign: "center", boxShadow: INK_SHADOW,
        display: "flex", flexDirection: "column", justifyContent: "center",
        transform: `scale(${0.92 + 0.10 * leftPop})`,
      }}>
        <div style={{ fontFamily: FONT_EN, fontSize: 28, fontWeight: 900, color: "#FFD43B", marginBottom: 6 }}>OPTION A</div>
        <div style={{ fontFamily: FONT_HI, fontSize: 44, fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
          यहीं रुकते?
        </div>
      </div>

      {/* Right option */}
      <div style={{
        position: "absolute", top: 200, height: 220, right: 36, width: 450,
        background: "#c94a38", border: "5px solid #241726", borderRadius: 24, padding: "22px 18px",
        textAlign: "center", boxShadow: INK_SHADOW,
        display: "flex", flexDirection: "column", justifyContent: "center",
        transform: `scale(${0.92 + 0.10 * rightPop})`,
      }}>
        <div style={{ fontFamily: FONT_EN, fontSize: 28, fontWeight: 900, color: "#FFD43B", marginBottom: 6 }}>OPTION B</div>
        <div style={{ fontFamily: FONT_HI, fontSize: 44, fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
          निकल जाते?
        </div>
      </div>

      {/* Center VS badge in upper half */}
      <div style={{
        position: "absolute", top: 266, left: "50%", transform: "translateX(-50%)",
        width: 88, height: 88, borderRadius: "50%",
        background: "#FFD43B", border: "5px solid #241726", boxShadow: INK_SHADOW,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FONT_EN, fontSize: 40, fontWeight: 900, color: "#241726",
      }}>VS</div>

      {/* Floating Dark-Mode Comment Bar UI at y: 85% (below y: 73% subtitles) */}
      <div style={{
        position: "absolute", top: "85%", left: 68, right: 68,
        background: "#13161f", border: "3px solid rgba(255,255,255,0.22)", borderRadius: 40,
        padding: "14px 22px", boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", gap: 18,
        transform: `translateY(calc(-50% + ${(1 - barPop) * 40}px)) scale(${0.9 + 0.1 * barPop})`,
      }}>
        <div style={{
          width: 54, height: 54, borderRadius: "50%", background: "#3b4048", border: "3px solid #FFD43B",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: FONT_EN, fontSize: 26, fontWeight: 900, color: "#FFD43B", flexShrink: 0,
        }}>A</div>
        <div style={{ flex: 1, fontFamily: FONT_HI, fontSize: 32, fontWeight: 700, color: "#e8ecf4" }}>
          {typedLen > 0 ? shownText : "कमेंट में अपनी राय लिखो..."}
        </div>
        <div style={{
          background: "#FFD43B", color: "#241726", borderRadius: 24, padding: "10px 22px",
          fontFamily: FONT_HI, fontSize: 26, fontWeight: 900,
        }}>लिखो ➔</div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: Floating 'रेट: ???' card + '₹6,000 / ₹12,000' EMI progress bar */
const DesignerAndEmiOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 40.5 || t >= 49.00) return null;
  const showRate = t >= 40.5 && t < 46.2;
  const showEmi = t >= 45.9 && t < 49.00;
  const bob = Math.sin((f / fps) * 3.0) * 6;
  const emiFill = smooth((t - 46.0) / 0.9) * 50; // 50% filled: ₹6,000 / ₹12,000

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {showRate && (
        <div style={{
          position: "absolute", top: 340 + bob, left: "50%", transform: "translateX(-50%)",
          background: "#fff8e8", border: "5px solid #241726", borderRadius: 22,
          padding: "16px 40px", boxShadow: INK_SHADOW, textAlign: "center",
          opacity: t > 45.7 ? (46.2 - t) / 0.5 : smooth((t - 40.5) / 0.35),
        }}>
          <div style={{ fontFamily: FONT_HI, fontSize: 52, fontWeight: 900, color: "#241726" }}>
            रेट: <span style={{ color: "#d93d32" }}>???</span>
          </div>
        </div>
      )}
      {showEmi && (
        <div style={{
          position: "absolute", top: 280, left: 74, right: 74,
          background: "#161922", border: "5px solid #241726", borderRadius: 24,
          padding: "20px 28px", boxShadow: INK_SHADOW,
          opacity: t > 48.55 ? (49.00 - t) / 0.45 : smooth((t - 45.9) / 0.35),
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <span style={{ fontFamily: FONT_HI, fontSize: 32, fontWeight: 800, color: "#FFD43B" }}>EMI बाकी है</span>
            <span style={{ fontFamily: FONT_EN, fontSize: 36, fontWeight: 900, color: "#ffffff" }}>₹6,000 / ₹12,000</span>
          </div>
          <div style={{ height: 32, borderRadius: 16, background: "#2b3040", border: "3px solid #241726", overflow: "hidden" }}>
            <div style={{
              width: `${emiFill}%`, height: "100%",
              background: "linear-gradient(90deg, #f59f00 0%, #e03131 100%)",
              borderRadius: 12,
            }} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Scene 7: Centered Follow CTA Card */
const FollowCtaOverlay: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const t = f / FPS;
  if (t < 51.5) return null;
  const pop = spring({ frame: Math.max(0, Math.round((t - 51.5) * fps)), fps, config: { damping: 12, stiffness: 170 } });
  const pulse = 1 + 0.04 * Math.sin((f / fps) * 6);
  return (
    <div style={{
      position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center",
      pointerEvents: "none", transform: `scale(${pop})`,
    }}>
      <div style={{
        background: "linear-gradient(180deg, #1b2030 0%, #11141e 100%)",
        border: "6px solid #FFD43B", borderRadius: 32, padding: "30px 56px",
        boxShadow: "0 12px 0 #241726, 0 24px 48px rgba(0,0,0,0.6)",
        textAlign: "center",
      }}>
        <div style={{ fontFamily: FONT_HI, fontSize: 36, fontWeight: 800, color: "#ffffff", marginBottom: 16 }}>
          अगला एपिसोड — <span style={{ color: "#FFD43B" }}>DAY 7</span>
        </div>
        <div style={{
          display: "inline-block",
          background: "linear-gradient(180deg, #ffdf5e 0%, #f59f00 100%)",
          color: "#241726", border: "4px solid #241726", borderRadius: 50,
          padding: "14px 48px", fontFamily: FONT_EN, fontSize: 48, fontWeight: 900,
          boxShadow: "0 6px 0 #241726", transform: `scale(${pulse})`,
        }}>
          + Follow
        </div>
      </div>
    </div>
  );
};

/** Lower-middle 2-4 word Hindi captions synced to manifest.json */
const CaptionsOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const active = VO_DATA.captionChunks.find((c) => t >= c.start && t < c.end);
  if (!active) return null;
  const ageF = (t - active.start) * FPS;
  const pop = ageF < 4 ? 1.07 - 0.07 * clamp01(ageF / 4) : 1.0;

  return (
    <div style={{
      position: "absolute", top: "73%", left: 48, right: 48,
      display: "flex", justifyContent: "center", alignItems: "center",
      pointerEvents: "none", transform: `translateY(-50%) scale(${pop})`,
    }}>
      <div style={{
        textAlign: "center", lineHeight: 1.35, letterSpacing: "0.5px", padding: "12px 26px",
        background: "rgba(18, 16, 26, 0.78)", borderRadius: 22, border: "3px solid rgba(255,255,255,0.16)",
        boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
        fontFamily: FONT_HI, fontSize: 56, fontWeight: 800,
        textShadow: "0 3px 0 #1a121c",
      }}>
        {active.tokens.map((tok, i) => (
          <span key={i} style={{
            color: tok.highlight ? "#FFD43B" : "#FFFFFF",
            marginRight: i < active.tokens.length - 1 ? 16 : 0,
          }}>
            {tok.text}
          </span>
        ))}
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
      <HookScaleOverlay f={f} />
      <SeatStampOverlay f={f} />
      <MonoPauseOverlay f={f} />
      <SplitDebateOverlay f={f} />
      <DesignerAndEmiOverlay f={f} />
      <FollowCtaOverlay f={f} />
      <CaptionsOverlay f={f} />
    </AbsoluteFill>
  );
};
