// 7-Scene High-Contrast War-Room HUD, Film Grain & Focus-Blur Layer for Day4IndiaKiFauj (2160 frames @ 30fps, 1080x1920):
// - Shallow-DoF radial background blur centered on Hero / Golden Jasoos / Agni-5
// - Dynamic Teal-Navy vs Crimson-Amber cinematic color grade, deep vignette & subtle film grain
// - Red strobe EMERGENCY! EMERGENCY! + missile impact flash
// - 1 Lakh Threat Tactical Radar HUD
// - Crisp projected "GOLDEN JASOOS" badge + glowing Top Secret File icon directly above @gumnaam_a_333
// - China + Pakistan + USA 3-flags alert HUD
// - 15,000 / 25,000 Counter + Follow / Share / Red-Heart HUD + Agni-5 lock preview
// - Face-Off (15,000 vs 1,00,000+) & glowing "?" secret file cliffhanger
// - 2-Option Poll + JAI HIND! close
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import {
  CUTS,
  JASOOS_POS,
  MISSILE_IMPACT_FRAME,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  day4Camera,
  getDay4GroundHeight,
  getFocusBlurAt,
  jasoosPosAt,
} from "./timeline";

// Subtle 160x160 SVG fractal noise pattern for cinematic film grain (zero runtime CPU cost)
const FILM_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

function projectToScreenPct(
  camState: ReturnType<typeof day4Camera>,
  worldPt: readonly [number, number, number]
): { xPct: number; yPct: number; visible: boolean } {
  const cam = new THREE.PerspectiveCamera(camState.fov, VIDEO_WIDTH / VIDEO_HEIGHT, 0.1, 1800);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(worldPt[0], worldPt[1], worldPt[2]).project(cam);
  return {
    xPct: (v.x * 0.5 + 0.5) * 100,
    yPct: (-v.y * 0.5 + 0.5) * 100,
    visible: v.z > 0 && v.z < 1 && Math.abs(v.x) <= 1.15 && Math.abs(v.y) <= 1.15,
  };
}

