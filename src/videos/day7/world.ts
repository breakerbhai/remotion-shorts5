// Day 7 3D World Orchestrator: 2.5D Thick-Outlined Layered Cutouts (1024x1024, alphaTest 0.5, castShadow=true,
// squash-and-stretch spring bounce) inside 4 dense, cluttered, depth-of-field 3D environments + 2048x2048 sunlight shadows.
import * as THREE from "three";
import { LIGHTS, LOOK, LightMode, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import {
  Pen, bodyFront, bodySide, PROTAG, PROTAG_KURTA, SETH, PARTNER, DOST, Outfit, Expr, FrontOpts, SideOpts,
  fxSparkle, fxContact, fxShadow,
} from "./toon";
import {
  buildHomeRoom, buildBrickAlley, buildMosqueExt, buildWorkshop,
  HomeRoomHandles, BrickAlleyHandles, WorkshopHandles,
} from "./props3d";
import { FPS, SHOTS, ShotDef, MONO_FLASH_AT, MONO_END, camAt, clockHoursAt, clamp01, smooth } from "./story";
import { cloudHD, ctex } from "./paint";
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
// 1024x1024 character cutout plane (centered 600x1000 design space mapped onto 1024x1024 at k=1.024, offX=205)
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
    this.mesh.castShadow = true; // crisp angled sunlight shadow onto 3D floor & props!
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

const discTex = () => ctex("d7_sunDisc3", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const haloTex = () => ctex("d7_sunHalo3", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,220,160,0.85)"); gr.addColorStop(0.45, "rgba(255,180,120,0.3)"); gr.addColorStop(1, "rgba(255,180,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);

type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; sx?: number; sy?: number; rz?: number; mirror?: boolean };
type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };

