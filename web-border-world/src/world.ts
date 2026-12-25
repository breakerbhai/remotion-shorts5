import * as THREE from "three";
import {
  createBattlefield,
  createFighterJet,
  createIndianTank,
  createMissile,
  getBattlefieldGroundHeight,
  type BattlefieldHandle,
  type FighterJetHandle,
  type MissileHandle,
  type TankHandle,
} from "../../src/kit/military";
import { BattlefieldFX } from "./fx";
import { NEXT_UNLOCK_GOAL } from "./milestones";
import { BorderPopulation, type SoldierAgent } from "./npcAI";

function makeLaunchpadSignTexture(count: number, goal: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#18181B";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = "#22C55E";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = "#4ADE80";
  ctx.font = "900 30px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🔓 S-400 + BRAHMOS + RAFALE", 256, 62);

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 28px Arial Black, Impact, sans-serif";
  ctx.fillText(`${count.toLocaleString("en-IN")}+ DEPLOYED · NEXT: AGNI-5`, 256, 114);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillText(`${count.toLocaleString("en-IN")} / ${goal.toLocaleString("en-IN")} FOLLOWERS`, 256, 158);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class BorderWorld {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly population: BorderPopulation;
  public readonly fx: BattlefieldFX;

  private battlefield: BattlefieldHandle;
  private tank: TankHandle;
  private jet: FighterJetHandle;
  private missile: MissileHandle;
  private brahmosProp: MissileHandle;

  // Dynamic expanded environment handles for clean disposal
  private extGroundGeo: THREE.PlaneGeometry;
  private extGroundMat: THREE.MeshStandardMaterial;
  private expandedSkyGeo: THREE.SphereGeometry;
  private expandedSkyMat: THREE.MeshBasicMaterial;
  private campPostGeo: THREE.BoxGeometry;
  private campRailGeo: THREE.BoxGeometry;
  private campSteelMat: THREE.MeshStandardMaterial;
  private launchpadMats: THREE.Material[] = [];
  private launchpadGeos: THREE.BufferGeometry[] = [];
  private signTex: THREE.CanvasTexture;
  private lockRing1!: THREE.Mesh;
  private lockRing2!: THREE.Mesh;
  private signMesh!: THREE.Mesh;

  // Tank state
  private tankPos = new THREE.Vector3(0, 0, 1.4);
  private tankDir = 1;
  private tankTrackPhase = 0;
  private tankFireTimer = 4.5;
  private tankRecoil = 0;
  private tankTurretYaw = 0;

  // Jet & Missile flyover state
  private jetActive = true;
  private jetProgress = 0.15;
  private jetCooldown = 0;
  private jetTrailTimer = 0;
  private missileDropped = false;
  private missileExploded = false;
  private missilePos = new THREE.Vector3();
  private missileVel = new THREE.Vector3();

  // Camera & Controls state
  private camTarget = new THREE.Vector3(0, 1.4, 14.0);
  private desiredTarget = new THREE.Vector3(0, 1.4, 14.0);
  private camDist = 28.0;
  private desiredDist = 28.0;
  private camYaw = 0.0;
  private camPitch = 0.44;

  private focusedAgent: SoldierAgent | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();

    const w = window.innerWidth;
    const h = window.innerHeight;

    // 1. Population & Zero-Overlap Metrics first so Ground/Fog/Camera scale dynamically
    this.population = new BorderPopulation();
    const m = this.population.metrics;

    this.scene.fog = new THREE.Fog("#C9B491", m.fogNear, m.fogFar);
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.3, m.skyRadius + 120);

    this.desiredTarget.set(0, 1.4, Math.min(18, (m.minZ + m.maxZ) * 0.25));
    this.camTarget.copy(this.desiredTarget);
    this.desiredDist = m.overviewDist;
    this.camDist = m.overviewDist;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = false;

    const hemi = new THREE.HemisphereLight("#FFF3D6", "#5E513B", 1.15);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight("#FFE7BA", 1.85);
    sun.position.set(24, 38, 22);
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight("#94A3B8", 0.42);
    fill.position.set(-22, 14, -28);
    this.scene.add(fill);

    // 2. Core Battlefield + Dynamic Expanded Parade Ground & Sky Dome
    this.battlefield = createBattlefield({
      inkOutlines: true,
      dustIntensity: 0.55,
      castShadow: false,
      receiveShadow: false,
      showWatchtower: true,
      showTiranga: true,
      showOutpostTents: true,
    });
    this.scene.add(this.battlefield.group);

    this.extGroundGeo = new THREE.PlaneGeometry(m.campGroundWidth, m.campGroundDepth, 80, 80);
    this.extGroundGeo.rotateX(-Math.PI / 2);
    this.extGroundGeo.translate(0, -0.02, m.campCenterZ);
    const extPos = this.extGroundGeo.getAttribute("position");
    for (let i = 0; i < extPos.count; i++) {
      const px = extPos.getX(i);
      const pz = extPos.getZ(i);
      extPos.setY(i, getBattlefieldGroundHeight(px, pz) - 0.015);
    }
    extPos.needsUpdate = true;
    this.extGroundGeo.computeVertexNormals();

    this.extGroundMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FFFFFF"),
      map: this.battlefield.textures.groundMap,
      bumpMap: this.battlefield.textures.groundBump,
      bumpScale: 0.065,
      roughnessMap: this.battlefield.textures.groundRoughness,
      roughness: 0.92,
      metalness: 0.03,
    });
    this.scene.add(new THREE.Mesh(this.extGroundGeo, this.extGroundMat));

    this.expandedSkyGeo = new THREE.SphereGeometry(m.skyRadius, 28, 18);
    this.expandedSkyMat = new THREE.MeshBasicMaterial({
      map: this.battlefield.textures.skyMap,
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(this.expandedSkyGeo, this.expandedSkyMat));

    // Dynamic camp perimeter fence enclosing the expanded parade field (ready for 500+ jawans)
    this.campPostGeo = new THREE.BoxGeometry(0.14, 2.2, 0.14);
    this.campRailGeo = new THREE.BoxGeometry(1, 0.07, 0.07);
    this.campSteelMat = new THREE.MeshStandardMaterial({ color: "#3A332A", roughness: 0.78, metalness: 0.55 });
    const padX = Math.ceil(m.layoutWidth * 0.5 + 8);
    const backZ = Math.ceil(m.maxZ + 12);
    const postPositions: Array<[number, number]> = [];
    for (let x = -padX; x <= padX; x += 5) postPositions.push([x, backZ]);
    for (let z = -2; z <= backZ; z += 5) {
      postPositions.push([-padX, z]);
      postPositions.push([padX, z]);
    }
    const postInst = new THREE.InstancedMesh(this.campPostGeo, this.campSteelMat, postPositions.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < postPositions.length; i++) {
      const [px, pz] = postPositions[i];
      const py = getBattlefieldGroundHeight(px, pz);
      dummy.position.set(px, py + 1.05, pz);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    }
    postInst.instanceMatrix.needsUpdate = true;
    this.scene.add(postInst);

    const backRail = new THREE.Mesh(this.campRailGeo, this.campSteelMat);
    backRail.position.set(0, 1.5, backZ);
    backRail.scale.set(padX * 2, 1, 1);
    this.scene.add(backRail);

    // 3. Day 2 Locked Command Centre Launchpad (BrahMos + Rafale Goal Visual)
    const launchpad = new THREE.Group();
    const lpX = 10.5;
    const lpZ = -2.2;
    const lpY = getBattlefieldGroundHeight(lpX, lpZ);
    launchpad.position.set(lpX, lpY, lpZ);
    this.scene.add(launchpad);

    const padGeo = new THREE.CylinderGeometry(2.5, 2.8, 0.34, 16);
    const padMat = new THREE.MeshStandardMaterial({ color: "#4B5563", roughness: 0.85, metalness: 0.2 });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.y = 0.17;
    launchpad.add(padMesh);

    this.brahmosProp = createMissile({
      serial: "BRAHMOS-II",
      isFiring: false,
      position: [0, 1.8, 0],
      rotation: [0.35, 0, -0.22],
      scale: 1.45,
    });
    launchpad.add(this.brahmosProp.group);

    const ringGeo1 = new THREE.TorusGeometry(2.15, 0.07, 10, 40);
    const ringGeo2 = new THREE.TorusGeometry(1.65, 0.06, 10, 40);
    const lockMat = new THREE.MeshBasicMaterial({
      color: "#22C55E",
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    this.lockRing1 = new THREE.Mesh(ringGeo1, lockMat);
    this.lockRing1.position.y = 1.7;
    this.lockRing1.rotation.x = Math.PI / 2;
    launchpad.add(this.lockRing1);

    this.lockRing2 = new THREE.Mesh(ringGeo2, lockMat);
    this.lockRing2.position.y = 2.5;
    launchpad.add(this.lockRing2);

    this.signTex = makeLaunchpadSignTexture(m.totalNpcCount, NEXT_UNLOCK_GOAL);
    const signGeo = new THREE.PlaneGeometry(3.3, 1.24);
    const signMat = new THREE.MeshBasicMaterial({ map: this.signTex, side: THREE.DoubleSide });
    this.signMesh = new THREE.Mesh(signGeo, signMat);
    this.signMesh.position.set(0, 4.0, 0.1);
    launchpad.add(this.signMesh);

    this.launchpadGeos.push(padGeo, ringGeo1, ringGeo2, signGeo);
    this.launchpadMats.push(padMat, lockMat, signMat);

    // 4. Patrolling Indian Battle Tank (Arjun MBT)
    this.tank = createIndianTank({
      scale: 0.85,
      rotationY: -Math.PI / 2,
      unitNumber: "42",
      baNumber: "08X 4219",
      showTiranga: true,
      inkOutlines: true,
      castShadow: false,
      receiveShadow: false,
      headlightsOn: true,
    });
    this.tankPos.y = getBattlefieldGroundHeight(this.tankPos.x, this.tankPos.z);
    this.tank.group.position.copy(this.tankPos);
    this.scene.add(this.tank.group);

    // 5. Fighter Jet & Guided Missile
    this.jet = createFighterJet({
      scale: 0.78,
      unitCode: "IAF-01",
      afterburner: 1.25,
      throttle: 1.0,
      inkOutlines: true,
      castShadow: false,
      receiveShadow: false,
    });
    this.scene.add(this.jet.group);

    this.missile = createMissile({
      scale: 1.15,
      isFiring: false,
      dropPhase: 0,
      plumeIntensity: 1.1,
      inkOutlines: true,
      castShadow: false,
      receiveShadow: false,
    });
    this.missile.group.visible = false;
    this.scene.add(this.missile.group);

    // 6. FX & Full 342+ Zero-Overlap Instanced Population
    this.fx = new BattlefieldFX();
    this.scene.add(this.fx.group);
    this.scene.add(this.population.group);

    this.updateCameraTransform(1);
  }

  public getFocusedAgent(): SoldierAgent | null {
    return this.focusedAgent;
  }

  public focusAgent(agent: SoldierAgent): void {
    this.focusedAgent = agent;
    this.desiredDist = 5.4;
    this.camPitch = 0.28;
    this.camYaw = 0;
    this.desiredTarget.set(agent.x, agent.y + 1.12, agent.z);
  }

  public freeCam(): void {
    this.focusedAgent = null;
    this.fx.setHighlight(false);
  }

  public resetOverview(): void {
    this.freeCam();
    const m = this.population.metrics;
    this.desiredTarget.set(0, 1.4, Math.min(18, (m.minZ + m.maxZ) * 0.25));
    this.desiredDist = m.overviewDist;
    this.camYaw = 0;
    this.camPitch = 0.44;
  }

  public panByScreenDelta(dxPx: number, dyPx: number): void {
    if (this.focusedAgent) return;
    const m = this.population.metrics;
    const scale = this.desiredDist * 0.0022;
    const cosY = Math.cos(this.camYaw);
    const sinY = Math.sin(this.camYaw);
    this.desiredTarget.x -= (dxPx * cosY + dyPx * sinY) * scale;
    this.desiredTarget.z -= (-dxPx * sinY + dyPx * cosY) * scale;

    this.desiredTarget.x = THREE.MathUtils.clamp(this.desiredTarget.x, m.panMinX, m.panMaxX);
    this.desiredTarget.z = THREE.MathUtils.clamp(this.desiredTarget.z, m.panMinZ, m.panMaxZ);
    this.desiredTarget.y = getBattlefieldGroundHeight(this.desiredTarget.x, this.desiredTarget.z) + 1.2;
  }

  public zoomByFactor(factor: number): void {
    const m = this.population.metrics;
    this.desiredDist = THREE.MathUtils.clamp(this.desiredDist * factor, 4.2, m.maxZoomOut);
  }

  public resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private updateTank(dt: number, elapsed: number): void {
    const speed = 2.0;
    const halfSpan = Math.min(18, Math.max(9, this.population.metrics.layoutWidth * 0.35));
    this.tankPos.x += this.tankDir * speed * dt;
    if (this.tankPos.x > halfSpan - 6) {
      this.tankPos.x = halfSpan - 6;
      this.tankDir = -1;
    } else if (this.tankPos.x < -halfSpan) {
      this.tankPos.x = -halfSpan;
      this.tankDir = 1;
    }

    this.tankPos.z = 1.4 + Math.sin(this.tankPos.x * 0.12) * 0.7;
    this.tankPos.y = getBattlefieldGroundHeight(this.tankPos.x, this.tankPos.z);
    this.tank.group.position.copy(this.tankPos);

    const targetHullRot = this.tankDir > 0 ? -Math.PI / 2 : Math.PI / 2;
    this.tank.group.rotation.y += (targetHullRot - this.tank.group.rotation.y) * Math.min(1, dt * 4);
    this.tankTrackPhase += dt * 2.8 * this.tankDir;

    const desiredWorldTurretYaw = Math.sin(elapsed * 0.45) * 0.35;
    this.tankTurretYaw = desiredWorldTurretYaw - this.tank.group.rotation.y;

    this.tankFireTimer -= dt;
    if (this.tankFireTimer <= 0) {
      this.tankFireTimer = 5.5 + Math.random() * 3.5;
      this.tankRecoil = 1.0;

      const worldAimAngle = desiredWorldTurretYaw;
      const muzzlePos = new THREE.Vector3(
        this.tankPos.x - Math.sin(worldAimAngle) * 4.2,
        this.tankPos.y + 1.85,
        this.tankPos.z - Math.cos(worldAimAngle) * 4.2
      );
      const impactPos = new THREE.Vector3(
        this.tankPos.x - Math.sin(worldAimAngle) * 32,
        getBattlefieldGroundHeight(this.tankPos.x, -30) + 0.8,
        -30 - Math.random() * 6
      );
      this.fx.spawnMuzzleBlast(muzzlePos, true);
      this.fx.spawnTracer(muzzlePos, impactPos, true, 3.2);
      setTimeout(() => {
        this.fx.spawnExplosion(impactPos);
      }, 280);
    }

    this.tankRecoil = Math.max(0, this.tankRecoil - dt * 2.4);
    this.tank.setPose({
      turretYaw: this.tankTurretYaw,
      gunElevation: 0.08,
      recoil: this.tankRecoil,
      trackPhase: this.tankTrackPhase,
      hmgYaw: Math.sin(elapsed * 1.1) * 0.4,
    });
  }

  private updateJetAndMissile(dt: number, elapsed: number): void {
    if (!this.jetActive) {
      this.jetCooldown -= dt;
      if (this.jetCooldown <= 0) {
        this.jetActive = true;
        this.jetProgress = 0;
        this.missileDropped = false;
        this.missileExploded = false;
        this.missile.group.visible = false;
        this.jet.group.visible = true;
      }
      return;
    }

    this.jetProgress += dt * 0.14;
    if (this.jetProgress >= 1) {
      this.jetActive = false;
      this.jet.group.visible = false;
      this.jetCooldown = 3.5;
      return;
    }

    const x = THREE.MathUtils.lerp(-58, 58, this.jetProgress);
    const y = 15.5 + Math.sin(this.jetProgress * Math.PI) * 2.5;
    const z = -25.0 - Math.sin(this.jetProgress * Math.PI * 1.5) * 4.0;
    this.jet.group.position.set(x, y, z);
    this.jet.group.rotation.set(0.05, -Math.PI / 2, -0.22 * Math.cos(this.jetProgress * Math.PI));
    this.jet.setFlightState({
      throttle: 1.0,
      afterburner: 1.3,
      canardDeflection: Math.sin(elapsed * 2) * 0.15,
      time: elapsed,
    });

    this.jetTrailTimer -= dt;
    if (this.jetTrailTimer <= 0) {
      this.jetTrailTimer = 0.09;
      this.fx.spawnPuff(new THREE.Vector3(x - 3.8, y, z), "#E2E8F0", 0.55, 2.2, 1.1, 0.25, 0.35);
    }

    if (!this.missileDropped && this.jetProgress > 0.36) {
      this.missileDropped = true;
      this.missilePos.set(x, y - 1.1, z);
      this.missileVel.set(9.5, -5.5, -7.2);
      this.missile.group.visible = true;
      this.missile.group.position.copy(this.missilePos);
    }

    if (this.missileDropped && !this.missileExploded) {
      this.missileVel.y -= 9.8 * dt;
      this.missilePos.addScaledVector(this.missileVel, dt);
      this.missile.group.position.copy(this.missilePos);

      const behind = this.missilePos.clone().sub(this.missileVel);
      this.missile.group.lookAt(behind);

      this.missile.setState({
        isFiring: true,
        dropPhase: 1,
        plumeIntensity: 1.25,
        plumePhase: elapsed * 14,
      });

      const groundY = getBattlefieldGroundHeight(this.missilePos.x, this.missilePos.z);
      if (this.missilePos.y <= groundY + 0.4) {
        this.missileExploded = true;
        this.missile.group.visible = false;
        this.fx.spawnExplosion(new THREE.Vector3(this.missilePos.x, groundY + 0.4, this.missilePos.z));
      }
    }
  }

  private updateCameraTransform(lerpAlpha: number): void {
    if (this.focusedAgent) {
      this.desiredTarget.set(
        this.focusedAgent.x,
        this.focusedAgent.y + 1.12,
        this.focusedAgent.z
      );
      this.fx.setHighlight(true, this.focusedAgent.x, this.focusedAgent.y, this.focusedAgent.z);
    }

    this.camTarget.lerp(this.desiredTarget, lerpAlpha);
    this.camDist += (this.desiredDist - this.camDist) * lerpAlpha;

    const horizDist = Math.cos(this.camPitch) * this.camDist;
    const vertDist = Math.sin(this.camPitch) * this.camDist;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * horizDist,
      this.camTarget.y + vertDist,
      this.camTarget.z + Math.cos(this.camYaw) * horizDist
    );
    this.camera.lookAt(this.camTarget);
  }

  public update(dt: number, elapsed: number): void {
    const safeDt = Math.min(dt, 0.05);

    this.battlefield.setAtmosphere({
      windPhase: elapsed * 2.4,
      dustIntensity: 0.55,
    });

    this.lockRing1.rotation.z = elapsed * 1.4;
    this.lockRing2.rotation.y = -elapsed * 1.1;
    this.signMesh.lookAt(this.camera.position.x, this.signMesh.getWorldPosition(new THREE.Vector3()).y, this.camera.position.z);

    this.updateTank(safeDt, elapsed);
    this.updateJetAndMissile(safeDt, elapsed);
    this.population.update(safeDt, elapsed, this.camera, this.camTarget, this.fx, this.focusedAgent);
    this.fx.update(safeDt, elapsed);

    this.updateCameraTransform(Math.min(1, safeDt * 7.5));
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.population.dispose();
    this.extGroundGeo.dispose();
    this.extGroundMat.dispose();
    this.expandedSkyGeo.dispose();
    this.expandedSkyMat.dispose();
    this.campPostGeo.dispose();
    this.campRailGeo.dispose();
    this.campSteelMat.dispose();
    this.signTex.dispose();
    for (const g of this.launchpadGeos) g.dispose();
    for (const m of this.launchpadMats) m.dispose();
    this.renderer.dispose();
  }
}
