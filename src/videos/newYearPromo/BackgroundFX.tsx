// CELEBRATORY BRIGHT OVER-LIT BACKGROUND FX (Pure 2D CSS/SVG — Fast Render!)
// Golden New Year bokeh + fluttering confetti + radial firework bursts + Tricolor ribbons.
// ZERO dark pitch-black scenes, ZERO fog/dust, ZERO heavy blur filters!

import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, S1_END, S5_END, S5_FINALE, clamp, seeded } from "./constants";

const CONFETTI_COLORS = [COLORS.gold, COLORS.amber, COLORS.cyan, COLORS.saffron, COLORS.white, "#22c55e"];

const BOKEH = Array.from({ length: 22 }, (_, i) => ({
  x: seeded(i, 1) * 1080,
  baseY: seeded(i, 2) * 1920,
  size: 56 + seeded(i, 3) * 130,
  speed: 1.0 + seeded(i, 4) * 1.9,
  color: i % 3 === 0 ? "rgba(255, 215, 0, 0.24)" : i % 3 === 1 ? "rgba(0, 229, 255, 0.20)" : "rgba(255, 153, 51, 0.22)",
  phase: seeded(i, 5) * Math.PI * 2,
}));

const CONFETTI = Array.from({ length: 58 }, (_, i) => ({
  x: seeded(i, 11) * 1080,
  baseY: seeded(i, 12) * 2100 - 180,
  w: 10 + seeded(i, 13) * 14,
  h: 18 + seeded(i, 14) * 24,
  speed: 2.2 + seeded(i, 15) * 4.2,
  drift: 22 + seeded(i, 16) * 44,
  spin: 0.08 + seeded(i, 17) * 0.16,
  rot: seeded(i, 18) * 360,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  phase: seeded(i, 19) * Math.PI * 2,
}));

interface FireworkSpec {
  start: number;
  x: number;
  y: number;
  radius: number;
  colorA: string;
  colorB: string;
}

const FIREWORKS: readonly FireworkSpec[] = [
  // Scene 1 New Year opening bursts
  { start: 0, x: 240, y: 420, radius: 220, colorA: COLORS.gold, colorB: COLORS.white },
  { start: 18, x: 840, y: 380, radius: 210, colorA: COLORS.cyan, colorB: COLORS.gold },
  { start: 44, x: 540, y: 520, radius: 260, colorA: COLORS.amber, colorB: COLORS.gold },
  { start: 84, x: 300, y: 690, radius: 240, colorA: COLORS.saffron, colorB: COLORS.white },
  { start: 96, x: 780, y: 650, radius: 230, colorA: COLORS.gold, colorB: COLORS.cyan },
  // Scene 2 mid accents
  { start: 162, x: 210, y: 340, radius: 185, colorA: COLORS.gold, colorB: COLORS.saffron },
  { start: 235, x: 880, y: 410, radius: 195, colorA: COLORS.cyan, colorB: COLORS.white },
  // Scene 3 celebration
  { start: 345, x: 180, y: 460, radius: 175, colorA: COLORS.gold, colorB: COLORS.white },
  { start: 425, x: 900, y: 1200, radius: 210, colorA: COLORS.cyan, colorB: COLORS.gold },
  // Scene 4 YouTube celebration
  { start: 560, x: 840, y: 420, radius: 185, colorA: COLORS.gold, colorB: COLORS.amber },
  // Scene 5 Grand Finale bursts
  { start: 760, x: 220, y: 360, radius: 210, colorA: COLORS.gold, colorB: COLORS.white },
  { start: 825, x: 860, y: 340, radius: 215, colorA: COLORS.cyan, colorB: COLORS.gold },
  { start: 888, x: 540, y: 580, radius: 310, colorA: COLORS.gold, colorB: COLORS.saffron },
  { start: 908, x: 230, y: 780, radius: 240, colorA: "#22c55e", colorB: COLORS.gold },
  { start: 924, x: 850, y: 800, radius: 250, colorA: COLORS.saffron, colorB: COLORS.white },
  { start: 948, x: 540, y: 1320, radius: 240, colorA: COLORS.cyan, colorB: COLORS.gold },
];

