// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") CRISP ZERO-BLUR OVERLAYS
// STRICT ZERO BLUR: No backdropFilter, no backdrop-filter, no CSS blur() anywhere.

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  DAY6_INDIA_HEIGHT,
  DAY6_INDIA_WIDTH,
  day6Camera,
  getActiveDay6Subtitle,
  getDay6Scene,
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
  const camState = day6Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    camState.fov,
    DAY6_INDIA_WIDTH / DAY6_INDIA_HEIGHT,
    0.1,
    300
  );
  cam.position.set(...camState.position);
  cam.lookAt(...camState.lookAt);
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(...worldPos).project(cam);
  const x = (v.x * 0.5 + 0.5) * DAY6_INDIA_WIDTH;
  const y = (-v.y * 0.5 + 0.5) * DAY6_INDIA_HEIGHT;
  const visible =
    v.z > -1 && v.z < 1 && x >= 150 && x <= 930 && y >= 150 && y <= 1650;
  return { x, y, visible };
}

const TirangaSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 48,
  height = 32,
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

const MiniFlagSvg: React.FC<{ country: "china" | "pak" | "usa" }> = ({ country }) => {
  if (country === "china") {
    return (
      <svg width="42" height="28" viewBox="0 0 60 40" style={{ border: "2px solid #111", borderRadius: 4 }}>
        <rect width="60" height="40" fill="#DE2910" />
        <circle cx="14" cy="13" r="5" fill="#FFDE00" />
        <circle cx="24" cy="8" r="2" fill="#FFDE00" />
        <circle cx="27" cy="13" r="2" fill="#FFDE00" />
        <circle cx="24" cy="19" r="2" fill="#FFDE00" />
      </svg>
    );
  }
  if (country === "pak") {
    return (
      <svg width="42" height="28" viewBox="0 0 60 40" style={{ border: "2px solid #111", borderRadius: 4 }}>
        <rect width="16" height="40" fill="#FFFFFF" />
        <rect x="16" width="44" height="40" fill="#0E6B38" />
        <circle cx="38" cy="20" r="8" fill="#FFFFFF" />
        <circle cx="40.5" cy="18.5" r="6.5" fill="#0E6B38" />
      </svg>
    );
  }
  return (
    <svg width="42" height="28" viewBox="0 0 60 40" style={{ border: "2px solid #111", borderRadius: 4 }}>
      <rect width="60" height="40" fill="#FFFFFF" />
      {[0, 8, 16, 24, 32].map((y) => (
        <rect key={y} y={y} width="60" height="4" fill="#B22234" />
      ))}
      <rect width="26" height="22" fill="#0A3161" />
      <circle cx="8" cy="7" r="1.8" fill="#FFFFFF" />
      <circle cx="17" cy="7" r="1.8" fill="#FFFFFF" />
      <circle cx="12.5" cy="14" r="1.8" fill="#FFFFFF" />
    </svg>
  );
};

export function computeEmergencyFlashOpacity(frame: number): number {
  if (frame < 0 || frame >= 85) return 0;
  const wave = 0.5 - 0.5 * Math.cos(frame * 0.62);
  const env = frame <= 75 ? 1.0 : Math.max(0, 1 - (frame - 75) / 10);
  const base = frame < 3 ? (frame / 3) * 0.08 : 0.08;
  return Number(((base + wave * 0.3) * env).toFixed(3));
}

export function computeJasoosBadgeLayout(frame: number): {
  show: boolean;
  x: number;
  y: number;
} {
  const scene = getDay6Scene(frame);
  const canShowScene =
    (scene.id === "emergency_deadline" && frame >= 85 && frame < 175) ||
    (scene.id === "urgent_finale" && frame < 1035);
  if (!canShowScene) return { show: false, x: 540, y: 400 };
  const proj = projectWorldPoint([JASOOS_POS.x, 2.15, JASOOS_POS.z], frame);
  if (!proj.visible) return { show: false, x: proj.x, y: proj.y };
  const x = Math.max(200, Math.min(880, proj.x));
  const y = Math.max(240, Math.min(1500, proj.y - 6));
  return { show: true, x, y };
}

