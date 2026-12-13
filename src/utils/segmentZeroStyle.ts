/**
 * Segment Zero / Rick's Clips Locked 2.5D Character & Motion Preset
 * Derived from Master_animation_skill.md + 18-frame contact sheet (00s..34s).
 *
 * Key visual rules:
 * - Off-white shaped bean head (#FCF9F4) with soft lilac-grey side shadow (#E2D3DB, outer ~20% right)
 * - Near-black warm-brown outline (#160C0E), heavier at bottom
 * - Tapered brow + flat-topped half-oval resting eye (smug/bored), ring+dot for shock, arcs for laugh
 * - Narrow body (~0.6 * headWidth, dark edge x0.68), no neck, curved noodle limbs with bowed elbows, small mittens
 * - 2nd-order spring filter (~7% overshoot, 10f settle) & 1-frame face swaps
 */
export const SEGMENT_ZERO_PALETTE = {
  faceBase: "#FCF9F4",
  faceShadow: "#E2D3DB",
  ink: "#160C0E",
  coatTeal: "#2f7f94",
  scarfYellow: "#f4c430",
  capBrown: "#6e4b30",
  bootsBrown: "#543622",
  titleYellow: "#FFE033",
  subtitleWhite: "#FFFFFF",
  subtitleHighlight: "#FFE033",
  skyTop: "#4a7fc7",
  skyHorizon: "#c6daf2",
} as const;

export const SEGMENT_ZERO_CAMERA = {
  verticalFovDeg: 70,
  defaultHeightM: 1.5,
  cutCadenceSec: 2.6,
  fps: 30,
} as const;

export type SegZeroEyeMode = "halfOval" | "open" | "shock" | "happy" | "blink";
export type SegZeroMouthMode = "smirk" | "neutral" | "grin" | "laugh" | "o" | "worry";

/** 2nd-order spring step (7% overshoot, ~10-frame settle at 30fps) */
export function spring2ndOrder(u: number): number {
  const t = Math.max(0, Math.min(1, u));
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(Math.PI * 2.1 * t);
}

/** Paints the locked off-white #FCF9F4 head with #E2D3DB lilac-grey right-side shadow & #160C0E bottom-heavy outline */
export function drawSegmentZeroHead(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  eyeMode: SegZeroEyeMode = "halfOval",
  mouthMode: SegZeroMouthMode = "smirk",
  tiltRad = 0,
): void {
  const ink = SEGMENT_ZERO_PALETTE.ink;
  const r = rx;
  g.save();
  g.translate(cx, cy);
  g.rotate(tiltRad);

  // Wide bean head silhouette
  const traceHead = () => {
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = rx * ca * (1 - 0.06 * sa); // slightly broader crown, flatter jaw
      const y = ry * sa;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
  };

  // Base #FCF9F4 fill + clipped #E2D3DB outer ~20% right-side shadow curling under jaw
  traceHead();
  g.fillStyle = SEGMENT_ZERO_PALETTE.faceBase;
  g.fill();

  g.save();
  traceHead();
  g.clip();
  const gr = g.createRadialGradient(-rx * 0.25, -ry * 0.2, rx * 0.55, 0, 0, rx * 1.12);
  gr.addColorStop(0, "rgba(226,211,219,0)");
  gr.addColorStop(0.72, "rgba(226,211,219,0)");
  gr.addColorStop(1, SEGMENT_ZERO_PALETTE.faceShadow);
  g.fillStyle = gr;
  g.fillRect(-rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);
  g.restore();

  // Bottom-heavy warm near-black #160C0E outline
  traceHead();
  g.lineWidth = r * 0.11;
  g.strokeStyle = ink;
  g.lineJoin = "round";
  g.stroke();

  // Eyes: 0.22r above center, 0.30r left/right
  const ey = -ry * 0.14;
  const exOff = rx * 0.30;
  for (const s of [-1, 1]) {
    const ex = s * exOff;
    if (eyeMode === "halfOval") {
      // Flat-topped half-oval hanging under heavy tapered brow
      g.fillStyle = ink;
      g.beginPath();
      g.ellipse(ex, ey + r * 0.03, r * 0.11, r * 0.09, 0, 0, Math.PI);
      g.closePath();
      g.fill();
      g.strokeStyle = ink; g.lineWidth = r * 0.075; g.lineCap = "round";
      g.beginPath(); g.moveTo(ex - r * 0.15, ey); g.lineTo(ex + r * 0.15, ey); g.stroke();
    } else if (eyeMode === "shock") {
      g.fillStyle = "#FFFFFF"; g.strokeStyle = ink; g.lineWidth = r * 0.055;
      g.beginPath(); g.arc(ex, ey, r * 0.17, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = ink;
      g.beginPath(); g.arc(ex, ey, r * 0.055, 0, Math.PI * 2); g.fill();
    } else if (eyeMode === "happy") {
      g.strokeStyle = ink; g.lineWidth = r * 0.065; g.lineCap = "round";
      g.beginPath(); g.arc(ex, ey + r * 0.04, r * 0.12, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else if (eyeMode === "blink") {
      g.strokeStyle = ink; g.lineWidth = r * 0.06; g.lineCap = "round";
      g.beginPath(); g.moveTo(ex - r * 0.12, ey); g.lineTo(ex + r * 0.12, ey); g.stroke();
    } else {
      g.fillStyle = "#FFFFFF"; g.strokeStyle = ink; g.lineWidth = r * 0.05;
      g.beginPath(); g.ellipse(ex, ey, r * 0.13, r * 0.15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = ink;
      g.beginPath(); g.arc(ex + r * 0.02, ey, r * 0.055, 0, Math.PI * 2); g.fill();
    }
  }

  // Mouth: 0.25r below center
  const my = ry * 0.30;
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = r * 0.06; g.lineCap = "round";
  if (mouthMode === "smirk") {
    g.beginPath(); g.arc(r * 0.05, my - r * 0.05, r * 0.14, 0.15, Math.PI * 0.72); g.stroke();
  } else if (mouthMode === "grin") {
    g.fillStyle = "#5a1e28";
    g.beginPath(); g.ellipse(0, my, r * 0.19, r * 0.14, 0, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
  } else if (mouthMode === "o") {
    g.fillStyle = "#5a1e28";
    g.beginPath(); g.ellipse(0, my + r * 0.03, r * 0.11, r * 0.08, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else {
    g.beginPath(); g.moveTo(-r * 0.10, my); g.quadraticCurveTo(0, my + r * 0.04, r * 0.10, my); g.stroke();
  }

  g.restore();
}
