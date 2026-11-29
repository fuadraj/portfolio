export type Tier = "low" | "mid" | "high";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function deviceTier(): Tier {
  if (typeof window === "undefined") return "mid";
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as any).deviceMemory as number | undefined;
  const small = window.matchMedia("(max-width: 767px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (small || coarse) return cores >= 6 && (!mem || mem >= 4) ? "mid" : "low";
  if (cores >= 8 && (!mem || mem >= 8)) return "high";
  if (cores >= 4) return "mid";
  return "low";
}

export const particleBudget = (tier: Tier) =>
  tier === "high" ? 92000 : tier === "mid" ? 58000 : 20000;