export const Day6Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getDay6Scene(frame);
  const subtitle = getActiveDay6Subtitle(frame);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.035;
  const flashRed = Math.sin(frame * 0.55) > 0;
  const emergencyFlashOpacity = computeEmergencyFlashOpacity(frame);
  const jasoosBadge = computeJasoosBadgeLayout(frame);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Pulsing Crimson Emergency Vignette & Border Flash (Frames 0..85, ZERO blur) */}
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

      {/* Top Series Header */}
      <div
        style={{
          position: "absolute",
          top: 46,
          left: 44,
          right: 44,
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
            padding: "8px 18px",
            ...cardStyle("#111111", "#FF9933"),
            boxShadow: "4px 4px 0px #FF9933",
          }}
        >
          <span style={{ color: "#FF9933", fontSize: 24, fontWeight: 900, letterSpacing: 1.5 }}>
            DAY 6
          </span>
          <span style={{ color: "#FFFFFF", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>
            INDIA KI FAUJ
          </span>
        </div>

        <div
          style={{
            padding: "8px 18px",
            ...cardStyle("#DC2626", "#FFD700"),
            color: "#FFFFFF",
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 1.4,
          }}
        >
          3 VS 1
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
              padding: "8px 18px",
              background: "linear-gradient(135deg, #FFF3B0 0%, #FFD700 50%, #D97706 100%)",
              border: "4px solid #111111",
              boxShadow: "5px 5px 0px #111111",
              borderRadius: 14,
            }}
          >
            <span style={{ color: "#111111", fontSize: 26, fontWeight: 900, letterSpacing: 1.4, whiteSpace: "nowrap" }}>
              GOLDEN JASOOS
            </span>
          </div>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "11px solid transparent",
              borderRight: "11px solid transparent",
              borderTop: "14px solid #111111",
              marginTop: -6,
            }}
          />
        </div>
      )}

      {/* SCENE 1: EMERGENCY! • 9 DAYS LEFT + TOP SECRET + ATTACK: 1 JAN 2027 */}
      {scene.id === "emergency_deadline" && (
        <div
          style={{
            position: "absolute",
            top: 124,
            left: 40,
            right: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          {frame < 85 && (
            <div
              style={{
                padding: "14px 28px",
                transform: `scale(${pulseScale})`,
                ...cardStyle(flashRed ? "#DC2626" : "#991B1B", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 1.6,
                textAlign: "center",
              }}
            >
              EMERGENCY! • 9 DAYS LEFT
            </div>
          )}

          {frame >= 85 && frame < 175 && (
            <div
              style={{
                padding: "12px 26px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#FFD700"),
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <span
                style={{
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  padding: "4px 12px",
                  borderRadius: 8,
                  border: "2.5px solid #111111",
                  fontSize: 22,
                  fontWeight: 900,
                }}
              >
                TOP SECRET
              </span>
              <span style={{ color: "#FFD700", fontSize: 34, fontWeight: 900, letterSpacing: 1.4 }}>
                1 JAN 2027
              </span>
            </div>
          )}

          {frame >= 175 && (
            <div
              style={{
                padding: "14px 30px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#EF4444"),
                color: "#FFD700",
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 1.8,
              }}
            >
              ATTACK: 1 JAN 2027
            </div>
          )}
        </div>
      )}

      {/* SCENE 2: PAKISTAN TAUNT + CHINA & AMERICA REVEAL */}
      {scene.id === "pak_china_usa_reveal" && (
        <div
          style={{
            position: "absolute",
            top: 124,
            left: 40,
            right: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 360 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                ...cardStyle("#064E3B", "#FFD700"),
              }}
            >
              <MiniFlagSvg country="pak" />
              <span style={{ color: "#FFFFFF", fontSize: 32, fontWeight: 900, letterSpacing: 1.2 }}>
                PAKISTAN TAUNTS INDIA!
              </span>
            </div>
          )}

          {frame >= 360 && frame < 450 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                ...cardStyle("#7F1D1D", "#FFD700"),
              }}
            >
              <MiniFlagSvg country="china" />
              <span style={{ color: "#FFD700", fontSize: 32, fontWeight: 900, letterSpacing: 1.2 }}>
                CHINA MISSILES &amp; ARMY!
              </span>
            </div>
          )}

          {frame >= 450 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 24px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#EF4444"),
              }}
            >
              <MiniFlagSvg country="china" />
              <MiniFlagSvg country="pak" />
              <MiniFlagSvg country="usa" />
              <span style={{ color: "#FFFFFF", fontSize: 31, fontWeight: 900, letterSpacing: 1.2 }}>
                3 VS 1: CHINA + PAK + USA
              </span>
            </div>
          )}
        </div>
      )}

      {/* SCENE 3: 1 LAKH FAUJI MISSION */}
      {scene.id === "one_lakh_mission" && (
        <div
          style={{
            position: "absolute",
            top: 124,
            left: 36,
            right: 36,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 630 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                ...cardStyle("#1E293B", "#FF9933"),
              }}
            >
              <TirangaSvg />
              <span style={{ color: "#FFFFFF", fontSize: 32, fontWeight: 900, letterSpacing: 1.3 }}>
                INDIA ALONE AT BORDER!
              </span>
            </div>
          ) : (
            <div
              style={{
                padding: "14px 24px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#DC2626", "#FFD700"),
                color: "#FFFFFF",
                fontSize: 33,
                fontWeight: 900,
                letterSpacing: 1.2,
                textAlign: "center",
              }}
            >
              NEEDED: 1,00,000 FAUJI (9 DAYS)
            </div>
          )}
        </div>
      )}

      {/* SCENE 4: TANK COMMANDER ROLE REVEAL */}
      {scene.id === "tank_commander_reveal" && (
        <div
          style={{
            position: "absolute",
            top: 124,
            left: 36,
            right: 36,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {frame < 800 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 26px",
                ...cardStyle("#1E293B", "#FF9933"),
              }}
            >
              <TirangaSvg />
              <span style={{ color: "#FFD700", fontSize: 32, fontWeight: 900, letterSpacing: 1.3 }}>
                INDIAN BATTLE TANK
              </span>
            </div>
          )}

          {frame >= 800 && frame < 880 && (
            <div
              style={{
                padding: "14px 30px",
                transform: `scale(${pulseScale})`,
                ...cardStyle("#0F172A", "#FFD700"),
                color: "#FFD700",
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              NEXT: TANK COMMANDER
            </div>
          )}

          {frame >= 880 && (
            <div
              aria-label="SHARE + COMMENT 🇮🇳 = TANK COMMANDER"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 24px",
                transform: `scale(${pulseScale})`,
                background: "linear-gradient(90deg, #FFD700 0%, #F59E0B 100%)",
                border: "4px solid #111111",
                boxShadow: "6px 6px 0px #111111",
                borderRadius: 14,
              }}
            >
              <span style={{ color: "#111111", fontSize: 28, fontWeight: 900, letterSpacing: 0.8 }}>
                SHARE + COMMENT
              </span>
              <TirangaSvg width={44} height={30} />
              <span style={{ color: "#111111", fontSize: 28, fontWeight: 900, letterSpacing: 0.8 }}>
                = TANK COMMANDER
              </span>
            </div>
          )}
        </div>
      )}

      {/* SCENE 5: URGENT FINALE + JAI HIND! SLAM */}
      {scene.id === "urgent_finale" && (
        <div
          style={{
            position: "absolute",
            top: 124,
            left: 44,
            right: 44,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 28px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#DC2626", "#FFD700"),
            }}
          >
            <TirangaSvg />
            <span style={{ color: "#FFFFFF", fontSize: 34, fontWeight: 900, letterSpacing: 1.5 }}>
              FOLLOW • SHARE • COMMENT
            </span>
            <TirangaSvg />
          </div>

          {frame >= 1068 && (
            <div
              style={{
                marginTop: 18,
                padding: "16px 52px",
                background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                border: "5px solid #111111",
                boxShadow: "8px 8px 0px #111111",
                borderRadius: 16,
                transform: `scale(${1.04 + Math.sin(frame * 0.42) * 0.04})`,
                color: "#000080",
                fontSize: 68,
                fontWeight: 900,
                letterSpacing: 4,
              }}
            >
              JAI HIND!
            </div>
          )}
        </div>
      )}

      {/* CRISP VOICEOVER SUBTITLES */}
      {subtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 165,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "14px 28px",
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
              fontSize: 36,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.22,
              letterSpacing: 0.6,
            }}
          >
            {subtitle.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
