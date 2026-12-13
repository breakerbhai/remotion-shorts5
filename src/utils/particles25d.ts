/**
 * Deterministic Frame-Replay Particle System for Remotion + Three.js
 * Integrated from av/remotion-bits (src/utils/particles/simulator.ts & behaviors.ts)
 *
 * Guarantees frame-exact determinism across chunked multi-process renders by replaying
 * seeded particle lifespans from `birthFrame` to `frame` with composable behaviors.
 */
import { random } from "remotion";

export interface ParticleState {
  id: string;
  index: number;
  seed: number;
  birthFrame: number;
  lifespan: number;
  spawnerId: string;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  acceleration: { x: number; y: number; z: number };
  scale: number;
  rotation: number;
  opacity: number;
}

export interface SpawnerConfig {
  id: string;
  startFrame?: number;
  burst?: number;
  rate?: number; // particles per frame
  max?: number;
  lifespan: number;
  lifespanVariance?: number;
  position?: { x?: number; y?: number; z?: number };
  area?: { width?: number; height?: number; depth?: number };
  velocity?: {
    x: number;
    y: number;
    z?: number;
    varianceX?: number;
    varianceY?: number;
    varianceZ?: number;
  };
}

export type ParticleBehaviorHandler = (
  p: ParticleState,
  age: number,
  ctx: { frame: number; fps: number },
) => void;

const integrateMovement: ParticleBehaviorHandler = (p) => {
  p.velocity.x += p.acceleration.x;
  p.velocity.y += p.acceleration.y;
  p.velocity.z += p.acceleration.z;
  p.position.x += p.velocity.x;
  p.position.y += p.velocity.y;
  p.position.z += p.velocity.z;
  p.acceleration.x = 0;
  p.acceleration.y = 0;
  p.acceleration.z = 0;
};

export const createGravity = (force: {
  x?: number; y?: number; z?: number;
  varianceX?: number; varianceY?: number; varianceZ?: number;
}): ParticleBehaviorHandler => {
  const cache = new Map<string, { x: number; y: number; z: number }>();
  return (p) => {
    let f = cache.get(p.id);
    if (!f) {
      f = {
        x: (force.x ?? 0) + (random(`grav-x-${p.seed}`) - 0.5) * 2 * (force.varianceX ?? 0),
        y: (force.y ?? 0) + (random(`grav-y-${p.seed}`) - 0.5) * 2 * (force.varianceY ?? 0),
        z: (force.z ?? 0) + (random(`grav-z-${p.seed}`) - 0.5) * 2 * (force.varianceZ ?? 0),
      };
      cache.set(p.id, f);
    }
    p.acceleration.x += f.x;
    p.acceleration.y += f.y;
    p.acceleration.z += f.z;
  };
};

export const createDrag = (factor: number): ParticleBehaviorHandler => (p) => {
  p.velocity.x *= factor;
  p.velocity.y *= factor;
  p.velocity.z *= factor;
};

export const createWiggle = (magnitude: number, frequency = 0.5): ParticleBehaviorHandler => (p, age) => {
  if (random(`wig-f-${p.seed}-${age}`) < frequency) {
    p.velocity.x += (random(`wig-x-${p.seed}-${age}`) - 0.5) * 2 * magnitude;
    p.velocity.y += (random(`wig-y-${p.seed}-${age}`) - 0.5) * 2 * magnitude;
    p.velocity.z += (random(`wig-z-${p.seed}-${age}`) - 0.5) * 2 * magnitude;
  }
};

export const createOpacityOverLife = (start: number, end: number): ParticleBehaviorHandler => (p, age) => {
  const k = Math.max(0, Math.min(1, age / Math.max(1, p.lifespan)));
  p.opacity = start + (end - start) * k;
};

export const createScaleOverLife = (start: number, end: number): ParticleBehaviorHandler => (p, age) => {
  const k = Math.max(0, Math.min(1, age / Math.max(1, p.lifespan)));
  p.scale = start + (end - start) * k;
};

