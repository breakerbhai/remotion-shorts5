import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FPS, TOTAL } from "./story";
import { Day30World } from "./world";
import { Overlays } from "./Overlays";

export const DAY30_PROG_FRAMES = TOTAL;
export const DAY30_PROG_FPS = FPS;

const WorldRunner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new Day30World(), []);

  world.update(f, camera as THREE.PerspectiveCamera, scene);

  return <primitive object={world.root} />;
};

export const Day30Progression: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D14" }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        camera={{ fov: 56, near: 0.1, far: 250, position: [0, 1.5, 4.2] }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <WorldRunner />
      </ThreeCanvas>

      <Overlays />

      <Audio src={staticFile("audio/day30_prog.wav")} />
    </AbsoluteFill>
  );
};
