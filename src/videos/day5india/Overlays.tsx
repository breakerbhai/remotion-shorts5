// DAY 5 ("INDIA KI FAUJ - DAY 5") CRISP ZERO-BLUR OVERLAYS
// STRICT ZERO BLUR: No backdropFilter, no backdrop-filter, no CSS blur() anywhere.
// Features:
// - Golden Jasoos overhead metallic gold badge strictly inside 1080x1920 safe zone (only when in frame)
// - Scene 1: "5,000 LIKES = RUSSIA JOINS!" HUD + Russian tricolor flag
// - Scene 2: "GITHUB SUSPENDED • WEBSITE BAND • LAPTOP UPGRADE NEEDED" warning card
// - Scene 3: Centered QR Support Card wired to public/qr_support.png (with crisp SVG QR fallback)
//   + "100 LOG × ₹100 SUPPORT" + "18+ ONLY • 18 SE KAM UMRA WALE DONATE NA KAREIN"
// - Scene 4: Tallest Border Top Donor Board framing badge ("UPDATES DAILY")
// - Scene 5: Pulsing "TARGET: 5,000 LIKES" HUD + bold "JAI HIND!" impact slam

import React, { useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import {
  DAY5_INDIA_WIDTH,
  DAY5_INDIA_HEIGHT,
  day5Camera,
  getDay5Scene,
  getActiveDay5Subtitle,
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
  const camState = day5Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    camState.fov,
    DAY5_INDIA_WIDTH / DAY5_INDIA_HEIGHT,
    0.1,
    300
  );
  cam.position.set(...camState.position);
  cam.lookAt(...camState.lookAt);
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(...worldPos).project(cam);
  const x = (v.x * 0.5 + 0.5) * DAY5_INDIA_WIDTH;
  const y = (-v.y * 0.5 + 0.5) * DAY5_INDIA_HEIGHT;
  const visible =
    v.z > -1 && v.z < 1 && x >= 150 && x <= 930 && y >= 150 && y <= 1650;
  return { x, y, visible };
}

const RussiaFlagSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 58,
  height = 38,
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 60 40"
    style={{ border: "2.5px solid #111111", borderRadius: 4, flexShrink: 0 }}
  >
    <rect width="60" height="13.4" y="0" fill="#FFFFFF" />
    <rect width="60" height="13.4" y="13.3" fill="#0039A6" />
    <rect width="60" height="13.4" y="26.6" fill="#D52B1E" />
  </svg>
);

const TopSecretGoldSvg: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
    <path
      d="M6 14 L24 14 L30 20 L58 20 L58 54 L6 54 Z"
      fill="#FFD700"
      stroke="#111111"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <rect x="10" y="24" width="44" height="26" rx="3" fill="#0F172A" stroke="#111111" strokeWidth="3" />
    <rect x="15" y="28" width="34" height="9" fill="#DC2626" />
    <text
      x="32"
      y="35"
      textAnchor="middle"
      fontSize="6.6"
      fontWeight="900"
      fill="#FFFFFF"
      fontFamily="sans-serif"
    >
      SECRET
    </text>
    <polygon
      points="32,39 34,44 39,44 35,47 36.5,51.5 32,48.8 27.5,51.5 29,47 25,44 30,44"
      fill="#FFD700"
    />
  </svg>
);

