import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Expr, Pose } from "../script";
import { VIDEO_FPS } from "../theme";

interface CharacterProps {
  expression: Expr;
  pose?: Pose;
  beatStartFrame: number;
  mouthOpen?: boolean;
}

/**
 * Placeholder 2D vector cartoon narrator (aviator cap + cyan goggles + striped scarf +
 * teal coat + stick limbs + white gloves). Swappable later with PNG expression sheets.
 */
export const Character: React.FC<CharacterProps> = ({
  expression,
  pose = "idle",
  beatStartFrame,
  mouthOpen = false,
}) => {
  const frame = useCurrentFrame();

  // Idle bob: y = sin(frame / 8) * 6
  const bobY = Math.sin(frame / 8) * 6;

  // Squash & stretch on expression/beat pop-in (8-frame spring, damping 12)
  const pop = spring({
    frame: Math.max(0, frame - beatStartFrame),
    fps: VIDEO_FPS,
    config: { damping: 12, stiffness: 240, mass: 0.7 },
  });
  const scaleX = interpolate(pop, [0, 0.45, 1], [1.14, 0.94, 1.0]);
  const scaleY = interpolate(pop, [0, 0.45, 1], [0.88, 1.08, 1.0]);

  const walkTilt =
    pose === "walking" ? Math.sin(frame * 0.45) * 4 : 0;
  const sitOffset = pose === "sitting" ? 38 : 0;

  // Arm endpoints by pose/expression
  let lArm = "M 122 252 Q 80 288 74 340";
  let rArm = "M 218 252 Q 260 288 266 340";
  let lHand = { x: 74, y: 344 };
  let rHand = { x: 266, y: 344 };

  if (pose === "arms-up" || expression === "excited") {
    lArm = "M 122 252 Q 74 222 52 178";
    rArm = "M 218 252 Q 266 222 288 178";
    lHand = { x: 50, y: 174 };
    rHand = { x: 290, y: 174 };
  } else if (expression === "shocked") {
    lArm = "M 122 252 Q 78 242 98 188";
    rArm = "M 218 252 Q 262 242 242 188";
    lHand = { x: 100, y: 184 };
    rHand = { x: 240, y: 184 };
  } else if (pose === "pointing-right" || expression === "pointing") {
    lArm = "M 122 252 Q 86 292 84 342";
    rArm = "M 218 252 Q 268 238 320 226";
    lHand = { x: 84, y: 346 };
    rHand = { x: 322, y: 226 };
  } else if (pose === "pointing-left") {
    lArm = "M 122 252 Q 72 238 20 226";
    rArm = "M 218 252 Q 254 292 256 342";
    lHand = { x: 18, y: 226 };
    rHand = { x: 256, y: 346 };
  } else if (expression === "facepalm") {
    lArm = "M 122 252 Q 84 292 84 342";
    rArm = "M 218 252 Q 246 210 190 156";
    lHand = { x: 84, y: 346 };
    rHand = { x: 188, y: 154 };
  }

  return (
    <div
      style={{
        transform: `translateY(${bobY + sitOffset}px) rotate(${walkTilt}deg) scale(${scaleX}, ${scaleY})`,
        transformOrigin: "bottom center",
      }}
    >
      <svg width="340" height="470" viewBox="0 0 340 470">
        {/* Stick Legs & Oval Black Feet */}
        <path
          d="M 146 355 L 142 435"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 194 355 L 198 435"
          stroke="#111111"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="132" cy="442" rx="22" ry="12" fill="#111111" />
        <ellipse cx="208" cy="442" rx="22" ry="12" fill="#111111" />

        {/* Stick Arms */}
        <path
          d={lArm}
          stroke="#111111"
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={rArm}
          stroke="#111111"
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />

        {/* Teal-Blue A-Line Coat */}
        <path
          d="M 126 226 L 214 226 L 236 364 L 180 356 L 170 364 L 160 356 L 104 364 Z"
          fill="#2E7B93"
          stroke="#111111"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <line
          x1="170"
          y1="230"
          x2="170"
          y2="360"
          stroke="#111111"
          strokeWidth="4"
        />

        {/* White Cartoon Gloves */}
        {[lHand, rHand].map((h, i) => (
          <g key={`hand-${i}`}>
            <circle
              cx={h.x}
              cy={h.y}
              r="18"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="5"
            />
          </g>
        ))}

        {/* Yellow-and-Brown Striped Scarf */}
        <path
          d="M 205 215 Q 255 212 288 205 L 288 232 Q 250 238 202 238 Z"
          fill="#FFE033"
          stroke="#111111"
          strokeWidth="5"
        />
        <rect
          x="184"
          y="224"
          width="24"
          height="78"
          rx="6"
          fill="#F4C430"
          stroke="#111111"
          strokeWidth="5"
        />
        <ellipse
          cx="170"
          cy="220"
          rx="54"
          ry="19"
          fill="#F4C430"
          stroke="#111111"
          strokeWidth="5"
        />
        {[140, 165, 190].map((sx, idx) => (
          <rect
            key={`sc-${idx}`}
            x={sx}
            y="204"
            width="11"
            height="32"
            rx="3"
            fill="#6E4427"
          />
        ))}

        {/* Round Cream/Peach Head */}
        <circle
          cx="170"
          cy="142"
          r="72"
          fill="#FCE0C8"
          stroke="#111111"
          strokeWidth="6"
        />

        {/* Brown Aviator Helmet & Cyan Goggles */}
        <path
          d="M 94 140 C 94 60, 246 60, 246 140 L 236 174 C 228 174, 224 150, 224 128 C 206 105, 134 105, 116 128 C 116 150, 112 174, 104 174 Z"
          fill="#6E4427"
          stroke="#111111"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect
          x="120"
          y="74"
          width="46"
          height="32"
          rx="14"
          fill="#7AE7FF"
          stroke="#111111"
          strokeWidth="5"
        />
        <rect
          x="174"
          y="74"
          width="46"
          height="32"
          rx="14"
          fill="#7AE7FF"
          stroke="#111111"
          strokeWidth="5"
        />

        {/* Eyes by Expression */}
        {expression === "shocked" ? (
          <>
            <circle cx="144" cy="142" r="15" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
            <circle cx="196" cy="142" r="15" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
            <circle cx="144" cy="142" r="5" fill="#111111" />
            <circle cx="196" cy="142" r="5" fill="#111111" />
            {/* Sweat drop */}
            <path d="M 222 118 Q 234 134 222 142 Q 210 134 222 118 Z" fill="#5ED4FF" stroke="#111111" strokeWidth="3" />
          </>
        ) : expression === "laughing" ? (
          <>
            <path d="M 132 146 Q 144 132 156 146" stroke="#111111" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M 184 146 Q 196 132 208 146" stroke="#111111" strokeWidth="5" fill="none" strokeLinecap="round" />
          </>
        ) : expression === "smug" ? (
          <>
            <path d="M 131 138 L 157 142" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
            <path d="M 183 142 L 209 138" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
            <circle cx="144" cy="146" r="7" fill="#111111" />
            <circle cx="196" cy="146" r="7" fill="#111111" />
          </>
        ) : expression === "sad" || expression === "facepalm" ? (
          <>
            <path d="M 132 132 L 154 126" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
            <path d="M 208 132 L 186 126" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="144" cy="146" rx="8" ry="10" fill="#111111" />
            <ellipse cx="196" cy="146" rx="8" ry="10" fill="#111111" />
          </>
        ) : (
          <>
            <ellipse cx="144" cy="142" rx="9" ry="12" fill="#111111" />
            <ellipse cx="196" cy="142" rx="9" ry="12" fill="#111111" />
            <circle cx="147" cy="138" r="3.5" fill="#FFFFFF" />
            <circle cx="199" cy="138" r="3.5" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth + Lip-Flap */}
        {expression === "shocked" ? (
          <ellipse cx="170" cy="178" rx="16" ry="20" fill="#2A1014" stroke="#111111" strokeWidth="4" />
        ) : expression === "sad" || expression === "facepalm" ? (
          <path d="M 150 184 Q 170 168 190 184" stroke="#111111" strokeWidth="5" fill="none" strokeLinecap="round" />
        ) : expression === "thinking" ? (
          <line x1="154" y1="178" x2="186" y2="174" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
        ) : mouthOpen || expression === "excited" || expression === "laughing" ? (
          <path
            d="M 144 168 Q 170 202 196 168 Z"
            fill="#2A1014"
            stroke="#111111"
            strokeWidth="4"
          />
        ) : (
          <path
            d="M 148 172 Q 170 190 192 172"
            stroke="#111111"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
};

export const SideCharacter: React.FC<{ role: string; frame: number }> = ({
  role,
  frame,
}) => {
  const isUncle = role === "uncle";
  const coat = isUncle
    ? "#DFD3BC"
    : role === "customer1"
      ? "#A63D35"
      : role === "customer2"
        ? "#4D7C4F"
        : "#5B4B8A";
  const bob = Math.sin((frame + role.length * 9) / 10) * 5;

  return (
    <div style={{ transform: `translateY(${bob}px)` }}>
      <svg width="210" height="310" viewBox="0 0 210 310">
        <path d="M 88 228 L 86 284 M 122 228 L 124 284" stroke="#111111" strokeWidth="9" strokeLinecap="round" />
        <ellipse cx="78" cy="288" rx="16" ry="9" fill="#111111" />
        <ellipse cx="132" cy="288" rx="16" ry="9" fill="#111111" />
        <path d="M 74 152 Q 46 184 52 214 M 136 152 Q 164 184 158 214" stroke="#111111" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="52" cy="216" r="12" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
        <circle cx="158" cy="216" r="12" fill="#FFFFFF" stroke="#111111" strokeWidth="4" />
        <path d="M 76 138 L 134 138 L 148 232 L 62 232 Z" fill={coat} stroke="#111111" strokeWidth="5" />
        <circle cx="105" cy="90" r="46" fill="#FCE0C8" stroke="#111111" strokeWidth="5" />
        <path d="M 60 80 C 60 36, 150 36, 150 80 Z" fill={isUncle ? "#9CA3AF" : "#2D2420"} stroke="#111111" strokeWidth="4" />
        <circle cx="90" cy="92" r="6" fill="#111111" />
        <circle cx="120" cy="92" r="6" fill="#111111" />
        {isUncle && (
          <path d="M 86 108 Q 105 98 124 108" stroke="#222222" strokeWidth="6" fill="none" strokeLinecap="round" />
        )}
        <path d="M 92 116 Q 105 126 118 116" stroke="#111111" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};