export const BackgroundFX: React.FC<{ frame: number }> = ({ frame }) => {
  const hueShift = Math.sin(frame * 0.015) * 6;
  const glowPulse = 0.52 + 0.14 * Math.sin(frame * 0.09);
  const isFinaleBurst = frame >= S5_FINALE;
  const confettiSpeedBoost = isFinaleBurst ? 1.65 : frame < S1_END ? 1.35 : 1.0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {/* Vibrant celebratory golden-sapphire-cyan sunrise backdrop (NEVER pitch black!) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(${155 + hueShift}deg, #1b4d89 0%, #175c9e 28%, #0f4c75 48%, #b45309 80%, #f59e0b 100%)`,
        }}
      />

      {/* Top warm golden New Year halo */}
      <div
        style={{
          position: "absolute",
          left: -180,
          top: -220,
          width: 1440,
          height: 1180,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255, 215, 0, ${glowPulse.toFixed(3)}) 0%, rgba(255, 153, 0, 0.24) 42%, rgba(255, 153, 0, 0) 72%)`,
        }}
      />

      {/* Right-center neon cyan energy halo */}
      <div
        style={{
          position: "absolute",
          right: -240,
          top: 520,
          width: 980,
          height: 980,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(0, 229, 255, ${(0.28 + 0.1 * Math.cos(frame * 0.08)).toFixed(3)}) 0%, rgba(0, 229, 255, 0) 70%)`,
        }}
      />

      {/* Bottom emerald Tricolor celebration glow */}
      <div
        style={{
          position: "absolute",
          left: -160,
          bottom: -240,
          width: 1400,
          height: 760,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(19, 136, 8, 0.34) 0%, rgba(19, 136, 8, 0) 70%)",
        }}
      />

      {/* Subtle diagonal celebratory light rays rotating gently */}
      <div
        style={{
          position: "absolute",
          inset: -380,
          opacity: 0.14,
          transform: `rotate(${frame * 0.08}deg)`,
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,235,150,0.8) 0deg 8deg, transparent 8deg 26deg)",
        }}
      />

      {/* Soft floating golden/cyan bokeh discs */}
      {BOKEH.map((b, i) => {
        const y = ((b.baseY - frame * b.speed) % 2140 + 2140) % 2140 - 110;
        const x = b.x + Math.sin(frame * 0.025 + b.phase) * 28;
        return (
          <div
            key={`bk_${i}`}
            style={{
              position: "absolute",
              left: x - b.size / 2,
              top: y - b.size / 2,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${b.color} 0%, rgba(255,255,255,0.03) 65%, transparent 100%)`,
            }}
          />
        );
      })}

      {/* Procedural SVG Fireworks Bursts */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {FIREWORKS.map((fw, idx) => {
          const age = frame - fw.start;
          if (age < 0 || age > 52) return null;
          const t = age / 52;
          const r = fw.radius * (1 - Math.pow(1 - t, 2.2));
          const op = Math.pow(1 - t, 1.35);
          const spokes = 16;
          return (
            <g key={`fw_${idx}`} opacity={op}>
              <circle cx={fw.x} cy={fw.y} r={Math.max(2, r * 0.16 * (1 - t * 0.5))} fill={fw.colorB} opacity={0.75} />
              {Array.from({ length: spokes }, (_, k) => {
                const a = (k / spokes) * Math.PI * 2 + idx * 0.2;
                const inner = r * 0.24;
                const outer = r * (k % 2 === 0 ? 1.0 : 0.72);
                const x1 = fw.x + Math.cos(a) * inner;
                const y1 = fw.y + Math.sin(a) * inner;
                const x2 = fw.x + Math.cos(a) * outer;
                const y2 = fw.y + Math.sin(a) * outer;
                return (
                  <g key={k}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={k % 2 === 0 ? fw.colorA : fw.colorB}
                      strokeWidth={Math.max(1.5, 6 * (1 - t * 0.65))}
                      strokeLinecap="round"
                    />
                    <circle cx={x2} cy={y2} r={Math.max(2, 7.5 * (1 - t * 0.7))} fill={COLORS.white} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Fluttering celebratory confetti ribbons */}
      {CONFETTI.map((c, i) => {
        const activeCount = isFinaleBurst ? CONFETTI.length : frame < S1_END ? 48 : 34;
        if (i >= activeCount) return null;
        const y = ((c.baseY + frame * c.speed * confettiSpeedBoost) % 2140) - 120;
        const x = c.x + Math.sin(frame * 0.045 + c.phase) * c.drift;
        const flip = Math.cos(frame * c.spin + c.phase);
        const rot = c.rot + frame * (c.spin * 18);
        return (
          <div
            key={`cf_${i}`}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: c.w,
              height: c.h,
              borderRadius: 3,
              backgroundColor: c.color,
              opacity: isFinaleBurst ? 0.94 : 0.78,
              transform: `rotate(${rot}deg) scaleX(${flip.toFixed(2)})`,
            }}
          />
        );
      })}

      {/* Crisp Tricolor celebratory top & bottom accent ribbons */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: COLORS.saffron }} />
        <div style={{ flex: 1, backgroundColor: COLORS.white }} />
        <div style={{ flex: 1, backgroundColor: COLORS.green }} />
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 14, display: "flex" }}>
        <div style={{ flex: 1, backgroundColor: COLORS.saffron }} />
        <div style={{ flex: 1, backgroundColor: COLORS.white }} />
        <div style={{ flex: 1, backgroundColor: COLORS.green }} />
      </div>

      {/* Subtle golden flash fade on exact frame edges */}
      {frame >= S5_END - 12 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: COLORS.gold,
            opacity: clamp((frame - (S5_END - 12)) / 12, 0, 1) * 0.08,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