const CONTACT: Record<LightMode, [number, number, number]> = {
  morning: [0.22, 0.21, 0.30],
  day: [0.22, 0.22, 0.34],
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

  private hr: HomeRoomHandles;
  private ba: BrickAlleyHandles;
  private mq: THREE.Group;
  private ws: WorkshopHandles;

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
    this.sun.shadow.mapSize.set(2048, 2048); // crisp angled sunlight shadows on floor & props
    this.rim = new THREE.DirectionalLight("#fff8e8", 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target);

    this.cloudMaps = {
      morning: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.morning.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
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

    this.hr = buildHomeRoom();
    this.ba = buildBrickAlley();
    this.mq = buildMosqueExt();
    this.ws = buildWorkshop();
    R.add(this.hr.group, this.ba.group, this.mq, this.ws.group);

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

    const showSun = s.light === "morning";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 700);
      this.sunDisc.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(2.0)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(18)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    this.hr.group.visible = s.env === "homeRoom";
    this.ba.group.visible = s.env === "brickAlley";
    this.mq.visible = s.env === "mosque";
    this.ws.group.visible = s.env === "workshop";

    const hrs = clockHoursAt(f);
    const hRot = -((hrs % 12) / 12) * Math.PI * 2;
    const mRot = -((hrs % 1) * Math.PI * 2);
    this.hr.clockHour.rotation.z = hRot; this.hr.clockMin.rotation.z = mRot;
    this.ws.clockHour.rotation.z = hRot; this.ws.clockMin.rotation.z = mRot;

    const places: Place[] = [];
    const fxs: FxPlace[] = [];
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light2D = (mirror: boolean) => {
      const sx = sunDir.dot(right) * (mirror ? -1 : 1), sy = -sunDir.y;
      return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
    };

    const amp = voEnv[f] ?? 0;
    const breath = Math.sin(t * 2.4);

    // 2.5D Cutout helper with squash-and-stretch spring bounce on spoken beats + contact shadow
    const addChar = (key: string, o: Outfit, idSeed: number, x: number, y: number, z: number, side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, scale = 1, speakBounce = false) => {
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

    if (s.env === "homeRoom") {
      const isNight = s.light === "night";
      this.hr.nightStars.visible = isNight;
      this.hr.moonMesh.visible = isNight;
      this.hr.sunbeams.visible = !isNight;
      this.hr.dustPoints.visible = !isNight;
      this.hr.dustPoints.position.y = (t * 0.04) % 0.25;
      this.hr.hangingBulb.visible = isNight;
      this.hr.bulbLight.intensity = isNight ? 3.8 : 0;
      this.hr.deskMic.visible = id === 9 && t >= 53.9;
      this.hr.tokensSign.visible = id === 9 && t < 50.35;

      if (id === 2) {
        this.hr.screenMesh.material = this.hr.screenMats.stuck;
        addChar("pro", PROTAG, 1, 0.55, 0, 0.45, false, false, {
          mode: "stand", expr: "shock", gesture: "talk", gesturePhase: (t * 1.8) % 1,
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, sweat: true, breath,
        }, {}, 1, true);
      } else if (id === 3) {
        this.hr.screenMesh.material = this.hr.screenMats.render8am;
        addChar("pro", PROTAG, 1, 0.50, 0, 0.45, false, false, {
          mode: "stand", expr: "smile", gesture: "talk", gesturePhase: (t * 1.4) % 1,
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      } else if (id === 9) {
        const isTokens = t < 50.35;
        const isUpload = t >= 50.35 && t < 53.90;
        this.hr.screenMesh.material = isTokens ? this.hr.screenMats.tokens : isUpload ? this.hr.screenMats.uploaded : this.hr.screenMats.rec915;
        addChar("pro", PROTAG, 1, 0.48, 0, 0.45, false, false, {
          mode: "stand", expr: isTokens ? "tired" : isUpload ? "relief" : "smile",
          gesture: isTokens ? "tired" : "talk", gesturePhase: (t * 1.4) % 1,
          facing: -1, look: isTokens ? -1 : 0, blink: lidAt(t, 1), mouthOpen: amp, sweat: isTokens, breath,
        }, {}, 1, true);
        if (isUpload) {
          for (let sp = 0; sp < 2; sp++) {
            const u = (t * 0.9 + sp * 0.5) % 1;
            fxs.push({ key: `spark|${q(u, 24)}`, cw: 200, ch: 200, draw: (p) => fxSparkle(p, q(u, 24)), x: -0.9 + sp * 0.55, y: 1.55, z: -0.35, w: 0.30, h: 0.30 });
          }
        }
      } else if (id === 10) {
        this.hr.screenMesh.material = this.hr.screenMats.rec915;
        const isWave = t >= 64.5;
        addChar("pro", PROTAG, 1, 0.15, 0, 0.45, false, false, {
          mode: "stand", expr: isWave ? "grin" : "smile",
          gesture: isWave ? undefined : "heartHand",
          wave: isWave ? Math.sin(t * 6.5) * 0.65 : undefined,
          facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      }
    } else if (s.env === "brickAlley") {
      const shiftU = clamp01((t - 11.4) / 4.8);
      const trips = 3;
      const tripPos = (shiftU * trips) % 1;
      const moved = Math.floor(shiftU * 4);
      this.ba.frontPile.forEach((p, i) => { p.visible = i < 4 - moved; });
      this.ba.alleyPile.forEach((p, i) => { p.visible = i <= moved; });
      const goingRight = tripPos < 0.6;
      const walkU = goingRight ? tripPos / 0.6 : 1 - (tripPos - 0.6) / 0.4;
      const px = -1.25 + smooth(walkU) * 2.50;
      const atEnd = walkU < 0.14 || walkU > 0.86;
      addChar("pro", PROTAG, 1, px, 0, 0.35, !atEnd, !goingRight, {
        mode: "stand", expr: "pained", gesture: "carryBricks", prop: "bricks",
        tilt: atEnd ? 18 : 6, facing: goingRight ? 1 : -1, blink: lidAt(t, 1), mouthOpen: amp, sweat: true, breath,
      }, {
        mode: "march", phase: (t * 1.9) % 1, expr: "pained", prop: goingRight ? "bricks" : null,
        blink: lidAt(t, 1), mouthOpen: amp, sweat: true, stride: 0.75,
      }, 1, true);
    } else if (s.env === "mosque") {
      const walkU = clamp01((t - 16.3) / 2.8);
      addChar("pro", PROTAG_KURTA, 1, -0.25 + walkU * 0.25, 0, 0.6 - walkU * 2.2, false, false, {
        mode: "stroll", phase: (t * 1.5) % 1, expr: "smile", facing: 0, look: 0,
        blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, false);
    } else {
      this.ws.sunbeams.visible = true;
      this.ws.dustPoints.visible = true;
      this.ws.dustPoints.position.y = (t * 0.04) % 0.25;
      this.ws.shelf.visible = id !== 8;
      this.ws.cornerSofa.visible = id !== 8;
      this.ws.debateBoard.visible = id === 8;
      this.ws.pickupTruck.visible = id === 1 || id === 7;
      this.ws.sofaJointGlow.visible = false;
      this.ws.sofaBasePanel.visible = true;
      this.ws.cornerSofa.position.set(0.4, 0, -0.95);
      this.ws.cornerSofa.rotation.set(0, 0, 0);
      this.ws.pickupTruck.position.set(2.9, 0, -5.7);

      if (id === 1) {
        this.ws.pickupTruck.position.set(1.65, 0, -3.55);
        const crack = t >= 1.45;
        this.ws.cornerSofa.position.set(0.15, crack ? 0.28 : 0.35, -1.65);
        this.ws.cornerSofa.rotation.z = crack ? -0.14 : 0.03;
        this.ws.sofaBasePanel.visible = false;
        this.ws.sofaJointGlow.visible = crack;
        if (crack) this.ws.sofaJointGlow.scale.setScalar(1.1 + 0.35 * Math.sin(t * 28));
        addChar("pro", PROTAG, 1, -0.95, 0, 0.12, false, false, {
          mode: "stand", expr: crack ? "shock" : "pained", gesture: crack ? undefined : "work", gesturePhase: (t * 2) % 1,
          facing: 1, look: 1, blink: lidAt(t, 1), mouthOpen: amp, sweat: true, breath,
        }, {}, 1, true);
        addChar("part", PARTNER, 3, 1.05, 0, 0.05, false, false, {
          mode: "stand", expr: crack ? "shock" : "nervous", facing: -1, look: -1, blink: lidAt(t, 3), breath,
        }, {}, 1, false);
      } else if (id === 6) {
        const onPhone = t < 21.6;
        const hammering = t >= 26.8;
        this.ws.cornerSofa.position.set(0.35, 0, -1.15);
        this.ws.sofaBasePanel.visible = t > 29.8;
        if (onPhone) {
          addChar("pro", PROTAG, 1, 0.0, 0, 0.55, false, false, {
            mode: "stand", expr: "nervous", gesture: "phoneEar", prop: "phone",
            facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
          }, {}, 1, true);
        } else {
          addChar("m1", PARTNER, 3, -0.65, 0, -2.45, false, false, { mode: "stand", expr: "neutral", facing: 1, blink: lidAt(t, 3), breath }, {}, 0.92, false);
          addChar("m2", DOST, 4, 0.35, 0, -2.55, false, false, { mode: "stand", expr: "neutral", facing: 0, blink: lidAt(t, 4), breath }, {}, 0.92, false);
          addChar("m3", { ...PARTNER, jacket: "#685c88" }, 5, 1.35, 0, -2.35, false, false, { mode: "stand", expr: "neutral", facing: -1, blink: lidAt(t, 5), breath }, {}, 0.92, false);
          addChar("pro", PROTAG, 1, -0.75, 0, 0.65, false, false, {
            mode: "stand", expr: hammering ? "pained" : "neutral",
            prop: hammering ? ["hammer", 0.5 + 0.5 * Math.sin(t * 14)] : ["stapler", 0.5 + 0.5 * Math.sin(t * 10)],
            gesture: "work", gesturePhase: (t * 1.6) % 1,
            facing: 1, look: 1, blink: lidAt(t, 1), mouthOpen: amp, sweat: hammering, breath,
          }, {}, 1, true);
        }
      } else if (id === 7) {
        const mono = f >= MONO_FLASH_AT && f < MONO_END;
        const repairing = f >= MONO_END && t < 39.8;
        const loaded = t >= 39.8;
        this.ws.pickupTruck.position.set(2.35, 0, -5.2);
        if (mono) {
          this.ws.cornerSofa.position.set(0.25, 0.35, -1.25);
          this.ws.cornerSofa.rotation.z = -0.11;
          this.ws.sofaBasePanel.visible = false;
          this.ws.sofaJointGlow.visible = true;
          this.ws.sofaJointGlow.scale.setScalar(1.3 + 0.3 * Math.sin(t * 25));
        } else if (repairing) {
          this.ws.cornerSofa.position.set(0.35, 0.52, -1.25);
          this.ws.cornerSofa.rotation.set(1.25, 0.15, 0.10);
          this.ws.sofaBasePanel.visible = false;
          this.ws.sofaJointGlow.visible = t < 38.6;
        } else if (loaded) {
          const loadU = smooth((t - 39.8) / 1.4);
          this.ws.cornerSofa.position.set(0.35 + loadU * 1.6, loadU * 0.72, -1.25 - loadU * 3.5);
          this.ws.sofaBasePanel.visible = true;
        } else {
          this.ws.cornerSofa.position.set(0.35, 0, -1.25);
        }
        addChar("seth", SETH, 2, 1.15, 0, 0.10, false, false, {
          mode: "stand", expr: mono ? "shock" : "angry", pointDir: -1, facing: -1, look: -1,
          blink: mono ? 0 : lidAt(t, 2), mouthOpen: t < 35.0 ? amp : 0, breath,
        }, {}, 1, t < 35.0);
        addChar("pro", PROTAG, 1, -0.95, 0, 0.45, false, false, {
          mode: repairing ? "kneel" : "stand",
          expr: mono ? "shock" : repairing ? "pained" : loaded ? "relief" : "nervous",
          prop: repairing ? (t < 38.8 ? "glue" : ["hammer", 0.5 + 0.5 * Math.sin(t * 16)]) : null,
          gesture: repairing ? "work" : undefined, gesturePhase: (t * 1.6) % 1,
          facing: 1, look: 1, blink: mono ? 0 : lidAt(t, 1), mouthOpen: amp, sweat: mono || repairing, breath,
        }, {}, 1, true);
      } else if (id === 8) {
        addChar("pro", PROTAG, 1, -0.35, 0, 0.45, false, false, {
          mode: "stand", expr: "openPalm", gesture: "openPalm", gesturePhase: (t * 1.3) % 1,
          look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      }
    }

    // Flush 1024x1024 2.5D character textures & bind shadows
    while (this.actors.length < places.length) this.actors.push(new Actor(this.root));
    while (this.fxs.length < fxs.length) this.fxs.push(new Fx(this.root));
    places.forEach((p, i) => {
      // 600x1000 design space mapped onto crisp 1024x1024 Canvas (k = 1.024, offX = 205)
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