export function simulateParticles(opts: {
  frame: number;
  fps: number;
  spawners: SpawnerConfig[];
  behaviors: ParticleBehaviorHandler[];
}): ParticleState[] {
  const { frame, fps, spawners, behaviors } = opts;
  const active: ParticleState[] = [];

  for (const spawner of spawners) {
    const spawnerFrame = frame + (spawner.startFrame ?? 0);
    const burst = spawner.burst ?? 0;
    const rate = spawner.rate ?? 0;
    const burstCount = spawnerFrame >= 0 ? burst : 0;
    const rateCount = rate > 0 ? Math.floor(Math.max(0, spawnerFrame) * rate) : 0;
    const totalBorn = burstCount + rateCount;

    const birthFn = (i: number) => (i < burst ? 0 : (i - burst) / rate);
    const variance = spawner.lifespanVariance ?? 0;
    const maxLife = spawner.lifespan + variance;
    let count = 0;

    for (let i = totalBorn - 1; i >= 0; i--) {
      const birthFrame = birthFn(i);
      const age = spawnerFrame - birthFrame;
      if (age > maxLife) break;
      if (age < 0) continue;

      const seed = random(`${spawner.id}-${i}`);
      const lifespan = spawner.lifespan + (random(`life-${seed}`) - 0.5) * 2 * variance;
      if (age >= lifespan) continue;

      const pos = spawner.position ?? {};
      const area = spawner.area ?? {};
      const vel = spawner.velocity ?? { x: 0, y: 0 };

      const p: ParticleState = {
        id: `${spawner.id}-${i}`,
        index: i,
        seed,
        birthFrame,
        lifespan,
        spawnerId: spawner.id,
        position: {
          x: (pos.x ?? 0) + (random(`px-${seed}`) - 0.5) * (area.width ?? 0),
          y: (pos.y ?? 0) + (random(`py-${seed}`) - 0.5) * (area.height ?? 0),
          z: (pos.z ?? 0) + (random(`pz-${seed}`) - 0.5) * (area.depth ?? 0),
        },
        velocity: {
          x: vel.x + (random(`vx-${seed}`) - 0.5) * 2 * (vel.varianceX ?? 0),
          y: vel.y + (random(`vy-${seed}`) - 0.5) * 2 * (vel.varianceY ?? 0),
          z: (vel.z ?? 0) + (random(`vz-${seed}`) - 0.5) * 2 * (vel.varianceZ ?? 0),
        },
        acceleration: { x: 0, y: 0, z: 0 },
        scale: 1,
        rotation: 0,
        opacity: 1,
      };

      const steps = Math.floor(age);
      for (let t = 0; t <= steps; t++) {
        for (const b of behaviors) b(p, t, { frame: spawnerFrame, fps });
        integrateMovement(p, t, { frame: spawnerFrame, fps });
      }

      if (spawner.max !== undefined && count >= spawner.max) continue;
      active.push(p);
      count++;
    }
  }

  return active.sort((a, b) => a.birthFrame - b.birthFrame);
}

/** Ready-to-use Three.js / Remotion workshop presets */
export const WorkshopParticlePresets = {
  sunbeamDust: (frame: number, fps = 24) => simulateParticles({
    frame, fps,
    spawners: [{
      id: "dust", startFrame: 90, rate: 0.45, max: 64, lifespan: 110, lifespanVariance: 25,
      position: { x: 0.2, y: 1.8, z: -1.6 }, area: { width: 5.5, height: 2.4, depth: 3.8 },
      velocity: { x: 0.002, y: 0.004, z: 0, varianceX: 0.003, varianceY: 0.003 },
    }],
    behaviors: [createWiggle(0.0015, 0.35), createOpacityOverLife(0.35, 0.05)],
  }),
  exhaustSmoke: (frame: number, origin: { x: number; y: number; z: number }, fps = 24) => simulateParticles({
    frame, fps,
    spawners: [{
      id: "exhaust", startFrame: 30, rate: 0.35, max: 12, lifespan: 26, lifespanVariance: 6,
      position: origin, area: { width: 0.1, height: 0.1, depth: 0.1 },
      velocity: { x: 0.032, y: 0.015, z: 0, varianceX: 0.008, varianceY: 0.006 },
    }],
    behaviors: [createDrag(0.96), createScaleOverLife(0.8, 2.0), createOpacityOverLife(0.28, 0.0)],
  }),
};
