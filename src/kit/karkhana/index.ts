// KIT · KARKHANA · BARREL ENTRYPOINT (Locked 360° Procedural Sofa Factory Kit)
import * as THREE from "three";
import { createFactoryStructure, type StructureHandle } from "./structure";
import { createOfficeCabin, type OfficeCabinHandle } from "./officeCabin";
import { createWorkshopProps, type PropsHandle } from "./props";
import { createExteriorYard, type ExteriorHandle } from "./exterior";

export * from "./materials";
export * from "./structure";
export * from "./officeCabin";
export * from "./props";
export * from "./exterior";

export interface KarkhanaOptions {
  includeExterior?: boolean;
  includeOfficeInterior?: boolean;
  lightingMode?: "night" | "day";
  inkOutlines?: boolean;
  position?: [number, number, number];
  scale?: number;
}

export interface KarkhanaHandle {
  group: THREE.Group;
  structure: StructureHandle;
  officeCabin: OfficeCabinHandle;
  props: PropsHandle;
  exterior: ExteriorHandle | null;
  dispose: () => void;
}

export function createKarkhana(options: KarkhanaOptions = {}): KarkhanaHandle {
  const lightingMode = options.lightingMode ?? "night";
  const inkOutlines = options.inkOutlines !== false;
  const includeExterior = options.includeExterior !== false;
  const includeOfficeInterior = options.includeOfficeInterior !== false;

  const group = new THREE.Group();
  group.name = "SofaKarkhana360";

  // Balanced ambient + directional light rig calibrated for night vs day modes
  const hemi = new THREE.HemisphereLight(
    lightingMode === "night" ? "#3B4D6B" : "#E6F0FA",
    lightingMode === "night" ? "#2E251D" : "#7A6A55",
    lightingMode === "night" ? 0.55 : 0.95
  );
  group.add(hemi);

  const keyLight = new THREE.DirectionalLight(
    lightingMode === "night" ? "#A5C4EB" : "#FFF1D6",
    lightingMode === "night" ? 0.65 : 1.55
  );
  keyLight.position.set(10, 14, 14);
  keyLight.castShadow = true;
  group.add(keyLight);

  const structure = createFactoryStructure({ inkOutlines, lightingMode });
  group.add(structure.group);

  const officeCabin = createOfficeCabin({ includeInterior: includeOfficeInterior, inkOutlines });
  group.add(officeCabin.group);

  const props = createWorkshopProps({ inkOutlines });
  group.add(props.group);

  let exterior: ExteriorHandle | null = null;
  if (includeExterior) {
    exterior = createExteriorYard({ lightingMode, inkOutlines });
    group.add(exterior.group);
  }

  if (options.position) group.position.set(...options.position);
  if (options.scale !== undefined) group.scale.setScalar(options.scale);

  const dispose = () => {
    structure.dispose();
    officeCabin.dispose();
    props.dispose();
    exterior?.dispose();
  };

  return { group, structure, officeCabin, props, exterior, dispose };
}
