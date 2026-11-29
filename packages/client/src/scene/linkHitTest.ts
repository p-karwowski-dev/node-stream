import type { PlanetId } from "@node-stream/shared";
export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}
export interface ProjectedLink {
  readonly from: PlanetId;
  readonly to: PlanetId;
  readonly fromPixel: ScreenPoint;
  readonly toPixel: ScreenPoint;
}
export function distanceToSegmentPixels(point: ScreenPoint, a: ScreenPoint, b: ScreenPoint): number {
  const segmentX = b.x - a.x;
  const segmentY = b.y - a.y;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;
  const dot = (point.x - a.x) * segmentX + (point.y - a.y) * segmentY;
  const clamped = lengthSquared === 0 ? 0 : Math.min(Math.max(dot / lengthSquared, 0), 1);
  return Math.hypot(point.x - (a.x + segmentX * clamped), point.y - (a.y + segmentY * clamped));
}
export function nearestLinkWithinPixels(
  pointer: ScreenPoint,
  candidates: readonly ProjectedLink[],
  maxPixels: number,
): ProjectedLink | undefined {
  let nearest: ProjectedLink | undefined;
  let nearestDistance = maxPixels;
  for (const candidate of candidates) {
    const distance = distanceToSegmentPixels(pointer, candidate.fromPixel, candidate.toPixel);
    if (distance <= nearestDistance) {
      nearest = candidate;
      nearestDistance = distance;
    }
  }
  return nearest;
}
