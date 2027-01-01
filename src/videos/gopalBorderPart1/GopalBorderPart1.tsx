// GOPAL BHAR BORDER SERIES — PART 1 (16:9 YouTube Long-Form: 1920x1080, 30fps, 8040f = 4m 28s)
// Exact zero-gap dual-audio stitch: Audio 1 (0..2449 = 81.633s) + Audio 2 (2449..8033 = 186.122s) + 7f tail hold.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { STYLE_LOCK } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  AUDIO_EVENTS,
  GOPAL_P1_AUDIO1_FRAMES,
  GOPAL_P1_AUDIO2_FRAMES,
  GOPAL_P1_FPS,
  GOPAL_P1_FRAMES,
  GOPAL_P1_HEIGHT,
  GOPAL_P1_WIDTH,
  cameraAtFrame,
  getChunkAt,
  getDialogueAt,
  type SpeakerId,
} from "./timeline";
import { getGopalP1VoRms } from "./voRms";
import { renderGopalFilmFrame } from "./scenes";

export { GOPAL_P1_WIDTH, GOPAL_P1_HEIGHT, GOPAL_P1_FPS, GOPAL_P1_FRAMES };

const HP = STYLE_LOCK.hudPalette;
const INK = STYLE_LOCK.inkColor;

const SPEAKER_COLOR: Record<SpeakerId, string> = {
  gopal: HP.accentSaffron,
  munna: HP.accentCyan,
  haru: HP.accentAmber,
  murga: HP.accentGold,
  narrator: HP.textMuted,
};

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

  // Subtle dip-to-dark scene transition on major chunk switches (4-frame fade-in)
  const localChunkF = frame - chunk.start;
  const sceneFade = chunk.id > 1 && localChunkF < 6 ? 1 - localChunkF / 6 : 0;
  // Smooth end fade on final hold
  const endFade = frame > 8026 ? (frame - 8026) / 14 : 0;
  const showPart2Card = frame >= AUDIO_EVENTS.part2Tease;

  return (
    <AbsoluteFill style={{ backgroundColor: INK, fontFamily: "Arial, Helvetica, sans-serif" }}>
      <canvas ref={canvasRef} width={GOPAL_P1_WIDTH} height={GOPAL_P1_HEIGHT} style={{ width: "100%", height: "100%" }} />

      {/* Subtle cinematic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            chunk.sky === "night_indigo"
              ? "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(6,10,18,0.48) 100%)"
              : "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 64%, rgba(16,12,8,0.22) 100%)",
        }}
      />

      {/* Safe 16:9 minimal top header strip */}
      <div
        style={{
          position: "absolute",
          top: 24,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            backgroundColor: HP.panelBg,
            border: `2.5px solid ${HP.accentSaffron}`,
            borderRadius: 10,
            padding: "6px 16px",
            color: HP.textPrimary,
            fontSize: 18,
            fontWeight: 900,
          }}
        >
          <span style={{ color: HP.accentSaffron }}>GOPAL BORDER</span> · PART 1
        </div>
        <div
          style={{
            backgroundColor: HP.panelBg,
            border: `2.5px solid ${HP.accentCyan}`,
            borderRadius: 10,
            padding: "6px 14px",
            color: HP.accentCyan,
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          {chunk.label.toUpperCase()}
        </div>
      </div>

      {/* Finale Part 2 cliffhanger teaser badge */}
      {showPart2Card && (
        <div style={{ position: "absolute", top: 94, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div
            style={{
              backgroundColor: HP.panelBg,
              border: `3px solid ${HP.accentSuccess}`,
              borderRadius: 14,
              padding: "10px 28px",
              color: HP.accentSuccessBright,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.6,
            }}
          >
            TO BE CONTINUED — PART 2
          </div>
        </div>
      )}

      {/* Safe 16:9 Hinglish subtitle bar with speaker accent */}
      <div style={{ position: "absolute", bottom: 32, left: 96, right: 96, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <div
          style={{
            textAlign: "center",
            fontSize: 34,
            fontWeight: 900,
            lineHeight: 1.22,
            color: HP.accentWhite,
            WebkitTextStroke: `2.6px ${INK}`,
            paintOrder: "stroke fill",
            textShadow: `0 3px 0 ${INK}`,
            backgroundColor: "rgba(8,12,22,0.74)",
            borderRadius: 12,
            padding: "8px 24px",
            borderBottom: `4px solid ${SPEAKER_COLOR[dlg.speaker]}`,
          }}
        >
          {dlg.text}
        </div>
      </div>

      {/* Soft dip-to-dark fade on chunk cuts & final frame */}
      {(sceneFade > 0.01 || endFade > 0.01) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: INK,
            opacity: Math.max(sceneFade * 0.45, endFade * 0.85),
            pointerEvents: "none",
          }}
        />
      )}

      {/* Exact zero-gap dual-audio stitch: Audio 1 (0..2449) + Audio 2 (2449..8033) + ducked SFX/BGM bed */}
      <Sequence from={0} durationInFrames={GOPAL_P1_AUDIO1_FRAMES}>
        <Audio src={staticFile("audio/gopal_border_p1_a1.mp3")} volume={1.0} />
      </Sequence>
      <Sequence from={GOPAL_P1_AUDIO1_FRAMES} durationInFrames={GOPAL_P1_AUDIO2_FRAMES}>
        <Audio src={staticFile("audio/gopal_border_p1_a2.mp3")} volume={1.0} />
      </Sequence>
      <Audio src={staticFile("audio/gopal_border_p1_sfx.wav")} volume={0.26} />
    </AbsoluteFill>
  );
};
