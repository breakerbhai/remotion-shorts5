# Karkhana Kit — 360° Procedural Sofa Factory Environment

> **LOCKED LOCAL KIT — Always import from `src/kit/karkhana`; do NOT fetch external assets or regenerate these modules unless explicitly requested.**

100% pure-code Three.js procedural 2.5D/3D Sofa Factory ("Karkhana") environment kit with `#111111` ink outlines, `CanvasTexture` surfaces, and full 360° interior + exterior camera freedom.

---

## Copy-Paste Import Snippet

```ts
import { createKarkhana } from "../../kit/karkhana";

const karkhana = createKarkhana({
  includeExterior: true,
  includeOfficeInterior: true,
  lightingMode: "night",
});
scene.add(karkhana.group);
```

---

## Module Index

| Module | Local Path | Primary Builder | Contents |
| --- | --- | --- | --- |
| Barrel Entrypoint | `src/kit/karkhana/index.ts` | `createKarkhana(options?)` | Assembles shed, cabin, props, exterior + lighting rig |
| Core Structure | `src/kit/karkhana/structure.ts` | `createFactoryStructure(options?)` | Zigzag paver floor, corrugated tin walls/roof, steel trusses, loft + rolled foam, ladder, blue front tarp, switchboard, hanging LED bulbs |
| Manager's Office | `src/kit/karkhana/officeCabin.ts` | `createOfficeCabin(options?)` | Teal-blue cabin with pink trim, marble floor, catalogue booklet wall, glass-top desk + ledger/phone, brown slatted chairs, teal glass-door almirah, tube light |
| Workshop Props | `src/kit/karkhana/props.ts` | `createWorkshopProps(options?)` | Brown Chesterfield sofa, plastic-wrapped mint foam sofa, quilted panels, unfinished wooden sofa frames, sewing machine table, circular saw, yellow cables, Strong glue tins, fan, clothes line |
| Exterior Yard | `src/kit/karkhana/exterior.ts` | `createExteriorYard(options?)` | Night sky (`#0A0F18`), brick neighbor houses & porch roofs, utility poles & wires, parked red `"BIG BULL"` e-rickshaw, 3 parked motorcycles |
| Materials | `src/kit/karkhana/materials.ts` | `KARKHANA_PALETTE`, texture builders | Shared procedural textures (`1024x1024` zigzag pavers, corrugated tin, marble tiles, brick, wood) |

---

## Spatial Coordinate Guide (for Character & Camera Placement)

- **Main Tin-Shed Workshop Floor:** `x ∈ [-5.3, +5.3]`, `z ∈ [-6.3, +5.5]`, `y = 0.02`
  - **Front Open Entrance Bay:** `x ∈ [-4.4, +4.4]`, `z = +5.6` (Blue tarp extends to `z = +8.0`)
  - **Overhead Foam Loft:** `x ∈ [-5.2, +1.2]`, `z ∈ [-6.3, -4.3]`, `y = 2.55`
  - **Brown Chesterfield Sofa:** `(-2.65, 0.02, -3.15)`
  - **Mint Foam Sofa (plastic-wrapped):** `(+0.15, 0.02, -2.75)`
  - **Industrial Sewing Machine Table:** `(-4.75, 0.02, -0.75)`
  - **Wooden Sofa Frames:** `(-1.05, 0.02, +1.75)` & `(+1.85, 0.02, +2.35)`
- **Manager's Office Cabin (Back-Right Corner):** `x ∈ [+2.05, +5.30]`, `z ∈ [-6.30, -2.85]`, `y = 0.07` (ceiling `2.65`)
  - **Manager Desk:** `(+3.65, 0.07, -4.95)`
  - **Manager Seat:** `(+3.65, 0.07, -5.68)` | **Visitor Seats:** `(+3.12, -4.05)` & `(+4.18, -4.02)`
- **Exterior Night Yard:** `z > +5.8`
  - **Red `"BIG BULL"` E-Rickshaw:** `(-2.75, 0, +8.9)`
  - **Parked Motorcycles:** `(+3.05, 0, +8.35)`, `(+4.55, 0, +7.65)`, `(+5.85, 0, +8.95)`
