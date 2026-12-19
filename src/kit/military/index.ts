// KIT · MILITARY · BARREL ENTRYPOINT ("India Ki Fauj" Series)
// Single locked local entrypoint consolidating all 5 procedural military modules.
// Import from "../../kit/military" (or "@/kit/military") in future episodes.

export * from "./tank";
export * from "./fighterJet";
export * from "./b2Bomber";
export * from "./rafaleJet";
export * from "./missile";
export { createAirToGroundMissile as createMissile } from "./missile";
export * from "./battlefield";
export * from "./soldier";
