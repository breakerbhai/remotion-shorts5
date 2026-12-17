# Military Kit — Offline Procedural Asset Manifest (`India Ki Fauj`)

Locked procedural asset kit under `src/kit/military/`. Every asset supports dual-mode rendering (Three.js `Object3D`/scene + 2.5D `CanvasRenderingContext2D`) with zero external PNGs, meshes, or network dependencies.

## Copy-Paste Import Snippet

```ts
import {
  createIndianTank,
  createFighterJet,
  createMissile,
  createBattlefield,
  renderSoldier,
} from "../../kit/military";
```

---

## Module Index & Local Paths

| Module | Local Path | Primary Builders / Renderers | Handle / Helper Exports |
| --- | --- | --- | --- |
| Barrel Entrypoint | `src/kit/military/index.ts` | Re-exports all 5 modules + `createMissile` alias | — |
| Indian Battle Tank | `src/kit/military/tank.ts` | `createIndianTank(options?)`, `renderTank(ctx, options?)` | `TANK_PALETTE`, `createTankTextureBundle`, `TankHandle`, `TankOptions`, `TankCanvas2DOptions`, `TankTextureBundle`, `TankRenderTarget` |
| Fighter Jet | `src/kit/military/fighterJet.ts` | `createFighterJet(options?)`, `renderFighterJet(ctx, options?)` | `JET_PALETTE`, `createFighterJetTextureBundle`, `FighterJetHandle`, `FighterJetOptions`, `FighterJetCanvas2DOptions`, `FighterJetTextureBundle`, `FighterJetRenderTarget` |
| Guided Missile | `src/kit/military/missile.ts` | `createMissile(options?)` / `createAirToGroundMissile(options?)`, `renderMissile(ctx, options?)` | `MISSILE_PALETTE`, `createMissileTextureBundle`, `MissileHandle`, `MissileOptions`, `MissileCanvas2DOptions`, `MissileTextureBundle`, `MissileRenderTarget` |
| Border Battlefield | `src/kit/military/battlefield.ts` | `createBattlefield(options?)`, `renderBattlefield(ctx, options?)` | `BATTLEFIELD_PALETTE`, `getBattlefieldGroundHeight`, `createBattlefieldTextureBundle`, `BattlefieldHandle`, `BattlefieldOptions`, `BattlefieldCanvas2DOptions`, `BattlefieldTextureBundle`, `BattlefieldRenderTarget` |
| 2.5D Military Soldier | `src/kit/military/soldier.ts` | `renderSoldier(ctx, options?)`, `renderSoldier2D(ctx, options?)`, `createSoldier(options?)` | `SOLDIER_FACTIONS`, `periodicBlink`, `talk`, `SoldierHandle`, `SoldierOptions`, `SoldierCanvas2DOptions`, `SoldierFaction`, `SoldierLoadout`, `SoldierBrowMood`, `SoldierMouthShape`, `SoldierPose`, `FactionPreset`, `SoldierRenderTarget` |

---

## Exported Signatures & Defaults

### 1. `tank.ts` — Indian Army Battle Tank (Arjun Mk-1A / T-90S Hybrid MBT)
- **Builders:**
  - `createIndianTank(options?: TankOptions): TankHandle`
  - `renderTank(ctx: CanvasRenderingContext2D, options?: TankOptions): void`
  - `renderTank(ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D }, options?: TankOptions): TankHandle`
  - `createTankTextureBundle(options?: TankOptions): TankTextureBundle`
- **Pose Control (`TankHandle.setPose`):**
  - `setPose(pose: { turretYaw?: number; gunElevation?: number; recoil?: number; trackPhase?: number; hmgYaw?: number }): void`
  - Articulated sub-groups: `hull`, `turret`, `gunAssembly`, `barrelTube`, `hmgGroup`, `roadWheels`, `sprockets`, `idlers`, `returnRollers`.
