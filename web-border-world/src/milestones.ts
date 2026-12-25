export interface MilestoneItem {
  id: string;
  threshold: number;
  title: string;
  subtitle: string;
  category: "Weapon" | "Air Wing" | "Defense" | "Battalion";
  icon: string;
}

export interface RankItem {
  title: string;
  badge: string;
  detail: string;
}

export const NEXT_UNLOCK_GOAL = 25000;
export const NEXT_UNLOCK_LABEL = "AGNI-5 ICBM";

export function getMilestones(followerCount: number): MilestoneItem[] {
  const formatted = followerCount.toLocaleString("en-IN");
  return [
    {
      id: "brahmos-rafale",
      threshold: 500,
      title: "BrahMos-II + Rafale IAF",
      subtitle: "Supersonic cruise missile launchpad & Rafale air patrol active on border.",
      category: "Air Wing",
      icon: "🚀",
    },
    {
      id: "arjun-armored",
      threshold: 1000,
      title: "Arjun MBT Armored Squadron",
      subtitle: "Heavy battle tank patrolling the zero-line perimeter with live tracer fire.",
      category: "Weapon",
      icon: "🚜",
    },
    {
      id: "s400-shield",
      threshold: 5000,
      title: "S-400 Sudarshan Chakra",
      subtitle: "Long-range anti-stealth air defense shield protecting the base.",
      category: "Defense",
      icon: "🛡️",
    },
    {
      id: "megabattalion-surge",
      threshold: 15000,
      title: "15K+ Digital Army + Golden Jasoos",
      subtitle: `Full ${formatted}-jawan non-overlapping formation & Golden Jasoos rank unlocked.`,
      category: "Battalion",
      icon: "👑",
    },
    {
      id: "agni5-25k",
      threshold: NEXT_UNLOCK_GOAL,
      title: "Agni-5 Strategic ICBM",
      subtitle: `Next major unlock at ${NEXT_UNLOCK_GOAL.toLocaleString("en-IN")} followers — long-range deterrence launchpad.`,
      category: "Weapon",
      icon: "☢️",
    },
  ];
}

export function getUnlockedRanks(followerCount: number): RankItem[] {
  const formatted = followerCount.toLocaleString("en-IN");
  return [
    {
      title: "Commander (#1)",
      badge: "⭐",
      detail: `Frontline base leader directing all ${formatted} jawans.`,
    },
    {
      title: "Golden Jasoos",
      badge: "👑",
      detail: `Special reconnaissance rank active across the ${formatted}-strong army.`,
    },
    {
      title: "Flag Bearer",
      badge: "🇮🇳",
      detail: "Carries the Tiranga across the staggered parade formation.",
    },
    {
      title: "Shield Unit",
      badge: "🛡️",
      detail: "Ballistic shield & grenade frontline defense squad.",
    },
    {
      title: "Rifleman",
      badge: "🪖",
      detail: "INSAS rifle infantry holding zero-overlap grid positions.",
    },
  ];
}
