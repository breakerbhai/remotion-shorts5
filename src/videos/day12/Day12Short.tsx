// Day12Short · MAIN COMPOSITION (100.0s = 3000 frames @ 30fps, 1080x1920 vertical)
// 12-Scene Cinematic Storyboard:
//   - Reuses exact Day 9/10/11 Sofa Factory (power-cut morning) + Modest Indian Home + Rural Road & Marigold Wedding Feast
//   - Active Raju Narrator Lip-Sync + Bottom-Left RAJU • NARRATOR Cameo on off-screen beats (Scenes 01, 05, 09, 10, 12b)
//   - NO burned-in subtitles or watermarks
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { drawFace, inkMat, paintMat } from "../../kit/character/paint";
import { talk } from "../../kit/character/motion";
import type { Face, Joints } from "../../kit/character/skeleton";
import { mountDay12World } from "./world";
import { activeCastForFrame, periodicBlink } from "./acting";
import { RAJU_FACTORY } from "./cast";
import {
  CUT_S01_RAJU,
  CUT_S04,
  CUT_S05,
  CUT_S05_BACK,
  CUT_S05_IMAG,
  CUT_S06,
  CUT_S07,
  CUT_S08,
  CUT_S09,
  CUT_S09_CLOCK,
  CUT_S10,
  CUT_S10_READY,
  CUT_S11,
  CUT_S11_RIDE,
  CUT_S12_CAM,
  CUT_S12_FLASH,
  D_SCALE,
  HEIGHT,
  RAJU_WORDS,
  WIDTH,
  day12Cam,
  locationAt,
} from "./layout";

export const DAY12_FRAMES = 3000;
export const DAY12_FPS = 30;

function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeSoftCircleTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255,248,225,1)");
  g.addColorStop(0.45, "rgba(255,246,214,0.55)");
  g.addColorStop(1, "rgba(255,246,214,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createUpperSunDust() {
  const count = 45;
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
  const map = makeSoftCircleTexture();
  const mat = new THREE.PointsMaterial({
    map,
    color: "#FFF7DF",
    size: 0.035,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, seeds, count, map };
}

function updateUpperSunDust(dust: ReturnType<typeof createUpperSunDust>, F: number) {
  dust.points.visible = locationAt(F) === "factory";
  if (!dust.points.visible) return;
  const t = F / DAY12_FPS;
  const attr = dust.points.geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  for (let i = 0; i < dust.count; i++) {
    const a = dust.seeds[i * 4 + 0];
    const b = dust.seeds[i * 4 + 1];
    const c = dust.seeds[i * 4 + 2];
    const d = dust.seeds[i * 4 + 3];
    arr[i * 3 + 0] = -4.8 + a * 11.4 + 0.12 * Math.sin(t * 0.4 + d * 6.28);
    arr[i * 3 + 1] = 2.38 + ((c * 2.1 + t * 0.045) % 2.1);
    arr[i * 3 + 2] = -4.6 + b * 7.4 + 0.1 * Math.cos(t * 0.35 + d * 6.28);
  }
  attr.needsUpdate = true;
}

function makeHammer(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const wood = paintMat({ color: "#8B5A2B", shade: [0.7, 0.58, 0.62], light });
  const steel = paintMat({ color: "#64748B", shade: [0.6, 0.65, 0.75], bright: 0.08, light });
  const ink = inkMat("#111111", THREE.BackSide);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.5, 8), wood);
  handle.position.y = 0.21;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), steel);
  head.position.y = 0.46;
  const headInk = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.13, 0.13), ink);
  headInk.position.copy(head.position);
  g.add(handle, headInk, head);
  return g;
}

function createWatchTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFFBEB";
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 8;
  ctx.stroke();
  // 3:30 hands
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(96, 68); // hour hand near 3:30
  ctx.stroke();
  ctx.strokeStyle = "#DC2626";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(64, 108); // minute hand at 6 (30 mins)
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createCashTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#15803D";
  ctx.fillRect(0, 0, 128, 64);
  ctx.strokeStyle = "#DCFCE7";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 56);
  ctx.fillStyle = "#FEF08A";
  ctx.font = "900 24px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("₹ 500", 64, 40);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SceneInner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountDay12World(scene, gl), [scene, gl]);
  const dust = useMemo(() => {
    const d = createUpperSunDust();
    scene.add(d.points);
    return d;
  }, [scene]);
  const watchTex = useMemo(() => createWatchTexture(), []);
  const cashTex = useMemo(() => createCashTexture(), []);

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    return () => {
      scene.remove(dust.points);
      dust.points.geometry.dispose();
      (dust.points.material as THREE.Material).dispose();
      dust.map.dispose();
      watchTex.dispose();
      cashTex.dispose();
      W.dispose();
    };
  }, [gl, W, dust, scene, watchTex, cashTex]);

  const s = day12Cam(F);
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
    const trash: { dispose: () => void }[] = [];
    const cast = activeCastForFrame(F);

    for (const c of cast) {
      const g = buildCharacter(c.pose(F), c.style, env);
      const jt = g.userData.joints as Joints | undefined;

      // Wristwatch prop on Raju's left wrist in Scenes 04 & 08
      if (jt && c.id === "raju" && ((F >= CUT_S04 && F < CUT_S05) || (F >= CUT_S08 && F < CUT_S09))) {
        const wGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16);
        const wMat = new THREE.MeshBasicMaterial({ map: watchTex });
        const watch = new THREE.Mesh(wGeo, wMat);
        watch.position.copy(jt.handL);
        watch.lookAt(camD.x, watch.position.y, camD.z);
        watch.rotateX(Math.PI / 2);
        g.add(watch);
        trash.push(wGeo, wMat);
      }

      // Cash notes in Raju's hand during Scene 05b warm-amber imagination beat
      if (jt && c.id === "raju" && F >= CUT_S05_IMAG && F < CUT_S05_BACK) {
        const nGeo = new THREE.BoxGeometry(0.32, 0.16, 0.02);
        const nMat = new THREE.MeshBasicMaterial({ map: cashTex });
        const cash = new THREE.Mesh(nGeo, nMat);
        cash.position.copy(jt.handR);
        cash.lookAt(camD.x, cash.position.y, camD.z);
        g.add(cash);
        trash.push(nGeo, nMat);
      }

      // Carpenter hammer/tool in Raju's hand during Scene 06 & Scene 09a with active strike arc
      if (jt && c.id === "raju" && ((F >= CUT_S06 && F < CUT_S07) || (F >= CUT_S09 && F < CUT_S09_CLOCK))) {
        const h = makeHammer(e.keyDir);
        const phase = F < CUT_S07 ? (F - CUT_S06) * 0.32 : (F - CUT_S09) * 0.46;
        const strike = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.6);
        h.position.copy(jt.handR);
        h.rotation.x = 0.25 + 1.05 * strike;
        g.add(h);
      }

      // Small soft towel in Raju's hands during Scene 10b drying hair/face
      if (jt && c.id === "raju" && F >= CUT_S10_READY && F < CUT_S10_READY + 38) {
        const tGeo = new THREE.BoxGeometry(0.32, 0.18, 0.08);
        const tMat = new THREE.MeshBasicMaterial({ color: "#FAF5EC" });
        const towel = new THREE.Mesh(tGeo, tMat);
        towel.position.copy(jt.handL).lerp(jt.handR, 0.5);
        towel.lookAt(camD.x, towel.position.y, camD.z);
        g.add(towel);
        trash.push(tGeo, tMat);
      }

      // Bike keys in Mistri's hand during Scene 11a
      if (jt && c.id === "mistri" && F >= CUT_S11 && F < CUT_S11_RIDE) {
        const kGeo = new THREE.TorusGeometry(0.08, 0.018, 8, 16);
        const kMat = new THREE.MeshBasicMaterial({ color: "#E2E8F0" });
        const keys = new THREE.Mesh(kGeo, kMat);
        keys.position.copy(jt.handR);
        g.add(keys);
        trash.push(kGeo, kMat);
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
      for (const t of trash) t.dispose();
    };
  });

  return null;
};