- **Default Options (`TankOptions`):**
  - `position?: [number, number, number]`, `rotationY?: number`, `scale?: number`
  - `turretYaw?: number`, `gunElevation?: number`, `recoil?: number`, `trackPhase?: number`, `hmgYaw?: number`
  - `roadWheelCount?: 6 | 7`, `unitNumber?: string`, `baNumber?: string`, `showTiranga?: boolean`
  - `camoColors?: [string, string, string]`, `inkOutlines?: boolean`, `inkColor?: string`, `mudIntensity?: number`, `roughness?: number`, `headlightsOn?: boolean`
  - `canvas2D?: { x?: number; y?: number; scale?: number; flipX?: boolean; viewAngle?: number }`
- **Default Palette (`TANK_PALETTE`):**
  - Camo: `camoOlive: "#424824"`, `camoDark: "#2E3316"`, `camoTan: "#5A553C"`, `glacisOlive: "#4B5320"`, `skirtOlive: "#3E4426"`, `eraOlive: "#3A3E22"`
  - Hardware & Mud: `gunmetalDark: "#252924"`, `wornSteel: "#7B8075"`, `rubberBlack: "#1A1B18"`, `mudDark: "#3B3123"`, `mudLight: "#544734"`, `ink: "#111111"`
  - Insignia: `tirangaSaffron: "#FF9933"`, `tirangaWhite: "#FFFFFF"`, `tirangaGreen: "#138808"`, `chakraNavy: "#000080"`

### 2. `fighterJet.ts` — Twin-Engine Stealth / Multi-Role Fighter Jet
- **Builders:**
  - `createFighterJet(options?: FighterJetOptions): FighterJetHandle`
  - `renderFighterJet(ctx: CanvasRenderingContext2D, options?: FighterJetOptions): void`
  - `renderFighterJet(ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D }, options?: FighterJetOptions): FighterJetHandle`
  - `createFighterJetTextureBundle(options?: FighterJetOptions): FighterJetTextureBundle`
- **Flight & Weapon Hardpoints (`FighterJetHandle`):**
  - `missileMounts: THREE.Group[]` (underwing pylons for attaching `createMissile()` instances)
  - `canards: THREE.Object3D[]`, `afterburners: THREE.Group[]`, `airframe: THREE.Group`
  - `setFlightState(state: { throttle?: number; afterburner?: number; canardDeflection?: number; time?: number }): void`
- **Default Options (`FighterJetOptions`):**
  - `position?: [number, number, number]`, `rotation?: [number, number, number]`, `scale?: number`
  - `throttle?: number` (`0..1`), `afterburner?: number` (`0..1.5`), `canardDeflection?: number`
  - `camoColors?: [string, string, string, string]`, `unitCode?: string`, `inkOutlines?: boolean`, `inkColor?: string`, `roughness?: number`
  - `canvas2D?: { x?: number; y?: number; scale?: number; bankAngle?: number }`
- **Default Palette (`JET_PALETTE`):**
  - Splinter Camo: `camoMid: "#4A525A"`, `camoDark: "#363C42"`, `camoLight: "#606870"`, `camoAccent: "#252A2F"`
  - Airframe & Effects: `radomeDark: "#2A2E33"`, `nozzleTitanium: "#2B2D30"`, `canopyGold: "#B89242"`, `hudGreen: "#34D399"`, `afterburnerBlue: "#60A5FA"`, `afterburnerOrange: "#FF6B1A"`, `afterburnerCore: "#FFF3B0"`, `ink: "#111111"`

### 3. `missile.ts` — Air-to-Ground Guided Missile
- **Builders:**
  - `createAirToGroundMissile(options?: MissileOptions): MissileHandle` (also exported as `createMissile`)
  - `renderMissile(ctx: CanvasRenderingContext2D, options?: MissileOptions): void`
  - `renderMissile(ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D }, options?: MissileOptions): MissileHandle`
  - `createMissileTextureBundle(options?: MissileOptions): MissileTextureBundle`
