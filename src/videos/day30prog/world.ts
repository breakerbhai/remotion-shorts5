// 3D World Orchestrator for Day30ProgressionShort (1032 frames @ 30fps)
// Integrates CC0 Kenney .glb models, motion3js lighting/FogExp2 moods, Z-fighting-free 2.5D actors & deterministic particles.
import * as THREE from "three";
import { applyCinemaMood, type CinemaMood } from "../../utils/motion3js/lib";
import { spring2ndOrder, SEGMENT_ZERO_PALETTE } from "../../utils/segmentZeroStyle";
import { drawSegmentZeroHero, drawSegmentZeroExtra, type HeroExpr, type HeroPose } from "./toon";
import { buildAllStages, type Day30WorldHandles } from "./props3d";
import type { LoadedModels } from "./models";
import { FPS, camAt, stageAt } from "./story";
import voEnvRaw from "./vo_env.json";

const voEnv = voEnvRaw as number[];

function makeActorPlane(w = 1024, h = 1024) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({
    map: tex,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const geo = new THREE.PlaneGeometry(2.15, 2.15);
  geo.translate(0, 0.96, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.renderOrder = 4;
  return { cv, ctx, tex, mesh };
}

function makeContactBlob() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, "rgba(22,12,14,0.48)"); gr.addColorStop(1, "rgba(22,12,14,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.56),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

const MOODS: Record<"autumn" | "sunset" | "night" | "snow" | "flat", CinemaMood> = {
  autumn: {
    skyTop: SEGMENT_ZERO_PALETTE.skyTop,
    skyHorizon: SEGMENT_ZERO_PALETTE.skyHorizon,
    fogColor: "#c8dcf2",
    fogDensity: 0.011,
    hemiSky: "#e6f2ff",
    hemiGround: "#8a785c",
    hemiIntensity: 0.85,
    keyColor: "#fff1d0",
    keyIntensity: 2.5,
    keyPos: [-10, 18, 12],
    rimColor: "#ffcf8c",
    rimIntensity: 0.95,
    rimPos: [10, 9, -12],
  },
  sunset: {
    skyTop: "#7d5d8c",
    skyHorizon: "#f6b26b",
    fogColor: "#eda96d",
    fogDensity: 0.016,
    hemiSky: "#ffd9b3",
    hemiGround: "#6b4f3a",
    hemiIntensity: 0.82,
    keyColor: "#ffbb66",
    keyIntensity: 2.8,
    keyPos: [-14, 10, -8],
    rimColor: "#ffe0a3",
    rimIntensity: 1.35,
    rimPos: [8, 7, -14],
  },
  night: {
    skyTop: "#091226",
    skyHorizon: "#1e3256",
    fogColor: "#14223d",
    fogDensity: 0.026,
    hemiSky: "#4f6d9e",
    hemiGround: "#1c2230",
    hemiIntensity: 0.55,
    keyColor: "#8cb4f5",
    keyIntensity: 0.95,
    keyPos: [8, 14, 10],
    rimColor: "#ffb85c",
    rimIntensity: 1.1,
    rimPos: [-6, 6, -6],
  },
  snow: {
    skyTop: "#2c4d7a",
    skyHorizon: "#85a6cc",
    fogColor: "#7ea0c7",
    fogDensity: 0.032,
    hemiSky: "#d4e6ff",
    hemiGround: "#6b7c94",
    hemiIntensity: 0.88,
    keyColor: "#e6f0ff",
    keyIntensity: 1.85,
    keyPos: [-8, 16, 10],
    rimColor: "#ffe3a8",
    rimIntensity: 0.85,
    rimPos: [6, 6, -8],
  },
  flat: {
    skyTop: "#78c8ff",
    skyHorizon: "#bfe4ff",
    fogColor: "#bfe4ff",
    fogDensity: 0.002,
    hemiSky: "#ffffff",
    hemiGround: "#aaaaaa",
    hemiIntensity: 1.15,
    keyColor: "#ffffff",
    keyIntensity: 1.4,
    keyPos: [0, 15, 10],
    rimColor: "#ffffff",
    rimIntensity: 0.0,
    rimPos: [0, 5, -10],
  },
};

export class Day30World {
  root = new THREE.Group();
  private st: Day30WorldHandles;
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private fog = new THREE.FogExp2("#c6daf2", 0.011);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;

  private hero = makeActorPlane();
  private extras: ReturnType<typeof makeActorPlane>[] = [];
  private heroShadow = makeContactBlob();
  private snowBaseY: Float32Array;

  constructor(models: LoadedModels) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { cTop: { value: new THREE.Color("#4a7fc7") }, cHor: { value: new THREE.Color("#c6daf2") } },
      vertexShader: "varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 cTop,cHor; varying vec3 vP; void main(){ float h=clamp(normalize(vP).y*1.5,0.0,1.0); gl_FragColor=vec4(mix(cHor,cTop,smoothstep(0.0,1.0,h)),1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), this.skyMat);
    this.sky.frustumCulled = false; this.sky.renderOrder = -1;
    R.add(this.sky);

    this.hemi = new THREE.HemisphereLight("#e6f2ff", "#8a785c", 0.85);
    this.sun = new THREE.DirectionalLight("#fff1d0", 2.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.025;
    const sc = this.sun.shadow.camera;
    sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 2; sc.far = 60;
    this.sun.position.set(-10, 18, 12);

    this.rim = new THREE.DirectionalLight("#ffcf8c", 0.95);
    this.rim.position.set(10, 9, -12);
    R.add(this.hemi, this.sun, this.rim);

    this.st = buildAllStages(models);
    R.add(this.st.group);
    R.add(this.hero.mesh, this.heroShadow);

    const snowAttr = this.st.snowFlakes.geometry.getAttribute("position") as THREE.BufferAttribute;
    this.snowBaseY = new Float32Array(snowAttr.count);
    for (let i = 0; i < snowAttr.count; i++) this.snowBaseY[i] = snowAttr.getY(i);

    for (let i = 0; i < 6; i++) {
      const ex = makeActorPlane();
      ex.mesh.visible = false;
      ex.mesh.renderOrder = 2;
      this.extras.push(ex);
      R.add(ex.mesh);
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS;
    const stage = stageAt(f);

    const c = camAt(f);
    cam.position.copy(c.pos);
    cam.lookAt(c.look);
    cam.up.set(0, 1, 0);
    cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 500;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();

    // Hide all stages cleanly then enable active
    this.st.day30Road.visible = false;
    this.st.hookTrainGroup.visible = false;
    this.st.nightStationGroup.visible = false;
    this.st.day1FlatGroup.visible = false;
    this.st.day9CheapGroup.visible = false;
    this.st.day20SnowGroup.visible = false;
    this.st.skillCardMesh.visible = false;
    this.st.reviewsGroup.visible = false;
    this.st.panelsGroup.visible = false;
    this.st.shellGroup.visible = false;
    this.st.muzzleGlow.visible = false;
    this.extras.forEach((e) => { e.mesh.visible = false; });

    // Vary practical light intensities (never toggle light.visible per motion3js determinism contract)
    this.st.stationLanternLight.intensity = 0;
    this.st.stationHeadlight.intensity = 0;
    this.st.snowHeadlightLight.intensity = 0;

    if (stage === "hookTrain") {
      applyCinemaMood(MOODS.sunset, this.skyMat.uniforms as { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } }, this.fog, this.hemi, this.sun, this.rim);
    } else if (stage === "hookStation") {
      applyCinemaMood(MOODS.night, this.skyMat.uniforms as { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } }, this.fog, this.hemi, this.sun, this.rim);
      this.st.stationLanternLight.intensity = 7.5;
      this.st.stationHeadlight.intensity = 8.5;
    } else if (stage === "day20Snow") {
      applyCinemaMood(MOODS.snow, this.skyMat.uniforms as { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } }, this.fog, this.hemi, this.sun, this.rim);
      this.st.snowHeadlightLight.intensity = 8.0;
    } else if (stage === "day1Flat" || stage === "ctaFlat" || stage === "day9Cheap") {
      applyCinemaMood(MOODS.flat, this.skyMat.uniforms as { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } }, this.fog, this.hemi, this.sun, this.rim);
    } else {
      applyCinemaMood(MOODS.autumn, this.skyMat.uniforms as { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } }, this.fog, this.hemi, this.sun, this.rim);
    }
    this.sky.position.copy(cam.position);
    scene.fog = this.fog;

    let hx = -0.32, hy = 0, hz = 0.35;
    let expr: HeroExpr = "smug";
    let pose: HeroPose = "stand";
    let heroScale = 1.0;

    const placeExtra = (idx: number, x: number, y: number, z: number, sc: number, coat: string, hat: string, exExpr: "smug" | "sad" | "cheer" | "monocle", flat2d = false) => {
      const ex = this.extras[idx];
      if (!ex) return;
      ex.ctx.clearRect(0, 0, 1024, 1024);
      drawSegmentZeroExtra(ex.ctx, coat, hat, exExpr, flat2d);
      ex.tex.needsUpdate = true;
      ex.mesh.visible = true;
      ex.mesh.position.set(x, y, z);
      ex.mesh.scale.setScalar(sc);
      ex.mesh.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0);
    };

    if (stage === "hookRoad") {
      this.st.day30Road.visible = true;
      this.st.shellGroup.visible = true;
      this.st.muzzleGlow.visible = true;
      this.st.shellGroup.position.set(0.38, 1.52, -0.25 + Math.sin(t * 8) * 0.03);
      placeExtra(0, -1.45, 0, -2.5, 0.85, "#4d5e46", "#3d4d38", "smug");
      placeExtra(1, 1.75, 0, -2.4, 0.85, "#4d5e46", "#3d4d38", "smug");
      placeExtra(2, 0.65, 1.65, -4.9, 0.72, "#242830", "#181c22", "monocle");
    } else if (stage === "hookTrain") {
      this.st.hookTrainGroup.visible = true;
      const trX = -((t * 3.0) % 2.4) + 0.6;
      this.st.hilltopTrain.position.x = trX;
      this.st.trainSmokePuffs.forEach((p, idx) => {
        const cyc = ((t * 1.8 + idx * 0.25) % 1);
        p.position.set(4.5 - cyc * 4.4, 3.05 + cyc * 1.15, Math.sin(t * 4 + idx) * 0.12);
        p.scale.setScalar(0.65 + cyc * 1.1);
      });
      hx = trX; hy = 2.38; hz = 0.18;
      pose = "balance"; expr = "smug"; heroScale = 0.88;
    } else if (stage === "hookStation") {
      this.st.nightStationGroup.visible = true;
      hx = -0.58; hy = 0.45; hz = 0.68;
      pose = "lean"; expr = "smug";
    } else if (stage === "day1Flat") {
      this.st.day1FlatGroup.visible = true;
      hx = -0.55; hy = 0.0; hz = 0.45;
      pose = "stiff"; expr = t > 5.2 ? "shocked" : "smug";
    } else if (stage === "day9Cheap") {
      this.st.day9CheapGroup.visible = true;
      this.st.day9Train.position.x = Math.sin(t * 1.4) * 0.4;
      hx = -0.65; hy = 0; hz = 0.45;
      pose = "tpose"; expr = "determined";
      placeExtra(0, 0.85, 0, 0.20, 0.96, "#45586e", "#2b384a", "smug");
    } else if (stage === "day20Snow") {
      this.st.day20SnowGroup.visible = true;
      const posAttr = this.st.snowFlakes.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const ny = ((this.snowBaseY[i] - t * (1.2 + (i % 5) * 0.22)) % 7 + 7) % 7;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;
      hx = 0.45; hy = 0; hz = 0.55;
      pose = "wave"; expr = "smug";
    } else if (stage === "day30Payoff" || stage === "cta3D") {
      this.st.day30Road.visible = true;
      this.st.muzzleGlow.visible = stage === "day30Payoff" && t < 15.0;
      const cheerNow = stage === "day30Payoff" && t >= 15.0;
      hx = -0.15; hy = 0; hz = 0.35;
      pose = cheerNow ? "cheer" : "stand";
      expr = cheerNow ? "happy" : t > 16.5 && t < 17.4 ? "shocked" : "smug";
      placeExtra(0, -1.45, 0, -2.5, 0.85, "#4d5e46", "#3d4d38", cheerNow ? "cheer" : "smug");
      placeExtra(1, 1.75, 0, -2.4, 0.85, "#4d5e46", "#3d4d38", cheerNow ? "cheer" : "smug");
      placeExtra(2, 0.65, 1.65, -4.9, 0.72, "#242830", "#181c22", "monocle");
    } else if (stage === "skillCard") {
      this.st.day30Road.visible = true;
      this.st.skillCardMesh.visible = true;
      const pop = spring2ndOrder((t - 18.4) / 0.45);
      const centerZoom = t >= 21.8 ? spring2ndOrder((t - 21.8) / 0.35) : 0;
      this.st.skillCardMesh.position.set(0.55 * (1 - centerZoom), 1.48 - 0.05 * centerZoom, 0.45 + 0.95 * centerZoom);
      this.st.skillCardMesh.scale.setScalar((0.85 + 0.15 * pop) * (1 + 0.58 * centerZoom));
      this.st.skillCardMesh.rotation.set(0, -0.18 * (1 - centerZoom), 0);
      hx = -0.45; hy = 0; hz = 0.30;
      pose = "holdCard"; expr = t < 20.6 ? "shocked" : "smug";
      placeExtra(2, 0.65, 1.65, -4.9, 0.72, "#242830", "#181c22", "monocle");
    } else if (stage === "reviewRain") {
      this.st.day30Road.visible = true;
      this.st.skillCardMesh.visible = true;
      this.st.skillCardMesh.position.set(0, 0.05, 1.15);
      this.st.skillCardMesh.rotation.set(-Math.PI / 2, 0, 0);
      this.st.skillCardMesh.scale.setScalar(1.0);
      this.st.reviewsGroup.visible = true;
      const dt = t - 22.8;
      for (const it of this.st.reviewItems) {
        const y = ((it.y0 - dt * it.speed) % 4.5 + 4.5) % 4.5 - 0.2;
        it.mesh.position.set(it.x0, y, it.z0);
        it.mesh.rotation.z = dt * it.spin * 0.4;
      }
      hx = 0; hy = 0; hz = 0.25;
      pose = "cheer"; expr = "happy";
      placeExtra(0, -1.45, 0, -2.3, 0.85, "#4d5e46", "#3d4d38", "cheer");
    } else if (stage === "editorPanels") {
      this.st.day30Road.visible = true;
      this.st.panelsGroup.visible = true;
      this.st.panelMeshes.forEach((pm, idx) => {
        const startT = 25.0 + idx * 1.15;
        if (t >= startT) {
          pm.visible = true;
          const s = spring2ndOrder((t - startT) / 0.35);
          pm.scale.setScalar(s);
          pm.position.y = 2.45 + idx * 0.06 + Math.sin(t * 2 + idx) * 0.03;
        }
      });
      hx = 0; hy = 0; hz = 0.35;
      pose = "summon"; expr = t > 26.8 ? "smug" : "happy";
      placeExtra(0, -1.45, 0, -2.5, 0.85, "#4d5e46", "#3d4d38", "smug");
      placeExtra(1, 1.75, 0, -2.4, 0.85, "#4d5e46", "#3d4d38", "smug");
    } else if (stage === "ctaFlat") {
      this.st.day1FlatGroup.visible = true;
      hx = 0; hy = 0; hz = 0.65;
      pose = "stand"; expr = "smug";
      const crowdPos: [number, number, string][] = [
        [-1.35, 0.25, "#c94c4c"], [1.35, 0.25, "#4c78c9"], [-1.7, -0.75, "#529e58"], [1.65, -0.75, "#c9a23c"], [-0.85, -1.15, "#8c58b0"],
      ];
      crowdPos.forEach(([cx, cz, col], i) => placeExtra(i, cx, 0, cz, 0.88, col, "#333", "sad", true));
    }

    this.hero.ctx.clearRect(0, 0, 1024, 1024);
    const blink = (f % 84) >= 81;
    drawSegmentZeroHero(this.hero.ctx, {
      expr,
      pose,
      walkPhase: (t * 1.4) % 1,
      scarfWave: t,
      mouthOpen: voEnv[f] ?? 0,
      blink,
      headTilt: Math.sin(t * 2.1) * 0.04,
      bodyLean: Math.sin(t * 1.7) * 0.03,
      squashY: 1 + Math.sin(t * 3.1) * 0.018,
      armRaise: stage === "editorPanels" ? Math.min(1, (t - 24.8) / 0.4) : 1,
    });
    this.hero.tex.needsUpdate = true;
    this.hero.mesh.position.set(hx, hy, hz);
    this.hero.mesh.scale.setScalar(heroScale);
    this.hero.mesh.rotation.set(0, Math.atan2(cam.position.x - hx, cam.position.z - hz), 0);
    this.heroShadow.position.set(hx, hy + 0.02, hz);
    this.heroShadow.visible = stage !== "day1Flat" && stage !== "ctaFlat";
  }
}
