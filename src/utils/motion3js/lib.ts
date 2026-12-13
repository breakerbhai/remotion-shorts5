// Deterministic math, PRNG, easing, and Three.js lighting/tone-mapping utilities
// Distilled from fancellu/motion3js PLAYBOOK.md and shared/lib.js
import * as THREE from "three";

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const prog = (t: number, a: number, b: number): number => clamp((t - a) / (b - a));

export const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOutExpo = (x: number): number => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const easeInOutExpo = (x: number): number =>
  x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
export const easeOutBack = (x: number, s = 1.70158): number =>
  1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);

export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CinemaMood {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyColor: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  rimPos: [number, number, number];
}

/**
 * Applies cinematic mood (sky gradient, exponential fog, key + hemisphere + rim lights)
 * without toggling light.visible (PLAYBOOK determinism rule: vary intensity instead).
 */
export function applyCinemaMood(
  mood: CinemaMood,
  skyUniforms: { cTop: { value: THREE.Color }; cHor: { value: THREE.Color } },
  fog: THREE.FogExp2,
  hemi: THREE.HemisphereLight,
  key: THREE.DirectionalLight,
  rim: THREE.DirectionalLight,
): void {
  skyUniforms.cTop.value.set(mood.skyTop);
  skyUniforms.cHor.value.set(mood.skyHorizon);
  fog.color.set(mood.fogColor);
  fog.density = mood.fogDensity;

  hemi.color.set(mood.hemiSky);
  hemi.groundColor.set(mood.hemiGround);
  hemi.intensity = mood.hemiIntensity;

  key.color.set(mood.keyColor);
  key.intensity = mood.keyIntensity;
  key.position.set(...mood.keyPos);

  rim.color.set(mood.rimColor);
  rim.intensity = mood.rimIntensity;
  rim.position.set(...mood.rimPos);
}
