// SnowTrainCodeReveal 3D World Orchestrator:
// - 3D Snowy Valley, Vintage Coal Steam Locomotive, Deterministic Falling Snow & Smoke (particles25d.ts)
// - 2.5D Black-Ink Character on Coach Roof (rig25d.ts IK walking stride & hand gestures)
// - 00:09.2 Laser Scan Sweep -> Color Drain to Dark #080C10 + Glowing Cyan/Green Wireframe + IK Skeleton
import * as THREE from "three";
import { NOINK } from "./ink";
import { TONE, CHAR, untone } from "./shade";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import {
  simulateParticles,
  createGravity,
  createDrag,
  createWiggle,
} from "../../utils/particles25d";
import { Pen, drawTrainHero, type HeroOpts } from "./toon";
import { buildSnowTrainWorld, type SnowTrainHandles } from "./props3d";
import { FPS, HORN_AT, SCAN_AT, isWireframeAt, scanProgressAt, camAt, clamp01, smooth } from "./story";
import voEnvRaw from "./vo_env.json";

const voEnv = voEnvRaw as number[];

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const SU = 0.00205;
const BODY_GEO = (() => {
  const g = new THREE.PlaneGeometry(1000 * SU, 1000 * SU);
  g.translate(0, (975 - 500) * SU, 0);
  return g;
})();

const contactTex = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 60);
  gr.addColorStop(0, "#1c2233"); gr.addColorStop(0.55, "#252c40"); gr.addColorStop(1, "#ffffff");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = gr; g.beginPath(); g.ellipse(64, 64, 56, 40, 0, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(cv);
})();

const snowBehaviors = [createGravity({ y: -0.0004 }), createWiggle(0.006, 0.4)];
const smokeBehaviors = [createDrag(0.96), createWiggle(0.009, 0.5)];
const emberBehaviors = [createDrag(0.95), createWiggle(0.012, 0.6)];

export class SnowTrainWorld {
  root = new THREE.Group();
  private st: SnowTrainHandles;
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private fog = new THREE.Fog("#cce0f5", 20, 140);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;

  private heroCv: HTMLCanvasElement;
  private heroTex: THREE.CanvasTexture;
  private heroMesh: THREE.Mesh;
  private heroMat: THREE.MeshLambertMaterial;
  private heroDmat: THREE.MeshDepthMaterial;
  private contactShadow: THREE.Mesh;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        cTop: { value: new THREE.Color() },
        cHor: { value: new THREE.Color() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 cTop, cHor; varying vec3 vP;
        void main(){ float h = clamp(normalize(vP).y * 1.4, 0.0, 1.0);
          gl_FragColor = vec4(mix(cHor, cTop, smoothstep(0.0, 1.0, h)), 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 28, 14), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.hemi = new THREE.HemisphereLight("#e2f0ff", "#8ea3b8", 0.72);
    this.sun = new THREE.DirectionalLight("#fff5e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 2; sc.far = 80;
    this.sun.position.set(14, 22, 16);
    this.rim = new THREE.DirectionalLight("#bfe8ff", 1.5);
    this.rim.position.set(-8, 10, -12);
    R.add(this.hemi, this.sun, this.rim);

    this.st = buildSnowTrainWorld();
    R.add(this.st.group);

    this.heroCv = document.createElement("canvas");
    this.heroCv.width = 1024; this.heroCv.height = 1024;
    this.heroTex = new THREE.CanvasTexture(this.heroCv);
    this.heroTex.colorSpace = THREE.SRGBColorSpace;
    this.heroTex.anisotropy = 4;

    this.heroMat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.heroMat.alphaToCoverage = false;
    this.heroDmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.heroMesh = new THREE.Mesh(BODY_GEO, this.heroMat);
    this.heroMesh.customDepthMaterial = this.heroDmat;
    this.heroMesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.heroMesh.castShadow = true; this.heroMesh.receiveShadow = true;
    this.heroMesh.layers.set(NOINK); this.heroMesh.renderOrder = 2;
    R.add(this.heroMesh);

    this.contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.48), blobMaterial(contactTex));
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.layers.set(NOINK);
    R.add(this.contactShadow);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS;
    const wire = isWireframeAt(f);
    const scanP = scanProgressAt(f);

    // Camera via remotion-bits Step rig
    const c = camAt(f);
    cam.position.copy(c.pos);
    cam.lookAt(c.look);
    cam.up.set(0, 1, 0);
    cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 600;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);

