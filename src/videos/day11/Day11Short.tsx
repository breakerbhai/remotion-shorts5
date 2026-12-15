// Day11Short · MAIN COMPOSITION: "Chai Break vs Deadline — Sharma Ji ki Workshop"
// 1080x1920, 30 fps, 40 s (1200 frames). Uses ported cartoon-shorts-kit rig + painted 3D sets.
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { mug } from "../../kit/character/props3";
import { inkMat, paintMat } from "../../kit/character/paint";
import type { Joints } from "../../kit/character/skeleton";
import { mountDay11World } from "./world";
import { POSES } from "./acting";
import { CUT_EVENING_TAPRI, D_SCALE, FPS, FRAMES, HEIGHT, WIDTH, day11Cam } from "./layout";
import { DAY11_LINES } from "./words";

export const DAY11_FRAMES = FRAMES;
export const DAY11_FPS = FPS;

/** Stylized steel wrench in D units, held at the grip origin */
function makeWrench(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const steel = paintMat({ color: "#B8C4D0", shade: [0.6, 0.65, 0.78], bright: 0.1, rim: 0.14, light });
  const ink = inkMat("#111111", THREE.BackSide);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.05), steel);
  shaft.position.y = 0.25;
  const shaftInk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.09), ink);
  shaftInk.position.copy(shaft.position);
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.045, 8, 18, Math.PI * 1.45), steel);
  jaw.position.y = 0.58;
  jaw.rotation.z = Math.PI * 0.28;
  const jawInk = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.07, 8, 18, Math.PI * 1.45), ink);
  jawInk.position.copy(jaw.position);
  jawInk.rotation.copy(jaw.rotation);
  g.add(shaftInk, shaft, jawInk, jaw);
  return g;
}

const SceneInner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountDay11World(scene, gl), [scene, gl]);

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    return () => W.dispose();
  }, [gl, W]);

  // 1) Place camera from pure camera function
  const s = day11Cam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 350;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  // 2) Update world lighting, animated props & get SiteLight
  const e = W.update(F, cam);

  // 3) Build 2.5D characters in W.chars (in D space)
  const camD = cp.clone().divideScalar(D_SCALE);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: e.keyDir,
    shadow: e.shadow,
    shadowStrength: e.shadowStrength,
    shadowLength: e.shadowLength,
    site: e.site,
  };

  useLayoutEffect(() => {
    const built: THREE.Object3D[] = [];
    for (const c of POSES) {
      const g = buildCharacter(c.pose(F), c.style, env);
      const jt = g.userData.joints as Joints | undefined;
      if (jt) {
        if (F < CUT_EVENING_TAPRI && c.id === "raju") {
          const w = makeWrench(e.keyDir);
          w.position.copy(jt.handR);
          w.rotation.z = -0.35;
          w.rotation.x = 0.45;
          g.add(w);
        } else if (F >= CUT_EVENING_TAPRI) {
          const cup = mug(e.keyDir);
          if (c.id === "raju") {
            cup.position.copy(jt.handR);
            cup.rotation.y = 0.4;
          } else {
            cup.position.copy(jt.handL);
            cup.rotation.y = Math.PI - 0.3;
          }
          g.add(cup);
        }
      }
      W.siteLight(g, e.site);
      W.chars.add(g);
      built.push(g);
    }
    invalidate();
    return () => {
      for (const g of built) {
        W.chars.remove(g);
        disposeCharacter(g);
      }
    };
  });

  return null;
};

const Captions: React.FC = () => {
  const F = useCurrentFrame();
  const line = DAY11_LINES.find((l) => F >= l.f0 - 2 && F < l.f1 + 12);
  if (!line) return null;
  const tag =
    line.speaker === "raju"
      ? "RAJU"
      : line.speaker === "sharma"
        ? "USTAD SHARMA JI"
        : null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 340,
        pointerEvents: "none",
      }}
    >
      {tag && (
        <div
          style={{
            marginBottom: 14,
            padding: "6px 20px",
            borderRadius: 999,
            background: "#111111",
            border: "3px solid #FFE033",
            color: "#FFE033",
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: 28,
            letterSpacing: 1.5,
          }}
        >
          {tag}
        </div>
      )}
      <div
        style={{
          maxWidth: 920,
          textAlign: "center",
          fontFamily: "Arial Black, Arial, sans-serif",
          fontSize: 64,
          lineHeight: 1.18,
          fontWeight: 900,
        }}
      >
        {line.words.map((w, i) => {
          const on = F >= w.f0 && F < w.f1 + 2;
          const shown = F >= w.f0;
          return (
            <span
              key={i}
              style={{
                color: on ? "#FFE033" : "#FFFFFF",
                opacity: shown ? 1 : 0.28,
                WebkitTextStroke: "10px #111111",
                paintOrder: "stroke",
                marginRight: 18,
                display: "inline-block",
                transform: `scale(${on ? 1.08 : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Day11Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#24344D" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 82, near: 0.05, far: 350 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 84% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(16,12,10,0.3) 100%)",
          pointerEvents: "none",
        }}
      />
      <Captions />
      <Audio src={staticFile("audio/day11_master.wav")} />
    </AbsoluteFill>
  );
};