- **Exhaust & Drop Controls (`MissileHandle.setState`):**
  - `setState(state: { isFiring?: boolean; dropPhase?: number; plumeIntensity?: number; plumePhase?: number }): void`
  - Sub-groups: `bodyGroup`, `plumeGroup`, `smokeGroup`
- **Default Options (`MissileOptions`):**
  - `position?: [number, number, number]`, `rotation?: [number, number, number]`, `scale?: number`
  - `isFiring?: boolean`, `dropPhase?: number` (`0` attached .. `1` dropped), `plumeIntensity?: number`, `plumePhase?: number`, `serial?: string`
  - `inkOutlines?: boolean`, `inkColor?: string`
  - `canvas2D?: { x?: number; y?: number; scale?: number; angle?: number }`
- **Default Palette (`MISSILE_PALETTE`):**
  - Airframe: `bodyLight: "#D2D7DB"`, `bodyMid: "#AEB5BC"`, `bodyDark: "#7C848D"`, `seekerDark: "#1F2326"`, `finSteel: "#2E3338"`, `nozzleDark: "#22252A"`
  - Markings & Exhaust: `bandYellow: "#EAB308"`, `bandRed: "#DC2626"`, `opticTint: "#4FC3F7"`, `plumeCore: "#FFF7CC"`, `plumeOuter: "#FF7A1A"`, `smokeWhite: "#E8ECEF"`, `ink: "#111111"`

### 4. `battlefield.ts` — Arid Rugged Border Battlefield & Terrain
- **Builders & Helpers:**
  - `createBattlefield(options?: BattlefieldOptions): BattlefieldHandle`
  - `renderBattlefield(ctx: CanvasRenderingContext2D, options?: BattlefieldOptions): void`
  - `renderBattlefield(ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D }, options?: BattlefieldOptions): BattlefieldHandle`
  - `getBattlefieldGroundHeight(x: number, z: number): number`
  - `createBattlefieldTextureBundle(): BattlefieldTextureBundle`
- **Atmosphere & Ground Control (`BattlefieldHandle`):**
  - `getGroundHeight: (x: number, z: number) => number`
  - `setAtmosphere: (state: { windPhase?: number; dustIntensity?: number }) => void`
  - Meshes: `terrain`, `flagMesh`, `dustVeils`
- **Default Options (`BattlefieldOptions`):**
  - `position?: [number, number, number]`, `scale?: number`
  - `showWatchtower?: boolean`, `showTiranga?: boolean`, `showOutpostTents?: boolean`
  - `inkOutlines?: boolean`, `inkColor?: string`, `dustIntensity?: number`, `windPhase?: number`
  - `canvas2D?: { width?: number; height?: number; horizonY?: number }`
- **Default Palette (`BATTLEFIELD_PALETTE`):**
  - Terrain & Props: `earthBase: "#7C6E51"`, `earthDark: "#5C5139"`, `rockGrey: "#8B806B"`, `gravelSand: "#A2947A"`, `sandbagLight: "#8A7B5F"`, `sandbagDark: "#6D5E44"`, `rustIron: "#4A3B2C"`, `hedgehogSteel: "#3B342A"`, `concreteTan: "#8E8472"`
  - Ridges & Sky: `ridgeNear: "#5A4D3E"`, `ridgeMid: "#726552"`, `ridgeFar: "#8A7E6B"`, `skyTop: "#556A7D"`, `skyMid: "#A89072"`, `skyHorizon: "#DEC092"`, `sunGlow: "#FFE3A8"`, `ink: "#111111"`
  - Mast Flag: `tirangaSaffron: "#FF9933"`, `tirangaWhite: "#FFFFFF"`, `tirangaGreen: "#138808"`, `chakraNavy: "#000080"`

