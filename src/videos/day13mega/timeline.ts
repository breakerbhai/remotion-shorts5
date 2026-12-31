// DAY 13 MEGA BATTLE — 18-SHOT MASTER TIMELINE (5:29 / 9892 frames @ 30fps)
// Exact proportional scaling from spec's 9870-frame blueprint to match audio duration (329.7175s -> 9892f).
// Every camera position adds continuous micro-drift: [0.22*sin(f*0.041), 0.14*sin(f*0.053), 0.18*cos(f*0.037)]
// ZERO static freeze anywhere across all 18 shots!

import { Easing } from "remotion";
import { DAY13_EXACT_FRAMES } from "./voRms";
import {
  AGNI5_SILO_POS,
  ENEMY_DEPOT_POS,
  GUMNAM_POS,
  HERO_CMDR_POS,
  IRAN_PAD_POSITIONS,
  KALI5000_POS,
} from "./worldLayout";

export const DAY13_MEGA_WIDTH = 1080;
export const DAY13_MEGA_HEIGHT = 1920;
export const DAY13_MEGA_FPS = 30;
export const DAY13_MEGA_FRAMES = DAY13_EXACT_FRAMES; // Math.ceil(329.7175 * 30) = 9892

const SF = (f: number) => Math.round((f * DAY13_MEGA_FRAMES) / 9870);

// Exact 18 shot boundaries (proportional scale from spec's f0..f9870)
export const S1_END = SF(540);     // f0 - 541: Perimeter Alert Flyover
export const S2_END = SF(1140);    // f541 - 1143: Enemy Ridge Reveal
export const S3_END = SF(1650);    // f1143 - 1654: Allied Flank & Iran Surprise Ridge
export const S4_END = SF(2250);    // f1654 - 2255: Gumnam Bhai Intel & 33.2K Status
export const S5_END = SF(2760);    // f2255 - 2766: Radar Lock & Incoming Drone/Jet Wave
export const S6_END = SF(3300);    // f2766 - 3307: China Tanks & US Artillery Barrage
export const S7_END = SF(3750);    // f3307 - 3758: Indian Frontline Stand
export const S8A_END = SF(3930);   // f3758 - 3939: Russia S-400 Launch
export const S8_END = SF(4200);    // f3939 - 4209: Russia S-400 8 Mid-Air Interceptions
export const S9_END = SF(4740);    // f4209 - 4751: Iran 5-Missile Retaliation
export const S10_END = SF(5250);   // f4751 - 5262: Enemy Rear Impact & Radar Blinded
export const S11_END = SF(5760);   // f5262 - 5773: AGNI-5 Silo Doors Open
export const S12A_END = 5845;    // f5773 - 5845: AGNI-5 Ignition & Vertical Boost
export const S12_END = 5940;     // f5845 - 5940: AGNI-5 Parallel Chase Tracking
export const S13_IMPACT = 6000;  // EXACT f6000 (03:20.0): AGNI-5 3-Layer Detonation Dome!
export const S13_END = SF(6450);   // f5940 - 6464: Steep Dive, Detonation & Pullback
export const S14_END = SF(7050);   // f6464 - 7066: Massive Night Drone & Missile Swarm
export const S15_END = SF(7500);   // f7066 - 7517: Allied Perimeter Heavy Pressure
export const S16_END = SF(7950);   // f7517 - 7968: KALI-5000 Armored Bunker Reveal
export const S17_END = SF(8940);   // f7968 - 8960: KALI-5000 180° Orbital Push & Live Counter
export const S18_END = DAY13_MEGA_FRAMES; // f8960 - 9892: Epic 4 vs 3 Battlefield Pullback Finale

export const SHOT_BOUNDARIES: ReadonlyArray<{ id: number; start: number; end: number }> = [
  { id: 1, start: 0, end: S1_END },
  { id: 2, start: S1_END, end: S2_END },
  { id: 3, start: S2_END, end: S3_END },
  { id: 4, start: S3_END, end: S4_END },
  { id: 5, start: S4_END, end: S5_END },
  { id: 6, start: S5_END, end: S6_END },
  { id: 7, start: S6_END, end: S7_END },
  { id: 8, start: S7_END, end: S8_END },
  { id: 9, start: S8_END, end: S9_END },
  { id: 10, start: S9_END, end: S10_END },
  { id: 11, start: S10_END, end: S11_END },
  { id: 12, start: S11_END, end: S12_END },
  { id: 13, start: S12_END, end: S13_END },
  { id: 14, start: S13_END, end: S14_END },
  { id: 15, start: S14_END, end: S15_END },
  { id: 16, start: S15_END, end: S16_END },
  { id: 17, start: S16_END, end: S17_END },
  { id: 18, start: S17_END, end: S18_END },
];