/** Compact bottom-left RAJU • NARRATOR cameo badge during off-screen scenes (01, 05, 09, 10, 12b) */
const RajuNarratorCameo: React.FC<{ frame: number }> = ({ frame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const showCameo =
    frame < CUT_S01_RAJU ||
    (frame >= CUT_S05 && frame < CUT_S05_IMAG) ||
    (frame >= CUT_S09_CLOCK && frame < CUT_S10) ||
    (frame >= CUT_S10 && frame < CUT_S10_READY) ||
    (frame >= CUT_S12_FLASH && frame < CUT_S12_CAM);

  useLayoutEffect(() => {
    if (!showCameo || !canvasRef.current) return;
    const cvs = canvasRef.current;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const W = cvs.width;
    const H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#334155");
    bg.addColorStop(1, "#1E293B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Red-and-black checkered shirt shoulders
    ctx.fillStyle = "#C8232C";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 1.02, W * 0.42, H * 0.3, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#18181C";
    for (let cx = W * 0.16; cx < W * 0.84; cx += 22) {
      ctx.fillRect(cx, H * 0.72, 7, H * 0.3);
    }
    ctx.stroke();

    // Head + #111111 ink outline
    const hx = W * 0.5;
    const hy = H * 0.48;
    const hr = W * 0.3;
    ctx.fillStyle = RAJU_FACTORY.style.skin;
    ctx.beginPath();
    ctx.ellipse(hx, hy, hr, hr * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Short dark hair matching Raju
    ctx.fillStyle = "#17141A";
    ctx.beginPath();
    ctx.arc(hx, hy - hr * 0.14, hr * 1.04, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(hx + hr * 0.85, hy - hr * 0.38);
    ctx.quadraticCurveTo(hx + hr * 0.25, hy - hr * 0.56, hx - hr * 0.15, hy - hr * 0.34);
    ctx.quadraticCurveTo(hx - hr * 0.55, hy - hr * 0.54, hx - hr * 0.9, hy - hr * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const blink = periodicBlink(frame, 105, 19);
    const tState = talk(frame, RAJU_WORDS);
    const face: Face = {
      eyes: "O",
      lid: 1.0,
      blink,
      brows: { ang: 0.14, height: 0.028 },
      mouth: tState.talking ? "talk" : "line",
      talk: tState.talking ? tState.mouth : undefined,
    };
    const faceCvs = drawFace(face, 0.03, 0.0, 0.96, RAJU_FACTORY.style.skin);
    ctx.drawImage(faceCvs, hx - hr * 1.05, hy - hr * 1.05, hr * 2.1, hr * 2.1);
  }, [frame, showCameo]);

  if (!showCameo) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        bottom: "12%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 156,
          height: 156,
          borderRadius: 24,
          overflow: "hidden",
          border: "3px solid #F59E0B",
          boxShadow: "0 10px 26px rgba(0,0,0,0.55)",
          backgroundColor: "#1E293B",
        }}
      >
        <canvas ref={canvasRef} width={156} height={156} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div
        style={{
          marginTop: 6,
          padding: "3px 10px",
          borderRadius: 999,
          backgroundColor: "rgba(17, 17, 17, 0.88)",
          border: "1px solid #F59E0B",
          color: "#FFFDF7",
          fontFamily: "Arial, sans-serif",
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 1.1,
        }}
      >
        RAJU • NARRATOR
      </div>
    </div>
  );
};

const SceneMoodLayer: React.FC = () => {
  const F = useCurrentFrame();
  const inImag = F >= CUT_S05_IMAG && F < CUT_S05_BACK;
  const inFlash = F >= CUT_S12_FLASH && F < CUT_S12_CAM;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {inImag && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, rgba(251,191,36,0.16), rgba(180,83,9,0.28))",
          }}
        />
      )}
      {inFlash && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.04), rgba(15,23,42,0.42))",
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 76% at 50% 48%, rgba(0,0,0,0) 66%, rgba(16,12,10,0.22) 100%)",
        }}
      />
      <RajuNarratorCameo frame={F} />
    </AbsoluteFill>
  );
};

export const Day12Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#6B8CAE" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 84, near: 0.05, far: 220 }}
      >
        <SceneInner />
      </ThreeCanvas>
      <SceneMoodLayer />
      <Audio src={staticFile("audio/day12_master.wav")} />
    </AbsoluteFill>
  );
};
