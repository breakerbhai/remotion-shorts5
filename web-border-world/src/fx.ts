import * as THREE from "three";

interface TracerItem {
  mesh: THREE.Mesh;
  active: boolean;
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  speed: number;
}

interface PuffItem {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
}

/**
 * Pooled lightweight VFX manager for mobile 60fps performance:
 * - Glowing tracer rounds across the LOC
 * - Muzzle flashes & gun/jet smoke puffs
 * - Distant missile impact fireball & dust ring
 * - Saffron / White / Green highlight ring under locked soldier
 */
export class BattlefieldFX {
  public readonly group = new THREE.Group();
  private tracers: TracerItem[] = [];
  private puffs: PuffItem[] = [];
  private highlightGroup = new THREE.Group();
  private ringMeshes: THREE.Mesh[] = [];

  constructor() {
    this.group.name = "BattlefieldFX";

    // Tracer pool (36 reusable streaks)
    const tracerGeo = new THREE.BoxGeometry(0.06, 0.06, 0.95);
    const indiaTracerMat = new THREE.MeshBasicMaterial({ color: "#FFE066" });
    const enemyTracerMat = new THREE.MeshBasicMaterial({ color: "#FF6B6B" });

    for (let i = 0; i < 36; i++) {
      const mat = i < 26 ? indiaTracerMat : enemyTracerMat;
      const mesh = new THREE.Mesh(tracerGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.tracers.push({
        mesh,
        active: false,
        start: new THREE.Vector3(),
        end: new THREE.Vector3(),
        progress: 0,
        speed: 2.2,
      });
    }

    // Smoke / flash puff pool (48 reusable low-poly spheres)
    const puffGeo = new THREE.IcosahedronGeometry(0.25, 0);
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: "#E5DEC9",
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.puffs.push({
        mesh,
        mat,
        active: false,
        vel: new THREE.Vector3(),
        age: 0,
        maxAge: 0.7,
        startScale: 0.4,
        endScale: 1.8,
      });
    }

    // Saffron / White / Green Selection Ring
    const colors = ["#FF9933", "#FFFFFF", "#138808"];
    const radii = [
      [0.86, 1.02],
      [0.68, 0.84],
      [0.50, 0.66],
    ];
    for (let i = 0; i < 3; i++) {
      const rGeo = new THREE.RingGeometry(radii[i][0], radii[i][1], 32);
      rGeo.rotateX(-Math.PI / 2);
      const rMat = new THREE.MeshBasicMaterial({
        color: colors[i],
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.position.y = i * 0.005;
      this.highlightGroup.add(ring);
      this.ringMeshes.push(ring);
    }
    this.highlightGroup.visible = false;
    this.group.add(this.highlightGroup);
  }

  spawnTracer(
    from: THREE.Vector3,
    to: THREE.Vector3,
    isIndian = true,
    speed = 2.4
  ): void {
    const startIdx = isIndian ? 0 : 26;
    const endIdx = isIndian ? 26 : 36;
    for (let i = startIdx; i < endIdx; i++) {
      const t = this.tracers[i];
      if (!t.active) {
        t.active = true;
        t.start.copy(from);
        t.end.copy(to);
        t.progress = 0;
        t.speed = speed;
        t.mesh.position.copy(from);
        t.mesh.lookAt(to);
        t.mesh.visible = true;
        return;
      }
    }
  }

  spawnPuff(
    pos: THREE.Vector3,
    color: string,
    startScale: number,
    endScale: number,
    maxAge: number,
    velY = 1.1,
    velSpread = 0.45
  ): void {
    for (const p of this.puffs) {
      if (!p.active) {
        p.active = true;
        p.age = 0;
        p.maxAge = maxAge;
        p.startScale = startScale;
        p.endScale = endScale;
        p.mat.color.set(color);
        p.mat.opacity = 0.85;
        p.mesh.position.copy(pos);
        p.mesh.scale.setScalar(startScale);
        p.mesh.visible = true;
        p.vel.set(
          (Math.random() - 0.5) * velSpread,
          velY,
          (Math.random() - 0.5) * velSpread
        );
        return;
      }
    }
  }

  spawnMuzzleBlast(pos: THREE.Vector3, heavy = false): void {
    this.spawnPuff(
      pos,
      "#FFCA3A",
      heavy ? 1.2 : 0.42,
      heavy ? 2.8 : 0.85,
      heavy ? 0.28 : 0.14,
      0.3,
      0.2
    );
    this.spawnPuff(
      pos,
      "#D6CFC0",
      heavy ? 1.0 : 0.35,
      heavy ? 4.4 : 1.4,
      heavy ? 1.3 : 0.55,
      heavy ? 1.8 : 0.9,
      heavy ? 1.4 : 0.5
    );
  }

  spawnExplosion(pos: THREE.Vector3): void {
    for (let i = 0; i < 4; i++) {
      this.spawnPuff(
        pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 0.4, (Math.random() - 0.5) * 1.4)),
        i % 2 === 0 ? "#FF7A1A" : "#FFE066",
        1.1,
        4.6,
        0.55,
        2.4 + Math.random() * 1.2,
        2.2
      );
    }
    for (let i = 0; i < 4; i++) {
      this.spawnPuff(
        pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, 0.6, (Math.random() - 0.5) * 1.8)),
        "#4E4A42",
        1.4,
        6.2,
        1.8,
        2.6 + Math.random(),
        1.6
      );
    }
  }

  setHighlight(visible: boolean, x = 0, y = 0, z = 0): void {
    this.highlightGroup.visible = visible;
    if (visible) {
      this.highlightGroup.position.set(x, y + 0.06, z);
    }
  }

  update(dt: number, elapsed: number): void {
    for (const t of this.tracers) {
      if (!t.active) continue;
      t.progress += dt * t.speed;
      if (t.progress >= 1) {
        t.active = false;
        t.mesh.visible = false;
      } else {
        t.mesh.position.lerpVectors(t.start, t.end, t.progress);
      }
    }

    for (const p of this.puffs) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.age / p.maxAge;
      p.mesh.position.addScaledVector(p.vel, dt);
      const s = p.startScale + (p.endScale - p.startScale) * u;
      p.mesh.scale.setScalar(s);
      p.mat.opacity = 0.82 * (1 - u);
    }

    if (this.highlightGroup.visible) {
      const pulse = 1 + Math.sin(elapsed * 5.0) * 0.09;
      this.highlightGroup.scale.set(pulse, 1, pulse);
      this.highlightGroup.rotation.y = elapsed * 0.85;
    }
  }
}
