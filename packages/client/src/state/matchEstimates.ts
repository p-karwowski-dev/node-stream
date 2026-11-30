import type { PlanetDistribution } from "@node-stream/shared";
const percentScale = 100;
export const minimumDominationPlanets = 2;
const secondsPerMinute = 60;
export function requestedPlanetCount(distribution: PlanetDistribution | undefined): number | undefined {
  if (distribution === undefined) {
    return undefined;
  }
  return typeof distribution === "number" ? distribution : distribution.reduce((product, count) => product * count, 1);
}
export function estimatedDominationThreshold(
  dominationPercent: number | undefined,
  planetCount: number | undefined,
): number | null {
  if (dominationPercent === undefined || planetCount === undefined || planetCount < minimumDominationPlanets) {
    return null;
  }
  return Math.max(minimumDominationPlanets, Math.floor((dominationPercent * planetCount) / percentScale));
}
export function formatMatchLength(seconds: number): string {
  const wholeSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(wholeSeconds / secondsPerMinute);
  const rest = wholeSeconds % secondsPerMinute;
  return `${minutes} min ${String(rest).padStart(2, "0")} s`;
}
