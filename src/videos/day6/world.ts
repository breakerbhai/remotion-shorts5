// Day 6 3D World orchestrator: sky shader, fog, sun + golden-hour lighting, 3D Workshop + Street dioramas,
// and the pooled 2D cutout cartoon cast (Protagonist, Seth, Partner Mistri, Dost) + 2D FX on NOINK layer.
import * as THREE from "three";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import {
  Pen, bodyFront, bodySide, PROTAG, SETH, PARTNER, DOST, Outfit, Expr, FrontOpts, SideOpts,
  fxBurst, fxSteam, fxSparkle, fxContact, fxShadow,
} from "./toon";
import { buildWorkshop, buildStreetScene, WorkshopHandles, StreetHandles } from "./props3d";
import { FPS, SHOTS, ShotDef, V3, camAt, clockHoursAt, clamp01, smooth, totoXAt } from "./story";
import { cloudHD, ctex } from "./paint";
import voEnvRaw from "./vo_env.json";
const voEnv = voEnvRaw as number[];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return { cv, tex, w, h };
};

class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const SU = 0.00216;
const BODY_GEO = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD_GEO = new THREE.PlaneGeometry(1, 1);

class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY_GEO, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD_GEO, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
    }
  }
}

const q = (v: number, n = 60) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tier = (d: number): [number, number, number] =>
  d < 3.5 ? [1200, 2000, 2.0] : d < 7.5 ? [720, 1200, 1.2] : [480, 800, 0.8];

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-45 * hh(i, 9));
  for (let n = 0; s <= f && n < 500; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(25 + 60 * hh(i * 31 + n, 13));
  }
  return 0;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const haloTex = () => ctex("sunHalo", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,220,160,0.85)"); gr.addColorStop(0.45, "rgba(255,180,120,0.3)"); gr.addColorStop(1, "rgba(255,180,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);

