import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import wordsData from "../../../public/episode02/words.json";
import { EPISODE_META, SCENES, getSceneAt } from "./script";
import { TOTAL_FRAMES } from "./theme";
import { secToFrame } from "./lib/timing";
import { Scene } from "./components/Scene";
import { DayTitle } from "./components/DayTitle";
import { Captions, WordTiming } from "./components/Captions";
import { Transition } from "./components/Transition";

export const DAY2_FRAMES = TOTAL_FRAMES;
const WORDS = wordsData as WordTiming[];

export const Episode02: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scene = getSceneAt(t);

  // Mouth lip-flap synchronized with active word in words.json
  const activeWord = WORDS.find((w) => t >= w.start && t <= w.end);
  const mouthOpen = Boolean(activeWord && frame % 4 < 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1220" }}>
      {/* Active Scene */}
      <Scene scene={scene} mouthOpen={mouthOpen} />

      {/* Top Day Header + Tag + Progress Chip */}
      <DayTitle
        title={scene.title ?? "DAY 2"}
        tag={scene.tag ?? EPISODE_META.tag}
        earned={scene.progress?.earned ?? 500}
        target={scene.progress?.target ?? EPISODE_META.targetAmount}
        sceneStartFrame={secToFrame(scene.start)}
      />

      {/* Bottom-Third Word-by-Word Captions */}
      <Captions words={WORDS} />

      {/* Scene Transitions */}
      {SCENES.slice(0, -1).map((s) => (
        <Transition
          key={`tr-${s.id}`}
          kind={s.transition}
          atFrame={secToFrame(s.end)}
        />
      ))}

      {/* Voiceover Track (0 dB reference) */}
      <Audio src={staticFile("episode02/audio/voice.mp3")} volume={1.0} />

      {/* Beat SFX Tracks (-12 dB = ~0.25 linear) */}
      {SCENES.flatMap((s) =>
        s.beats.map((b, idx) =>
          b.sfx ? (
            <Sequence
              key={`sfx-${s.id}-${idx}`}
              from={Math.max(0, secToFrame(b.at))}
              durationInFrames={36}
            >
              <Audio
                src={staticFile(`episode02/audio/sfx/${b.sfx}.mp3`)}
                volume={0.28}
              />
            </Sequence>
          ) : null
        )
      )}
    </AbsoluteFill>
  );
};
