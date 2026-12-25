// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") ZERO-BLUR OVERLAYS
// STRICT RULES:
// - ZERO backdropFilter, ZERO backdrop-filter, ZERO CSS blur() anywhere.
// - Emergency red #FF1E1E flash strictly clamped to frames 0..85 (0 for frames 86..1170).
// - Crisp zero-blur "16,000+ DIGITAL JAWAN JOINED" scrolling followers.json ticker during wide/milestone shots.
// - ALL HUD cards, ticker, subtitles & badges strictly inside [0.08..0.92] safe zone (>= 90px X, >= 156px Y).

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import followersRaw from "../../data/followers.json";
import {
  DAY7_INDIA_HEIGHT,
  DAY7_INDIA_WIDTH,
  day7Camera,
  getActiveDay7Subtitle,
  getDay7Scene,
} from "./timeline";
import { JASOOS_POS } from "./crowdLayout";

const INK = "#111111";

const TICKER_HANDLES = (followersRaw as string[])
  .filter((u) => /^[a-z0-9._]{4,15}$/i.test(u.trim()))
  .slice(0, 40);

const cardStyle = (bg: string, accent = INK): React.CSSProperties => ({
  backgroundColor: bg,
  border: `4px solid ${accent}`,
  boxShadow: "6px 6px 0px #111111",
  borderRadius: 14,
});

function projectWorldPoint(
  worldPos: [number, number, number],
  frame: number
): { x: number; y: number; visible: boolean } {
  const camState = day7Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    camState.fov,
    DAY7_INDIA_WIDTH / DAY7_INDIA_HEIGHT,
    0.1,
    450
  );
  cam.position.set(...camState.position);
  cam.lookAt(...camState.lookAt);
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(...worldPos).project(cam);
  const x = (v.x * 0.5 + 0.5) * DAY7_INDIA_WIDTH;
  const y = (-v.y * 0.5 + 0.5) * DAY7_INDIA_HEIGHT;
  const visible =
    v.z > -1 && v.z < 1 && x >= 110 && x <= 970 && y >= 170 && y <= 1700;
  return { x, y, visible };
}

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 44,
  height = 30,
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 60 40"
    style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}
  >
    <rect width="60" height="13.4" y="0" fill="#FF9933" />
    <rect width="60" height="13.4" y="13.3" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="26.6" fill="#138808" />
    <circle cx="30" cy="20" r="5" fill="none" stroke="#000080" strokeWidth="1.8" />
  </svg>
);

export function computeEmergencyFlashOpacity(frame: number): number {
  if (frame < 0 || frame > 85) return 0;
  const wave = 0.5 - 0.5 * Math.cos(frame * 0.62);
  const env = frame <= 70 ? 1.0 : Math.max(0, 1 - (frame - 70) / 16);
  const base = frame < 3 ? (frame / 3) * 0.1 : 0.1;
  return Number(((base + wave * 0.32) * env).toFixed(3));
}

export function computeJasoosBadgeLayout(frame: number): {
  show: boolean;
  x: number;
  y: number;
} {
  const canShowFrame = frame >= 900 && frame < 1050;
  if (!canShowFrame) return { show: false, x: 540, y: 400 };
  const proj = projectWorldPoint([JASOOS_POS.x, 2.25, JASOOS_POS.z], frame);
  if (!proj.visible) return { show: false, x: proj.x, y: proj.y };
  const x = Math.max(220, Math.min(860, proj.x));
  const y = Math.max(300, Math.min(1480, proj.y - 10));
  return { show: true, x, y };
}

