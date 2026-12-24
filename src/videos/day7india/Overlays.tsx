// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") ZERO-BLUR OVERLAYS
// STRICT RULES:
// - ZERO backdropFilter, ZERO backdrop-filter, ZERO CSS blur() anywhere.
// - ALL HUD cards, badges, subtitles, and footer text strictly inside the 85% safe zone
//   (>= 80px horizontal margins, >= 120px top/bottom margins).

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  DAY7_INDIA_HEIGHT,
  DAY7_INDIA_WIDTH,
  day7Camera,
  getActiveDay7Subtitle,
  getDay7Scene,
} from "./timeline";
import { JASOOS_POS } from "./crowdLayout";

const INK = "#111111";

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
    300
  );
  cam.position.set(...camState.position);
  cam.lookAt(...camState.lookAt);
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(...worldPos).project(cam);
  const x = (v.x * 0.5 + 0.5) * DAY7_INDIA_WIDTH;
  const y = (-v.y * 0.5 + 0.5) * DAY7_INDIA_HEIGHT;
  const visible =
    v.z > -1 && v.z < 1 && x >= 120 && x <= 960 && y >= 150 && y <= 1650;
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
  if (frame < 0 || frame >= 90) return 0;
  const wave = 0.5 - 0.5 * Math.cos(frame * 0.62);
  const env = frame <= 76 ? 1.0 : Math.max(0, 1 - (frame - 76) / 14);
  const base = frame < 3 ? (frame / 3) * 0.08 : 0.08;
  return Number(((base + wave * 0.3) * env).toFixed(3));
}

export function computeJasoosBadgeLayout(frame: number): {
  show: boolean;
  x: number;
  y: number;
} {
  const canShowFrame =
    (frame >= 630 && frame < 750) || (frame >= 1380 && frame < 1500);
  if (!canShowFrame) return { show: false, x: 540, y: 400 };
  const proj = projectWorldPoint([JASOOS_POS.x, 2.2, JASOOS_POS.z], frame);
  if (!proj.visible) return { show: false, x: proj.x, y: proj.y };
  const x = Math.max(220, Math.min(860, proj.x));
  const y = Math.max(290, Math.min(1480, proj.y - 8));
  return { show: true, x, y };
}

