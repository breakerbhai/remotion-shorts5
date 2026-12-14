import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, THEME } from "../theme";

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

interface CaptionsProps {
  words: WordTiming[];
}

/**
 * Segment Zero style word-by-word captions:
 * - Reads words.json timestamps
 * - Shows 2-3 words max at a time in the bottom-third (y ~ 65%)
 * - Active word: yellow (#FFE600) + scale(1.15) spring; other words white
 * - Montserrat 900, ~96px, 11px #1A1A1A stroke, hard drop shadow
 */
export const Captions: React.FC<CaptionsProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Group into chunks of max 3 words by sentence / pause breaks
  const chunks: WordTiming[][] = [];
  let cur: WordTiming[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = i > 0 ? words[i - 1] : null;
    const hasPause = prev ? w.start - prev.end > 0.35 : false;
    if (cur.length >= 3 || hasPause) {
      if (cur.length > 0) chunks.push(cur);
      cur = [w];
    } else {
      cur.push(w);
    }
  }
  if (cur.length > 0) chunks.push(cur);

  const activeChunk = chunks.find((ch) => {
    const first = ch[0].start - 0.08;
    const last = ch[ch.length - 1].end + 0.16;
    return t >= first && t <= last;
  });

  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: "74%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "14px 38px",
        pointerEvents: "none",
      }}
    >
      {activeChunk.map((w, idx) => {
        const isActive = t >= w.start - 0.03 && t <= w.end + 0.05;
        const wordStartFrame = Math.round(w.start * fps);
        const pop = isActive
          ? spring({
              frame: Math.max(0, frame - wordStartFrame),
              fps,
              config: { damping: 12, stiffness: 280, mass: 0.6 },
            })
          : 0;
        const scale = isActive ? interpolate(pop, [0, 1], [1.0, 1.15]) : 1.0;

        return (
          <span
            key={`${w.word}-${w.start}-${idx}`}
            style={{
              fontFamily: FONT,
              fontSize: 94,
              fontWeight: 900,
              lineHeight: 1.05,
              textTransform: "uppercase",
              color: isActive ? THEME.yellow : THEME.white,
              WebkitTextStroke: `11px ${THEME.outline}`,
              paintOrder: "stroke fill",
              textShadow: "0 10px 0 #000000, 0 16px 24px rgba(0,0,0,0.75)",
              transform: `scale(${scale})`,
              display: "inline-block",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
