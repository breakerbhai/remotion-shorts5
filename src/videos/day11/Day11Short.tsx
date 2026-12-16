// Day11Short · MAIN COMPOSITION (72s = 2160 frames @ 30fps, 1080x1920 vertical)
// 12-Scene Storyboard ("The Burden of a Factory Owner"):
//   - Bright Daytime Indian Sofa Factory + Modest Indian Home Kitchen (Scene 06)
//   - 45 subtle translucent upper-beam sun-dust motes (y > 2.3m)
//   - Raju Narrator Lip-Sync + Off-Screen Bottom-Left Corner Cameo
//   - Synced Word Captions (y: 80%) + CTA badge (1890–2159 fading cleanly at 72.0s)
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { drawFace, inkMat, paintMat } from "../../kit/character/paint";
import { talk } from "../../kit/character/motion";
import type { Face, Joints } from "../../kit/character/skeleton";
import {
  createBillTexture,
  createEmiPhoneTexture,
  createRegisterTexture,
  mountDay11World,
} from "./world";
import { activeCastForFrame, periodicBlink } from "./acting";
import { RAJU } from "./cast";
import {
  CUT_S02,
  CUT_S04,
  CUT_S05,
  CUT_S07,
  CUT_S08,
  CUT_S09,
  CUT_S10,
  CUT_S11,
  CUT_S12,
  D_SCALE,
  FPS,
  FRAMES,
  HEIGHT,
  RAJU_WORDS,
  WIDTH,
  day11Cam,
  isKitchenFrame,
} from "./layout";
import { DAY11_LINES } from "./words";

export const DAY11_FRAMES = FRAMES;
export const DAY11_FPS = FPS;

// ---------- 45 Subtle Translucent Upper-Beam Sun-Dust Motes (y > 2.3m, circular soft glow) ----------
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
  dust.points.visible = !isKitchenFrame(F);
  if (!dust.points.visible) return;
  const t = F / FPS;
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

function makeSandBlock(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const wood = paintMat({ color: "#9E6B3B", shade: [0.75, 0.62, 0.65], light });
  const pad = paintMat({ color: "#334155", shade: [0.6, 0.6, 0.65], light });
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), wood);
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 0.15), pad);
  paper.position.y = -0.05;
  g.add(block, paper);
  return g;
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

function makeSaw(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const wood = paintMat({ color: "#7C4A2D", shade: [0.7, 0.58, 0.62], light });
  const steel = paintMat({ color: "#CBD5E1", shade: [0.7, 0.75, 0.85], bright: 0.12, light });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.14), wood);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.64), steel);
  blade.position.z = 0.34;
  g.add(handle, blade);
  return g;
}