export interface Day13CameraState {
  shot: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  shakeActive: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = Easing.inOut(Easing.cubic);
const easeOutCubic = Easing.out(Easing.cubic);

// Evaluate Iran 5 retaliation missiles launching STAGGERED from 02:22 to 02:34 (f4260..f4620)!
export function evalIranMissilePos(index: number, frame: number): { pos: [number, number, number]; next: [number, number, number]; active: boolean; launched: boolean; impacted: boolean; launchFrame: number; impactFrame: number } {
  const pad = IRAN_PAD_POSITIONS[index];
  const launchF = 4260 + index * 90; // Exact stagger: f4260 (02:22), f4350, f4440, f4530, f4620 (02:34)
  const impactF = 4780 + index * 24; // Staggered hits across enemy rear line f4780..f4876 (02:39.3..02:42.5)
  const endPos: [number, number, number] = [10 + index * 3.8, 4.4, 54 + (index % 2) * 3.5];
  const startPos: [number, number, number] = [pad.x, pad.y + 1.0, pad.z];
  if (frame < launchF) return { pos: startPos, next: [startPos[0] + 0.12, startPos[1] + 2.0, startPos[2] + 0.3], active: false, launched: false, impacted: false, launchFrame: launchF, impactFrame: impactF };
  if (frame >= impactF) return { pos: endPos, next: endPos, active: false, launched: true, impacted: true, launchFrame: launchF, impactFrame: impactF };

  const evalAt = (u: number): [number, number, number] => {
    const c = clamp(u, 0, 1);
    const inv = 1 - c;
    const midX = lerp(startPos[0], endPos[0], 0.48) - 4.0;
    const midY = 38.0 + index * 1.4;
    const midZ = lerp(startPos[2], endPos[2], 0.5);
    return [
      inv * inv * startPos[0] + 2 * inv * c * midX + c * c * endPos[0],
      inv * inv * startPos[1] + 2 * inv * c * midY + c * c * endPos[1],
      inv * inv * startPos[2] + 2 * inv * c * midZ + c * c * endPos[2],
    ];
  };
  const u = (frame - launchF) / Math.max(1, impactF - launchF);
  return { pos: evalAt(u), next: evalAt(Math.min(1, u + 0.02)), active: true, launched: true, impacted: false, launchFrame: launchF, impactFrame: impactF };
}

// Evaluate Agni-5 ballistic Bezier arc from silo (0, 0, -38) -> high apogee -> enemy depot (4, 4, 68)
export function evalAgni5Flight(frame: number): {
  pos: [number, number, number];
  next: [number, number, number];
  forward: [number, number, number];
  inFlight: boolean;
  launched: boolean;
  impacted: boolean;
} {
  const startPos: [number, number, number] = [AGNI5_SILO_POS.x, 0.2, AGNI5_SILO_POS.z];
  const endPos: [number, number, number] = [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 0.5, ENEMY_DEPOT_POS.z];
  const launchF = S11_END;
  if (frame < launchF) {
    // Slowly emerging inside silo during Shot 11
    const riseU = clamp((frame - (S10_END + 55)) / Math.max(1, S11_END - S10_END - 55), 0, 1);
    const py = lerp(-12.5, 0.2, easeOutCubic(riseU));
    return { pos: [startPos[0], py, startPos[2]], next: [startPos[0], py + 1, startPos[2]], forward: [0, 1, 0], inFlight: false, launched: false, impacted: false };
  }
  if (frame >= S13_IMPACT) {
    return { pos: endPos, next: endPos, forward: [0, -1, 0], inFlight: false, launched: true, impacted: true };
  }

  // Piecewise vertical boost (S11_END..S12A_END) -> sweeping high quadratic ballistic arc -> steep dive
  const evalAt = (fr: number): [number, number, number] => {
    if (fr <= S12A_END) {
      const u = clamp((fr - launchF) / Math.max(1, S12A_END - launchF), 0, 1);
      const lift = u * u * 54.0; // rapid vertical acceleration!
      return [startPos[0], startPos[1] + lift, startPos[2] + u * u * 5.0];
    }
    const p0: [number, number, number] = [startPos[0], startPos[1] + 54.0, startPos[2] + 5.0];
    const p1: [number, number, number] = [2.0, 148.0, 26.0]; // towering apex over no-man's-land
    const u = clamp((fr - S12A_END) / Math.max(1, S13_IMPACT - S12A_END), 0, 1);
    const inv = 1 - u;
    return [
      inv * inv * p0[0] + 2 * inv * u * p1[0] + u * u * endPos[0],
      inv * inv * p0[1] + 2 * inv * u * p1[1] + u * u * endPos[1],
      inv * inv * p0[2] + 2 * inv * u * p1[2] + u * u * endPos[2],
    ];
  };

  const pos = evalAt(frame);
  const next = evalAt(Math.min(S13_IMPACT, frame + 2.5));
  const dx = next[0] - pos[0];
  const dy = next[1] - pos[1];
  const dz = next[2] - pos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return { pos, next, forward: [dx / len, dy / len, dz / len], inFlight: true, launched: true, impacted: false };
}

function getCameraShake(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  // Shot 6: 8-frame damped micro-shake on staggered artillery booms every 18 frames
  if (frame >= S5_END && frame < S6_END) {
    const phase = (frame - S5_END) % 18;
    if (phase < 8) {
      const dec = 1 - phase / 8;
      sx += Math.sin(frame * 4.5) * 0.14 * dec;
      sy += Math.cos(frame * 5.2) * 0.12 * dec;
      active = true;
    }
  }

  // Shot 12A ignition micro-shake (amp: 0.38 -> 0.08)
  if (frame >= S11_END && frame < S12A_END) {
    const u = (frame - S11_END) / Math.max(1, S12A_END - S11_END);
    const amp = lerp(0.38, 0.08, u);
    sx += Math.sin(frame * 4.9) * amp;
    sy += Math.cos(frame * 5.4) * amp * 0.85;
    active = true;
  }

  // Shot 13 intense 18-frame depot shockwave shake
  if (frame >= S13_IMPACT && frame < S13_IMPACT + 18) {
    const dec = Math.pow(1 - (frame - S13_IMPACT) / 18, 1.3);
    sx += Math.sin(frame * 5.1) * 0.65 * dec;
    sy += Math.cos(frame * 5.7) * 0.55 * dec;
    active = true;
  }

  return { x: sx, y: sy, active };
}

export function day13Camera(frame: number): Day13CameraState {
  const f = clamp(frame, 0, DAY13_MEGA_FRAMES - 1);
  // Global Anti-Freeze micro-drift applied on EVERY single frame of the 9892-frame video!
  const driftX = 0.22 * Math.sin(f * 0.041);
  const driftY = 0.14 * Math.sin(f * 0.053);
  const driftZ = 0.18 * Math.cos(f * 0.037);
  const shake = getCameraShake(f);

  const finish = (
    shot: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
    fov: number,
    roll = 0
  ): Day13CameraState => ({
    shot,
    position: [pos[0] + driftX + shake.x, pos[1] + driftY + shake.y, pos[2] + driftZ],
    lookAt,
    fov,
    roll,
    shakeActive: shake.active,
  });

  // SHOT 1 (00:00-00:18): High-left tactical flyover clearing trucks, tents & flags (y >= 8.2m, > 10m clear sightline!)
  if (f < S1_END) {
    const t = easeInOutCubic(f / Math.max(1, S1_END - 1));
    return finish(1, [lerp(-34, -18, t), lerp(8.8, 8.2, t), lerp(-78, -58, t)], [0, 2.5, -34], 52, lerp(-0.015, 0.0, t));
  }
  // SHOT 2 (00:18-00:38): High lateral tracking crane along enemy ridgeline (70m arc)
  if (f < S2_END) {
    const t = easeInOutCubic((f - S1_END) / Math.max(1, S2_END - S1_END - 1));
    return finish(2, [lerp(-36, 34, t), lerp(15.5, 14.0, t), lerp(42, 44, t)], [0, 5.5, 62], 48, Math.sin(t * Math.PI) * 0.01);
  }
  // SHOT 3 (00:38-00:55): Raised whip-pan pullback well above S-400 & flags (zero sign clip at 00:41!)
  if (f < S3_END) {
    const t = easeInOutCubic((f - S2_END) / Math.max(1, S3_END - S2_END - 1));
    return finish(3, [lerp(-52, -16, t), lerp(16.5, 22.5, t), lerp(-18, -72, t)], [lerp(-32, -16, t), lerp(4.5, 3.8, t), -28], 54);
  }
  // SHOT 4 (00:55-01:15): Smooth 95-deg hero orbit centered dead-on Gumnam Bhai chest/head (y=1.6m)
  if (f < S4_END) {
    const t = (f - S3_END) / Math.max(1, S4_END - S3_END - 1);
    const ang = lerp(-0.75, 0.9, easeInOutCubic(t));
    const r = lerp(6.2, 4.6, t);
    return finish(4, [GUMNAM_POS.x + Math.sin(ang) * r, lerp(2.0, 2.6, t), GUMNAM_POS.z + Math.cos(ang) * r], [GUMNAM_POS.x, 1.6, GUMNAM_POS.z], 44);
  }
  // SHOT 5 (01:15-01:32): Smooth 17m push + rapid upward tilt toward incoming jets & B-2 bombers
  if (f < S5_END) {
    const t = easeInOutCubic((f - S4_END) / Math.max(1, S5_END - S4_END - 1));
    return finish(5, [lerp(12, 2, t), lerp(8.0, 11.5, t), lerp(-40, -26, t)], [lerp(4, 0, t), lerp(6.2, 28, t), lerp(-44, 52, t)], 50);
  }
  // SHOT 6 (01:32-01:50): Aggressive 60m lateral dolly along enemy firing line
  if (f < S6_END) {
    const t = (f - S5_END) / Math.max(1, S6_END - S5_END - 1);
    return finish(6, [lerp(-32, 28, t), lerp(4.2, 5.0, t), lerp(44, 42, t)], [-8, 3.5, 58], 46);
  }
  // SHOT 7 (01:50-02:05): Smooth 85-deg heroic orbit dead-center on Lead Indian Commander (y=1.6m)
  if (f < S7_END) {
    const t = easeInOutCubic((f - S6_END) / Math.max(1, S7_END - S6_END - 1));
    const ang = lerp(-0.75, 0.75, t);
    const r = lerp(6.5, 5.0, t);
    return finish(7, [HERO_CMDR_POS.x + Math.sin(ang) * r, lerp(2.0, 2.4, t), HERO_CMDR_POS.z + Math.cos(ang) * r], [HERO_CMDR_POS.x, 1.6, HERO_CMDR_POS.z], 46);
  }
  // SHOT 8 (02:05-02:20): S-400 launchers framed cleanly in lower-third firing upward into mid-air bursts!
  if (f < S8A_END) {
    const t = easeInOutCubic((f - S7_END) / Math.max(1, S8A_END - S7_END - 1));
    return finish(8, [lerp(-16, -26, t), lerp(4.2, 5.2, t), lerp(-16, -14, t)], [lerp(-25, -22, t), lerp(13.5, 17.5, t), lerp(-30, -20, t)], 54);
  }
  if (f < S8_END) {
    const t = easeInOutCubic((f - S8A_END) / Math.max(1, S8_END - S8A_END - 1));
    return finish(8, [lerp(-24, -4, t), lerp(5.5, 10.5, t), lerp(-16, -12, t)], [lerp(-12, 4, t), lerp(24, 32, t), lerp(12, 28, t)], 56);
  }
  // SHOT 9 (02:20-02:38): Dynamic 21m push framing all 5 Iran pads launching staggered missiles directly skyward!
  if (f < S9_END) {
    const t = easeInOutCubic((f - S8_END) / Math.max(1, S9_END - S8_END - 1));
    return finish(9, [lerp(-56, -70, t), lerp(13.5, 16.5, t), lerp(-42, -26, t)], [-85, 11.5, -14], 50);
  }
  // SHOT 10 (02:38-02:55): Chase 5th Iran missile, then continuous pan onto sparking, smoking enemy radar dish!
  if (f < S10_END) {
    const m5 = evalIranMissilePos(4, f);
    if (f < 4876 && m5.active) {
      const u = clamp((f - S9_END) / Math.max(1, 4876 - S9_END), 0, 1);
      return finish(
        10,
        [lerp(m5.pos[0] - 12, 6, u * 0.55), Math.max(12, m5.pos[1] + 9), lerp(m5.pos[2] - 15, 34, u * 0.55)],
        [lerp(14, 22, u * 0.45), lerp(5.5, 10.5, u * 0.45), lerp(56, 64, u * 0.45)],
        50
      );
    }
    const panT = easeInOutCubic(clamp((f - 4876) / Math.max(1, S10_END - 4876 - 1), 0, 1));
    const ang = lerp(-0.85, 0.55, panT);
    const rad = lerp(28, 17, panT);
    return finish(
      10,
      [22 + Math.sin(ang) * rad, lerp(18.5, 13.8, panT), 64 - Math.cos(ang) * rad],
      [lerp(14, 22, Math.min(1, panT * 1.35)), lerp(6.0, 11.4, Math.min(1, panT * 1.35)), lerp(56, 64, Math.min(1, panT * 1.35))],
      48
    );
  }
  // SHOT 11 (02:55-03:12): Wide pullback framing the FULL 16.4m AGNI-5 rocket & silo (zero cylinder clip!)
  if (f < S11_END) {
    const t = easeInOutCubic((f - S10_END) / Math.max(1, S11_END - S10_END - 1));
    return finish(11, [lerp(28.0, 21.0, t), lerp(10.5, 11.5, t), lerp(-18, -20, t)], [0, 8.2, -38], 52);
  }
  // SHOT 12 (03:12-03:18): Wide liftoff arc + dynamic parallel chase offset up to exact f6000 impact
  if (f < S12A_END) {
    const agni = evalAgni5Flight(f);
    const t = (f - S11_END) / Math.max(1, S12A_END - S11_END - 1);
    return finish(12, [lerp(21.0, 18.0, t), lerp(11.5, 14.5, t), lerp(-20, -24, t)], agni.pos, 52);
  }
  if (f < S12_END) {
    const agni = evalAgni5Flight(f);
    return finish(
      12,
      [agni.pos[0] + 12.5, Math.max(6.0, agni.pos[1] - 2.0), agni.pos[2] - 15.0],
      [agni.pos[0] + agni.forward[0] * 4.5, agni.pos[1] + agni.forward[1] * 4.5, agni.pos[2] + agni.forward[2] * 4.5],
      52
    );
  }
  // SHOT 13 (03:18-03:35): Steep dive -> EXACT 03:20 (f6000) 3-layer detonation dome -> sweeping pullback!
  if (f < S13_IMPACT) {
    const agni = evalAgni5Flight(f);
    return finish(
      13,
      [agni.pos[0] - agni.forward[0] * 16.0 + 6.0, agni.pos[1] - agni.forward[1] * 10.0 + 5.5, agni.pos[2] - agni.forward[2] * 16.0],
      [ENEMY_DEPOT_POS.x, ENEMY_DEPOT_POS.y + 1.5, ENEMY_DEPOT_POS.z],
      54
    );
  }
  if (f < S13_END) {
    const t = easeOutCubic((f - S13_IMPACT) / Math.max(1, S13_END - S13_IMPACT - 1));
    return finish(13, [lerp(12, 34, t), lerp(19, 34, t), lerp(30, 10, t)], [4, 7, 68], 56);
  }
  // SHOT 14 (03:35-03:55): Sweeping 33m night swarm tilt showing B-2 bombers & fighters
  if (f < S14_END) {
    const t = easeInOutCubic((f - S13_END) / Math.max(1, S14_END - S13_END - 1));
    return finish(14, [lerp(-18, 12, t), lerp(12, 18, t), lerp(-52, -40, t)], [0, lerp(44, 22, t), lerp(34, 12, t)], 58);
  }
  // SHOT 15 (03:55-04:10): Rapid 42m lateral sweep across S-400 + Rafale escort firing
  if (f < S15_END) {
    const t = (f - S14_END) / Math.max(1, S15_END - S14_END - 1);
    return finish(15, [lerp(-28, 14, t), lerp(6.2, 7.5, t), lerp(-20, -24, t)], [-4, 22, 16], 52);
  }
  // SHOT 16 (04:10-04:25): Unobstructed wide orbit around KALI-5000 (radius 15.8 -> 14.0m, y = 5.4 -> 6.0m)
  if (f < S16_END) {
    const t = easeInOutCubic((f - S15_END) / Math.max(1, S16_END - S15_END - 1));
    const r = lerp(15.8, 14.0, t);
    const ang = lerp(-0.35, 0.45, t);
    return finish(
      16,
      [KALI5000_POS.x + Math.sin(ang) * r, lerp(5.4, 6.0, t), KALI5000_POS.z + Math.cos(ang) * r],
      [KALI5000_POS.x, 2.6, KALI5000_POS.z],
      46
    );
  }
  // SHOT 17 (04:25-04:58): 100% unobstructed 165-deg orbital push around KALI-5000 (radius 14.8 -> 12.2m, y = 5.6 -> 6.8m)
  if (f < S17_END) {
    const t = (f - S16_END) / Math.max(1, S17_END - S16_END - 1);
    const r = lerp(14.8, 12.2, t);
    const ang = lerp(0.45, 3.35, t);
    return finish(
      17,
      [KALI5000_POS.x + Math.sin(ang) * r, lerp(5.6, 6.8, t), KALI5000_POS.z + Math.cos(ang) * r],
      [KALI5000_POS.x, 2.6, KALI5000_POS.z],
      46
    );
  }
  // SHOT 18 (04:58-05:29): Continuous sweeping drone orbit + pullback right through final frame 9891!
  const u = (f - S17_END) / Math.max(1, S18_END - S17_END - 1);
  const angle = lerp(0.0, 1.05, u);
  const radius = lerp(40, 84, easeOutCubic(u));
  const height = lerp(16, 38, u);
  return finish(
    18,
    [Math.sin(angle) * radius, height, -42 - Math.cos(angle) * radius * 0.65],
    [0, 4.5, 4],
    54
  );
}

export interface Day13SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY13_SUBTITLES: readonly Day13SubtitleItem[] = [
  { startFrame: 0, endFrame: S1_END, text: "SAAVDAAN! KHATRE KA SIREN BAJ CHUKA HAI! 🚨", emphasis: "alert" },
  { startFrame: S1_END, endFrame: S2_END, text: "INDIA KI FAUJ KA SABSE BADA MAHAYUDDH: 4 vs 3!", emphasis: "alert" },
  { startFrame: S2_END, endFrame: S3_END, text: "RUSSIA & IRAN — HUMARE SAATH MAIDAAN MEIN!", emphasis: "hero" },
  { startFrame: S3_END, endFrame: S4_END, text: "33,200+ DIGITAL JAWAN · TARGET: 40,000 (KALI-5000)", emphasis: "gold" },
  { startFrame: S4_END, endFrame: S5_END, text: "RADAR RED ALERT! DRONES & FIGHTER JETS INCOMING!", emphasis: "alert" },
  { startFrame: S5_END, endFrame: S6_END, text: "CHINA TANKS & USA ARTILLERY BARRAGE!", emphasis: "alert" },
  { startFrame: S6_END, endFrame: S7_END, text: "FRONTLINE PAR HUMARE JAWAN — AIR DEFENCE ACTIVE!", emphasis: "hero" },
  { startFrame: S7_END, endFrame: S8_END, text: "RUSSIA S-400 SHIELD GARAJ UTHA! 8 INTERCEPTS!", emphasis: "hero" },
  { startFrame: S8_END, endFrame: S9_END, text: "IRAN KE 5 HYPERSONIC LAUNCH PADS FIRE!", emphasis: "hero" },
  { startFrame: S9_END, endFrame: S10_END, text: "GUMNAM BHAI INTEL: ENEMY RADAR BLINDED!", emphasis: "gold" },
  { startFrame: S10_END, endFrame: S11_END, text: "COMMANDER ORDER: AGNI-5... FIRE! 🚀", emphasis: "hero" },
  { startFrame: S11_END, endFrame: S12_END, text: "ZAMEEN HIL UTHI! AGNI-5 AASMAN CHEERTI HUI!", emphasis: "gold" },
  { startFrame: S12_END, endFrame: S13_END, text: "5... 4... 3... 2... 1... BOOM! DEPOT DESTROYED! 💥", emphasis: "alert" },
  { startFrame: S13_END, endFrame: S14_END, text: "DUSHMAN KI AAKHIRI CHAAL: MASSIVE NIGHT SWARM!", emphasis: "alert" },
  { startFrame: S14_END, endFrame: S15_END, text: "S-400 & IRAN HEAVY PRESSURE UNDER FIRE!", emphasis: "alert" },
  { startFrame: S15_END, endFrame: S16_END, text: "KALI-5000: DIRECTED-ENERGY LASER WEAPON! ⚡", emphasis: "hero" },
  { startFrame: S16_END, endFrame: S17_END, text: "33,200+ / 40,000 — AB FAISLA TUMHARE HAATH MEIN!", emphasis: "gold" },
];

export function getActiveDay13Subtitle(frame: number): Day13SubtitleItem | null {
  for (const s of DAY13_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}
