// Day 10 3D World Orchestrator:
// 2.5D Thick-Outlined Cast + Night Home + Real Workshop + Berhampore Street & Shahi Hotel + Toto Flat Tyre + 38 Cushions Truck
import * as THREE from "three";
import { LIGHTS, LOOK, LightMode, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "../day9/shade";
import { NOINK } from "../day9/ink";
import { cardShade, blobMaterial, CARD_K } from "../day9/cardshade";
import {
  Pen, bodyFront, bodySide, PROTAG, SETH, DOST, CLIENT,
  FrontOpts, SideOpts,
  fxContact, fxShadow, fxPhoneWaves, fxStaplerPuff, fxSpeedLines, fxHonkWaves, fxSpeechBubble,
  fxCashFloat, fxShockBurst, fxFoodSteam,
} from "./toon";
import type { Outfit } from "../day9/toon";
import { buildDay10World, Day10WorldHandles } from "./props3d";
import { FPS, SHOTS, ShotDef, TWIST_MONO_AT, TWIST_MONO_END, camAt, clockHoursAt, clamp01, smooth } from "./story";
import { cloudHD, ctex, managerCallPhoneTex, hotelSignTex } from "./paint";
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
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 4;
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

const discTex = () => ctex("d10_sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const haloTex = () => ctex("d10_sunHalo", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,220,160,0.85)"); gr.addColorStop(0.45, "rgba(255,180,120,0.3)"); gr.addColorStop(1, "rgba(255,180,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);

type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; sx?: number; sy?: number; rz?: number; mirror?: boolean };
type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };

const CONTACT: Record<LightMode, [number, number, number]> = {
  night: [0.16, 0.18, 0.28],
  morning: [0.22, 0.21, 0.30],
  day: [0.22, 0.22, 0.34],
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
  private w: Day10WorldHandles;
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

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.60);
    this.sun = new THREE.DirectionalLight("#FFF2D6", 2.95);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.rim = new THREE.DirectionalLight("#fff8e8", 1.5);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target);

    this.cloudMaps = {
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
      morning: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.morning.cloud)),
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
    };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.25, d = 380 + (i % 3) * 45;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.05, 1.05, 1.05), transparent: true, depthWrite: false, fog: false }));
      const w = 95 + (i % 4) * 20;
      m.position.set(Math.cos(a) * d, 85 + (i % 3) * 26, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    this.w = buildDay10World();
    R.add(this.w.home.group, this.w.workshopGroup, this.w.street.group);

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

    const showDisc = s.light === "morning" || s.light === "night";
    this.sunDisc.visible = this.sunHalo.visible = showDisc;
    if (showDisc) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 700);
      this.sunDisc.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 1.8 : 2.2)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 700 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 11 : 18)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? "#e6efff" : "#fff5db").multiplyScalar(s.light === "night" ? 1.8 : 4.5);
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(s.light === "night" ? 0.55 : 1.1);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    // Wall clock synced to story hours
    const hrs = clockHoursAt(f);
    this.w.clockHour.rotation.z = -((hrs % 12) / 12) * Math.PI * 2;
    this.w.clockMin.rotation.z = -((hrs % 1) * Math.PI * 2);

    this.w.sunbeams.visible = s.light !== "night";
    this.w.dustPoints.visible = s.light !== "night";
    this.w.dustPoints.position.y = (t * 0.035) % 0.18;

    // Reset set visibility & dynamic props per frame
    this.w.home.group.visible = false;
    this.w.workshopGroup.visible = false;
    this.w.street.group.visible = false;
    this.w.home.phonePop.visible = false;
    this.w.totoGroup.visible = false;
    this.w.flatTyre.visible = false;
    this.w.pickupTruck.group.visible = false;
    this.w.pickupTruck.cargoCushions.forEach((c) => { c.visible = false; });
    this.w.chairCushions.group.visible = false;
    this.w.tenStack.visible = false;
    this.w.street.scooterGroup.visible = false;
    this.w.cabinDoor.rotation.y = 0;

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
      const sy = speakBounce ? 1 + 0.040 * amp * Math.sin(f * 0.85) : 1 + 0.012 * breath;
      const sx = 1 / Math.sqrt(sy);
      const rz = speakBounce ? 0.024 * amp * Math.cos(f * 0.65) : 0;
      places.push({
        key: pKey, x, y, z, scale, sx, sy, rz, mirror: side && mirror,
        draw: (p) => (side ? bodySide(p, o, s2) : bodyFront(p, o, f2)),
      });
      const cc = hexOf(CONTACT[s.light]);
      fxs.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.014, z, w: 0.72 * scale, h: 0.46 * scale, flat: true, rot: 0 });
      const sc = hexOf([0.46, 0.48, 0.64]);
      fxs.push({ key: `blob|shadow|${sc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, sc), x: x - sunDir.x * 0.45, y: y + 0.010, z: z - sunDir.z * 0.45, w: 0.70 * scale, h: 1.25 * scale, flat: true, rot: Math.atan2(sunDir.x, sunDir.z) });
    };

    const animateTruck = (x: number, z: number, wheelSpin: number, blinkOn: boolean, loadedCount: number) => {
      this.w.pickupTruck.group.visible = true;
      this.w.pickupTruck.group.position.set(x, 0, z);
      this.w.pickupTruck.group.scale.setScalar(0.86);
      this.w.pickupTruck.group.rotation.y = 0.14;
      this.w.pickupTruck.wheels.forEach((wh) => { wh.rotation.z = wheelSpin; });
      this.w.pickupTruck.headlightGlows.forEach((hl) => {
        (hl.material as THREE.MeshBasicMaterial).color.set(blinkOn ? "#ffe066" : "#b87a1c");
      });
      this.w.pickupTruck.exhaustPuffs.forEach((pf, i) => {
        const u = (t * 2.2 + i * 0.25) % 1;
        pf.position.x = 1.96 + u * 0.95;
        pf.position.y = 0.38 + u * 0.36;
        pf.scale.setScalar(0.8 + u * 0.9);
        (pf.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.28;
      });
      this.w.pickupTruck.cargoCushions.forEach((c, idx) => { c.visible = idx < loadedCount; });
    };

    // ==================== 8-BEAT CHOREOGRAPHY ====================
    if (s.beat === 1) {
      this.w.home.group.visible = true;
      if (id === 1) {
        // Shot 1: At home at night (9:30 PM), vibrating phone ("MANAGER CALLING")
        this.w.home.phonePop.visible = true;
        const vibX = Math.sin(t * 42) * 0.015;
        this.w.home.phonePop.position.set(-0.42 + vibX, 1.48, 0.52);
        this.w.home.phonePop.scale.setScalar(0.56);
        this.w.home.phoneScreenMat.map = managerCallPhoneTex(Math.floor(t * 6) % 2 === 0);
        this.w.home.phoneScreenMat.needsUpdate = true;

        addChar("pro", PROTAG, 1, 0.36, 0, 0.42, false, false, {
          mode: "stand", expr: "shock", prop: "phoneRing",
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
        const uPhone = (t * 2.4) % 1;
        fxs.push({ key: `pw|${q(uPhone, 20)}`, cw: 200, ch: 200, draw: (p) => fxPhoneWaves(p, q(uPhone, 20)), x: -0.42, y: 1.48, z: 0.68, w: 0.80, h: 0.80, soft: true });
      } else {
        // Shot 2: Manager phone to ear ("Main karkhaane se ghar aaya hi tha...")
        addChar("pro", PROTAG, 1, -0.05, 0, 0.45, false, false, {
          mode: "stand", expr: "nervous", gesture: "phoneEar", prop: "phoneRing",
          facing: 1, look: 0, blink: lidAt(t, 1), mouthOpen: amp, sweat: true, breath,
        }, {}, 1, true);
        const uPhone = (t * 2.4) % 1;
        fxs.push({ key: `pw|${q(uPhone, 20)}`, cw: 200, ch: 200, draw: (p) => fxPhoneWaves(p, q(uPhone, 20)), x: 0.30, y: 1.56, z: 0.62, w: 0.48, h: 0.48, soft: true });
      }
    } else if (s.beat === 2) {
      if (id === 3) {
        // Beat 2a: Cash Hope! ("Bola, shayad paise ke liye.")
        this.w.home.group.visible = true;
        addChar("pro", PROTAG, 1, 0.0, 0, 0.42, false, false, {
          mode: "stand", expr: "grin", gesture: "holdCash", gesturePhase: (t * 1.8) % 1, prop: "cash",
          facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
        const uCash = (t * 1.6) % 1;
        fxs.push({ key: `cf|${q(uCash, 20)}`, cw: 220, ch: 220, draw: (p) => fxCashFloat(p, q(uCash, 20)), x: 0.38, y: 1.48, z: 0.65, w: 0.88, h: 0.88, soft: true });
      } else if (id === 4) {
        // Beat 2b: Workshop at 9:30 PM -> Seth gives 3 chair cushions!
        this.w.workshopGroup.visible = true;
        this.w.chairCushions.group.visible = true;
        this.w.chairCushions.plyBases.forEach((m) => { m.visible = true; });
        this.w.chairCushions.foamLayers.forEach((m) => { m.visible = false; });
        this.w.chairCushions.finishedCovers.forEach((m) => { m.visible = false; });

        const arriveU = smooth((f - 296) / 48);
        const px = -1.15 + arriveU * 1.65;
        addChar("seth", SETH, 2, -0.58, 0, 0.36, false, false, {
          mode: "stand", expr: "stern", pointDir: 1,
          facing: 1, look: 1, blink: lidAt(t, 2), mouthOpen: f >= 368 ? amp : 0, breath,
        }, {}, 1, f >= 368);
        addChar("pro", PROTAG, 1, px, 0, 0.44, false, false, {
          mode: arriveU < 0.85 ? "stroll" : "stand", phase: (t * 1.8) % 1,
          expr: f >= 368 ? "shock" : "grin",
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: f < 368 ? amp : 0, breath,
        }, {}, 1, f < 368);
      } else {
        // Beat 2c: "Dimag poora kharab ho gaya" — shock + anger sparks
        this.w.workshopGroup.visible = true;
        this.w.chairCushions.group.visible = true;
        this.w.chairCushions.plyBases.forEach((m) => { m.visible = true; });
        this.w.chairCushions.foamLayers.forEach((m) => { m.visible = false; });
        this.w.chairCushions.finishedCovers.forEach((m) => { m.visible = false; });

        const isMono = f >= TWIST_MONO_AT && f < TWIST_MONO_END;
        addChar("pro", PROTAG, 1, 0.0, 0, 0.45, false, false, {
          mode: "stand", expr: "pained", gesture: "wipeSweat",
          facing: 0, look: 0, blink: isMono ? 0 : lidAt(t, 1), sweat: true, mouthOpen: amp, breath,
        }, {}, 1, true);
        const uShk = (t * 3.0) % 1;
        fxs.push({ key: `shk|${q(uShk, 20)}`, cw: 200, ch: 200, draw: (p) => fxShockBurst(p, q(uShk, 20)), x: 0.0, y: 1.72, z: 0.62, w: 0.72, h: 0.72, soft: true });
      }
    } else if (s.beat === 3) {
      // Beat 3: Late-Night Crafting (ply -> foam -> 3 completed chair cushions)
      this.w.workshopGroup.visible = true;
      this.w.chairCushions.group.visible = true;
      const craftU = clamp01((f - 492) / 72);
      this.w.chairCushions.plyBases.forEach((m) => { m.visible = true; });
      this.w.chairCushions.foamLayers.forEach((m, i) => { m.visible = craftU >= 0.20 + i * 0.14; });
      this.w.chairCushions.finishedCovers.forEach((m, i) => { m.visible = craftU >= 0.56 + i * 0.12; });

      addChar("pro", PROTAG, 1, -0.45, 0, 0.35, false, false, {
        mode: "stand", expr: craftU > 0.78 ? "grin" : "stern", gesture: "work", gesturePhase: (t * 2.6) % 1,
        prop: ["stapler", 0.5 + 0.5 * Math.sin(t * 18)],
        facing: 1, look: 1, blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, true);
      const uPuff = (t * 3.2) % 1;
      fxs.push({ key: `sp|${q(uPuff, 20)}`, cw: 200, ch: 200, draw: (p) => fxStaplerPuff(p, q(uPuff, 20)), x: 0.05, y: 1.15, z: 0.45, w: 0.46, h: 0.46, soft: true });
      const uSp = (t * 3.4) % 1;
      fxs.push({ key: `sl|${q(uSp, 20)}`, cw: 200, ch: 200, draw: (p) => fxSpeedLines(p, q(uSp, 20)), x: -0.05, y: 1.32, z: 0.50, w: 0.85, h: 0.85, soft: true });
    } else if (s.beat === 4) {
      this.w.street.group.visible = true;
      this.w.street.hotelSignMat.map = hotelSignTex(Math.floor(t * 4) % 2 === 0);
      this.w.street.hotelSignMat.needsUpdate = true;

      if (id === 7) {
        // Beat 4a: Scooter ride along Berhampore Night Street
        const rideU = smooth((f - 588) / 76);
        const sx = -4.2 + rideU * 5.6;
        this.w.street.scooterGroup.visible = true;
        this.w.street.scooterGroup.position.set(sx, 0, 0.8);
        this.w.street.scooterWheels.forEach((wh) => { wh.rotation.z = -t * 10; });

        addChar("client", CLIENT, 5, sx + 0.16, 0.36, 0.76, true, false, {}, {
          mode: "stand", expr: "grin", blink: lidAt(t, 5), mouthOpen: amp * 0.5,
        }, 0.94, false);
        addChar("pro", PROTAG, 1, sx - 0.34, 0.36, 0.84, true, false, {}, {
          mode: "stand", expr: "laugh", blink: lidAt(t, 1), mouthOpen: amp,
        }, 0.94, true);
      } else {
        // Beat 4b: Shahi Hotel outdoor table — enjoying dinner plates + rising food steam
        addChar("client", CLIENT, 5, 3.55, 0.16, -1.55, false, false, {
          mode: "stand", expr: "laugh", gesture: "eatFood", gesturePhase: (t * 1.4) % 1,
          facing: 1, look: 1, blink: lidAt(t, 5), breath,
        }, {}, 1, false);
        addChar("pro", PROTAG, 1, 5.45, 0.16, -1.55, false, false, {
          mode: "stand", expr: "laugh", gesture: "eatFood", gesturePhase: (t * 1.4 + 0.5) % 1,
          facing: -1, look: -1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
        const uSteam = (t * 1.8) % 1;
        fxs.push({ key: `stm|${q(uSteam, 20)}`, cw: 200, ch: 200, draw: (p) => fxFoodSteam(p, q(uSteam, 20)), x: 4.50, y: 1.45, z: -1.35, w: 0.90, h: 0.90, soft: true });
      }
    } else if (s.beat === 5) {
      // Beat 5: Next morning — outside gate with Toto flat tyre & Dost joke ("Khel raha hoon!")
      this.w.workshopGroup.visible = true;
      this.w.totoGroup.visible = true;
      this.w.flatTyre.visible = true;
      this.w.totoGroup.position.set(2.55, 0, -6.25);
      this.w.totoGroup.rotation.z = 0.06;

      if (id === 9) {
        const walkU = smooth((f - 775) / 80);
        addChar("dost", DOST, 4, 1.95, 0, -5.05, false, false, {
          mode: "kneel", expr: "smirk", gesture: "tyreWork", gesturePhase: (t * 2.0) % 1, prop: "wrench",
          facing: -1, look: -1, blink: lidAt(t, 4), breath,
        }, {}, 1, false);
        addChar("pro", PROTAG, 1, 0.25 + walkU * 0.72, 0, -3.95 - walkU * 0.75, false, false, {
          mode: walkU < 0.85 ? "stroll" : "stand", phase: (t * 1.8) % 1,
          expr: "neutral", facing: 1, look: 1, blink: lidAt(t, 1), mouthOpen: amp, breath,
        }, {}, 1, true);
      } else {
        const enterU = f >= 1038 ? smooth((f - 1038) / 48) : 0;
        addChar("dost", DOST, 4, 1.95, 0, -5.05, false, false, {
          mode: "kneel", expr: f >= 1000 ? "laugh" : "smirk", prop: "wrench",
          facing: -1, look: -1, blink: lidAt(t, 4), mouthOpen: f >= 1000 && f < 1038 ? amp : 0, breath,
        }, {}, 1, f >= 1000 && f < 1038);
        addChar("pro", PROTAG, 1, 0.98 - enterU * 0.35, 0, -4.70 + enterU * 2.25, false, false, {
          mode: enterU > 0.05 ? "stroll" : "stand", phase: (t * 1.9) % 1,
          expr: f >= 1038 ? "smile" : "speak", facing: 1, look: enterU > 0.05 ? 0 : 1, blink: lidAt(t, 1),
          mouthOpen: f < 1000 || f >= 1038 ? amp : 0, breath,
        }, {}, 1, f < 1000 || f >= 1038);
        if (f >= 1000 && f < 1042) {
          fxs.push({ key: "sb|khel", cw: 512, ch: 240, draw: (p) => fxSpeechBubble(p, "KHEL RAHA", "HOON!", "#ffe066", "#0b0a0c"), x: 2.05, y: 1.95, z: -4.85, w: 1.32, h: 0.62 });
        }
      }
    } else if (s.beat === 6) {
      // Beat 6: Inside workshop — 10 x 18x18" cushions stack
      this.w.workshopGroup.visible = true;
      this.w.tenStack.visible = true;
      addChar("pro", PROTAG, 1, -0.52, 0, 0.35, false, false, {
        mode: "stand", expr: "tired", gesture: "carryCushion", gesturePhase: (t * 1.8) % 1, prop: "cushion",
        facing: 1, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, true);
    } else if (s.beat === 7) {
      this.w.workshopGroup.visible = true;
      this.w.tenStack.visible = id === 12 && f < 1290;
      if (id === 12) {
        if (f < 1290) {
          // 3:30 PM finish — wiping sweat ready to go home
          addChar("pro", PROTAG, 1, -0.15, 0, 0.42, false, false, {
            mode: "stand", expr: "relief", gesture: "wipeSweat",
            facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
          }, {}, 1, true);
        } else {
          // Whip-pan to gate: pickup truck pulls up + HONK!
          const revU = smooth((f - 1290) / 34);
          animateTruck(3.65 - revU * 0.75, -5.85, -t * 7.5, Math.floor(t * 8) % 2 === 0, 0);
          const uHonk = (t * 2.6) % 1;
          fxs.push({ key: `honk|${q(uHonk, 20)}`, cw: 256, ch: 200, draw: (p) => fxHonkWaves(p, q(uHonk, 20)), x: 2.25, y: 1.72, z: -5.25, w: 1.15, h: 0.90, soft: true });
        }
      } else {
        // Beat 7b: High-energy loading of all 38 cushions onto the truck!
        const loadU = smooth((f - 1326) / 96);
        const loadedCount = Math.min(38, Math.floor(loadU * 39));
        animateTruck(2.50, -5.85, 0, true, loadedCount);
        addChar("pro", PROTAG, 1, 1.32, 0, -4.35 - Math.sin(t * 5) * 0.20, false, false, {
          mode: "stroll", phase: (t * 2.4) % 1, expr: "pained", gesture: "carryCushion", gesturePhase: (t * 2.8) % 1, prop: "cushion",
          facing: 1, look: 1, blink: lidAt(t, 1), sweat: true, mouthOpen: amp, breath,
        }, {}, 1, true);
        addChar("dost", DOST, 4, 2.52, 0, -4.45 + Math.sin(t * 5) * 0.18, false, false, {
          mode: "stroll", phase: (t * 2.4 + 0.5) % 1, expr: "stern", gesture: "carryCushion", gesturePhase: (t * 2.8) % 1, prop: "cushion",
          facing: -1, look: -1, blink: lidAt(t, 4), breath,
        }, {}, 1, false);
        const uSp = (t * 3.6) % 1;
        fxs.push({ key: `sl|${q(uSp, 20)}`, cw: 200, ch: 200, draw: (p) => fxSpeedLines(p, q(uSp, 20)), x: 1.92, y: 1.25, z: -4.25, w: 0.95, h: 0.95, soft: true });
      }
    } else {
      // Beat 8: Truck departs with all 38 cushions -> Protagonist center-bottom CTA
      this.w.workshopGroup.visible = true;
      const depU = smooth((f - 1445) / 48);
      if (depU < 0.98) {
        animateTruck(2.50 - depU * 8.5, -5.85, depU * 14, true, 38);
      }
      addChar("pro", PROTAG, 1, 0.0, 0, 0.55, false, false, {
        mode: "stand", expr: f > 1515 ? "grin" : "openPalm",
        gesture: "openPalm", gesturePhase: (t * 1.5) % 1,
        facing: 0, look: 0, blink: lidAt(t, 1), mouthOpen: amp, breath,
      }, {}, 1, true);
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