export const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camState = day4Camera(frame);
  const focus = getFocusBlurAt(frame);
  const focusProj = focus.active ? projectToScreenPct(camState, focus.worldPoint) : null;

  const inS1 = frame >= CUTS.S1_START && frame < CUTS.S2_START;
  const inS2 = frame >= CUTS.S2_START && frame < CUTS.S3_START;
  const inS3 = frame >= CUTS.S3_START && frame < CUTS.S4_START;
  const inS4 = frame >= CUTS.S4_START && frame < CUTS.S5_START;
  const inS5 = frame >= CUTS.S5_START && frame < CUTS.S6_START;
  const inS6 = frame >= CUTS.S6_START && frame < CUTS.S7_START;
  const inS7 = frame >= CUTS.S7_START;

  const s1Pop = spring({ frame, fps, config: { damping: 13, stiffness: 210 } });
  const s2Pop = spring({ frame: Math.max(0, frame - CUTS.S2_START), fps, config: { damping: 13, stiffness: 185 } });
  const s3Pop = spring({ frame: Math.max(0, frame - CUTS.S3_START), fps, config: { damping: 12, stiffness: 190 } });
  const s4Pop = spring({ frame: Math.max(0, frame - CUTS.S4_START), fps, config: { damping: 12, stiffness: 200 } });
  const s5Pop = spring({ frame: Math.max(0, frame - CUTS.S5_START), fps, config: { damping: 12, stiffness: 195 } });
  const s6Pop = spring({ frame: Math.max(0, frame - CUTS.S6_START), fps, config: { damping: 13, stiffness: 185 } });
  const s7Pop = spring({ frame: Math.max(0, frame - CUTS.S7_START), fps, config: { damping: 13, stiffness: 190 } });

  // Missile impact flash in Scene 1 (30fps: frame 132..147)
  const impactFlash =
    frame >= MISSILE_IMPACT_FRAME && frame < MISSILE_IMPACT_FRAME + 15
      ? Math.pow(1 - (frame - MISSILE_IMPACT_FRAME) / 15, 1.8) * 0.78
      : 0;

  const inS6Cliffhanger = frame >= 1578 && frame < CUTS.S7_START;

  // Red strobe on emergencies & threats (30fps phase)
  const redStrobe = inS1
    ? 0.14 + 0.22 * Math.abs(Math.sin(frame * 0.5))
    : inS2
      ? 0.08 + 0.14 * Math.abs(Math.sin(frame * 0.42))
      : inS4
        ? 0.12 + 0.18 * Math.abs(Math.sin(frame * 0.48))
        : inS6Cliffhanger
          ? 0.2 + 0.1 * Math.sin(frame * 0.3)
          : 0;

  const radarAngle = (frame * 5.6) % 360;
  const indiaTargetCount = 15000;
  const targetPct = Math.min(100, (indiaTargetCount / 25000) * 100);
  const progressFill = inS5
    ? interpolate(frame, [CUTS.S5_START + 10, CUTS.S5_START + 90], [0, targetPct], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetPct;
  const agniPop = spring({ frame: Math.max(0, frame - 1245), fps, config: { damping: 12, stiffness: 205 } });

  const showJai = frame >= 1980;
  const jaiPop = spring({ frame: Math.max(0, frame - 1980), fps, config: { damping: 12, stiffness: 195 } });
  const sweepX = showJai
    ? interpolate(frame, [1980, CUTS.S7_END], [-45, 135], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : -45;
  const commentBlink = Math.sin(frame * 0.45) > -0.25 ? 1 : 0.35;

  // Projected screen coordinate directly above Golden Jasoos (@gumnaam_a_333)
  const showJasoosOverlay = (frame >= 522 && frame < CUTS.S4_START) || inS6Cliffhanger;
  const jp = jasoosPosAt(frame) ?? JASOOS_POS;
  const jGround = getDay4GroundHeight(jp[0], jp[1]);
  const jasoosBadgeProj = showJasoosOverlay ? projectToScreenPct(camState, [jp[0], jGround + 2.52, jp[1]]) : null;

  const blurMask =
    focus.active && focusProj?.visible
      ? `radial-gradient(ellipse ${focus.clearRadiusPct * 1.4}% ${focus.clearRadiusPct}% at ${focusProj.xPct.toFixed(1)}% ${focusProj.yPct.toFixed(1)}%, transparent 0%, transparent 50%, rgba(0,0,0,0.84) 80%, black 100%)`
      : undefined;

  const enemyGrade = inS1 || inS2 || inS4 || inS6;
  const grainOffsetX = ((frame * 37) % 160);
  const grainOffsetY = ((frame * 53) % 160);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Focus-Only Shallow Depth-of-Field Background Blur (native 1080x1920) */}
      {focus.active && focusProj?.visible && blurMask && (
        <AbsoluteFill
          style={{
            backdropFilter: `blur(${focus.blurPx}px)`,
            WebkitBackdropFilter: `blur(${focus.blurPx}px)`,
            maskImage: blurMask,
            WebkitMaskImage: blurMask,
          }}
        />
      )}

      {/* Dynamic Teal-Navy vs. Crimson-Amber Cinematic Color Grade */}
      <AbsoluteFill
        style={{
          background: enemyGrade
            ? "linear-gradient(180deg, rgba(14, 24, 42, 0.22) 0%, rgba(0,0,0,0) 42%, rgba(153, 27, 27, 0.20) 100%)"
            : "linear-gradient(180deg, rgba(8, 30, 52, 0.24) 0%, rgba(0,0,0,0) 45%, rgba(234, 88, 12, 0.14) 100%)",
          mixBlendMode: "soft-light",
        }}
      />

      {/* Deep Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 48%, rgba(0,0,0,0) 56%, rgba(4,8,16,0.62) 100%)",
        }}
      />

      {/* Subtle Animated Film Grain */}
      <AbsoluteFill
        style={{
          backgroundImage: FILM_GRAIN_SVG,
          backgroundRepeat: "repeat",
          backgroundSize: "160px 160px",
          backgroundPosition: `${grainOffsetX}px ${grainOffsetY}px`,
          opacity: 0.065,
          mixBlendMode: "overlay",
        }}
      />

      {/* Crisp Projected "GOLDEN JASOOS" Badge + Glowing Top Secret File hovering directly above @gumnaam_a_333 */}
      {showJasoosOverlay && jasoosBadgeProj?.visible && (
        <div
          style={{
            position: "absolute",
            left: `${jasoosBadgeProj.xPct}%`,
            top: `${Math.max(18, Math.min(72, jasoosBadgeProj.yPct))}%`,
            transform: "translate(-50%, -100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "linear-gradient(135deg, #FEF08A 0%, #F59E0B 55%, #B45309 100%)",
              border: "4px solid #111111",
              boxShadow: "0 0 28px rgba(250,204,21,0.92), 0 8px 18px rgba(0,0,0,0.75)",
              borderRadius: 18,
              padding: "9px 20px",
            }}
          >
            <span style={{ fontSize: 24 }}>👑</span>
            <div style={{ textAlign: "left", lineHeight: 1.1 }}>
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#111111",
                  letterSpacing: 1.0,
                }}
              >
                GOLDEN JASOOS
              </div>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 18,
                  fontWeight: 900,
                  color: "#7F1D1D",
                }}
              >
                @gumnaam_a_333
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "#991B1B",
                border: "3px solid #111111",
                borderRadius: 10,
                padding: "4px 10px",
                boxShadow: `0 0 ${12 + 7 * Math.sin(frame * 0.36)}px rgba(250,204,21,0.95)`,
              }}
            >
              <span style={{ fontSize: 18 }}>📁</span>
              <span
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#FEF08A",
                }}
              >
                {inS6Cliffhanger ? "TOP SECRET ?" : "TOP SECRET"}
              </span>
            </div>
          </div>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "11px solid transparent",
              borderRight: "11px solid transparent",
              borderTop: "14px solid #111111",
              marginTop: -8,
            }}
          />
        </div>
      )}

      {/* Native 1080x1920 Tactical HUD Layer */}
      <div
        style={{
          width: 1080,
          height: 1920,
          position: "relative",
        }}
      >
        {/* Red Strobe Alert */}
        {redStrobe > 0 && (
          <AbsoluteFill
            style={{
              boxShadow: `inset 0 0 140px rgba(239, 68, 68, ${redStrobe * 1.45})`,
              background: `radial-gradient(circle at 50% 50%, rgba(220,38,38,0) 48%, rgba(220,38,38,${redStrobe}) 100%)`,
            }}
          />
        )}

        {/* Scene 1 Missile Impact Flash */}
        {impactFlash > 0 && (
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 50% 45%, rgba(255,247,204,${impactFlash}) 0%, rgba(255,107,26,${impactFlash * 0.65}) 45%, rgba(0,0,0,0) 85%)`,
            }}
          />
        )}

        {/* Tactical Crimson Radar Grid Overlay on Enemy Scans (S2 & S4) */}
        {(inS2 || inS4) && (
          <AbsoluteFill
            style={{
              backgroundImage:
                "linear-gradient(rgba(239,68,68,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.14) 1px, transparent 1px)",
              backgroundSize: "90px 90px",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 720,
                height: 720,
                marginLeft: -360,
                marginTop: -360,
                borderRadius: "50%",
                border: "3px solid rgba(239,68,68,0.48)",
                background: `conic-gradient(from ${radarAngle}deg, rgba(239,68,68,0.28) 0deg, rgba(239,68,68,0) 54deg, rgba(239,68,68,0) 360deg)`,
              }}
            />
          </AbsoluteFill>
        )}

        {/* SCENE 1 (0..180): EMERGENCY! EMERGENCY! */}
        {inS1 && (
          <div
            style={{
              position: "absolute",
              top: 112,
              left: 52,
              right: 52,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${s1Pop})`,
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #DC2626 0%, #450A0A 100%)",
                border: "5px solid #111111",
                boxShadow: "0 14px 32px rgba(0,0,0,0.78), inset 0 0 0 3px #FCA5A5",
                borderRadius: 24,
                padding: "16px 34px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "Arial Black, Impact, sans-serif",
                  fontSize: 44,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: 1.5,
                  textShadow: "0 4px 0 #111111",
                }}
              >
                🚨 EMERGENCY! EMERGENCY!
              </div>
              <div
                style={{
                  fontFamily: "Arial Black, sans-serif",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#FEF08A",
                  letterSpacing: 2,
                  marginTop: 4,
                }}
              >
                {frame >= MISSILE_IMPACT_FRAME ? "💥 ENEMY MISSILE STRIKE AT BORDER!" : "INDIA KI FAUJ • DAY 4 ALERT"}
              </div>
            </div>
          </div>
        )}

        {/* SCENE 2 (180..450): 1 LAKH THREAT */}
        {inS2 && (
          <>
            <div
              style={{
                position: "absolute",
                top: 116,
                left: 48,
                right: 48,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s2Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #991B1B 0%, #090D16 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.8), inset 0 0 0 3px #F87171",
                  borderRadius: 24,
                  padding: "16px 32px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 42,
                    fontWeight: 900,
                    color: "#FACC15",
                    letterSpacing: 1.5,
                    textShadow: "0 4px 0 #111111",
                  }}
                >
                  ⚠️ 1,00,000 ENEMY THREAT!
                </div>
                <div
                  style={{
                    fontFamily: "Arial, sans-serif",
                    fontSize: 21,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    letterSpacing: 1.6,
                    marginTop: 4,
                  }}
                >
                  1 LAKH ARMY • TANKS & STANDING MISSILES
                </div>
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 290,
                left: 72,
                right: 72,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(9, 13, 22, 0.92)",
                  border: "4px solid #EF4444",
                  borderRadius: 18,
                  padding: "12px 26px",
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FCA5A5" }}>
                  ✈️ FIGHTER JETS & BALLISTIC MISSILES LOCKED
                </span>
              </div>
            </div>
          </>
        )}

        {/* SCENE 3 (450..774): GOLDEN JASOOS ENTRY (@gumnaam_a_333) */}
        {inS3 && (
          <>
            <div
              style={{
                position: "absolute",
                top: 116,
                left: 48,
                right: 48,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s3Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #78350F 0%, #FACC15 50%, #92400E 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 36px rgba(250,204,21,0.55), inset 0 0 0 3px #FFFBEB",
                  borderRadius: 24,
                  padding: "16px 32px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#111111",
                    letterSpacing: 1.5,
                  }}
                >
                  👑 GOLDEN JASOOS RETURNS!
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 26,
                    fontWeight: 900,
                    color: "#7F1D1D",
                    marginTop: 4,
                  }}
                >
                  @gumnaam_a_333 • 📁 TOP SECRET INTEL
                </div>
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 290,
                left: 72,
                right: 72,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(9, 13, 22, 0.94)",
                  border: "4px solid #FACC15",
                  borderRadius: 20,
                  padding: "12px 26px",
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FEF08A" }}>
                  📁 BORDER KE US PAAR SE KHUFIA KHABAR!
                </span>
              </div>
            </div>
          </>
        )}

        {/* SCENE 4 (774..1113): AMERICA REVEAL (3 ENEMY FLAGS + B-2 BOMBER) */}
        {inS4 && (
          <>
            <div
              style={{
                position: "absolute",
                top: 116,
                left: 44,
                right: 44,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s4Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #0F172A 0%, #991B1B 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 36px rgba(0,0,0,0.82), inset 0 0 0 3px #FACC15",
                  borderRadius: 24,
                  padding: "16px 30px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 42,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: 1.5,
                    textShadow: "0 4px 0 #111111",
                  }}
                >
                  🚨 AMERICA AA RAHA HAI!
                </div>
                <div
                  style={{
                    fontFamily: "Arial Black, sans-serif",
                    fontSize: 23,
                    fontWeight: 900,
                    color: "#FACC15",
                    letterSpacing: 1.4,
                    marginTop: 6,
                  }}
                >
                  🇨🇳 CHINA + 🇵🇰 PAKISTAN + 🇺🇸 USA
                </div>
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 290,
                left: 60,
                right: 60,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: "rgba(7, 13, 24, 0.94)",
                  border: "4px solid #38BDF8",
                  boxShadow: "0 0 28px rgba(56,189,248,0.6)",
                  borderRadius: 20,
                  padding: "12px 26px",
                  textAlign: "center",
                }}
              >
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#E0F2FE" }}>
                  🇺🇸 B-2 BOMBER + THAAD DEFENCE SYSTEM
                </span>
              </div>
            </div>
          </>
        )}

        {/* SCENE 5 (1113..1390): MID-VIDEO CTA (15,000 / 25,000 + FOLLOW/SHARE/HEART + AGNI-5) */}
        {inS5 && (
          <>
            <div
              style={{
                position: "absolute",
                top: 116,
                left: 48,
                right: 48,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s5Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #FF9933 0%, #EA580C 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.75), inset 0 0 0 3px #FFFBEB",
                  borderRadius: 24,
                  padding: "16px 32px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 42,
                    fontWeight: 900,
                    color: "#111111",
                    letterSpacing: 1.5,
                  }}
                >
                  🇮🇳 FOLLOW TO JOIN FAUJ!
                </div>
                <div
                  style={{
                    fontFamily: "Arial Black, sans-serif",
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: 1.4,
                    textShadow: "0 2px 0 #111111",
                    marginTop: 6,
                  }}
                >
                  ➕ FOLLOW • 🔁 SHARE • ❤️ RED HEART = AGNI-5 UNLOCK
                </div>
              </div>
            </div>

            {/* 15,000 / 25,000 Progress Bar */}
            <div
              style={{
                position: "absolute",
                bottom: 295,
                left: 60,
                right: 60,
                background: "rgba(7, 13, 24, 0.95)",
                border: "4px solid #111111",
                boxShadow: "0 14px 32px rgba(0,0,0,0.78), inset 0 0 0 2px #38BDF8",
                borderRadius: 22,
                padding: "18px 24px",
                transform: `scale(${s5Pop})`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>
                  15,000 / 25,000 JAWANS
                </span>
                <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 24, fontWeight: 900, color: "#FACC15" }}>
                  AGNI-5 🔒
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 28,
                  background: "#1E293B",
                  borderRadius: 14,
                  border: "3px solid #111111",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${progressFill}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #FF9933 0%, #FACC15 65%, #22C55E 100%)",
                    boxShadow: "0 0 18px rgba(250,204,21,0.85)",
                  }}
                />
              </div>
            </div>

            {frame >= 1245 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 430,
                  left: 72,
                  right: 72,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${agniPop})`,
                }}
              >
                <div
                  style={{
                    background: "linear-gradient(135deg, #FDE047 0%, #D97706 100%)",
                    border: "5px solid #111111",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.78)",
                    borderRadius: 20,
                    padding: "12px 26px",
                    textAlign: "center",
                  }}
                >
                  <span style={{ fontFamily: "Arial Black, Impact, sans-serif", fontSize: 32, fontWeight: 900, color: "#111111" }}>
                    🚀 AGNI-5 UNLOCKS AT 25,000! 🔒
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* SCENE 6 (1390..1764): FACE-OFF & DAY 5 CLIFFHANGER */}
        {inS6 && (
          <>
            <div
              style={{
                position: "absolute",
                top: 118,
                left: 44,
                right: 44,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s6Pop})`,
              }}
            >
              <div
                style={{
                  background: inS6Cliffhanger
                    ? "linear-gradient(135deg, #450A0A 0%, #090D16 100%)"
                    : "linear-gradient(135deg, #090D16 0%, #1E293B 100%)",
                  border: "5px solid #111111",
                  boxShadow: inS6Cliffhanger
                    ? "0 14px 36px rgba(239,68,68,0.5), inset 0 0 0 3px #FACC15"
                    : "0 14px 32px rgba(0,0,0,0.78), inset 0 0 0 3px #FF9933",
                  borderRadius: 24,
                  padding: "16px 30px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#FACC15",
                    letterSpacing: 1.4,
                    textShadow: "0 3px 0 #111111",
                  }}
                >
                  {inS6Cliffhanger ? "📁 @gumnaam_a_333 SECRET FILE ❓" : "🇮🇳 15,000 VS 1,00,000+ ⚔️"}
                </div>
                <div
                  style={{
                    fontFamily: "Arial, sans-serif",
                    fontSize: 21,
                    fontWeight: 800,
                    color: "#FFFFFF",
                    letterSpacing: 1.4,
                    marginTop: 4,
                  }}
                >
                  {inS6Cliffhanger ? "EK AAKHIRI RAAZ JO KAL SAB PALAT DEGA!" : "3 SUPERPOWERS VS LONE INDIAN ARMY"}
                </div>
              </div>
            </div>

            {inS6Cliffhanger && (
              <div
                style={{
                  position: "absolute",
                  bottom: 295,
                  left: 80,
                  right: 80,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    background: "rgba(9, 13, 22, 0.94)",
                    border: "4px solid #EF4444",
                    boxShadow: "0 0 28px rgba(250,204,21,0.55)",
                    borderRadius: 20,
                    padding: "12px 28px",
                    textAlign: "center",
                  }}
                >
                  <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 28, fontWeight: 900, color: "#FEF08A" }}>
                    ❓ SECRET FILE RAAS — KAL PART 5 MEIN!
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* SCENE 7 (1764..2160): 2-OPTION POLL & JAI HIND! CLOSE */}
        {inS7 && (
          <>
            {showJai && (
              <AbsoluteFill
                style={{
                  background: `linear-gradient(110deg, rgba(255,227,168,0) ${sweepX - 24}%, rgba(255,227,168,0.34) ${sweepX}%, rgba(255,227,168,0) ${sweepX + 24}%)`,
                }}
              />
            )}

            <div
              style={{
                position: "absolute",
                top: 112,
                left: 44,
                right: 44,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${s7Pop})`,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #090D16 0%, #1E293B 100%)",
                  border: "5px solid #111111",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.78), inset 0 0 0 3px #FF9933",
                  borderRadius: 24,
                  padding: "18px 26px",
                  textAlign: "center",
                  width: "100%",
                }}
              >
                <div
                  style={{
                    fontFamily: "Arial Black, Impact, sans-serif",
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#FACC15",
                    letterSpacing: 1.0,
                    lineHeight: 1.2,
                    textShadow: "0 3px 0 #111111",
                  }}
                >
                  AB AAP FAISLA KARO — COMMENT MEIN LIKHO!
                </div>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12 }}>
                  <div
                    style={{
                      flex: 1,
                      background: "#1E3A8A",
                      border: "3px solid #111111",
                      borderRadius: 14,
                      padding: "8px 12px",
                      fontFamily: "Arial Black, sans-serif",
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    1️⃣ DOST DESH KO BULAYEIN?
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: "#15803D",
                      border: "3px solid #111111",
                      borderRadius: 14,
                      padding: "8px 12px",
                      fontFamily: "Arial Black, sans-serif",
                      fontSize: 19,
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    2️⃣ HUM AKELE HI BHARI HAIN! 🇮🇳
                  </div>
                </div>
                <div
                  style={{
                    marginTop: 10,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    background: "#DC2626",
                    border: "3px solid #111111",
                    borderRadius: 14,
                    padding: "6px 18px",
                    opacity: commentBlink,
                  }}
                >
                  <span style={{ fontSize: 22 }}>💬</span>
                  <span style={{ fontFamily: "Arial Black, sans-serif", fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    COMMENT YOUR VOTE NOW!
                  </span>
                </div>
              </div>
            </div>

            {showJai && (
              <div
                style={{
                  position: "absolute",
                  bottom: 295,
                  left: 56,
                  right: 56,
                  display: "flex",
                  justifyContent: "center",
                  transform: `scale(${jaiPop})`,
                }}
              >
                <div
                  style={{
                    background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                    border: "5px solid #111111",
                    boxShadow: "0 14px 32px rgba(0,0,0,0.8)",
                    borderRadius: 22,
                    padding: "14px 44px",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Arial Black, Impact, sans-serif",
                      fontSize: 48,
                      fontWeight: 900,
                      color: "#111111",
                      letterSpacing: 3,
                    }}
                  >
                    JAI HIND! 🇮🇳
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};