type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; w: number; h: number; k: number };
type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.22, 0.22, 0.34], golden: [0.24, 0.2, 0.33] };
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number]) => "#" + c.map((v) => Math.round(255 * toSrgb(v)).toString(16).padStart(2, "0")).join("");

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private ws: WorkshopHandles;
  private st: StreetHandles;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 36, 18), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(5.5, 4.0, 2.2), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(512, 512); // lightweight shadow map for fast stable mobile Vulkan render
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25, d = 380 + (i % 3) * 45;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      const w = 95 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 85 + (i % 3) * 26, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    this.ws = buildWorkshop();
    this.st = buildStreetScene();
    R.add(this.ws.group, this.st.group);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const c = camAt(id, Math.floor((s.a + s.b) / 2));
    let fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2];
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = SHOTS[id - 1] ?? SHOTS[0], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    // lighting
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.4 + 6, 10, 45);
    this.sun.position.copy(focus).addScaledVector(sunDir, 80); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 200; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    // sky + fog + clouds
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;

    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 700);
      this.sunDisc.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(2.0)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(20)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.2);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    // ---- environment visibility & dynamic props ----
    const isStreet = s.env === "street";
    this.ws.group.visible = !isStreet;
    this.st.group.visible = isStreet;

    const places: Place[] = [];
    const fxs: FxPlace[] = [];
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => {
      const sx = sunDir.dot(right) * (mirror ? -1 : 1), sy = -sunDir.y;
      return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
    };

    const addChar = (key: string, o: Outfit, idSeed: number, x: number, y: number, z: number, side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, scale = 1) => {
      const d = cam.position.distanceTo(V(x, y + 1.2, z)) / scale;
      const [w, h, k] = tier(d);
      const l2 = light2D(side && mirror);
      const f2: FrontOpts = { ...fo, light: l2, seed: idSeed };
      const s2: SideOpts = { ...so, light: l2, seed: idSeed };
      const pKey = `${key}|${side ? "S" : "F"}|${JSON.stringify(side ? s2 : f2, (_k, v) => (typeof v === "number" ? q(v) : v))}`;
      places.push({
        key: pKey, x, y, z, scale, mirror: side && mirror, w, h, k,
        draw: (p) => (side ? bodySide(p, o, s2) : bodyFront(p, o, f2)),
      });
      const cc = hexOf(CONTACT[s.light]);
      fxs.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.016, z, w: 0.65 * scale, h: 0.45 * scale, flat: true, rot: 0 });
      if (s.light === "day") {
        const sc = hexOf([0.46, 0.48, 0.64]);
        fxs.push({ key: `blob|shadow|${sc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, sc), x: x - sunDir.x * 0.45, y: y + 0.012, z: z - sunDir.z * 0.45, w: 0.68 * scale, h: 1.25 * scale, flat: true, rot: Math.atan2(sunDir.x, sunDir.z) });
      }
    };

    if (!isStreet) {
      // Clock hands
      const hrs = clockHoursAt(f);
      this.ws.clockHour.rotation.z = -((hrs % 12) / 12) * Math.PI * 2;
      this.ws.clockMin.rotation.z = -((hrs % 1) * Math.PI * 2);

      // Volumetric sunbeams, floating 3D dust motes, & evening hanging bulb
      this.ws.sunbeams.visible = s.light === "day";
      this.ws.sunbeams.position.x = 0.08 * Math.sin(t * 0.6);
      this.ws.dustPoints.visible = true;
      this.ws.dustPoints.position.y = (t * 0.06) % 0.45;
      this.ws.dustPoints.rotation.y = Math.sin(t * 0.25) * 0.06;
      const isEvening = s.light === "golden";
      this.ws.hangingBulb.visible = isEvening;
      this.ws.bulbLight.intensity = isEvening ? 3.2 : 0;

      // Show/hide scene-specific props
      this.ws.scaleGroup.visible = id === 1;
      this.ws.unfinishedSofa.visible = id === 2;
      this.ws.rawFrame.visible = id === 3;
      this.ws.workbench.visible = id === 2 || id === 5 || id === 6 || id === 7;
      this.ws.parathaPlate.visible = id === 5;
      this.ws.janipurSign.visible = id === 6;
      this.ws.packedBag.visible = id === 6 && t < 24.5;
      this.ws.designerSofa.visible = id >= 8;

      const amp = voEnv[f] ?? 0;
      const breath = Math.sin(t * 2.3);

      if (id === 1) {
        // Scene 1 (0.00 -> 5.85s): 3D scale + tense Protagonist + Dost exit
        const wob = 0.03 * Math.sin(t * 2.4);
        const tilt = 0.28 + wob;
        this.ws.scaleBeam.rotation.z = tilt;
        this.ws.scaleLeftPan.rotation.z = -tilt;
        this.ws.scaleRightPan.rotation.z = -tilt;

        const pExpr: Expr = t < 2.0 ? "nervous" : t < 3.6 ? "pained" : "shock";
        addChar("pro", PROTAG, 1, 0.72, 0, 1.25, false, false, {
          mode: "stand", expr: pExpr, look: t > 3.6 ? 1 : -1, blink: lidAt(t, 1), facing: -1,
          headTilt: t > 3.6 ? 4 : -4, mouthOpen: amp, sweat: true, breath,
        }, {});

        const uWalk = smooth((t - 3.0) / 2.5);
        const dx = 2.5 + uWalk * 1.4, dz = -1.0 - uWalk * 3.6;
        addChar("dost", DOST, 4, dx, 0, dz, true, false, {}, {
          mode: uWalk > 0.02 ? "march" : "stand", phase: (t * 1.6) % 1, expr: "neutral", prop: "bagAndMachine", blink: lidAt(t, 4), stride: 0.85,
        });
      } else if (id === 2) {
        // Scene 2 (5.85 -> 14.35s): Active work from frame 140 (Zero Empty Room!) + Seth entry at 10.6s
        const finishU = smooth((t - 8.2) / 2.3);
        this.ws.unfinishedFoam.visible = finishU < 0.7;
        this.ws.unfinishedCover.visible = finishU >= 0.7;
        const sethHere = t >= 10.6;
        const working = !sethHere;
        addChar("pro", PROTAG, 1, -1.15, 0, 0.2, false, false, {
          mode: "stand",
          expr: sethHere ? "nervous" : "pained",
          prop: working ? ["stapler", 0.5 + 0.5 * Math.sin(t * 16)] : null,
          gesture: working ? "work" : undefined,
          gesturePhase: (t * 1.5) % 1,
          look: sethHere ? 1 : 0,
          blink: lidAt(t, 1),
          facing: sethHere ? 1 : -1,
          mouthOpen: sethHere ? 0 : amp * 0.6,
          sweat: sethHere,
          breath,
        }, {});
        // Partner Mistri also actively working beside sofa
        addChar("part", PARTNER, 3, 0.45, 0, -0.35, false, false, {
          mode: "stand", expr: sethHere ? "nervous" : "neutral",
          gesture: working ? "work" : undefined, gesturePhase: (t * 1.3 + 0.4) % 1,
          facing: -1, look: sethHere ? 1 : -1, blink: lidAt(t, 3), breath,
        }, {});

        if (sethHere) {
          const sx = 2.4 - smooth((t - 10.6) / 0.7) * 0.7;
          addChar("seth", SETH, 2, sx, 0, 0.25, false, false, {
            mode: "stand", expr: "angry", pointDir: -1, look: -1, facing: -1,
            blink: lidAt(t, 2), mouthOpen: amp, breath,
          }, {});
        }
      } else if (id === 3) {
        // Scene 3a (14.35 -> 16.85s): Seat Not Ready
        const hit = t >= 15.2;
        addChar("pro", PROTAG, 1, 0.45, 0, -0.05, false, false, {
          mode: "stand", expr: hit ? "shock" : "nervous", look: 1, facing: 1,
          blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {});
        if (t >= 15.2 && t < 15.7) {
          const u = (t - 15.2) / 0.5;
          fxs.push({ key: `burst|${q(u, 24)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 24)), x: 1.9, y: 1.4, z: -0.2, w: 0.58, h: 0.58 });
        }
      } else if (id === 5) {
        // Scene 3c (19.80 -> 22.85s): 11 AM Paratha break - 3 friends seated inside safe margins, animating paratha to mouth
        const chew = (t * 2.2) % 1 < 0.5 ? "eat" : "grin";
        addChar("pro", PROTAG, 1, -0.95, 0.12, 0.05, false, false, {
          mode: "sit", expr: chew, gesture: "eat", gesturePhase: (t * 1.4) % 1, facing: 1, blink: lidAt(t, 1), breath,
        }, {});
        addChar("part", PARTNER, 3, 0.0, 0.12, -0.05, false, false, {
          mode: "sit", expr: "grin", gesture: "eat", gesturePhase: (t * 1.4 + 0.33) % 1, blink: lidAt(t, 3), breath,
        }, {});
        addChar("dost", DOST, 4, 0.95, 0.12, 0.05, false, false, {
          mode: "sit", expr: "smile", gesture: "eat", gesturePhase: (t * 1.4 + 0.66) % 1, facing: -1, blink: lidAt(t, 4), breath,
        }, {});
        const su = (t * 0.85) % 1;
        fxs.push({ key: `steam|${q(su, 24)}`, cw: 256, ch: 256, draw: (p) => fxSteam(p, q(su, 24)), x: -0.2, y: 1.22, z: 0.68, w: 0.45, h: 0.45, soft: true });
      } else if (id === 6) {
        // Scene 4 (22.85 -> 34.30s): Jangipur Twist
        const packed = t >= 24.5;
        const proSpeak = t >= 27.1 && t < 29.5;
        const mono = t >= 30.62;
        addChar("pro", PROTAG, 1, -0.25, 0, 0.2, false, false, {
          mode: "stand",
          expr: mono ? "shock" : proSpeak ? "smirk" : "neutral",
          gesture: proSpeak ? "shrug" : undefined,
          gesturePhase: (t * 1.6) % 1,
          facing: 1, look: 1, blink: lidAt(t, 1),
          mouthOpen: proSpeak ? amp : 0,
          breath,
        }, {});
        addChar("dost", DOST, 4, 2.05, 0, -0.65, false, false, {
          mode: "stand",
          expr: !packed ? "neutral" : !mono ? "speak" : "nervous",
          prop: packed ? "bagAndMachine" : null,
          facing: -1, look: -1, blink: lidAt(t, 4),
          mouthOpen: !proSpeak ? amp : 0,
          breath,
        }, {});
        if (mono) {
          addChar("seth", SETH, 2, 0.95, 0, -1.2, false, false, {
            mode: "stand", expr: "angry", pointDir: 1, facing: 1, blink: 0, mouthOpen: amp,
          }, {});
        }
      } else if (id === 7) {
        // Scene 5 (34.30 -> 39.35s): Mid-Video CTA - friendly open-palm expression & gesture
        addChar("pro", PROTAG, 1, 0.15, 0, 0.2, false, false, {
          mode: "stand", expr: "openPalm", gesture: "openPalm", gesturePhase: (t * 1.2) % 1,
          look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {});
      } else if (id >= 8) {
        // Scene 6-7 (39.35 -> 57.626s): 6 PM Designer Sofa & Outro CTA (deep indigo twilight + warm bulb)
        const isTired = id === 8 && t >= 42.5;
        const proud: Expr = id === 8 ? (t < 42.5 ? "relief" : "tired") : "smile";
        addChar("pro", PROTAG, 1, -1.25, 0, 0.35, false, false, {
          mode: "stand",
          expr: proud,
          gesture: isTired ? "tired" : undefined,
          sweat: id === 8 && t >= 46.0,
          facing: 1, look: id === 9 ? 0 : 1, blink: lidAt(t, 1),
          wave: id === 9 && t > 51.0 ? Math.sin(t * 7) * 0.6 : undefined,
          mouthOpen: amp,
          breath,
        }, {});
        if (id === 8 && t < 46.0) {
          for (let sp = 0; sp < 3; sp++) {
            const u = ((t * 0.9 + sp * 0.33) % 1);
            fxs.push({
              key: `spark|${q(u, 24)}`, cw: 200, ch: 200, draw: (p) => fxSparkle(p, q(u, 24)),
              x: -0.75 + sp * 0.75, y: 1.1 + 0.15 * Math.sin(t * 3 + sp), z: -0.1, w: 0.32, h: 0.32,
            });
          }
        }
      }
    } else {
      // Shot 4 (id=4, 16.85 -> 19.80s): Street Toto Ride with articulated driving hands + full-body driver
      const tx = totoXAt(f);
      const bob = 0.025 * Math.sin(t * 24);
      this.st.toto.position.set(tx, bob, 1.2);
      for (const w of this.st.wheels) w.rotation.y -= 0.48;
      addChar("pro", PROTAG, 1, tx + 0.18, 0.36 + bob, 1.2, false, false, {
        mode: "sit", expr: "grin", gesture: "drive", facing: 1, look: 1,
        blink: lidAt(t, 1), mouthOpen: voEnv[f] ?? 0,
      }, {}, 0.9);
    }

    // Bind actors + fx via Pool
    while (this.actors.length < places.length) this.actors.push(new Actor(this.root));
    while (this.fxs.length < fxs.length) this.fxs.push(new Fx(this.root));
    places.forEach((p, i) => { this.actors[i].r = this.pool.req(p.key, p.w, p.h, p.k, p.draw); });
    fxs.forEach((fx, i) => { this.fxs[i].r = this.pool.req(fx.key, fx.cw, fx.ch, 1, fx.draw); });
    this.pool.flush();

    this.actors.forEach((a, i) => {
      if (i >= places.length) { a.mesh.visible = false; return; }
      const p = places[i], sc = p.scale ?? 1;
      a.bind();
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.set(p.mirror ? -sc : sc, sc, 1);
      a.mesh.castShadow = L.actorShadow;
    });

    this.fxs.forEach((x, i) => {
      if (i >= fxs.length) { x.mesh.visible = false; return; }
      const fx = fxs[i];
      x.bind();
      x.use(!!fx.soft);
      x.mesh.visible = true;
      x.mesh.position.set(fx.x, fx.y, fx.z);
      if (fx.flat) x.mesh.rotation.set(-Math.PI / 2, 0, fx.rot ?? 0);
      else { x.mesh.quaternion.copy(cam.quaternion); if (fx.rot) x.mesh.rotateZ(fx.rot); }
      x.mesh.scale.set(fx.w, fx.h, 1);
    });

    return focus;
  }
}
