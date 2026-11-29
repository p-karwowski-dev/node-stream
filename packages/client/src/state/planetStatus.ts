import type { PlanetId } from "@node-stream/shared";
export type PlanetStatus = "attacked" | "growing" | "other";
export type PointsDirection = "up" | "down";
export interface PlanetPointsChange {
  readonly planetId: PlanetId;
  readonly direction: PointsDirection;
}
export type PlanetStatusWindow = readonly (readonly PlanetPointsChange[])[];
export const statusWindowTicks = 5;
export function emptyStatusWindow(): PlanetStatusWindow {
  return [];
}
export function pushStatusTick(
  statusWindow: PlanetStatusWindow,
  changes: readonly PlanetPointsChange[],
): PlanetStatusWindow {
  return [changes, ...statusWindow].slice(0, statusWindowTicks);
}
export function planetStatuses(statusWindow: PlanetStatusWindow): ReadonlyMap<PlanetId, PlanetStatus> {
  const statuses = new Map<PlanetId, PlanetStatus>();
  for (const changes of statusWindow) {
    for (const change of changes) {
      if (change.direction === "down") {
        statuses.set(change.planetId, "attacked");
      } else if (!statuses.has(change.planetId)) {
        statuses.set(change.planetId, "growing");
      }
    }
  }
  return statuses;
}
