// Day11Short · MAIN COMPOSITION (72s = 2160 frames @ 30fps, 1080x1920 vertical)
// Synced to custom voiceover (public/audio/day11_master.wav), 22 characters (2 leads + 20 karigars),
// 4 GPU particle systems, continuous character-tracking camera, and 1-3 word highlighted captions.
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { inkMat, paintMat } from "../../kit/character/paint";
import type { Joints } from "../../kit/character/skeleton";
import { mountDay11World } from "./world";
import { KARIGAR_CAST } from "./cast";
import { LEAD_POSES, karigarPose } from "./acting";
import {
  D_SCALE,
  EMI_CHIME_FRAME,
  FPS,
  FRAMES,
  HEIGHT,
  KARIGARS,
  WIDTH,
  day11Cam,
} from "./layout";
import { DAY11_LINES } from "./words";

export const DAY11_FRAMES = FRAMES;
export const DAY11_FPS = FPS;

// ---------- 4 Deterministic GPU Particle Systems (Points) ----------
interface ParticleLayer {
  points: THREE.Points;
  seeds: Float32Array;
  count: number;
  kind: "dust" | "sawdust" | "lint" | "firefly";
}

function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createParticleSystems(): ParticleLayer[] {
  const specs: { count: number; color: string; size: number; opacity: number; kind: ParticleLayer["kind"] }[] = [
    { count: 120, color: "#FFD580", size: 0.045, opacity: 0.72, kind: "dust" },
    { count: 60, color: "#D4A359", size: 0.04, opacity: 0.85, kind: "sawdust" },
    { count: 40, color: "#F5EDE0", size: 0.032, opacity: 0.65, kind: "lint" },
    { count: 30, color: "#A3E635", size: 0.055, opacity: 0.85, kind: "firefly" },
  ];

  return specs.map((sp, sIdx) => {
    const pos = new Float32Array(sp.count * 3);
    const seeds = new Float32Array(sp.count * 4);
    for (let i = 0; i < sp.count; i++) {
      seeds[i * 4 + 0] = seeded(i, sIdx * 10 + 1);
      seeds[i * 4 + 1] = seeded(i, sIdx * 10 + 2);
      seeds[i * 4 + 2] = seeded(i, sIdx * 10 + 3);
      seeds[i * 4 + 3] = seeded(i, sIdx * 10 + 4);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: sp.color,
      size: sp.size,
      transparent: true,
      opacity: sp.opacity,
      depthWrite: false,
      blending: sp.kind === "lint" ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    return { points, seeds, count: sp.count, kind: sp.kind };
  });
}

function updateParticleSystems(layers: ParticleLayer[], F: number) {
  const t = F / FPS;
  for (const layer of layers) {
    const attr = layer.points.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < layer.count; i++) {
      const a = layer.seeds[i * 4 + 0];
      const b = layer.seeds[i * 4 + 1];
      const c = layer.seeds[i * 4 + 2];
      const d = layer.seeds[i * 4 + 3];

      if (layer.kind === "dust") {
        // 120 golden dust motes in desk lamp & volumetric shutter light shafts
        const inCabin = i < 45;
        const cx = inCabin ? 4.4 + a * 2.4 : 3.2 + a * 4.2;
        const cz = inCabin ? -5.2 + b * 2.2 : -2.1 + b * 4.6;
        arr[i * 3 + 0] = cx + 0.18 * Math.sin(t * 0.45 + d * 6.28);
        arr[i * 3 + 1] = 0.6 + ((c * 2.8 + t * 0.08) % 2.8);
        arr[i * 3 + 2] = cz + 0.16 * Math.cos(t * 0.38 + d * 6.28);
      } else if (layer.kind === "sawdust") {
        // 60 wood shavings kicking up around Raju & Zone 1 carpentry benches
        const bx = i < 20 ? -2.35 : i < 40 ? -5.8 : -4.1;
        const bz = i < 20 ? 1.52 : i % 2 === 0 ? 2.05 : 0.05;
        const phase = (t * 0.85 + d) % 1;
        arr[i * 3 + 0] = bx + (a - 0.5) * 0.95;
        arr[i * 3 + 1] = 0.72 + Math.sin(phase * Math.PI) * (0.35 + 0.3 * c);
        arr[i * 3 + 2] = bz + (b - 0.5) * 0.75;
      } else if (layer.kind === "lint") {
        // 40 fine foam & fabric fibers near upholstery tables
        arr[i * 3 + 0] = -4.5 + a * 6.4 + 0.12 * Math.sin(t * 0.6 + d * 6.28);
        arr[i * 3 + 1] = 0.8 + ((c * 1.6 + t * 0.05) % 1.6);
        arr[i * 3 + 2] = -4.6 + b * 3.1;
      } else {
        // 30 evening fireflies & breeze motes around outdoor Neem tree (x = 10.2, z = -0.65)
        arr[i * 3 + 0] = 8.4 + a * 3.8 + 0.32 * Math.sin(t * 0.7 + d * 6.28);
        arr[i * 3 + 1] = 0.7 + c * 2.8 + 0.22 * Math.sin(t * 1.3 + b * 6.28);
        arr[i * 3 + 2] = -2.4 + b * 3.8 + 0.28 * Math.cos(t * 0.65 + a * 6.28);
      }
    }
    attr.needsUpdate = true;
  }
}

