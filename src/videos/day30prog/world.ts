// 3D World Orchestrator for Day30ProgressionShort (1032 frames @ 30fps)
// Manages stage switching, lighting, 2.5D Segment Zero billboard actors, contact shadows, and physics rain.
import * as THREE from "three";
import { spring2ndOrder, SEGMENT_ZERO_PALETTE } from "../../utils/segmentZeroStyle";
import { drawSegmentZeroHero, drawSegmentZeroExtra, type HeroExpr, type HeroPose } from "./toon";
import { buildAllStages, type Day30WorldHandles } from "./props3d";
import { FPS, camAt, stageAt } from "./story";
import voEnvRaw from "./vo_env.json";

const voEnv = voEnvRaw as number[];

function makeActorPlane(w = 1024, h = 1024) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(2.15, 2.15);
  geo.translate(0, 0.96, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return { cv, tex, mesh };
}

function makeContactBlob() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, "rgba(22,12,14,0.45)"); gr.addColorStop(1, "rgba(22,12,14,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.52), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export class Day30World {
  root = new THREE.Group();
  private st: Day30WorldHandles;
  private skyMat: THREE.ShaderMaterial;
  private sky: THREE.Mesh;
  private fog = new THREE.Fog("#c6daf2", 24, 160);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;

  private hero = makeActorPlane();
  private extras: ReturnType<typeof makeActorPlane>[] = [];
  private heroShadow = makeContactBlob();

  constructor() {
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

    this.hemi = new THREE.HemisphereLight("#e6f2ff", "#8a785c", 0.78);
    this.sun = new THREE.DirectionalLight("#fff2d6", 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 2; sc.far = 60;
    this.sun.position.set(-10, 18, 12);
    R.add(this.hemi, this.sun);

    this.st = buildAllStages();
    R.add(this.st.group);
    R.add(this.hero.mesh, this.heroShadow);

    for (let i = 0; i < 6; i++) {
      const ex = makeActorPlane();
      ex.mesh.visible = false;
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

    // Sky & lighting mood per stage
    if (stage === "hookTrain") {
      this.skyMat.uniforms.cTop.value.set("#8f6f96");
      this.skyMat.uniforms.cHor.value.set("#f5b878");
      this.fog.color.set("#e8b07a"); this.fog.near = 20; this.fog.far = 110;
      this.sun.intensity = 2.6; this.hemi.intensity = 0.72;
    } else if (stage === "hookStation") {
      this.skyMat.uniforms.cTop.value.set("#0e1830");
      this.skyMat.uniforms.cHor.value.set("#283c60");
      this.fog.color.set("#1c2b48"); this.fog.near = 14; this.fog.far = 75;
      this.sun.intensity = 0.9; this.hemi.intensity = 0.45;
    } else if (stage === "day20Snow") {
      this.skyMat.uniforms.cTop.value.set("#365985");
      this.skyMat.uniforms.cHor.value.set("#89a8cc");
      this.fog.color.set("#85a4c8"); this.fog.near = 8; this.fog.far = 48;
      this.sun.intensity = 1.9; this.hemi.intensity = 0.75;
    } else {
      this.skyMat.uniforms.cTop.value.set(SEGMENT_ZERO_PALETTE.skyTop);
      this.skyMat.uniforms.cHor.value.set(SEGMENT_ZERO_PALETTE.skyHorizon);
      this.fog.color.set(SEGMENT_ZERO_PALETTE.skyHorizon); this.fog.near = 26; this.fog.far = 140;
      this.sun.intensity = 2.4; this.hemi.intensity = 0.78;
    }
    this.sky.position.copy(cam.position);
    scene.fog = this.fog;

    // Hero pose/expression defaults
    let hx = -0.32, hy = 0, hz = 0.35;
    let expr: HeroExpr = "smug";
    let pose: HeroPose = "stand";
    let heroScale = 1.0;

    const placeExtra = (idx: number, x: number, y: number, z: number, sc: number, coat: string, hat: string, exExpr: "smug" | "sad" | "cheer" | "monocle", flat2d = false) => {
      const ex = this.extras[idx];
      if (!ex) return;
      const g = ex.cv.getContext("2d")!;
      g.clearRect(0, 0, 1024, 1024);
      drawSegmentZeroExtra(g, coat, hat, exExpr, flat2d);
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
      this.st.shellGroup.position.set(0.32, 1.48, -0.35 + Math.sin(t * 8) * 0.03);
      placeExtra(0, -1.45, 0, -2.5, 0.85, "#4d5e46", "#3d4d38", "smug");
      placeExtra(1, 1.75, 0, -2.4, 0.85, "#4d5e46", "#3d4d38", "smug");
      placeExtra(2, 0.65, 1.55, -4.7, 0.72, "#242830", "#181c22", "monocle");
    } else if (stage === "hookTrain") {
      this.st.hookTrainGroup.visible = true;
      this.st.hilltopTrain.position.x = -((t * 3.2) % 3.5) + 1.2;
      hx = 0; hy = 2.72; hz = 0.2;
      pose = "balance"; expr = "smug"; heroScale = 0.88;
    } else if (stage === "hookStation") {
      this.st.nightStationGroup.visible = true;
      hx = -0.35; hy = 0.60; hz = 0.55;
      pose = "lean"; expr = "smug";
    } else if (stage === "day1Flat") {
      this.st.day1FlatGroup.visible = true;
      hx = -0.55; hy = 0.0; hz = 0.35;
      pose = "stiff"; expr = t > 5.2 ? "shocked" : "smug";
    } else if (stage === "day9Cheap") {
      this.st.day9CheapGroup.visible = true;
      this.st.day9Train.position.x = Math.sin(t * 1.4) * 0.4;
      hx = -0.65; hy = 0; hz = 0.35;
      pose = "tpose"; expr = "determined";
      placeExtra(0, 0.85, 0, 0.25, 0.96, "#45586e", "#2b384a", "smug");
    } else if (stage === "day20Snow") {
      this.st.day20SnowGroup.visible = true;
      hx = 0.35; hy = 0; hz = 0.45;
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
      placeExtra(2, 0.65, 1.55, -4.7, 0.72, "#242830", "#181c22", "monocle");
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
      placeExtra(2, 0.65, 1.55, -4.7, 0.72, "#242830", "#181c22", "monocle");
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
      hx = 0; hy = 0; hz = 0.55;
      pose = "stand"; expr = "smug";
      // Generic sad crowd around Day 1 road
      const crowdPos: [number, number, string][] = [
        [-1.35, 0.2, "#c94c4c"], [1.35, 0.2, "#4c78c9"], [-1.7, -0.8, "#529e58"], [1.65, -0.8, "#c9a23c"], [-0.85, -1.2, "#8c58b0"],
      ];
      crowdPos.forEach(([cx, cz, col], i) => placeExtra(i, cx, 0, cz, 0.88, col, "#333", "sad", true));
    }

    // Paint Hero Billboard Canvas
    const hg = this.hero.cv.getContext("2d")!;
    hg.clearRect(0, 0, 1024, 1024);
    const blink = (f % 84) >= 81;
    drawSegmentZeroHero(hg, {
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
    this.heroShadow.position.set(hx, hy + 0.015, hz);
    this.heroShadow.visible = stage !== "day1Flat" && stage !== "ctaFlat";
  }
}
