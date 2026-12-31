// BESPOKE SVG GRAPHICS FOR NEW YEAR 2027 LIVE PROMO
// - Waving Indian Tricolor Flag (24-spoke Ashoka Chakra)
// - Agni-5 ICBM & Fighter Jet Preview Silhouettes
// - Glowing Cyan KALI-5000 Emblem
// - Instagram, YouTube Play Badge, and Ringing Bell Icon

import React from "react";
import { COLORS } from "./constants";

export const WavingIndianFlagSVG: React.FC<{ frame: number; width?: number; height?: number }> = ({
  frame,
  width = 520,
  height = 310,
}) => {
  const wave1 = Math.sin(frame * 0.14) * 14;
  const wave2 = Math.cos(frame * 0.14 + 0.8) * 12;
  const makeStripe = (y0: number, y1: number) =>
    `M 10 ${y0} C ${width * 0.34} ${y0 + wave1}, ${width * 0.68} ${y0 - wave2}, ${width - 10} ${y0 + wave1 * 0.6} ` +
    `L ${width - 10} ${y1 + wave1 * 0.6} C ${width * 0.68} ${y1 - wave2}, ${width * 0.34} ${y1 + wave1}, 10 ${y1} Z`;

  const top = 16;
  const h = (height - 32) / 3;
  const cx = width * 0.5;
  const cy = top + h * 1.5 + wave1 * 0.22 - wave2 * 0.2;
  const r = h * 0.41;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id="flagGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0" stdDeviation="12" floodColor={COLORS.gold} floodOpacity="0.6" />
        </filter>
      </defs>
      <g filter="url(#flagGlow)">
        <path d={makeStripe(top, top + h + 1)} fill={COLORS.saffron} />
        <path d={makeStripe(top + h, top + h * 2 + 1)} fill={COLORS.white} />
        <path d={makeStripe(top + h * 2, top + h * 3)} fill={COLORS.green} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.navy} strokeWidth={4.5} />
        {Array.from({ length: 24 }, (_, k) => {
          const a = (k / 24) * Math.PI * 2 + frame * 0.01;
          return (
            <line
              key={k}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(a) * r}
              y2={cy + Math.sin(a) * r}
              stroke={COLORS.navy}
              strokeWidth={2}
            />
          );
        })}
        {/* Metallic flagpole */}
        <rect x={2} y={4} width={10} height={height + 160} rx={5} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
        <circle cx={7} cy={4} r={10} fill={COLORS.gold} stroke="#92400e" strokeWidth={2} />
      </g>
    </svg>
  );
};

export const BattlePreviewSilhouettes: React.FC<{ progress: number }> = ({ progress }) => {
  // Agni-5 shoots smoothly from bottom-left -> upper-right
  const agniX = -140 + progress * 1360;
  const agniY = 1480 - progress * 1080;

  // Two fighter jets streak across fast in formation
  const jet1X = -220 + Math.min(1, progress * 1.18) * 1540;
  const jet1Y = 580 - Math.min(1, progress * 1.18) * 160;
  const jet2X = -340 + Math.min(1, progress * 1.12) * 1560;
  const jet2Y = 1280 - Math.min(1, progress * 1.12) * 240;

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="agniTrail" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.amber} stopOpacity="0" />
          <stop offset="65%" stopColor={COLORS.gold} stopOpacity="0.65" />
          <stop offset="100%" stopColor={COLORS.white} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="jetTrail" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={COLORS.cyan} stopOpacity="0" />
          <stop offset="100%" stopColor={COLORS.cyan} stopOpacity="0.82" />
        </linearGradient>
      </defs>

      {/* Fighter Jet 1 */}
      <g transform={`translate(${jet1X}, ${jet1Y}) rotate(-6)`} opacity={0.86}>
        <polygon points="-280,-8 0,-12 0,12 -280,8" fill="url(#jetTrail)" />
        <polygon points="95,0 38,-14 -6,-56 -24,-52 -8,-14 -58,-12 -82,-36 -96,-32 -84,0 -96,32 -82,36 -58,12 -8,14 -24,52 -6,56 38,14" fill="#0f172a" stroke={COLORS.cyan} strokeWidth={3} />
        <circle cx={-88} cy={0} r={8} fill={COLORS.gold} />
      </g>

      {/* Fighter Jet 2 */}
      <g transform={`translate(${jet2X}, ${jet2Y}) rotate(-9) scale(0.92)`} opacity={0.8}>
        <polygon points="-260,-7 0,-10 0,10 -260,7" fill="url(#jetTrail)" />
        <polygon points="95,0 38,-14 -6,-56 -24,-52 -8,-14 -58,-12 -82,-36 -96,-32 -84,0 -96,32 -82,36 -58,12 -8,14 -24,52 -6,56 38,14" fill="#0f172a" stroke={COLORS.gold} strokeWidth={3} />
        <circle cx={-88} cy={0} r={8} fill={COLORS.amber} />
      </g>

      {/* Agni-5 ICBM Silhouette + Blazing Plume */}
      <g transform={`translate(${agniX}, ${agniY}) rotate(52) scale(1.18)`} opacity={0.9}>
        <polygon points="-20,40 20,40 6,340 -6,340" fill="url(#agniTrail)" />
        <path d="M 0,-128 C 18,-96 20,-54 20,-42 L 20,66 L 34,94 L 20,94 L 20,108 L -20,108 L -20,94 L -34,94 L -20,66 L -20,-42 C -20,-54 -18,-96 0,-128 Z" fill="#1e293b" stroke={COLORS.gold} strokeWidth={3.5} />
        {/* Tricolor stencil bands on rocket */}
        <rect x={-19} y={-40} width={38} height={11} fill={COLORS.saffron} />
        <rect x={-19} y={-29} width={38} height={11} fill={COLORS.white} />
        <rect x={-19} y={-18} width={38} height={11} fill={COLORS.green} />
        <ellipse cx={0} cy={118} rx={16} ry={28} fill="#fff7cc" />
      </g>
    </svg>
  );
};

