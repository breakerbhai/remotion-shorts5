import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FPS, TOTAL } from "./story";
import { preloadAllModels, type LoadedModels } from "./models";
import { Day30World } from "./world";
import { Overlays } from "./Overlays";

export const DAY30_PROG_FRAMES = TOTAL;
export const DAY30_PROG_FPS = FPS;

const WorldRunner: React.FC<{ models: LoadedModels }> = ({ models }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new Day30World(models), [models]);

  world.update(f, camera as THREE.PerspectiveCamera, scene);

  return <primitive object={world.root} />;
};

export const Day30Progression: React.FC = () => {
  const [models, setModels] = useState<LoadedModels | null>(null);
  const [handle] = useState(() => delayRender("Loading CC0 Kenney 3D models"));

  useEffect(() => {
    let alive = true;
    preloadAllModels()
      .then((loaded) => {
        if (alive) {
          setModels(loaded);
          continueRender(handle);
        }
      })
      .catch((err) => {
        console.error("Failed to load CC0 models:", err);
        continueRender(handle);
      });
    return () => {
      alive = false;
    };
  }, [handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D14" }}>
      {models && (
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows="percentage"
          dpr={1}
          camera={{ fov: 56, near: 0.2, far: 500, position: [0, 1.5, 5.1] }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: "high-performance",
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 1.04,
          }}
        >
          <WorldRunner models={models} />
        </ThreeCanvas>
      )}

      <Overlays />

      <Audio src={staticFile("audio/day30_prog.wav")} />
    </AbsoluteFill>
  );
};
