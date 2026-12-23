// CLEAN REBUILD: DAY 4 CRISP ZERO-BLUR OVERLAYS
// STRICT ZERO BLUR: No backdropFilter, no CSS blur(), no radial blur overlays anywhere.
// Sharp comic-ink HUD badges (#111111 outlines + hard shadows), crisp vector flags,
// Golden Jasoos badge locked directly above @gumnaam_a_333, Top Secret File icon,
// 15,000/25,000 Agni-5 HUD, Follow/Share/Heart CTA, glowing "?" file, 2-option Poll & JAI HIND!

import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  DAY4_INDIA_WIDTH,
  DAY4_INDIA_HEIGHT,
  day4Camera,
  getDay4Scene,
  getActiveSubtitle,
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
  const camState = day4Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    camState.fov,
    DAY4_INDIA_WIDTH / DAY4_INDIA_HEIGHT,
    0.1,
    300
  );
  cam.position.set(...camState.position);
  cam.lookAt(...camState.lookAt);
  cam.updateMatrixWorld();

  const v = new THREE.Vector3(...worldPos).project(cam);
  const x = (v.x * 0.5 + 0.5) * DAY4_INDIA_WIDTH;
  const y = (-v.y * 0.5 + 0.5) * DAY4_INDIA_HEIGHT;
  const visible = v.z > -1 && v.z < 1 && x >= 150 && x <= 930 && y >= 140 && y <= 1650;
  return { x, y, visible };
}

const ChinaFlagSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 56,
  height = 38,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 40" style={{ border: "2px solid #111111", borderRadius: 4 }}>
    <rect width="60" height="40" fill="#DE2910" />
    <polygon points="10,5 11.8,10.5 17.5,10.5 12.9,13.8 14.6,19.2 10,15.8 5.4,19.2 7.1,13.8 2.5,10.5 8.2,10.5" fill="#FFDE00" />
    <circle cx="21" cy="6" r="1.8" fill="#FFDE00" />
    <circle cx="24" cy="11" r="1.8" fill="#FFDE00" />
    <circle cx="24" cy="17" r="1.8" fill="#FFDE00" />
    <circle cx="21" cy="21" r="1.8" fill="#FFDE00" />
  </svg>
);

const PakistanFlagSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 56,
  height = 38,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 40" style={{ border: "2px solid #111111", borderRadius: 4 }}>
    <rect width="16" height="40" fill="#FFFFFF" />
    <rect x="16" width="44" height="40" fill="#0E6B38" />
    <circle cx="38" cy="20" r="10" fill="#FFFFFF" />
    <circle cx="41" cy="18" r="8.5" fill="#0E6B38" />
    <polygon points="44,12 45.2,15.2 48.5,15.2 45.9,17.1 46.9,20.2 44,18.3 41.1,20.2 42.1,17.1 39.5,15.2 42.8,15.2" fill="#FFFFFF" />
  </svg>
);

const UsaFlagSvg: React.FC<{ width?: number; height?: number }> = ({
  width = 56,
  height = 38,
}) => (
  <svg width={width} height={height} viewBox="0 0 60 40" style={{ border: "2px solid #111111", borderRadius: 4 }}>
    <rect width="60" height="40" fill="#FFFFFF" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} y={i * 6.15} width="60" height="3.1" fill="#B22234" />
    ))}
    <rect width="26" height="21.5" fill="#0A3161" />
    {[5, 11, 17, 22].map((cx) =>
      [4, 10, 16].map((cy) => (
        <circle key={`${cx}_${cy}`} cx={cx} cy={cy} r="1.4" fill="#FFFFFF" />
      ))
    )}
  </svg>
);