    // Shader uniforms
    TONE.uLitCol.value.set(1.52, 1.48, 1.44);
    TONE.uShadeCol.value.set(0.32, 0.36, 0.48);
    TONE.uShadeLift.value.set(0.06, 0.08, 0.14);
    TONE.uLambert.value = 0.35; TONE.uSideK.value = 0.84; TONE.uTerm.value = 0.2;
    TONE.uBounce.value.set(0.01, 0.02, 0.04); TONE.uSat.value = wire ? 0.0 : 1.08;
    CHAR.uCharTint.value.set(1.0, 0.96, 0.94); CHAR.uCharShade.value = 0.88; CHAR.uGrad.value = 0.08;
    CHAR.uBodyGrad.value = 0.20; CHAR.uSideTint.value.set(0.88, 0.92, 1.0);

    // Sky & Fog: Snowy winter valley -> dark #080C10 wireframe void after scan
    if (wire) {
      this.skyMat.uniforms.cTop.value.set("#080C10");
      this.skyMat.uniforms.cHor.value.set("#080C10");
      this.fog.color.set("#080C10");
      this.fog.near = 25; this.fog.far = 110;
      scene.background = new THREE.Color("#080C10");
    } else {
      untone("#6aa2db", this.skyMat.uniforms.cTop.value);
      untone("#dcecf8", this.skyMat.uniforms.cHor.value);
      untone("#cce0f5", this.fog.color);
      this.fog.near = 18; this.fog.far = 120;
      scene.background = null;
    }
    this.sky.position.copy(cam.position);
    scene.fog = this.fog;

    // 1. Animate Charging Train Wheels, Rods, Scrolling Sleepers & Pines
    const speed = 13.5; // m/s forward illusion
    this.st.sleepers.position.z = -((t * speed) % 1.5);
    this.st.treesL.forEach((tr, i) => {
      const z0 = -28 + i * 7.5 - (t * speed);
      tr.position.z = (((z0 + 30) % 60) + 60) % 60 - 30;
    });
    this.st.treesR.forEach((tr, i) => {
      const z0 = -25 + i * 7.5 - (t * speed);
      tr.position.z = (((z0 + 30) % 60) + 60) % 60 - 30;
    });

    const wheelAng = t * 14.0;
    this.st.wheels.forEach((w) => { w.rotation.x = wheelAng; });
    const rodOffY = Math.sin(wheelAng) * 0.14;
    const rodOffZ = Math.cos(wheelAng) * 0.14;
    this.st.sideRods.forEach((rod) => {
      rod.position.y = 0.44 + rodOffY;
      rod.position.z = 2.45 + rodOffZ;
    });

    // Firebox pulse + horn extra glow
    const firePulse = 3.2 + Math.sin(t * 24) * 0.7;
    this.st.fireboxLight.intensity = wire ? 0 : firePulse;
    this.st.fireboxGlow.visible = !wire;
    this.st.headlightGlow.visible = !wire;

    // 2. Toggle Solid vs Wireframe World & Sync Wireframe Edge Matrices
    this.st.solidGroup.visible = !wire;
    this.st.wireGroup.visible = wire;
    this.st.solidGroup.updateMatrixWorld(true);
    if (wire) {
      for (const child of this.st.wireGroup.children) {
        const src = child.userData.mirrorOf as THREE.Object3D | undefined;
        if (src) {
          child.matrixAutoUpdate = false;
          child.matrix.copy(src.matrixWorld);
        }
      }
      this.st.wireCyanMat.opacity = 0.92 + 0.08 * Math.sin(t * 10);
    }

    // 3. Laser Scan Ribbon sweeping train front-to-back (+4.8 -> -4.5) at 00:09.2
    if (f >= SCAN_AT && f <= SCAN_AT + 24) {
      this.st.laserPlane.visible = true;
      const u = clamp01((f - SCAN_AT) / 24);
      this.st.laserPlane.position.set(0, 1.8 + u * 1.4, 4.8 - u * 9.5);
    } else {
      this.st.laserPlane.visible = false;
    }
    void scanP;

