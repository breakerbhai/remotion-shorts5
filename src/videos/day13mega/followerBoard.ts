// APPROVED FEATURED FOLLOWERS — VERBATIM FROM src/data/followers.json (verified by checks.ts!)
// Exact 1-based serial correspondence: serial === jsonIndex + 1

export interface FeaturedFollower {
  serial: number;
  serialLabel: string;
  handle: string;
}

export const APPROVED_FEATURED_FOLLOWERS: readonly FeaturedFollower[] = [
  { serial: 1, serialLabel: "#00001", handle: "rahul_pvt_160" },
  { serial: 2, serialLabel: "#00002", handle: "shivansh_king__143" },
  { serial: 3, serialLabel: "#00003", handle: "annandaleboro" },
  { serial: 4, serialLabel: "#00004", handle: "xerox.74" },
  { serial: 5, serialLabel: "#00005", handle: "mosahil5859" },
  { serial: 6, serialLabel: "#00006", handle: "tthakrrr01" },
] as const;

export const CURRENT_FOLLOWER_COUNT = 33200;
export const TARGET_FOLLOWER_COUNT = 40000;
