// GOPAL BHAR BORDER SERIES — PART 1 (16:9 YouTube Long-Form: 1920x1080, 30fps, 8040f = 4m 28s)
// Dual-audio exact stitch: Audio 1 (0..2460 = 82.0s) + Audio 2 (2460..8040 = 186.0s) + SFX bed.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  GOPAL_P1_AUDIO1_FRAMES,
  GOPAL_P1_AUDIO2_FRAMES,
  GOPAL_P1_FPS,
  GOPAL_P1_FRAMES,
  GOPAL_P1_HEIGHT,
  GOPAL_P1_WIDTH,
  cameraAtFrame,
  getChunkAt,
  getDialogueAt,
} from "./timeline";
import { getGopalP1VoRms } from "./voRms";
import { renderGopalFilmFrame } from "./scenes";

export { GOPAL_P1_WIDTH, GOPAL_P1_HEIGHT, GOPAL_P1_FPS, GOPAL_P1_FRAMES };

const HP = STYLE_LOCK.hudPalette;
const INK = STYLE_LOCK.inkColor;

export const GopalBorderPart1: React.FC = () => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chunk = getChunkAt(frame);
  const dlg = getDialogueAt(frame);
  const cam = cameraAtFrame(frame);
  const rms = getGopalP1VoRms(frame);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, GOPAL_P1_WIDTH, GOPAL_P1_HEIGHT);

    g.save();
    g.translate(GOPAL_P1_WIDTH / 2, GOPAL_P1_HEIGHT / 2);
    g.rotate((cam.rotDeg * Math.PI) / 180);
    g.scale(cam.zoom, cam.zoom);
    g.translate(-GOPAL_P1_WIDTH / 2 - cam.panX, -GOPAL_P1_HEIGHT / 2 - cam.panY);

    renderGopalFilmFrame(g, chunk.id, frame, dlg, rms, cam.zoom);

    g.restore();
  }, [frame, chunk, dlg, cam, rms]);

  const showPart2Card = frame >= 7760;

  return (
    <AbsoluteFill style={{ backgroundColor: INK, fontFamily: "Arial, Helvetica, sans-serif" }}>
      <canvas ref={canvasRef} width={GOPAL_P1_WIDTH} height={GOPAL_P1_HEIGHT} style={{ width: "100%", height: "100%" }} />

      {/* Safe 16:9 top header strip */}
      <div style={{ position: "absolute", top: 28, left: 48, right: 48, display: "flex", justifyContent: "space-between", alignItems: "center", pointerEvents: "none" }}>
        <div style={{ backgroundColor: HP.panelBg, border: `2.5px solid ${HP.accentSaffron}`, borderRadius: 10, padding: "8px 18px", color: HP.textPrimary, fontSize: 20, fontWeight: 900 }}>
          <span style={{ color: HP.accentSaffron }}>GOPAL BHAR BORDER</span> · PART 1
        </div>
        <div style={{ backgroundColor: HP.panelBg, border: `2.5px solid ${HP.accentCyan}`, borderRadius: 10, padding: "8px 16px", color: HP.accentCyan, fontSize: 18, fontWeight: 800 }}>
          {chunk.label.toUpperCase()}
        </div>
      </div>

      {/* Finale Part 2 teaser badge */}
      {showPart2Card && (
        <div style={{ position: "absolute", top: 104, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ backgroundColor: HP.panelBg, border: `3px solid ${HP.accentSuccess}`, borderRadius: 14, padding: "12px 30px", color: HP.accentSuccessBright, fontSize: 30, fontWeight: 900, letterSpacing: 1.8 }}>
            TO BE CONTINUED — PART 2
          </div>
        </div>
      )}

      {/* Safe 16:9 bottom Hinglish subtitle bar */}
      <div style={{ position: "absolute", bottom: 38, left: 100, right: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <div style={{
          textAlign: "center",
          fontSize: 38,
          fontWeight: 900,
          lineHeight: 1.2,
          color: HP.accentWhite,
          WebkitTextStroke: `3px ${INK}`,
          paintOrder: "stroke fill",
          textShadow: `0 4px 0 ${INK}`,
          backgroundColor: "rgba(8,12,22,0.72)",
          borderRadius: 12,
          padding: "8px 24px",
          borderBottom: `4px solid ${HP.accentAmber}`,
        }}>
          {dlg.text}
        </div>
      </div>

      {/* Dual-audio exact stitch: Audio 1 (0..82.0s) + Audio 2 (82.0..268.0s) + SFX bed */}
      <Sequence from={0} durationInFrames={GOPAL_P1_AUDIO1_FRAMES}>
        <Audio src={staticFile("audio/gopal_border_p1_a1.mp3")} volume={1.0} />
      </Sequence>
      <Sequence from={GOPAL_P1_AUDIO1_FRAMES} durationInFrames={GOPAL_P1_AUDIO2_FRAMES}>
        <Audio src={staticFile("audio/gopal_border_p1_a2.mp3")} volume={1.0} />
      </Sequence>
      <Audio src={staticFile("audio/gopal_border_p1_sfx.wav")} volume={0.28} />
    </AbsoluteFill>
  );
};
