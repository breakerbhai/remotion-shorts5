// GOPAL BHAR BORDER SERIES — PART 1 (V2: 1920x1080 16:9, 30fps, 8040f = 4m 28s)
// Exact zero-gap dual-audio stitch: Audio 1 (0..2449) + Audio 2 (2449..8033) + 7f tail hold.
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
  getSubtitleAt,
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

const SPEAKER_LABEL: Record<SpeakerId, string | null> = {
  gopal: "GOPAL",
  munna: "MUNNA",
  haru: "CHACHA HARU",
  murga: "MURGA",
  narrator: null,
};

export const GopalBorderPart1: React.FC = () => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chunk = getChunkAt(frame);
  const dlg = getDialogueAt(frame);
  const sub = getSubtitleAt(frame);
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

  // Smooth dip-to-dark BOTH into & out of chunk cuts
  const localIn = frame - chunk.start;
  const localOut = chunk.end - frame;
  const fadeIn = chunk.id > 1 && localIn < 8 ? 1 - localIn / 8 : 0;
  const fadeOut = chunk.id < 10 && localOut <= 8 ? 1 - localOut / 8 : 0;
  const sceneFade = Math.max(fadeIn, fadeOut);
  const endFade = frame > 8026 ? (frame - 8026) / 14 : 0;
  const showPart2Card = frame >= AUDIO_EVENTS.part2Tease;
  const spTag = SPEAKER_LABEL[sub.speaker];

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

      {/* Safe 16:9 crisp 3-5 word Hinglish subtitle chunk with speaker pill */}
      <div
        style={{
          position: "absolute",
          bottom: 34,
          left: 96,
          right: 96,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          pointerEvents: "none",
        }}
      >
        {spTag && (
          <div
            style={{
              backgroundColor: SPEAKER_COLOR[sub.speaker],
              color: INK,
              fontSize: 14,
              fontWeight: 900,
              letterSpacing: 1.2,
              padding: "2px 12px",
              borderRadius: 999,
              border: `2px solid ${INK}`,
            }}
          >
            {spTag}
          </div>
        )}
        <div
          style={{
            textAlign: "center",
            fontSize: 36,
            fontWeight: 900,
            lineHeight: 1.2,
            color: HP.accentWhite,
            WebkitTextStroke: `2.6px ${INK}`,
            paintOrder: "stroke fill",
            textShadow: `0 3px 0 ${INK}`,
            backgroundColor: "rgba(8,12,22,0.78)",
            borderRadius: 12,
            padding: "8px 26px",
            borderBottom: `4px solid ${SPEAKER_COLOR[sub.speaker]}`,
          }}
        >
          {sub.text}
        </div>
      </div>

      {/* Smooth dip-to-dark fade across chunk cuts & final hold */}
      {(sceneFade > 0.01 || endFade > 0.01) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: INK,
            opacity: Math.max(sceneFade * 0.55, endFade * 0.85),
            pointerEvents: "none",
          }}
        />
      )}

      {/* Exact zero-gap dual-audio stitch (UNCHANGED original audio files!) */}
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