/** Small hand props in D units */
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
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.05), cover);
  g.add(book);
  return g;
}

const SceneInner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountDay11World(scene, gl), [scene, gl]);
  const particles = useMemo(() => {
    const layers = createParticleSystems();
    layers.forEach((l) => scene.add(l.points));
    return layers;
  }, [scene]);

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    return () => {
      particles.forEach((l) => {
        scene.remove(l.points);
        l.points.geometry.dispose();
        (l.points.material as THREE.Material).dispose();
      });
      W.dispose();
    };
  }, [gl, W, particles, scene]);

  // 1) Place continuous tracking camera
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

  // 2) Update world, Neem tree sway, 2-man lifted frame, and 4 GPU particle systems
  const e = W.update(F, cam);
  updateParticleSystems(particles, F);

  // 3) Build 2 Leads + 20 Active Karigars in W.chars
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

    // 2 Leads (Raju + Seth Ji)
    for (const c of LEAD_POSES) {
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
      W.siteLight(g, e.site);
      W.chars.add(g);
      built.push(g);
    }

    // 20 Active Karigars
    for (let idx = 0; idx < KARIGARS.length; idx++) {
      const k = KARIGARS[idx];
      const sty = KARIGAR_CAST[idx].style;
      const g = buildCharacter(karigarPose(idx, F), sty, env);
      const jt = g.userData.joints as Joints | undefined;
      if (jt && k.task === "diary") {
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

/** Crisp 1-3 word highlighted captions at y: 80% + subtle CTA badge in final 9s (frames 1890..2160) */
const CaptionsAndCTA: React.FC = () => {
  const F = useCurrentFrame();
  const line = DAY11_LINES.find((l) => F >= l.f0 - 2 && F < l.f1 + 10);
  const showCTA = F >= 1890;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {line && (
        <div
          style={{
            position: "absolute",
            top: "79%",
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

      {showCTA && (
        <div
          style={{
            position: "absolute",
            bottom: 120,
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
              backgroundColor: "rgba(26, 22, 20, 0.86)",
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
    </AbsoluteFill>
  );
};

export const Day11Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#1D2A3A" }}>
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
            "radial-gradient(ellipse 84% 74% at 50% 48%, rgba(0,0,0,0) 62%, rgba(16,12,10,0.34) 100%)",
          pointerEvents: "none",
        }}
      />
      <CaptionsAndCTA />
      <Audio src={staticFile("audio/day11_master.wav")} />
    </AbsoluteFill>
  );
};