### 5. `soldier.ts` — Articulated 2.5D Military Soldier Character
- **Builders & Animation Helpers:**
  - `renderSoldier(ctx: CanvasRenderingContext2D, options?: SoldierOptions): void`
  - `renderSoldier(ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D }, options?: SoldierOptions): SoldierHandle`
  - `renderSoldier2D(ctx: CanvasRenderingContext2D, options?: SoldierOptions): void`
  - `createSoldier(options?: SoldierOptions): SoldierHandle` (with `handle.update(options)` for live Three.js cutout canvas updates)
  - `periodicBlink(frame: number, fps?: number, seed?: number): number` (3-frame blink envelope, default `fps = 30`, `seed = 0`)
  - `talk(rmsOrShape: number | SoldierMouthShape): SoldierMouthShape` (maps RMS `0..1` to `"closed" | "open" | "round" | "wide"`)
- **Options & Presets (`SoldierOptions`):**
  - `faction?: "india" | "pakistan" | "china" | "russia" | "japan" | "iran"` (default `"india"`)
  - `loadout?: "rifle" | "flag" | "shield_grenade" | "none"` (default `"rifle"`)
  - `pose?: "idle" | "ready" | "salute" | "wave" | "point" | "laugh" | "march"` (defaults to `"idle"` if `loadout === "none"`, else `"ready"`)
  - `brow?: "neutral" | "proud" | "angry" | "laughing" | "shocked"` (defaults to `"laughing"` if `pose === "laugh"`, else `"neutral"`)
  - `mouth?: "closed" | "open" | "round" | "wide" | "grin" | "laugh"` (defaults to `"laugh"` if `pose === "laugh"`, else `"closed"`)
  - `blink?: number` (`0` = wide-open `lid = 1.0`, `1` = closed), `frame?: number`, `fps?: number`, `blinkSeed?: number`, `windPhase?: number`
  - `username?: string` (renders un-mirrored overhead `@username` badge pill), `skinColor?: string`, `lookX?: number`, `lookY?: number`, `inkColor?: string` (default `"#111111"`)
  - `position?: [number, number, number]`, `scale?: number`, `canvas2D?: { x?: number; y?: number; scale?: number; flipX?: boolean }`
- **Faction Uniform & Skin Defaults (`SOLDIER_FACTIONS`):**
  - `india`: `uniformBase: "#5D6B44"`, `camoA: "#3E4A2C"`, `camoB: "#8A7954"`, `camoC: "#2B2E22"`, `bootColor: "#2B3022"`, `skinDefault: "#C88A5B"`, `headgear: "beret"` (`#3A4B26` + `#EAB308` emblem), `patchColors: ["#FF9933", "#FFFFFF", "#138808"]`, `camoStyle: "disruptive"`
  - `pakistan`: `uniformBase: "#4A5344"`, `skinDefault: "#C9936B"`, `headgear: "cap"`, `patchColors: ["#0E6B38", "#FFFFFF", "#0E6B38"]`, `camoStyle: "solid_tint"`, `hasMustache: true`
  - `china`: `uniformBase: "#5A6356"`, `skinDefault: "#DFB58E"`, `headgear: "visor_helmet"`, `patchColors: ["#DC2626", "#FACC15", "#DC2626"]`, `camoStyle: "digital"`
  - `russia`: `uniformBase: "#525D3F"`, `skinDefault: "#E5BFA4"`, `headgear: "helmet"`, `patchColors: ["#FFFFFF", "#1D4ED8", "#DC2626"]`, `camoStyle: "disruptive"`
  - `japan`: `uniformBase: "#636B50"`, `skinDefault: "#E2BA95"`, `headgear: "visor_helmet"`, `patchColors: ["#FFFFFF", "#DC2626", "#FFFFFF"]`, `camoStyle: "digital"`
  - `iran`: `uniformBase: "#6E654B"`, `skinDefault: "#C78E64"`, `headgear: "helmet"`, `patchColors: ["#16A34A", "#FFFFFF", "#DC2626"]`, `camoStyle: "solid_tint"`, `hasMustache: true`