export const Day7Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getDay7Scene(frame);
  const subtitle = getActiveDay7Subtitle(frame);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.03;
  const flashRed = Math.sin(frame * 0.55) > 0;
  const emergencyFlashOpacity = computeEmergencyFlashOpacity(frame);
  const jasoosBadge = computeJasoosBadgeLayout(frame);

  const inCampWide = frame >= 90 && frame < 240;
  const inMilestone = frame >= 690 && frame < 810;
  const show16kTicker = inCampWide || inMilestone;
  const tickerStart = inCampWide ? 90 : 690;
  const tickerShift = -(((frame - tickerStart) * 9) % 3400);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Pulsing Crimson #FF1E1E Emergency Border & Vignette (Strictly Frames 0..85, ZERO blur) */}
      {emergencyFlashOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: emergencyFlashOpacity,
            background:
              "radial-gradient(circle at 50% 45%, rgba(255, 30, 30, 0) 42%, rgba(255, 30, 30, 0.92) 100%)",
            border: "16px solid #FF1E1E",
            boxSizing: "border-box",
          }}
        />
      )}

      {/* Top Series Header (strictly inside [0.08..0.92] safe zone: top >= 158px, left/right >= 92px) */}
      <div
        style={{
          position: "absolute",
          top: 158,
          left: 92,
          right: 92,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            ...cardStyle("#111111", "#FF9933"),
            boxShadow: "4px 4px 0px #FF9933",
          }}
        >
          <span style={{ color: "#FF9933", fontSize: 22, fontWeight: 900, letterSpacing: 1.4 }}>
            DAY 7
          </span>
          <span style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 800, letterSpacing: 0.9 }}>
            DIGITAL ARMY
          </span>
        </div>

        <div
          style={{
            padding: "8px 16px",
            ...cardStyle("#0F172A", "#FFD700"),
            color: "#FFD700",
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          25K • AGNI-5
        </div>
      </div>

      {/* GOLDEN JASOOS OVERHEAD GOLD ACCENT BADGE (Frames 900..1050) */}
      {jasoosBadge.show && (
        <div
          style={{
            position: "absolute",
            left: jasoosBadge.x,
            top: jasoosBadge.y,
            transform: "translate(-50%, -100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 16px",
              background: "linear-gradient(135deg, #FFF3B0 0%, #FFD700 50%, #D97706 100%)",
              border: "4px solid #111111",
              boxShadow: "5px 5px 0px #111111",
              borderRadius: 14,
            }}
          >
            <span style={{ color: "#111111", fontSize: 23, fontWeight: 900, letterSpacing: 1.1, whiteSpace: "nowrap" }}>
              GOLDEN JASOOS
            </span>
          </div>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "10px solid transparent",
              borderRight: "10px solid transparent",
              borderTop: "13px solid #111111",
              marginTop: -6,
            }}
          />
        </div>
      )}

      {/* 16,000+ DIGITAL JAWAN JOINED SCROLLING TICKER (Frames 90..240 & 690..810, ZERO blur) */}
      {show16kTicker && (
        <div
          style={{
            position: "absolute",
            top: 320,
            left: 92,
            right: 92,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                padding: "7px 14px",
                ...cardStyle("#15803D", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 21,
                fontWeight: 900,
                letterSpacing: 1.0,
              }}
            >
              16,000+ DIGITAL JAWAN JOINED
            </div>
            <div
              style={{
                padding: "7px 12px",
                ...cardStyle("#FFFFFF", "#111111"),
                color: "#111111",
                fontSize: 19,
                fontWeight: 900,
                letterSpacing: 0.6,
              }}
            >
              LIVE FOLLOWERS
            </div>
          </div>

          <div
            style={{
              overflow: "hidden",
              ...cardStyle("#0F172A", "#FF9933"),
              padding: "8px 0",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 12,
                whiteSpace: "nowrap",
                transform: `translateX(${tickerShift}px)`,
                paddingLeft: 16,
              }}
            >
              {[...TICKER_HANDLES, ...TICKER_HANDLES].map((u, idx) => (
                <span
                  key={`${u}_${idx}`}
                  style={{
                    backgroundColor: "#FFFFFF",
                    border: "3px solid #111111",
                    borderRadius: 10,
                    padding: "4px 12px",
                    color: "#111111",
                    fontFamily: "monospace",
                    fontSize: 20,
                    fontWeight: 900,
                  }}
                >
                  @{u}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MAIN SCENE KINETIC HUD CARDS (Top Band inside safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 232,
          left: 92,
          right: 92,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {scene.id === "emergency_hook" && (
          <div
            style={{
              padding: "14px 28px",
              transform: `scale(${pulseScale})`,
              ...cardStyle(flashRed ? "#DC2626" : "#991B1B", "#FFD700"),
              color: "#FFFFFF",
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: 1.8,
              textAlign: "center",
            }}
          >
            EMERGENCY!
          </div>
        )}

        {scene.id === "camp_sweep" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 24px",
              ...cardStyle("#0F172A", "#FF9933"),
            }}
          >
            <TirangaSvg />
            <span style={{ color: "#FFD700", fontSize: 34, fontWeight: 900, letterSpacing: 1.4 }}>
              MISSION SHURU!
            </span>
          </div>
        )}

        {scene.id === "enemy_ridge_3v1" && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#991B1B", "#FFD700"),
              color: "#FFFFFF",
              fontSize: 33,
              fontWeight: 900,
              letterSpacing: 1.4,
              textAlign: "center",
            }}
          >
            1 JAN: 3 VS 1 ATTACK
          </div>
        )}

        {scene.id === "hero_digital_world" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 22px",
              ...cardStyle("#0F172A", "#FFD700"),
            }}
          >
            <TirangaSvg />
            <span style={{ color: "#FFFFFF", fontSize: 30, fontWeight: 900, letterSpacing: 1.1 }}>
              HAR FOLLOWER = EK SOLDIER
            </span>
          </div>
        )}

        {scene.id === "brahmos_pad" && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#22C55E"),
              color: "#4ADE80",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            BRAHMOS: UNLOCKED ✅
          </div>
        )}

        {scene.id === "s400_pad" && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#38BDF8"),
              color: "#4ADE80",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            S-400: UNLOCKED ✅
          </div>
        )}

        {scene.id === "target_25k_board" && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#FFD700"),
              color: "#FFD700",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.3,
            }}
          >
            TARGET: 25,000 JAWAN
          </div>
        )}

        {scene.id === "agni5_crane" && (
          <div
            style={{
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0B1220", "#FFD700"),
              color: "#FACC15",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
            }}
          >
            25K = AGNI-5 UNLOCK 🔒
          </div>
        )}

        {scene.id === "cta_dual_tracking" && (
          <div
            style={{
              padding: "12px 24px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#DC2626", "#FFD700"),
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1.2,
              textAlign: "center",
            }}
          >
            FOLLOW + COMMENT + TAG
          </div>
        )}

        {scene.id === "finale_pullback" && (
          <div
            style={{
              padding: "14px 32px",
              background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
              border: "5px solid #111111",
              boxShadow: "8px 8px 0px #111111",
              borderRadius: 16,
              transform: `scale(${1.02 + Math.sin(frame * 0.36) * 0.03})`,
              color: "#000080",
              fontSize: 42,
              fontWeight: 900,
              letterSpacing: 2.0,
              textAlign: "center",
            }}
          >
            JAI HIND! JAI BHARAT!
          </div>
        )}
      </div>

      {/* CRISP VOICEOVER SUBTITLES (strictly inside [0.08..0.92] safe zone) */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 222,
            left: 92,
            right: 92,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "12px 22px",
              ...cardStyle(
                subtitle.emphasis === "alert"
                  ? "#DC2626"
                  : subtitle.emphasis === "gold"
                  ? "#FFD700"
                  : subtitle.emphasis === "navy"
                  ? "#0F172A"
                  : "#111111",
                subtitle.emphasis === "hero" ? "#FF9933" : "#111111"
              ),
              color: subtitle.emphasis === "gold" ? "#111111" : "#FFFFFF",
              fontSize: 30,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.24,
              letterSpacing: 0.5,
            }}
          >
            {subtitle.text}
          </div>
        </div>
      )}

      {/* CLEAN FOOTER DISCLAIMER (Frames 1110..1170, inside bottom safe margin >= 164px) */}
      {frame >= 1110 && (
        <div
          style={{
            position: "absolute",
            bottom: 166,
            left: 92,
            right: 92,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "7px 16px",
              backgroundColor: "#0F172A",
              border: "2.5px solid #FFD700",
              borderRadius: 10,
              color: "#E2E8F0",
              fontFamily: "Arial, sans-serif",
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: 0.4,
              textAlign: "center",
            }}
          >
            Fictional Digital Army &amp; follower-milestone campaign
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
