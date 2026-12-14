import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BgKind, SceneDef } from "../script";
import { secToFrame } from "../lib/timing";
import { Character, SideCharacter } from "./Character";
import { Flash, getShakeOffset, getZoomPunchScale } from "./Effects";
import { MoneyPop } from "./MoneyPop";
import { PopupCard } from "./PopupCard";

interface SceneProps {
  scene: SceneDef;
  mouthOpen: boolean;
}

const PlaceholderDioramaBg: React.FC<{ bg: BgKind; frame: number }> = ({
  bg,
  frame,
}) => {
  const cloudX = ((frame * 1.4) % 1300) - 200;

  const palette: Record<
    BgKind,
    { skyTop: string; skyBot: string; ground: string; label: string }
  > = {
    empty_road: {
      skyTop: "#3B82F6",
      skyBot: "#93C5FD",
      ground: "#4B5563",
      label: "KHALI ROAD",
    },
    chai_thela: {
      skyTop: "#0EA5E9",
      skyBot: "#BAE6FD",
      ground: "#6B7280",
      label: "CHAI KA THELA",
    },
    sunset_road: {
      skyTop: "#7C2D12",
      skyBot: "#FB923C",
      ground: "#374151",
      label: "SUNSET · 1 HOUR",
    },
    uncle_visit: {
      skyTop: "#EA580C",
      skyBot: "#FDE047",
      ground: "#4B5563",
      label: "UNCLE ENTRY",
    },
    crowd_rush: {
      skyTop: "#0284C7",
      skyBot: "#7DD3FC",
      ground: "#52525B",
      label: "FULL BHEED",
    },
    line_thela: {
      skyTop: "#D97706",
      skyBot: "#FDE68A",
      ground: "#4B5563",
      label: "LINE LAGI HAI",
    },
    night_closed: {
      skyTop: "#0F172A",
      skyBot: "#1E293B",
      ground: "#1F2937",
      label: "NIGHT · CLOSED",
    },
  };

  const p = palette[bg];
  const isNight = bg === "night_closed";
  const hasThela = bg !== "empty_road" && bg !== "sunset_road";
  const hasCrowd = bg === "crowd_rush" || bg === "line_thela";

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${p.skyTop} 0%, ${p.skyBot} 62%, ${p.ground} 62%, #1F2937 100%)`,
      }}
    >
      {/* Sun or Moon */}
      <div
        style={{
          position: "absolute",
          top: 210,
          right: 110,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: isNight ? "#F8FAFC" : "#FFE600",
          border: "6px solid #1A1A1A",
          boxShadow: isNight
            ? "0 0 40px rgba(248,250,252,0.4)"
            : "0 0 60px rgba(255,230,0,0.65)",
        }}
      />

      {/* Parallax Clouds */}
      {!isNight && (
        <div
          style={{
            position: "absolute",
            top: 260,
            left: cloudX,
            width: 240,
            height: 76,
            borderRadius: 40,
            background: "rgba(255,255,255,0.88)",
            border: "5px solid #1A1A1A",
          }}
        />
      )}

      {/* Distant Stylized Hills / Buildings */}
      <div
        style={{
          position: "absolute",
          top: "49%",
          left: -40,
          width: 520,
          height: 260,
          borderRadius: "50% 50% 0 0",
          background: isNight ? "#1E293B" : "#22C55E",
          border: "6px solid #1A1A1A",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "51%",
          right: -60,
          width: 580,
          height: 240,
          borderRadius: "50% 50% 0 0",
          background: isNight ? "#334155" : "#16A34A",
          border: "6px solid #1A1A1A",
        }}
      />

      {/* Road Dashed Stripe */}
      <div
        style={{
          position: "absolute",
          top: "62%",
          left: 0,
          right: 0,
          height: 14,
          background: "#1A1A1A",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "78%",
          left: 60,
          right: 60,
          height: 18,
          background:
            "repeating-linear-gradient(90deg, #FFE600 0 90px, transparent 90px 160px)",
          opacity: 0.8,
        }}
      />

      {/* Placeholder Chai Ka Thela (Cart) */}
      {hasThela && (
        <div
          style={{
            position: "absolute",
            top: "44%",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Canopy */}
          <div
            style={{
              width: 390,
              height: 56,
              background: isNight
                ? "#475569"
                : "repeating-linear-gradient(90deg, #EF4444 0 48px, #FFFFFF 48px 96px)",
              border: "6px solid #1A1A1A",
              borderRadius: "16px 16px 4px 4px",
            }}
          />
          {/* Cart Counter + Kettle Emoji */}
          <div
            style={{
              width: 340,
              height: 165,
              background: isNight ? "#334155" : "#D97706",
              border: "6px solid #1A1A1A",
              marginTop: 48,
              borderRadius: 12,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ fontSize: 54 }}>
              {isNight ? "🔒 ☕" : "🫖 ☕ 🫚"}
            </div>
            <div
              style={{
                fontFamily: "Arial Black, sans-serif",
                fontSize: 28,
                color: "#FFE600",
                WebkitTextStroke: "2px #1A1A1A",
              }}
            >
              {isNight ? "CLOSED" : "ADRAK CHAI"}
            </div>
          </div>
          {/* Wheels */}
          <div style={{ display: "flex", gap: 200, marginTop: -22 }}>
            {[0, 1].map((w) => (
              <div
                key={`tw-${w}`}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "#1A1A1A",
                  border: "5px solid #9CA3AF",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Placeholder Crowd Emoji / Silhouette Banner */}
      {hasCrowd && (
        <div
          style={{
            position: "absolute",
            top: "38%",
            left: 60,
            right: 60,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 78,
            opacity: 0.92,
          }}
        >
          <span>🧑🏽‍🤝‍🧑🏾☕</span>
          <span>🙋🏽‍♂️☕🙋🏽‍♀️</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<SceneProps> = ({ scene, mouthOpen }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const sceneStartFrame = secToFrame(scene.start);

  // Determine latest active beat in this scene
  let activeBeat = scene.beats[0];
  for (const b of scene.beats) {
    if (t >= b.at) activeBeat = b;
  }
  const beatFrame = secToFrame(activeBeat.at);

  // Camera motion (zoom-out, pan-left, pan-right, punch, shake)
  let camScale = 1;
  let camX = 0;
  let camY = 0;
  if (activeBeat.camera === "punch") {
    camScale = getZoomPunchScale(frame, beatFrame);
  } else if (activeBeat.camera === "zoom-out") {
    camScale = interpolate(frame - beatFrame, [0, 45], [1.14, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (activeBeat.camera === "pan-right") {
    camX = interpolate(frame - beatFrame, [0, 40], [28, -28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (activeBeat.camera === "pan-left") {
    camX = interpolate(frame - beatFrame, [0, 40], [-28, 28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  } else if (activeBeat.camera === "shake") {
    const sh = getShakeOffset(frame, beatFrame);
    camX += sh.x;
    camY += sh.y;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Layer 1: Parallax Background */}
      <AbsoluteFill
        style={{
          transform: `translate(${camX * 0.6}px, ${camY * 0.6}px) scale(${camScale})`,
        }}
      >
        <PlaceholderDioramaBg bg={scene.bg} frame={frame} />
      </AbsoluteFill>

      {/* Layer 2: Side Characters (Uncle / Customers) */}
      {scene.side && scene.side.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: "33%",
            left: 40,
            right: 40,
            display: "flex",
            justifyContent:
              scene.side.length === 1 ? "flex-end" : "space-between",
            alignItems: "flex-end",
            transform: `translate(${camX * 0.85}px, ${camY * 0.85}px)`,
          }}
        >
          {scene.side.map((role, idx) => (
            <SideCharacter key={`${role}-${idx}`} role={role} frame={frame} />
          ))}
        </div>
      )}

      {/* Layer 3: Foreground 2D Cartoon Narrator */}
      <div
        style={{
          position: "absolute",
          bottom: "32%",
          left: "50%",
          transform: `translate(-50%, 0) translate(${camX}px, ${camY}px) scale(${1.22 * (1 + (camScale - 1) * 0.5)})`,
        }}
      >
        <Character
          expression={activeBeat.expression}
          pose={activeBeat.pose}
          beatStartFrame={beatFrame}
          mouthOpen={mouthOpen}
        />
      </div>

      {/* Layer 4: Foreground Parallax Props (steam / curb) */}
      {scene.fg === "steam" && (
        <div
          style={{
            position: "absolute",
            bottom: "42%",
            left: "20%",
            fontSize: 64,
            opacity: 0.7,
            transform: `translateY(${Math.sin(frame / 10) * 14}px)`,
          }}
        >
          💨
        </div>
      )}

      {/* Layer 5: Active Popups (MoneyPop / PopupCard) */}
      {scene.beats.map((b, bIdx) => {
        if (!b.popup) return null;
        const sf = secToFrame(b.at);
        const df = secToFrame(b.popup.durationSec ?? 2.3);
        if (b.popup.type === "money") {
          return (
            <MoneyPop
              key={`pop-${scene.id}-${bIdx}`}
              value={b.popup.value ?? 0}
              prefix={b.popup.prefix}
              color={b.popup.color}
              subtitle={b.popup.subtitle}
              startFrame={sf}
              durationFrames={df}
            />
          );
        }
        return (
          <PopupCard
            key={`pop-${scene.id}-${bIdx}`}
            title={b.popup.title ?? ""}
            subtitle={b.popup.subtitle}
            startFrame={sf}
            durationFrames={df}
          />
        );
      })}

      {/* Layer 6: Beat Flashes */}
      {scene.beats.map((b, bIdx) =>
        b.flash ? (
          <Flash key={`fl-${scene.id}-${bIdx}`} startFrame={secToFrame(b.at)} />
        ) : null
      )}

      {/* Debug / Scene Corner Watermark kept subtle */}
      <div style={{ display: "none" }}>{sceneStartFrame}</div>
    </AbsoluteFill>
  );
};