function makeLadle(light: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const steel = paintMat({ color: "#CBD5E1", shade: [0.65, 0.7, 0.8], bright: 0.12, light });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.52, 8), steel);
  handle.position.y = 0.22;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel);
  cup.position.y = -0.02;
  g.add(handle, cup);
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

  const billTex = useMemo(() => createBillTexture(), []);
  const orderTex = useMemo(() => createRegisterTexture("ORDER REGISTER", true), []);
  const emiTex = useMemo(() => createEmiPhoneTexture(), []);

  useEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    return () => {
      scene.remove(dust.points);
      dust.points.geometry.dispose();
      (dust.points.material as THREE.Material).dispose();
      dust.map.dispose();
      billTex.dispose();
      orderTex.dispose();
      emiTex.dispose();
      W.dispose();
    };
  }, [gl, W, dust, scene, billTex, orderTex, emiTex]);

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
    const trash: { dispose: () => void }[] = [];
    const cast = activeCastForFrame(F);

    for (const c of cast) {
      const g = buildCharacter(c.pose(F), c.style, env);
      const jt = g.userData.joints as Joints | undefined;

      if (jt && c.id === "raju") {
        if (F >= CUT_S10 && F < CUT_S11) {
          const h = makeHammer(e.keyDir);
          h.position.copy(jt.handR);
          h.rotation.x = 0.6;
          h.rotation.z = -0.2;
          g.add(h);
        } else {
          const block = makeSandBlock(e.keyDir);
          block.position.copy(jt.handR);
          block.rotation.y = 0.3;
          g.add(block);
        }
      }

      if (jt && c.id === "bg1") {
        const saw = makeSaw(e.keyDir);
        saw.position.copy(jt.handR);
        saw.rotation.x = 0.12;
        g.add(saw);
      }

      if (jt && c.id === "bg2") {
        const h = makeHammer(e.keyDir);
        h.position.copy(jt.handR);
        h.rotation.x = 0.55;
        g.add(h);
      }

      if (jt && c.id === "mother") {
        const ladle = makeLadle(e.keyDir);
        ladle.position.copy(jt.handR);
        ladle.rotation.x = 0.7;
        g.add(ladle);
      }

      // Scene 04 (450–599): Seth Ji checks almost empty Order Register beside unsold sofas
      if (jt && c.id === "seth" && F >= CUT_S04 && F < CUT_S05) {
        const geo = new THREE.BoxGeometry(0.54, 0.38, 0.04);
        const mat = new THREE.MeshBasicMaterial({ map: orderTex });
        const reg = new THREE.Mesh(geo, mat);
        reg.position.copy(jt.handL).lerp(jt.handR, 0.5);
        reg.lookAt(camD.x, reg.position.y + 0.4, camD.z);
        g.add(reg);
        trash.push(geo, mat);
      }

      // Scene 07 (900–1049): Seth Ji holds open large red-stamped Electricity Bill
      if (jt && c.id === "seth" && F >= CUT_S07 && F < CUT_S08) {
        const geo = new THREE.PlaneGeometry(0.56, 0.68);
        const mat = new THREE.MeshBasicMaterial({ map: billTex, side: THREE.DoubleSide });
        const bill = new THREE.Mesh(geo, mat);
        bill.position.copy(jt.handL).lerp(jt.handR, 0.5);
        bill.lookAt(camD.x, bill.position.y + 0.1, camD.z);
        g.add(bill);
        trash.push(geo, mat);
      }

      // Scene 08 (1050–1169): Close-up of Seth Ji's hand holding smartphone w/ LOAN EMI PAYMENT REMINDER
      if (jt && c.id === "seth" && F >= CUT_S08 && F < CUT_S09) {
        const bodyGeo = new THREE.BoxGeometry(0.24, 0.42, 0.04);
        const bodyMat = new THREE.MeshBasicMaterial({ color: "#111827" });
        const scrGeo = new THREE.PlaneGeometry(0.21, 0.37);
        const scrMat = new THREE.MeshBasicMaterial({ map: emiTex });
        const phone = new THREE.Group();
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        const scr = new THREE.Mesh(scrGeo, scrMat);
        scr.position.z = 0.022;
        phone.add(body, scr);
        phone.position.copy(jt.handR);
        phone.lookAt(camD.x, phone.position.y, camD.z);
        g.add(phone);
        trash.push(bodyGeo, bodyMat, scrGeo, scrMat);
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

/** Compact bottom-left Narrator Cameo showing Raju lip-syncing whenever he is off-screen */
const RajuNarratorCameo: React.FC<{ frame: number }> = ({ frame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rajuOffScreen =
    frame < CUT_S02 ||
    (frame >= CUT_S04 && frame < CUT_S10) ||
    (frame >= CUT_S11 && frame < CUT_S12);

  useLayoutEffect(() => {
    if (!rajuOffScreen || !canvasRef.current) return;
    const cvs = canvasRef.current;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const W = cvs.width;
    const H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    // Warm workshop vignette background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#334155");
    bg.addColorStop(1, "#1E293B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Brown work shirt shoulders
    ctx.fillStyle = "#7C4A2D";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 1.02, W * 0.42, H * 0.3, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Head circle + #111111 ink outline
    const hx = W * 0.5;
    const hy = H * 0.48;
    const hr = W * 0.3;
    ctx.fillStyle = RAJU.style.skin;
    ctx.beginPath();
    ctx.ellipse(hx, hy, hr, hr * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Short dark hair cap matching Raju
    ctx.fillStyle = "#1B171E";
    ctx.beginPath();
    ctx.arc(hx, hy - hr * 0.14, hr * 1.04, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(hx + hr * 0.85, hy - hr * 0.38);
    ctx.quadraticCurveTo(hx + hr * 0.25, hy - hr * 0.56, hx - hr * 0.15, hy - hr * 0.34);
    ctx.quadraticCurveTo(hx - hr * 0.55, hy - hr * 0.54, hx - hr * 0.9, hy - hr * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Live lip-synced face via kit drawFace()
    const blink = periodicBlink(frame, 105, 19);
    const tState = talk(frame, RAJU_WORDS);
    const face: Face = {
      eyes: "moon",
      lid: 1.0,
      blink,
      brows: { ang: 0.14, height: 0.026 },
      mouth: tState.talking ? "talk" : "line",
      talk: tState.talking ? tState.mouth : undefined,
    };
    const faceCvs = drawFace(face, 0.03, 0.0, 0.96, RAJU.style.skin);
    ctx.drawImage(faceCvs, hx - hr * 1.05, hy - hr * 1.05, hr * 2.1, hr * 2.1);
  }, [frame, rajuOffScreen]);

  if (!rajuOffScreen) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        bottom: "25%",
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

const CaptionsAndCTA: React.FC = () => {
  const F = useCurrentFrame();
  const line = DAY11_LINES.find((l) => F >= l.f0 - 2 && F < l.f1 + 10);
  const showCTA = F >= 1890;
  // Fade CTA badge cleanly to 0 at 72.0s (frame 2159)
  const ctaOpacity = showCTA
    ? Math.min(1, (F - 1890) / 12) * Math.min(1, Math.max(0, (FRAMES - 1 - F) / 24))
    : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <RajuNarratorCameo frame={F} />

      {showCTA && ctaOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: "68%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: ctaOpacity,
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