const FallbackQrSvg: React.FC<{ size?: number }> = ({ size = 340 }) => {
  // Crisp deterministic fallback QR matrix if qr_support.png fails to load
  const cells = 21;
  const cellSize = 10;
  const rects: React.ReactElement[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (isFinder(r, c)) continue;
      if (((r * 13 + c * 7 + r * c) % 3) === 0) {
        rects.push(
          <rect
            key={`${r}_${c}`}
            x={15 + c * cellSize}
            y={15 + r * cellSize}
            width={cellSize}
            height={cellSize}
            fill="#111111"
          />
        );
      }
    }
  }
  const finder = (ox: number, oy: number) => (
    <g key={`f_${ox}_${oy}`}>
      <rect x={15 + ox * cellSize} y={15 + oy * cellSize} width={70} height={70} fill="#111111" />
      <rect x={25 + ox * cellSize} y={25 + oy * cellSize} width={50} height={50} fill="#FFFFFF" />
      <rect x={35 + ox * cellSize} y={35 + oy * cellSize} width={30} height={30} fill="#111111" />
    </g>
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      style={{
        backgroundColor: "#FFFFFF",
        border: "4px solid #111111",
        borderRadius: 12,
      }}
    >
      <rect width="240" height="240" fill="#FFFFFF" />
      {finder(0, 0)}
      {finder(cells - 7, 0)}
      {finder(0, cells - 7)}
      {rects}
      <rect x="88" y="96" width="64" height="48" rx="8" fill="#FFD700" stroke="#111111" strokeWidth="4" />
      <text x="120" y="126" textAnchor="middle" fontSize="18" fontWeight="900" fill="#111111">
        ₹100
      </text>
    </svg>
  );
};

export function computeJasoosBadgeLayout(frame: number): {
  show: boolean;
  x: number;
  y: number;
} {
  const scene = getDay5Scene(frame);
  const canShowScene =
    scene.id === "hook_russia_jets" ||
    scene.id === "creator_update" ||
    scene.id === "emergency_5k_finale";
  if (!canShowScene) return { show: false, x: 540, y: 400 };
  // Project right above @gumnaam_a_333's golden nameplate
  const proj = projectWorldPoint([JASOOS_POS.x, 2.28, JASOOS_POS.z], frame);
  if (!proj.visible) return { show: false, x: proj.x, y: proj.y };
  const x = Math.max(200, Math.min(880, proj.x));
  const y = Math.max(240, Math.min(1500, proj.y - 12));
  return { show: true, x, y };
}

