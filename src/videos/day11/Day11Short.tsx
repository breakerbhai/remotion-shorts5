// Day11Short · MAIN COMPOSITION (72s = 2160 frames @ 30fps, 1080x1920 vertical)
// Bright Daytime Sofa Karkhana, 4 Front-Facing Characters, Alternating L<->R Sweeping Orbits,
// 50 Upper-Window Sun-Dust Motes (y > 2.3m, opacity 0.22), and Synced Word Captions + CTA.
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { inkMat, paintMat } from "../../kit/character/paint";
import type { Joints } from "../../kit/character/skeleton";
import { mountDay11World } from "./world";
import { CAST_POSES } from "./acting";
import {
  D_SCALE,
  EMI_CHIME_FRAME,
  FPS,
  FRAMES,
  HEIGHT,
  WIDTH,
  day11Cam,
} from "./layout";
import { DAY11_LINES } from "./words";

export const DAY11_FRAMES = FRAMES;
export const DAY11_FPS = FPS;

// ---------- 50 Tiny Translucent Upper-Window Sun-Dust Motes (y > 2.3m, opacity 0.22) ----------
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createUpperSunDust() {
  const count = 50;
  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seeds[i * 4 + 0] = seeded(i, 11);
    seeds[i * 4 + 1] = seeded(i, 22);
    seeds[i * 4 + 2] = seeded(i, 33);
    seeds[i * 4 + 3] = seeded(i, 44);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: "#FFF7DF",
    size: 0.025,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, seeds, count };
}

function updateUpperSunDust(dust: ReturnType<typeof createUpperSunDust>, F: number) {
  const t = F / FPS;
  const attr = dust.points.geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < dust.count; i++) {
    const a = dust.seeds[i * 4 + 0];
    const b = dust.seeds[i * 4 + 1];
    const c = dust.seeds[i * 4 + 2];
    const d = dust.seeds[i * 4 + 3];
    // Strictly upper-window sunbeams (y: 2.35 .. 4.35 m), never crossing faces!
    arr[i * 3 + 0] = -4.5 + a * 11.2 + 0.14 * Math.sin(t * 0.4 + d * 6.28);
    arr[i * 3 + 1] = 2.35 + ((c * 2.0 + t * 0.05) % 2.0);
    arr[i * 3 + 2] = -4.8 + b * 7.6 + 0.12 * Math.cos(t * 0.35 + d * 6.28);
  }
  attr.needsUpdate = true;
}

function makeHammer(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const wood = paintMat({ color: "#8B5A2B", shade: [0.7, 0.58, 0.62], light });
  const steel = paintMat({ color: "#64748B", shade: [0.6, 0.65, 0.75], bright: 0.08, light });
  const ink = inkMat("#1A1614", THREE.BackSide);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.52, 8), wood);
  handle.position.y = 0.22;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.11), steel);
  head.position.y = 0.48;
  const headInk = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.14, 0.14), ink);
  headInk.position.copy(head.position);
  g.add(handle, headInk, head);
  return g;
}

function makeDiary(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const cover = paintMat({ color: "#8B1E24", shade: [0.65, 0.5, 0.6], light });
  const pages = paintMat({ color: "#FAF5E8", shade: [0.85, 0.85, 0.85], light });
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.05), cover);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.06), pages);
  g.add(book, inner);
  return g;
}

const SceneInner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountDay11World(scene, gl), [scene, gl]);
  const dust = useMemo(() => {
    const d = createUpperSunDust();
    scene.add(d.points);
    return d;
  }, [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    return () => {
      scene.remove(dust.points);
      dust.points.geometry.dispose();
      (dust.points.material as THREE.Material).dispose();
      W.dispose();
    };
  }, [gl, W, dust, scene]);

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
  cam.far = 220;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const e = W.update(F, cam);
  updateUpperSunDust(dust, F);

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
    for (const c of CAST_POSES) {
      const g = buildCharacter(c.pose(F), c.style, env);
      const jt = g.userData.joints as Joints | undefined;
      if (jt && c.id === "raju") {
        const h = makeHammer(e.keyDir);
        h.position.copy(jt.handR);
        h.rotation.x = 0.65;
        h.rotation.z = -0.25;
        g.add(h);
      }
      if (jt && c.id === "seth" && F >= EMI_CHIME_FRAME - 25 && F <= EMI_CHIME_FRAME + 100) {
        const phone = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.26, 0.03),
          new THREE.MeshBasicMaterial({ color: "#38BDF8" })
        );
        phone.position.copy(jt.handR);
        phone.rotation.x = -0.4;
        g.add(phone);
      }
      if (jt && c.id === "mistri") {
        const d = makeDiary(e.keyDir);
        d.position.copy(jt.handL);
        d.rotation.x = -0.45;
        g.add(d);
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

const CaptionsAndCTA: React.FC = () => {
  const F = useCurrentFrame();
  const line = DAY11_LINES.find((l) => F >= l.f0 - 2 && F < l.f1 + 10);
  const showCTA = F >= 1890;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {showCTA && (
        <div
          style={{
            position: "absolute",
            top: "68%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "12px 28px",
              borderRadius: 999,
              backgroundColor: "rgba(26, 22, 20, 0.88)",
              border: "2px solid #F59E0B",
              color: "#FFFDF7",
              fontFamily: "Arial, sans-serif",
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 1.8,
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
            }}
          >
            TAG A FACTORY OWNER • FOLLOW FOR MORE
          </div>
        </div>
      )}

      {line && (
        <div
          style={{
            position: "absolute",
            top: "80%",
            left: 60,
            right: 60,
            transform: "translateY(-50%)",
            textAlign: "center",
            fontFamily: "Arial Black, Arial, sans-serif",
            fontSize: 64,
            lineHeight: 1.16,
            fontWeight: 900,
            textShadow: "0 6px 18px rgba(0,0,0,0.85)",
          }}
        >
          {line.words.map((w, i) => {
            const on = F >= w.f0 && F < w.f1 + 2;
            const shown = F >= w.f0;
            return (
              <span
                key={i}
                style={{
                  color: on ? "#F59E0B" : "#FFFDF7",
                  opacity: shown ? 1 : 0.32,
                  WebkitTextStroke: "9px #1A1614",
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
      )}
    </AbsoluteFill>
  );
};

export const Day11Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#87CEEB" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 84, near: 0.05, far: 220 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 76% at 50% 48%, rgba(0,0,0,0) 66%, rgba(16,12,10,0.22) 100%)",
          pointerEvents: "none",
        }}
      />
      <CaptionsAndCTA />
      <Audio src={staticFile("audio/day11_master.wav")} />
    </AbsoluteFill>
  );
};