export const Day7Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getDay7Scene(frame);
  const subtitle = getActiveDay7Subtitle(frame);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.032;
  const flashRed = Math.sin(frame * 0.55) > 0;
  const emergencyFlashOpacity = computeEmergencyFlashOpacity(frame);
  const jasoosBadge = computeJasoosBadgeLayout(frame);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Pulsing Crimson Emergency Vignette & Border Flash (Frames 0..90, ZERO blur) */}
      {emergencyFlashOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: emergencyFlashOpacity,
            background:
              "radial-gradient(circle at 50% 45%, rgba(255, 30, 30, 0) 40%, rgba(255, 30, 30, 0.92) 100%)",
            border: "14px solid #FF1E1E",
            boxSizing: "border-box",
          }}
        />
      )}

      {/* Top Series Header (strictly inside >= 120px top & >= 80px side safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 124,
          left: 84,
          right: 84,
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

      {/* GOLDEN JASOOS OVERHEAD METALLIC GOLD BADGE */}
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
              gap: 10,
              padding: "7px 16px",
              background: "linear-gradient(135deg, #FFF3B0 0%, #FFD700 50%, #D97706 100%)",
              border: "4px solid #111111",
              boxShadow: "5px 5px 0px #111111",
              borderRadius: 14,
            }}
          >
            <span style={{ color: "#111111", fontSize: 24, fontWeight: 900, letterSpacing: 1.2, whiteSpace: "nowrap" }}>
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

      {/* SCENE 1: EMERGENCY! • 25,000 TARGET + CALLOUT */}
      {scene.id === "emergency_callout" && (
        <div
          style={{
            position: "absolute",
            top: 202,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 90 && (
            <div
              style={{
                padding: "14px 24px",
                transform: `scale(${pulseScale})`,
                ...cardStyle(flashRed ? "#DC2626" : "#991B1B", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.4,
                textAlign: "center",
              }}
            >
              EMERGENCY! • 25,000 TARGET
            </div>
          )}

          {frame >= 90 && frame < 180 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 22px",
                ...cardStyle("#0F172A", "#FF9933"),
              }}
            >
              <TirangaSvg />
              <span style={{ color: "#FFD700", fontSize: 30, fontWeight: 900, letterSpacing: 1.1 }}>
                DIGITAL ARMY: POSITION READY!
              </span>
            </div>
          )}

          {frame >= 180 && frame < 270 && (
            <div
              style={{
                padding: "12px 24px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#DC2626", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.3,
              }}
            >
              OYE JAWAN! JOIN KARO!
            </div>
          )}

          {frame >= 270 && (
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
              <span style={{ color: "#FFFFFF", fontSize: 28, fontWeight: 900, letterSpacing: 1.0 }}>
                BHARAT DIGITAL ARMY BASE
              </span>
            </div>
          )}
        </div>
      )}

      {/* SCENE 2: BRAHMOS & S-400 ALREADY UNLOCKED + MISSION BRIEF */}
      {scene.id === "brahmos_s400_unlocked" && (
        <div
          style={{
            position: "absolute",
            top: 202,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 540 && (
            <div
              style={{
                padding: "12px 24px",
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

          {frame >= 540 && frame < 630 && (
            <div
              style={{
                padding: "12px 24px",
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

          {frame >= 630 && (
            <div
              style={{
                padding: "12px 22px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#DC2626", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 1.1,
              }}
            >
              ABHI JASHN KA SAMAY NAHI!
            </div>
          )}
        </div>
      )}

      {/* SCENE 3: 25,000 DIGITAL JAWAN & AGNI-5 REVEAL */}
      {scene.id === "target_25k_agni5_reveal" && (
        <div
          style={{
            position: "absolute",
            top: 202,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 840 && (
            <div
              style={{
                padding: "12px 22px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#FFD700"),
                color: "#FFD700",
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: 1.3,
              }}
            >
              NEXT TARGET: 25,000 JAWAN
            </div>
          )}

          {frame >= 840 && frame < 1020 && (
            <div
              style={{
                padding: "12px 24px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0B1220", "#FFD700"),
                color: "#FACC15",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.4,
              }}
            >
              25K = AGNI-5 LOCK 🔒
            </div>
          )}

          {frame >= 1020 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 22px",
                ...cardStyle("#0F172A", "#FF9933"),
              }}
            >
              <TirangaSvg />
              <span style={{ color: "#FFFFFF", fontSize: 28, fontWeight: 900, letterSpacing: 1.1 }}>
                IAF SKY PATROL • 25K MISSION
              </span>
            </div>
          )}
        </div>
      )}

      {/* SCENE 4: CHALLENGE & JOIN CALL */}
      {scene.id === "challenge_join_call" && (
        <div
          style={{
            position: "absolute",
            top: 202,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 1380 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 22px",
                ...cardStyle("#1E293B", "#FF9933"),
              }}
            >
              <TirangaSvg />
              <span style={{ color: "#FFD700", fontSize: 28, fontWeight: 900, letterSpacing: 1.1 }}>
                FAISLA TUMHARE HAATH MEIN!
              </span>
            </div>
          ) : (
            <div
              style={{
                padding: "13px 26px",
                transform: `scale(${pulseScale})`,
                background: "linear-gradient(90deg, #FFD700 0%, #F59E0B 100%)",
                border: "4px solid #111111",
                boxShadow: "6px 6px 0px #111111",
                borderRadius: 14,
                color: "#111111",
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: 1.2,
              }}
            >
              JOIN THE DIGITAL ARMY
            </div>
          )}
        </div>
      )}

      {/* SCENE 5: ACTION CTA, FINALE & DISCLAIMER */}
      {scene.id === "cta_finale_disclaimer" && (
        <div
          style={{
            position: "absolute",
            top: 202,
            left: 84,
            right: 84,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          {frame < 1590 && (
            <div
              style={{
                padding: "12px 20px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#DC2626", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: 1.0,
                textAlign: "center",
              }}
            >
              FOLLOW + COMMENT NAME + SHARE
            </div>
          )}

          {frame >= 1590 && frame < 1770 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 22px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#FFD700"),
              }}
            >
              <TirangaSvg width={38} height={26} />
              <span style={{ color: "#FFD700", fontSize: 27, fontWeight: 900, letterSpacing: 1.1 }}>
                25,000 JAWAN KA LAKSHYA!
              </span>
            </div>
          )}

          {frame >= 1770 && (
            <div
              style={{
                marginTop: 12,
                padding: "16px 36px",
                background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                border: "5px solid #111111",
                boxShadow: "8px 8px 0px #111111",
                borderRadius: 16,
                transform: `scale(${1.02 + Math.sin(frame * 0.36) * 0.035})`,
                color: "#000080",
                fontSize: 48,
                fontWeight: 900,
                letterSpacing: 2.5,
                textAlign: "center",
              }}
            >
              JAI HIND! JAI BHARAT!
            </div>
          )}
        </div>
      )}

      {/* CRISP VOICEOVER SUBTITLES (strictly inside >= 80px side & >= 120px bottom safe zone) */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 196,
            left: 84,
            right: 84,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "13px 24px",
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
              fontSize: 32,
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

      {/* CLEAN SMALL FOOTER DISCLAIMER (Frames 1845..1920, inside >= 120px bottom safe zone) */}
      {frame >= 1845 && (
        <div
          style={{
            position: "absolute",
            bottom: 128,
            left: 84,
            right: 84,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "8px 18px",
              backgroundColor: "#0F172A",
              border: "2.5px solid #FFD700",
              borderRadius: 10,
              color: "#E2E8F0",
              fontFamily: "Arial, sans-serif",
              fontSize: 21,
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
