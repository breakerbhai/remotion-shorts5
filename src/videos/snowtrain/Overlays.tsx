// SnowTrainCodeReveal Overlays:
// - 00:09.2 Neon-Cyan Vertical Laser Scan Line + Electric Glitch Flash
// - Real Scrolling React Three Fiber / Remotion TypeScript Code Layers (matrix-green & neon-cyan)
// - Floating Telemetry HUD: 360 FRAMES | 24 FPS | THREE.JS
// - Borderless Bold White & Cyan/Yellow Outlined Hinglish Subtitles at top: 76% (NO black pill box!)
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { FPS, SCAN_AT, SCAN_MID, TOTAL, clamp01, scanProgressAt } from "./story";
import { VO_DATA } from "./voData";

const FONT_UI = "'SnowDisplay', 'Barlow Semi Condensed', sans-serif";
const FONT_MONO = "'Courier New', 'Fira Code', monospace";

export const FontStyles: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'SnowDisplay';
      src: url('${staticFile("snowtrain/fonts/BarlowSemiCondensed-ExtraBold.ttf")}') format('truetype');
      font-weight: 800;
      font-display: block;
    }
  `}</style>
);

const CODE_LINES = [
  `import { Canvas, useFrame } from "@react-three/fiber";`,
  `import { solveWalkStride25D, solveArmPose25D } from "./rig25d";`,
  `import { simulateParticles, createGravity } from "./particles25d";`,
  `import { evaluateCameraSteps } from "./cameraRig";`,
  ``,
  `export const SteamTrain: React.FC<{ frame: number }> = ({ frame }) => {`,
  `  const cam = evaluateCameraSteps(STEPS, frame);`,
  `  const snow = simulateParticles({`,
  `    frame, fps: 24,`,
  `    spawners: [{ id: "snow", rate: 2.0, lifespan: 72 }],`,
  `    behaviors: [createGravity({ y: -0.0004 })],`,
  `  });`,
  `  const stride = solveWalkStride25D({`,
  `    phase: (frame / 24) * 1.35,`,
  `    hipY: 560, ankleY: 969, viewYawDeg: 24,`,
  `  });`,
  `  const arm = solveArmPose25D({`,
  `    gesture: "phoneEar", faceFree: true,`,
  `  });`,
  `  return (`,
  `    <group position={[0, 2.19, charZ]}>`,
  `      <SteamLocomotive wheelAngle={frame * 0.58} />`,
  `      <meshStandardMaterial wireframe color="#00F5D4" />`,
  `      <Hero25D stride={stride} arm={arm} />`,
  `    </group>`,
  `  );`,
  `};`,
];

const CodeRevealLayer: React.FC<{ f: number }> = ({ f }) => {
  if (f < SCAN_MID) return null;
  const age = f - SCAN_MID;
  const alpha = clamp01(age / 10);
  const scrollY = (age * 16) % 760;

  return (
    <AbsoluteFill style={{ opacity: alpha, pointerEvents: "none" }}>
      {/* Scrolling Background Code Layer (Subtle Matrix Green + Neon Cyan) */}
      <div style={{
        position: "absolute", top: 180, left: 32, right: 32, height: 1120, overflow: "hidden",
        opacity: 0.36,
      }}>
        <div style={{ transform: `translateY(-${scrollY}px)` }}>
          {[...CODE_LINES, ...CODE_LINES, ...CODE_LINES].map((line, i) => (
            <div key={i} style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 700,
              lineHeight: 1.55,
              color: line.includes("wireframe") || line.includes("00F5D4") || line.includes("<")
                ? "#00F5D4"
                : "#39FF14",
              textShadow: "0 0 8px rgba(0,245,212,0.5)",
              whiteSpace: "pre",
            }}>{line || " "}</div>
          ))}
        </div>
      </div>

      {/* Foreground Code Card Strip (Top-Left Safe Corner, never blocking center hero) */}
      <div style={{
        position: "absolute", top: 190, left: 34, width: 510,
        background: "rgba(8, 12, 16, 0.72)",
        border: "2px solid #00F5D4",
        borderRadius: 14,
        padding: "12px 16px",
        boxShadow: "0 0 24px rgba(0, 245, 212, 0.35)",
      }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 900, color: "#00F5D4", marginBottom: 6 }}>
          ● LIVE TSX // SnowTrainCodeReveal.tsx
        </div>
        {[
          `<SteamTrain speed={13.5} wireframe />`,
          `simulateParticles({ frame: ${f}, fps: 24 })`,
          `solveWalkStride25D({ yaw: 24, softIK: 0.012 })`,
          `<meshStandardMaterial wireframe color="#00F5D4" />`,
        ].map((ln, idx) => (
          <div key={idx} style={{
            fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, lineHeight: 1.45,
            color: idx % 2 === 0 ? "#39FF14" : "#b8fff4",
            whiteSpace: "nowrap",
          }}>{ln}</div>
        ))}
      </div>

      {/* Floating FPS & Vertex Telemetry HUD */}
      <div style={{
        position: "absolute", top: 68, left: 34, right: 34,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div style={{
          background: "rgba(8, 12, 16, 0.85)", border: "2px solid #00F5D4", borderRadius: 10,
          padding: "8px 16px", fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#00F5D4",
          boxShadow: "0 0 18px rgba(0,245,212,0.45)",
        }}>
          360 FRAMES | 24 FPS | THREE.JS
        </div>
        <div style={{
          background: "rgba(8, 12, 16, 0.85)", border: "2px solid #39FF14", borderRadius: 10,
          padding: "8px 16px", fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: "#39FF14",
          boxShadow: "0 0 18px rgba(57,255,20,0.45)",
        }}>
          F:{String(f).padStart(3, "0")}/{TOTAL} • IK ON
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LaserScanBeam: React.FC<{ f: number }> = ({ f }) => {
  const p = scanProgressAt(f);
  if (p < 0 || p > 1.05) return null;
  // Sweeps bottom (95%) -> top (5%) vertically across screen
  const topPct = 95 - clamp01(p) * 90;
  const glitchFlash = f >= SCAN_AT && f < SCAN_AT + 4 ? 0.45 : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {glitchFlash > 0 && (
        <AbsoluteFill style={{
          background: "linear-gradient(180deg, rgba(0,245,212,0.45), rgba(57,255,20,0.25))",
          opacity: glitchFlash,
        }} />
      )}
      <div style={{
        position: "absolute", left: 0, right: 0, top: `${topPct}%`, height: 10,
        background: "#00F5D4",
        boxShadow: "0 0 28px 10px rgba(0,245,212,0.95), 0 0 64px 20px rgba(57,255,20,0.55)",
      }} />
      <div style={{
        position: "absolute", left: 0, right: 0, top: `${topPct}%`, height: 140,
        background: "linear-gradient(180deg, rgba(0,245,212,0.34), rgba(0,245,212,0))",
      }} />
    </AbsoluteFill>
  );
};

/** Borderless Bold White & Cyan/Yellow Outlined Hinglish Subtitles at top: 76% */
const CaptionsOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const active = VO_DATA.captionChunks.find((c) => t >= c.start && t < c.end);
  if (!active) return null;
  const ageF = (t - active.start) * FPS;
  const pop = ageF < 4 ? 1.08 - 0.08 * clamp01(ageF / 4) : 1.0;
  const isWire = f >= SCAN_MID;

  return (
    <div style={{
      position: "absolute", top: "76%", left: 40, right: 40,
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
          const hiColor = isWire ? "#00F5D4" : "#FFD43B";
          const softHi = isWire ? "#39FF14" : "#FFE066";
          const color = isActiveWord ? hiColor : tok.highlight ? softHi : "#FFFFFF";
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
      <CodeRevealLayer f={f} />
      <LaserScanBeam f={f} />
      <CaptionsOverlay f={f} />
    </AbsoluteFill>
  );
};