export const KaliIconSVG: React.FC<{ frame: number; size?: number }> = ({ frame, size = 128 }) => {
  const pulse = 1 + 0.08 * Math.sin(frame * 0.25);
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx={60} cy={60} r={46 * pulse} fill="none" stroke={COLORS.cyan} strokeWidth={4} strokeDasharray="16 10" transform={`rotate(${frame * 2.1} 60 60)`} />
      <circle cx={60} cy={60} r={34} fill="#082f49" stroke={COLORS.cyan} strokeWidth={4} />
      <polygon points="60,24 72,56 96,60 72,64 60,96 48,64 24,60 48,56" fill={COLORS.cyan} opacity={0.95} />
      <circle cx={60} cy={60} r={11 * pulse} fill={COLORS.white} />
    </svg>
  );
};

export const InstagramIconSVG: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#facc15" />
        <stop offset="45%" stopColor="#ec4899" />
        <stop offset="100%" stopColor="#8b5cf6" />
      </linearGradient>
    </defs>
    <rect x={6} y={6} width={88} height={88} rx={24} fill="url(#igGrad)" stroke={COLORS.white} strokeWidth={4} />
    <rect x={24} y={24} width={52} height={52} rx={15} fill="none" stroke={COLORS.white} strokeWidth={6} />
    <circle cx={50} cy={50} r={13} fill="none" stroke={COLORS.white} strokeWidth={6} />
    <circle cx={67} cy={33} r={4.5} fill={COLORS.white} />
  </svg>
);

export const YouTubeBadgeSVG: React.FC<{ width?: number; height?: number }> = ({ width = 128, height = 92 }) => (
  <svg width={width} height={height} viewBox="0 0 140 100">
    <rect x={6} y={6} width={128} height={88} rx={22} fill="#ff0033" stroke={COLORS.white} strokeWidth={5} />
    <polygon points="56,30 98,50 56,70" fill={COLORS.white} />
  </svg>
);

export const RingingBellSVG: React.FC<{ frame: number; size?: number }> = ({ frame, size = 122 }) => {
  const swing = Math.sin(frame * 0.45) * 18;
  const waveOp = 0.5 + 0.45 * Math.sin(frame * 0.35);
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: "visible" }}>
      {/* Soundwave arcs */}
      <path d="M 16 40 A 28 28 0 0 0 16 74" fill="none" stroke={COLORS.gold} strokeWidth={6} strokeLinecap="round" opacity={waveOp} />
      <path d="M 104 40 A 28 28 0 0 1 104 74" fill="none" stroke={COLORS.gold} strokeWidth={6} strokeLinecap="round" opacity={waveOp} />
      <g transform={`rotate(${swing} 60 22)`}>
        <circle cx={60} cy={18} r={7} fill={COLORS.gold} />
        <path
          d="M 60 22 C 39 22 28 38 28 58 L 28 74 L 18 86 L 102 86 L 92 74 L 92 58 C 92 38 81 22 60 22 Z"
          fill={COLORS.gold}
          stroke="#92400e"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <circle cx={60} cy={94} r={10} fill={COLORS.amber} stroke="#92400e" strokeWidth={3} />
      </g>
    </svg>
  );
};
