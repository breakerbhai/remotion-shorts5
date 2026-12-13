// Day 8 3D World Orchestrator: 2.5D Thick-Outlined Layered Cutouts (1024x1024, alphaTest 0.5, castShadow=true,
// squash-and-stretch spring bounce) inside the Locked Real Workshop + Split Hook + Sunset Kite Ground + School Gate.
import * as THREE from "three";
import { LIGHTS, LOOK, LightMode, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import {
  Pen, bodyFront, bodySide, PROTAG, SETH, DOST, CHILDHOOD_FRIEND, BROTHER,
  Outfit, FrontOpts, SideOpts, fxContact, fxShadow, fxSparkle,
} from "./toon";
import {
  buildRealWorkshop, buildHookSplit, buildKiteGround, buildSchoolGate,
  RealWorkshopHandles, HookSplitHandles, KiteGroundHandles, SchoolGateHandles,
} from "./props3d";
import { FPS, SHOTS, ShotDef, DEFECT_MONO_AT, DEFECT_MONO_END, camAt, clockHoursAt, clamp01, smooth } from "./story";
import { cloudHD, ctex, whatsappPhoneTex } from "./paint";
import { computeSafeCameraPose, smoothTrackCamera } from "../../utils/cameraRig";
import voEnvRaw from "./vo_env.json";

const voEnv = voEnvRaw as number[];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; offX?: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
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
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void, offX = 0) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, offX, draw };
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
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, r.offX ?? 0, 0);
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
const BODY_GEO = (() => {
  const g = new THREE.PlaneGeometry(1000 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();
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
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true; this.mesh.visible = false;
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

const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-40 * hh(i, 9));
  for (let n = 0; s <= f && n < 500; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(52 + 16 * hh(i * 31 + n, 13));
  }
  return 0;
};

const discTex = () => ctex("d8_sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const haloTex = () => ctex("d8_sunHalo", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,220,160,0.85)"); gr.addColorStop(0.45, "rgba(255,180,120,0.3)"); gr.addColorStop(1, "rgba(255,180,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);

type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; sx?: number; sy?: number; rz?: number; mirror?: boolean };
type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };

const CONTACT: Record<LightMode, [number, number, number]> = {
  morning: [0.22, 0.21, 0.30],
  day: [0.22, 0.22, 0.34],
  sunset: [0.24, 0.20, 0.34],
  night: [0.18, 0.16, 0.30],
};
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number]) => "#" + c.map((v) => Math.round(255 * toSrgb(v)).toString(16).padStart(2, "0")).join("");

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 260);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightMode, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];

  private hk: HookSplitHandles;
  private ws: RealWorkshopHandles;
  private kg: KiteGroundHandles;
  private sg: SchoolGateHandles;

  private frameTargetProxy: THREE.Mesh;
  private trackedLookAt = new THREE.Vector3(0, 1.1, 0);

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

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.58);
    this.sun = new THREE.DirectionalLight("#FFF2D6", 2.9);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.rim = new THREE.DirectionalLight("#fff8e8", 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target);

    this.cloudMaps = {
      morning: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.morning.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      sunset: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.sunset.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25, d = 380 + (i % 3) * 45;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      const w = 95 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 85 + (i % 3) * 26, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    this.hk = buildHookSplit();
    this.ws = buildRealWorkshop();
    this.kg = buildKiteGround();
    this.sg = buildSchoolGate();
    R.add(this.hk.group, this.ws.group, this.kg.group, this.sg.group);

    this.frameTargetProxy = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
    this.frameTargetProxy.visible = false;
    R.add(this.frameTargetProxy);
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

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = SHOTS[id - 1] ?? SHOTS[0], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);

    this.frameTargetProxy.position.set(c.look[0], 0.95, c.look[2]);
    this.frameTargetProxy.updateMatrixWorld();
    const safePose = computeSafeCameraPose(this.frameTargetProxy, c.fov, 1.42, 0.14, 0.25);
    const desiredPos = V(...c.pos);
    const desiredLook = V(...c.look);
    if (c.fullBody !== false) {
      const dir = desiredPos.clone().sub(desiredLook);
      const curDist = dir.length();
      if (curDist < safePose.distance * 0.95 && curDist > 0.01) {
        dir.normalize().multiplyScalar(safePose.distance * 0.95);
        desiredPos.copy(desiredLook).add(dir);
      }
    }
    this.trackedLookAt.copy(desiredLook);
    cam.position.copy(desiredPos);
    smoothTrackCamera(cam, this.trackedLookAt, desiredPos, desiredLook, 1.0);
    cam.up.set(0, 1, 0);
    cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.4 + 6, 10, 45);
    this.sun.position.copy(focus).addScaledVector(sunDir, 80); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 200; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    const camFwd = V(0, 0, 0).subVectors(focus, cam.position).normalize();
    this.rim.color.set(L.rimCol); this.rim.intensity = L.rimI;
    this.rim.position.copy(focus).addScaledVector(camFwd, 12).add(V(4.5, 6.0, 0));
    this.rim.target.position.copy(focus);

    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;

    const showSun = s.light === "morning" || s.light === "sunset";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 700);
      this.sunDisc.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(2.2)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(18)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    const hrs = clockHoursAt(f);
    this.ws.clockHour.rotation.z = -((hrs % 12) / 12) * Math.PI * 2;
    this.ws.clockMin.rotation.z = -((hrs % 1) * Math.PI * 2);

    this.hk.group.visible = s.env === "hookSplit";
    this.ws.group.visible = s.env === "workshop";
    this.kg.group.visible = s.env === "kiteGround";
    this.sg.group.visible = s.env === "schoolGate";

    const places: Place[] = [];
    const fxs: FxPlace[] = [];
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => {
      const sx = sunDir.dot(right) * (mirror ? -1 : 1), sy = -sunDir.y;
      return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
    };

    const amp = voEnv[f] ?? 0;
    const breath = Math.sin(t * 2.4);

    const addChar = (
      key: string, o: Outfit, idSeed: number, x: number, y: number, z: number,
      side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, scale = 1, speakBounce = false,
    ) => {
      const l2 = light2D(side && mirror);
      const f2: FrontOpts = { ...fo, light: l2, seed: idSeed };
      const s2: SideOpts = { ...so, light: l2, seed: idSeed };
      const pKey = `${key}|${side ? "S" : "F"}|${JSON.stringify(side ? s2 : f2, (_k, v) => (typeof v === "number" ? q(v) : v))}`;
      const sy = speakBounce ? 1 + 0.042 * amp * Math.sin(f * 0.85) : 1 + 0.012 * breath;
      const sx = 1 / Math.sqrt(sy);
      const rz = speakBounce ? 0.028 * amp * Math.cos(f * 0.65) : 0;
      places.push({
        key: pKey, x, y, z, scale, sx, sy, rz, mirror: side && mirror,
        draw: (p) => (side ? bodySide(p, o, s2) : bodyFront(p, o, f2)),
      });
      const cc = hexOf(CONTACT[s.light]);
      fxs.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.014, z, w: 0.72 * scale, h: 0.46 * scale, flat: true, rot: 0 });
      if (s.light !== "night") {
        const sc = hexOf([0.46, 0.48, 0.64]);
        fxs.push({ key: `blob|shadow|${sc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, sc), x: x - sunDir.x * 0.45, y: y + 0.010, z: z - sunDir.z * 0.45, w: 0.70 * scale, h: 1.25 * scale, flat: true, rot: Math.atan2(sunDir.x, sunDir.z) });
      }
    };

    if (s.env === "hookSplit") {
      // Scene 1: Split Hook (stapler + school bag + AGE: 19 stamp -> fast zoom-in determined eyes)
      this.hk.ageStamp.visible = id === 1;
      this.hk.ageStamp.scale.setScalar(1 + 0.05 * Math.sin(t * 7));
      addChar("pro", PROTAG, 1, 0.0, 0, 0.35, false, false, {
        mode: "stand", expr: id === 2 ? "stern" : "shock", prop: id === 1 ? "staplerAndBag" : null,
        gesture: id === 2 ? "talk" : undefined, gesturePhase: (t * 1.6) % 1,
        facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, true);
    } else if (s.env === "workshop") {
      this.ws.sunbeams.visible = s.light !== "night";
      this.ws.dustPoints.visible = s.light !== "night";
      this.ws.dustPoints.position.y = (t * 0.03) % 0.22;

      // Reset dynamic workshop props
      this.ws.cabinDoor.rotation.y = 0;
      this.ws.phonePop.visible = false;
      this.ws.cashBadge.visible = false;
      this.ws.totoGroup.visible = id === 5;
      this.ws.threeSeater.visible = id !== 8;
      this.ws.twoSeater.visible = id === 8 || id === 9;
      if (this.ws.threeSeaterWrap) this.ws.threeSeaterWrap.visible = id === 6 && t >= 37.5;
      if (this.ws.twoSeaterWrap) this.ws.twoSeaterWrap.visible = (id === 8 && t >= 44.47) || id === 9;
      this.ws.threeSeater.rotation.set(0, 0, 0);
      this.ws.threeSeater.position.set(0.45, 0, -0.75);

      if (id === 3) {
        // 9:00 AM WhatsApp Defect Video
        const isDefect = f >= DEFECT_MONO_AT && f < DEFECT_MONO_END;
        this.ws.phonePop.visible = t >= 9.26;
        this.ws.phonePop.position.set(-0.46, 1.48 + 0.03 * Math.sin(t * 5), 0.48);
        this.ws.phonePop.scale.setScalar(0.86);
        this.ws.phoneScreenMat.map = whatsappPhoneTex(isDefect);
        this.ws.phoneScreenMat.needsUpdate = true;
        addChar("pro", PROTAG, 1, 0.42, 0, 0.35, false, false, {
          mode: "stand", expr: isDefect ? "shock" : "nervous", prop: "phone",
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, sweat: t >= 12.5, breath,
        }, {}, 1, true);
      } else if (id === 4) {
        // 9:45 AM Empty Workshop + Cabin Door opens at 00:26.86 (frame 645)
        const doorOpen = smooth((t - 26.86) / 0.55);
        this.ws.cabinDoor.rotation.y = -doorOpen * 1.45;
        const walkIn = smooth((t - 17.07) / 2.2);
        const px = 1.45 - walkIn * 1.15;
        const shouting = t >= 24.5 && t < 27.2;
        addChar("pro", PROTAG, 1, px, 0, 0.55, false, false, {
          mode: walkIn < 0.95 ? "stroll" : "stand", phase: (t * 1.4) % 1,
          expr: shouting ? "shock" : "nervous",
          gesture: shouting ? "openPalm" : undefined, gesturePhase: (t * 1.8) % 1,
          facing: -1, look: t > 26.8 ? -1 : 0, blink: lidAt(t, 1), mouthOpen: amp, sweat: true, breath,
        }, {}, 1, true);
        if (t >= 26.95) {
          const outU = smooth((t - 27.0) / 0.9);
          addChar("wf", DOST, 4, -1.35 + outU * 0.45, 0, -1.25 + outU * 1.35, false, false, {
            mode: outU < 0.95 ? "stroll" : "stand", phase: (t * 1.5) % 1,
            expr: "speak", pointDir: 1, facing: 1, look: 1, blink: lidAt(t, 4),
            mouthOpen: t >= 27.6 ? amp : 0, breath,
          }, {}, 1, t >= 27.6);
        }
      } else if (id === 5) {
        // 31.10-34.97s: Seth inside cabin window -> Toto e-rickshaw bringing bare wood frame
        if (f < 782) {
          addChar("seth", SETH, 2, -2.35, 0.12, -1.95, false, false, {
            mode: "stand", expr: "stern", pointDir: 1, facing: 1, look: 1, blink: lidAt(t, 2), breath,
          }, {}, 0.95, false);
        } else {
          const rideU = smooth((t - 32.6) / 2.2);
          this.ws.totoGroup.position.set(2.85 - rideU * 0.6, 0, -5.85 + rideU * 0.8);
          addChar("pro", PROTAG, 1, 1.85 - rideU * 0.4, 0, -4.6 + rideU * 0.7, false, false, {
            mode: "stroll", phase: (t * 1.7) % 1, expr: "smile", facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, breath,
          }, {}, 1, true);
          addChar("wf", DOST, 4, 2.95 - rideU * 0.4, 0, -4.7 + rideU * 0.7, false, false, {
            mode: "stroll", phase: (t * 1.7 + 0.3) % 1, expr: "neutral", facing: -1, look: -1, blink: lidAt(t, 4), breath,
          }, {}, 1, false);
        }
      } else if (id === 6) {
        // Seth's order + packing 3-seater signature sofa
        addChar("seth", SETH, 2, -0.82, 0, 0.08, false, false, {
          mode: "stand", expr: "stern", pointDir: 1, facing: 1, look: 1, blink: lidAt(t, 2),
          mouthOpen: t < 38.8 ? amp : 0, breath,
        }, {}, 1, t < 38.8);
        addChar("pro", PROTAG, 1, 0.84, 0, 0.15, false, false, {
          mode: "stand", expr: "smile", gesture: "work", gesturePhase: (t * 1.6) % 1,
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: t >= 38.8 ? amp : 0, breath,
        }, {}, 1, t >= 38.8);
      } else if (id === 7) {
        // Night screw flashback smirk
        this.ws.threeSeater.position.set(0.35, 0.35, -0.65);
        this.ws.threeSeater.rotation.x = 0.85;
        addChar("pro", PROTAG, 1, -0.15, 0, 0.25, false, false, {
          mode: "kneel", expr: "smirk", prop: ["screwdriver", 0.5 + 0.5 * Math.sin(t * 16)],
          facing: 1, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      } else if (id === 8) {
        // 1:30 PM 2-seater assembly + clear plastic wrap
        addChar("pro", PROTAG, 1, -0.55, 0, 0.20, false, false, {
          mode: "stand", expr: "grin", gesture: "work", gesturePhase: (t * 1.8) % 1,
          prop: ["stapler", 0.5 + 0.5 * Math.sin(t * 14)],
          facing: 1, look: 1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      } else if (id === 9) {
        // Rs 270 cash handover + floating green badge
        this.ws.cashBadge.visible = t >= 49.2;
        this.ws.cashBadge.position.set(0.0, 2.20 + 0.035 * Math.sin(t * 4), 0.35);
        addChar("wf", DOST, 4, -0.58, 0, 0.25, false, false, {
          mode: "stand", expr: "smile", prop: "cash270", pointDir: 1,
          facing: 1, look: 1, blink: lidAt(t, 4), breath,
        }, {}, 1, false);
        addChar("pro", PROTAG, 1, 0.50, 0, 0.28, false, false, {
          mode: "stand", expr: t >= 49.2 ? "laugh" : "grin",
          gesture: t >= 49.2 ? "openPalm" : "talk", gesturePhase: (t * 1.7) % 1,
          prop: t >= 49.2 ? "cash270" : null,
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
        if (t >= 49.5) {
          for (let sp = 0; sp < 2; sp++) {
            const u = (t * 0.9 + sp * 0.5) % 1;
            fxs.push({ key: `spark|${q(u, 24)}`, cw: 200, ch: 200, draw: (p) => fxSparkle(p, q(u, 24)), x: -0.35 + sp * 0.9, y: 1.65, z: 0.45, w: 0.32, h: 0.32 });
          }
        }
      }
    } else if (s.env === "kiteGround") {
      // Scene 5: 5:00 PM golden sunset maidan kites + Childhood Friend + 26 DEC calendar
      this.kg.kites.forEach((kg, i) => {
        kg.position.y = 3.5 + (i % 2) * 0.6 + Math.sin(t * 2.2 + i) * 0.18;
        kg.rotation.z = Math.sin(t * 2.6 + i * 1.3) * 0.16;
      });
      this.kg.calendarCard.visible = t >= 63.6;
      this.kg.calendarCard.position.set(0.0, 2.28 + 0.035 * Math.sin(t * 4), 0.45);
      const cfEnter = smooth((t - 57.5) / 1.2);
      addChar("cf", CHILDHOOD_FRIEND, 5, -1.45 + cfEnter * 0.85, 0, 0.15, false, false, {
        mode: cfEnter < 0.95 ? "stroll" : "stand", phase: (t * 1.5) % 1,
        expr: "smile", facing: 1, look: 1, blink: lidAt(t, 5),
        mouthOpen: t >= 58.4 && t < 60.1 ? amp : 0, breath,
      }, {}, 1, t >= 58.4 && t < 60.1);
      addChar("pro", PROTAG, 1, 0.56, 0, 0.25, false, false, {
        mode: "stand", expr: t >= 61.3 ? "stern" : "smile",
        prop: t < 61.3 ? "kiteSpool" : null,
        gesture: t >= 61.3 ? "talk" : undefined, gesturePhase: (t * 1.5) % 1,
        facing: -1, look: -1, blink: lidAt(t, 1),
        mouthOpen: t >= 60.2 ? amp : 0, breath,
      }, {}, 1, t >= 60.2);
    } else if (s.env === "schoolGate") {
      // Scene 6: Debate CTA center-bottom safe zone -> walking with Brother toward School Gate DAY 9
      const walking = f >= 1766;
      this.sg.day9Board.visible = walking;
      const walkU = walking ? smooth((t - 73.58) / 3.0) : 0;
      const zPos = 0.45 - walkU * 2.6;
      addChar("pro", PROTAG, 1, walking ? -0.38 : 0.0, 0, zPos, false, false, {
        mode: walking ? "stroll" : "stand", phase: (t * 1.6) % 1,
        expr: walking ? "grin" : "openPalm",
        gesture: walking ? undefined : "openPalm", gesturePhase: (t * 1.5) % 1,
        prop: walking ? "schoolBag" : null,
        facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, true);
      if (walking) {
        addChar("bro", BROTHER, 6, 0.48, 0, zPos - 0.15, false, false, {
          mode: "stroll", phase: (t * 1.6 + 0.4) % 1,
          expr: "smile", prop: "schoolBag",
          facing: 0, look: 0, blink: lidAt(t, 6), breath,
        }, {}, 0.88, false);
      }
    }

    // Flush 1024x1024 2.5D character textures & bind shadows
    while (this.actors.length < places.length) this.actors.push(new Actor(this.root));
    while (this.fxs.length < fxs.length) this.fxs.push(new Fx(this.root));
    places.forEach((p, i) => {
      this.actors[i].r = this.pool.req(p.key, 1024, 1024, 1.024, p.draw, 205);
    });
    fxs.forEach((fx, i) => { this.fxs[i].r = this.pool.req(fx.key, fx.cw, fx.ch, 1, fx.draw, 0); });
    this.pool.flush();

    this.actors.forEach((a, i) => {
      if (i >= places.length) { a.mesh.visible = false; return; }
      const p = places[i], sc = p.scale ?? 1;
      a.bind();
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.rz ?? 0);
      a.mesh.scale.set((p.mirror ? -sc : sc) * (p.sx ?? 1), sc * (p.sy ?? 1), 1);
      a.mesh.castShadow = true;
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