const TopSecretFileSvg: React.FC<{ size?: number; question?: boolean }> = ({
  size = 64,
  question = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path
      d="M6 14 L24 14 L30 20 L58 20 L58 54 L6 54 Z"
      fill="#FACC15"
      stroke="#111111"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <rect x="10" y="24" width="44" height="26" rx="3" fill="#FFFBEB" stroke="#111111" strokeWidth="3" />
    {question ? (
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontSize="24"
        fontWeight="900"
        fill="#DC2626"
        fontFamily="sans-serif"
      >
        ?
      </text>
    ) : (
      <>
        <rect x="15" y="29" width="34" height="9" fill="#DC2626" />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fontSize="6.8"
          fontWeight="900"
          fill="#FFFFFF"
          fontFamily="sans-serif"
        >
          SECRET
        </text>
        <line x1="16" y1="43" x2="48" y2="43" stroke="#111111" strokeWidth="2.5" />
      </>
    )}
  </svg>
);

export const Day4Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = getDay4Scene(frame);
  const subtitle = getActiveSubtitle(frame);

  // Project Golden Jasoos head top [JASOOS_POS.x, 2.02, JASOOS_POS.z] for overhead badge ONLY when on screen in Scene 3
  const jasoosScreen = projectWorldPoint([JASOOS_POS.x, 2.02, JASOOS_POS.z], frame);
  const showGoldenJasoosBadge =
    scene.id === "golden_jasoos" && frame < 756 && jasoosScreen.visible;
  const jasoosBadgeX = Math.max(240, Math.min(840, jasoosScreen.x));
  const jasoosBadgeY = Math.max(210, Math.min(540, jasoosScreen.y - 95));

  const alertFlash = frame % 16 < 8;
  const pulseScale = 1 + Math.sin(frame * 0.25) * 0.035;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: "Impact, Arial Black, sans-serif" }}>
      {/* Top Series Tag */}
      <div
        style={{
          position: "absolute",
          top: 52,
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
          DAY 4
        </span>
        <span style={{ color: "#FFFFFF", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>
          INDIA KI FAUJ
        </span>
      </div>

      {/* SCENE 1: EMERGENCY ALERT (MAX 0.38 RED OPACITY) + BLAST IMPACT RAYS */}
      {scene.id === "hook_missile" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 124,
              left: "50%",
              transform: `translateX(-50%) scale(${pulseScale})`,
              padding: "12px 32px",
              ...cardStyle(
                alertFlash ? "rgba(220, 38, 38, 0.38)" : "rgba(153, 27, 27, 0.32)",
                "#FACC15"
              ),
              boxShadow: "4px 4px 0px rgba(17, 17, 17, 0.65)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#FACC15",
                border: "3px solid #111111",
              }}
            />
            <span
              style={{
                color: "#FFFFFF",
                fontSize: 40,
                fontWeight: 900,
                letterSpacing: 3,
                WebkitTextStroke: "1.5px #111111",
              }}
            >
              EMERGENCY ALERT
            </span>
          </div>

          {frame >= 132 && frame <= 146 && (
            <svg
              width={DAY4_INDIA_WIDTH}
              height={DAY4_INDIA_HEIGHT}
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0 }}
            >
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const r1 = 220;
                const r2 = 420;
                return (
                  <line
                    key={deg}
                    x1={540 + Math.cos(rad) * r1}
                    y1={860 + Math.sin(rad) * r1}
                    x2={540 + Math.cos(rad) * r2}
                    y2={860 + Math.sin(rad) * r2}
                    stroke="#FACC15"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          )}
        </>
      )}

      {/* SCENE 2: ENEMY BORDER THREAT COUNTERS */}
      {scene.id === "enemy_border" && (
        <div
          style={{
            position: "absolute",
            top: 132,
            left: 44,
            right: 44,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              padding: "12px 32px",
              ...cardStyle("#DC2626"),
              color: "#FFFFFF",
              fontSize: 42,
              fontWeight: 900,
              letterSpacing: 2,
            }}
          >
            1,00,000+ ENEMY ARMY
          </div>
          {frame >= 275 && (
            <div
              style={{
                padding: "8px 24px",
                ...cardStyle("#18181B", "#EF4444"),
                color: "#FACC15",
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              {frame >= 365 ? "FIGHTER JETS OVERHEAD" : "6 TANKS · BALLISTIC MISSILES"}
            </div>
          )}
        </div>
      )}

      {/* SCENE 3: CRISP UNBLURRED GOLDEN JASOOS BADGE ABOVE @gumnaam_a_333 ONLY WHEN ON SCREEN */}
      {showGoldenJasoosBadge && (
        <div
          style={{
            position: "absolute",
            left: jasoosBadgeX,
            top: jasoosBadgeY,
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
              padding: "10px 22px",
              ...cardStyle("#FACC15"),
            }}
          >
            <TopSecretFileSvg size={44} />
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
              <span
                style={{
                  color: "#111111",
                  fontSize: 32,
                  fontWeight: 900,
                  letterSpacing: 1.2,
                }}
              >
                GOLDEN JASOOS
              </span>
              <span
                style={{
                  color: "#991B1B",
                  fontSize: 21,
                  fontWeight: 900,
                  fontFamily: "monospace",
                }}
              >
                @gumnaam_a_333
              </span>
            </div>
          </div>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "16px solid #111111",
              marginTop: -8,
            }}
          />
        </div>
      )}

      {/* SCENE 4: 3 ENEMY POWERS (CHINA + PAKISTAN + USA) + B-2 BOMBER */}
      {scene.id === "three_powers" && (
        <div
          style={{
            position: "absolute",
            top: 132,
            left: 36,
            right: 36,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              padding: "10px 28px",
              ...cardStyle("#991B1B"),
              color: "#FFFFFF",
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: 2,
            }}
          >
            3 ENEMY POWERS UNITED
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                ...cardStyle("#1E293B"),
              }}
            >
              <ChinaFlagSvg />
              <span style={{ color: "#FFFFFF", fontSize: 26, fontWeight: 900 }}>CHINA</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                ...cardStyle("#14532D"),
              }}
            >
              <PakistanFlagSvg />
              <span style={{ color: "#FFFFFF", fontSize: 26, fontWeight: 900 }}>PAK</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                ...cardStyle(frame >= 930 ? "#DC2626" : "#1E3A8A"),
                transform: `scale(${frame >= 930 ? pulseScale : 1})`,
              }}
            >
              <UsaFlagSvg />
              <span style={{ color: "#FACC15", fontSize: 28, fontWeight: 900 }}>USA</span>
            </div>
          </div>
          {frame >= 943 && (
            <div
              style={{
                padding: "8px 22px",
                ...cardStyle("#111111", "#60A5FA"),
                color: "#93C5FD",
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              B-2 STEALTH BOMBER + DEFENSE SYSTEM
            </div>
          )}
        </div>
      )}

      {/* SCENE 5: AGNI-5 & 15,000 / 25,000 + FOLLOW/SHARE/HEART CTA HUD */}
      {scene.id === "agni5_cta" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 132,
              left: 44,
              right: 44,
              padding: "18px 26px",
              ...cardStyle("#FFFDF5"),
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#111111", fontSize: 32, fontWeight: 900 }}>
                AGNI-5 UNLOCK TARGET
              </span>
              <span style={{ color: "#DC2626", fontSize: 34, fontWeight: 900 }}>
                15,000 / 25,000
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: 30,
                backgroundColor: "#E5E7EB",
                border: "4px solid #111111",
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "60%",
                  height: "100%",
                  background: "linear-gradient(90deg, #FF9933 0%, #16A34A 100%)",
                  borderRight: "4px solid #111111",
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 800 }}>
              <span style={{ color: "#EA580C" }}>FAUJ STRENGTH: 15,000 JAWANS</span>
              <span style={{ color: "#166534" }}>10,000 MORE TO GO!</span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 350,
              left: "50%",
              transform: `translateX(-50%) scale(${pulseScale})`,
              display: "flex",
              gap: 18,
            }}
          >
            <div
              style={{
                padding: "14px 28px",
                ...cardStyle("#FF9933"),
                color: "#111111",
                fontSize: 32,
                fontWeight: 900,
              }}
            >
              + FOLLOW
            </div>
            <div
              style={{
                padding: "14px 24px",
                ...cardStyle("#DC2626"),
                color: "#FFFFFF",
                fontSize: 32,
                fontWeight: 900,
              }}
            >
              HEART
            </div>
            <div
              style={{
                padding: "14px 24px",
                ...cardStyle("#16A34A"),
                color: "#FFFFFF",
                fontSize: 32,
                fontWeight: 900,
              }}
            >
              SHARE
            </div>
          </div>
        </>
      )}

      {/* SCENE 6: STANDOFF VS BAR & GLOWING "?" SECRET FILE */}
      {scene.id === "standoff_secret" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 132,
              left: 44,
              right: 44,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 24px",
              ...cardStyle("#18181B"),
            }}
          >
            <div style={{ textAlign: "left" }}>
              <div style={{ color: "#FF9933", fontSize: 34, fontWeight: 900 }}>15,000</div>
              <div style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 800 }}>INDIA ALONE</div>
            </div>
            <div
              style={{
                padding: "8px 18px",
                backgroundColor: "#FACC15",
                color: "#111111",
                border: "3px solid #111111",
                borderRadius: 8,
                fontSize: 30,
                fontWeight: 900,
              }}
            >
              VS
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#EF4444", fontSize: 34, fontWeight: 900 }}>1,00,000+</div>
              <div style={{ color: "#FFFFFF", fontSize: 20, fontWeight: 800 }}>3 ENEMY POWERS</div>
            </div>
          </div>

          {frame >= 1595 && (
            <div
              style={{
                position: "absolute",
                top: 274,
                left: "50%",
                transform: `translateX(-50%) scale(${pulseScale})`,
                padding: "10px 22px",
                maxWidth: 540,
                ...cardStyle("#FFFBEB", "#FACC15"),
                boxShadow: "0px 0px 0px 3px #111111, 6px 6px 0px #111111",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <TopSecretFileSvg size={48} question />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ color: "#DC2626", fontSize: 19, fontWeight: 900 }}>
                  KAL SAB PALAT DEGA
                </span>
                <span style={{ color: "#111111", fontSize: 27, fontWeight: 900 }}>
                  TOP SECRET : ?
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* SCENE 7: 2-OPTION POLL & JAI HIND FINALE */}
      {scene.id === "outro_poll" && (
        <div
          style={{
            position: "absolute",
            top: 132,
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
              width: "100%",
              padding: "18px 24px",
              ...cardStyle("#FFFDF5"),
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ color: "#111111", fontSize: 30, fontWeight: 900, textAlign: "center" }}>
              APNA FAISLA COMMENT KARO!
            </div>
            <div
              style={{
                padding: "12px 18px",
                ...cardStyle("#DBEAFE"),
                color: "#1E3A8A",
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              A: KISI DOST DESH KO BULAYEIN
            </div>
            <div
              style={{
                padding: "12px 18px",
                ...cardStyle("#FFEDD5"),
                color: "#9A3412",
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              B: HUM AKELE HI KAAFI HAIN
            </div>
          </div>

          {frame >= 2050 && (
            <div
              style={{
                marginTop: 12,
                padding: "16px 46px",
                background: "linear-gradient(180deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
                border: "5px solid #111111",
                boxShadow: "8px 8px 0px #111111",
                borderRadius: 16,
                transform: `scale(${pulseScale})`,
                color: "#000080",
                fontSize: 64,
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
            bottom: 185,
            left: 48,
            right: 48,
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
                  ? "#FACC15"
                  : subtitle.emphasis === "crimson"
                  ? "#18181B"
                  : "#111111",
                subtitle.emphasis === "hero" ? "#FF9933" : "#111111"
              ),
              color: subtitle.emphasis === "gold" ? "#111111" : "#FFFFFF",
              fontSize: 38,
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.2,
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