    // 4. Deterministic Falling Snow, Steam Plume & Embers via particles25d.ts
    const snowParts = simulateParticles({
      frame: f, fps: FPS,
      spawners: [{
        id: "snow", startFrame: 80, rate: 2.0, max: 135, lifespan: 72, lifespanVariance: 18,
        position: { x: 1.5, y: 6.2, z: 0.5 }, area: { width: 12, height: 1.8, depth: 12 },
        velocity: { x: -0.055, y: -0.085, z: -0.14, varianceX: 0.015, varianceY: 0.015, varianceZ: 0.02 },
      }],
      behaviors: snowBehaviors,
    });
    const snowArr = (this.st.snowPoints.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    snowArr.fill(999);
    snowParts.forEach((p, i) => {
      if (i < 140) { snowArr[i * 3] = p.position.x; snowArr[i * 3 + 1] = p.position.y; snowArr[i * 3 + 2] = p.position.z; }
    });
    this.st.snowPoints.geometry.getAttribute("position").needsUpdate = true;
    (this.st.snowPoints.material as THREE.PointsMaterial).color.set(wire ? "#00F5D4" : "#ffffff");

    // Chimney Steam Plume (+ extra burst at 00:05.5 horn!)
    const hornBurst = f >= HORN_AT && f < HORN_AT + 18 ? 1 : 0;
    const smokeParts = simulateParticles({
      frame: f, fps: FPS,
      spawners: [{
        id: "steam", startFrame: 60, rate: hornBurst ? 2.4 : 1.1, max: 88, lifespan: 44, lifespanVariance: 10,
        position: { x: 0, y: 2.60, z: 3.45 }, area: { width: 0.25, height: 0.15, depth: 0.25 },
        velocity: { x: 0.01, y: hornBurst ? 0.13 : 0.075, z: -0.16, varianceX: 0.018, varianceY: 0.018, varianceZ: 0.02 },
      }],
      behaviors: smokeBehaviors,
    });
    const smokeArr = (this.st.smokePoints.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    smokeArr.fill(999);
    smokeParts.forEach((p, i) => {
      if (i < 90) { smokeArr[i * 3] = p.position.x; smokeArr[i * 3 + 1] = p.position.y; smokeArr[i * 3 + 2] = p.position.z; }
    });
    this.st.smokePoints.geometry.getAttribute("position").needsUpdate = true;
    (this.st.smokePoints.material as THREE.PointsMaterial).color.set(wire ? "#00F5D4" : "#eef4fa");
    (this.st.smokePoints.material as THREE.PointsMaterial).size = wire ? 0.16 : 0.56;
    (this.st.smokePoints.material as THREE.PointsMaterial).opacity = wire ? 0.45 : 0.48;

    // Firebox Embers
    const emberParts = simulateParticles({
      frame: f, fps: FPS,
      spawners: [{
        id: "embers", startFrame: 40, rate: 0.85, max: 38, lifespan: 32, lifespanVariance: 8,
        position: { x: 0, y: 2.55, z: 3.40 }, area: { width: 0.22, height: 0.1, depth: 0.22 },
        velocity: { x: 0.02, y: 0.095, z: -0.15, varianceX: 0.03, varianceY: 0.02, varianceZ: 0.03 },
      }],
      behaviors: emberBehaviors,
    });
    const emberArr = (this.st.emberPoints.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    emberArr.fill(999);
    emberParts.forEach((p, i) => {
      if (i < 40) { emberArr[i * 3] = p.position.x; emberArr[i * 3 + 1] = p.position.y; emberArr[i * 3 + 2] = p.position.z; }
    });
    this.st.emberPoints.geometry.getAttribute("position").needsUpdate = true;
    (this.st.emberPoints.material as THREE.PointsMaterial).color.set(wire ? "#39FF14" : "#ff922b");

    // 5. 2.5D Character on Coach Roof (y = 2.19 exact roof top, using rig25d.ts IK walk + hand poses)
    const walkingEarly = f < 78;
    const walkingWire = f >= 245;
    const walking = walkingEarly || walkingWire;
    const walkU = walkingEarly ? smooth(f / 78) : walkingWire ? smooth((f - 245) / 115) : 1;
    const charZ = walkingEarly ? -2.35 + walkU * 1.15 : walkingWire ? -1.20 + Math.sin(walkU * Math.PI) * 0.55 : -1.20;
    const charY = 2.19; // Coach roof top!

    const hornReact = f >= HORN_AT && f < HORN_AT + 44;
    const blinkCycle = (f % 64) >= 60 ? 1 : 0;
    const heroOpts: HeroOpts = {
      walkPhase: (t * 1.35) % 1,
      walking,
      gesture: hornReact ? "phoneEar" : wire ? "talk" : "openPalm",
      gesturePhase: (t * 1.6) % 1,
      expr: hornReact ? "smile" : wire ? "grin" : "hero",
      blink: blinkCycle,
      mouthOpen: voEnv[f] ?? 0,
      windPhase: t * 2.2,
      breath: Math.sin(t * 2.4),
      wireframe: wire,
    };

    const g = this.heroCv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 1024, 1024);
    g.setTransform(1.024, 0, 0, 1.024, 205, 0);
    drawTrainHero(new Pen(g), heroOpts);
    this.heroTex.needsUpdate = true;
    this.heroMat.map = this.heroTex;
    this.heroDmat.map = this.heroTex;

    this.heroMesh.position.set(0, charY, charZ);
    this.heroMesh.rotation.set(0, Math.atan2(cam.position.x - 0, cam.position.z - charZ), 0);
    this.contactShadow.position.set(0, charY + 0.012, charZ);
    this.contactShadow.visible = !wire;

    return c.look;
  }
}