export const Day5Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getDay5Scene(frame);
  const subtitle = getActiveDay5Subtitle(frame);
  const [qrMissing, setQrMissing] = useState(false);

  const pulseScale = 1 + Math.sin(frame * 0.28) * 0.035;
  const jasoosBadge = computeJasoosBadgeLayout(frame);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Top Series Tag */}
      <div
        style={{
          position: "absolute",
          top: 48,
          left: 44,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 18px",
          ...cardStyle("#111111", "#FF9933"),
          boxShadow: "4px 4px 0px #FF9933",
        }}
      >
        <span style={{ color: "#FF9933", fontSize: 24, fontWeight: 900, letterSpacing: 1.5 }}>
          DAY 5
        </span>
        <span style={{ color: "#FFFFFF", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>
          INDIA KI FAUJ
        </span>
      </div>

      {/* GOLDEN JASOOS OVERHEAD METALLIC GOLD BADGE (strictly in 1080x1920 safe zone, only when in frame) */}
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
            <TopSecretGoldSvg size={36} />
            <span
              style={{
                color: "#111111",
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 1.4,
              }}
            >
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

      {/* SCENE 1: RUSSIA FIGHTER JETS HUD BADGE */}
      {scene.id === "hook_russia_jets" && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 40,
            right: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 26px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#0F172A", "#FFD700"),
            }}
          >
            <RussiaFlagSvg />
            <span
              style={{
                color: "#FFD700",
                fontSize: 34,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              5,000 LIKES = RUSSIA JOINS!
            </span>
          </div>
        </div>
      )}

      {/* SCENE 2: HONEST CREATOR UPDATE WARNING CARD AT BOTTOM-UPPER SAFE ZONE */}
      {scene.id === "creator_update" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 120,
              left: "50%",
              transform: "translateX(-50%)",
              padding: "10px 26px",
              ...cardStyle("#1E293B", "#F59E0B"),
              color: "#FDE047",
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.5,
            }}
          >
            CREATOR UPDATE
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 340,
              left: 44,
              right: 44,
              padding: "18px 24px",
              ...cardStyle("#0F172A", "#EF4444"),
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                color: "#EF4444",
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: 2,
              }}
            >
              STATUS REPORT
            </span>
            <span
              style={{
                color: "#FFFFFF",
                fontSize: 31,
                fontWeight: 900,
                textAlign: "center",
                lineHeight: 1.22,
                letterSpacing: 0.8,
              }}
            >
              GITHUB SUSPENDED • WEBSITE BAND • LAPTOP UPGRADE NEEDED
            </span>
          </div>
        </>
      )}

      {/* SCENE 3: CENTERED QR SUPPORT CARD + 18+ RULE */}
      {scene.id === "qr_support_18plus" && (
        <div
          style={{
            position: "absolute",
            top: 240,
            left: 72,
            right: 72,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              padding: "24px 26px",
              ...cardStyle("#0B1324", "#FFD700"),
              boxShadow: "10px 10px 0px #111111",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                width: "100%",
                padding: "12px 18px",
                background: "linear-gradient(90deg, #FFD700 0%, #F59E0B 100%)",
                border: "4px solid #111111",
                borderRadius: 12,
                textAlign: "center",
                color: "#111111",
                fontSize: 40,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              100 LOG × ₹100 SUPPORT
            </div>

            <div
              style={{
                padding: 12,
                backgroundColor: "#FFFFFF",
                border: "4px solid #111111",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {qrMissing ? (
                <FallbackQrSvg size={420} />
              ) : (
                <Img
                  src={staticFile("qr_support.png")}
                  onError={() => setQrMissing(true)}
                  style={{
                    width: 440,
                    height: 540,
                    objectFit: "contain",
                    borderRadius: 8,
                    display: "block",
                  }}
                />
              )}
            </div>

            <div
              style={{
                width: "100%",
                padding: "14px 18px",
                ...cardStyle("#DC2626", "#FACC15"),
                color: "#FFFFFF",
                fontSize: 28,
                fontWeight: 900,
                textAlign: "center",
                lineHeight: 1.2,
                letterSpacing: 0.8,
              }}
            >
              18+ ONLY • 18 SE KAM UMRA WALE DONATE NA KAREIN
            </div>
          </div>
        </div>
      )}

      {/* SCENE 4: TALLEST BORDER TOP DONOR BOARD FRAMING TAG (Leaves 3D board crystal clear) */}
      {scene.id === "top_donor_board" && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              ...cardStyle("#0F172A", "#FFD700"),
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span style={{ color: "#FFD700", fontSize: 30, fontWeight: 900, letterSpacing: 1.2 }}>
              TOP DONOR WALL
            </span>
            <span
              style={{
                backgroundColor: "#16A34A",
                color: "#FFFFFF",
                padding: "4px 12px",
                borderRadius: 8,
                border: "2.5px solid #111111",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              UPDATES DAILY
            </span>
          </div>
        </div>
      )}

      {/* SCENE 5: PULSING TARGET: 5,000 LIKES + JAI HIND! SLAM */}
      {scene.id === "emergency_5k_finale" && (
        <div
          style={{
            position: "absolute",
            top: 120,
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
              gap: 14,
              padding: "14px 32px",
              transform: `scale(${pulseScale})`,
              ...cardStyle("#DC2626", "#FFD700"),
            }}
          >
            <RussiaFlagSvg />
            <span
              style={{
                color: "#FFFFFF",
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 2,
              }}
            >
              TARGET: 5,000 LIKES
            </span>
          </div>

          {frame >= 1064 && (
            <div
              style={{
                marginTop: 18,
                padding: "16px 50px",
                background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                border: "5px solid #111111",
                boxShadow: "8px 8px 0px #111111",
                borderRadius: 16,
                transform: `scale(${1.04 + Math.sin(frame * 0.4) * 0.04})`,
                color: "#000080",
                fontSize: 66,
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
