import { Raycaster, Vector2, Vector3 } from "three/webgpu";
import type { Camera } from "three/webgpu";
import type { PlanetId, Vector3 as WorldPosition } from "@node-stream/shared";
import { nearestLinkWithinPixels } from "./linkHitTest.js";
import type { ProjectedLink, ScreenPoint } from "./linkHitTest.js";
import type { PlanetInstances } from "./planetInstances.js";
export interface LinkPickCandidate {
  readonly from: PlanetId;
  readonly to: PlanetId;
  readonly fromPosition: WorldPosition;
  readonly toPosition: WorldPosition;
}
export interface PlanetPickerOptions {
  readonly element: HTMLElement;
  readonly camera: Camera;
  readonly planets: () => PlanetInstances | undefined;
  readonly removableLinks: () => readonly LinkPickCandidate[];
  readonly onPick: (planetId: PlanetId) => void;
  readonly onPickLink: (from: PlanetId, to: PlanetId) => void;
  readonly onPickNothing: () => void;
}
const clickTolerancePixels = 5;
const linkHalfWidthPixels = 0.5;
const linkHitPaddingPixels = 2;
export function attachPlanetPicker(options: PlanetPickerOptions): () => void {
  const { element, camera, planets, removableLinks, onPick, onPickLink, onPickNothing } = options;
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const projected = new Vector3();
  let downX = 0;
  let downY = 0;
  const toPixel = (position: WorldPosition, bounds: DOMRect): ScreenPoint | undefined => {
    projected.set(position.x, position.y, position.z).project(camera);
    if (projected.z > 1) {
      return undefined;
    }
    return { x: ((projected.x + 1) / 2) * bounds.width, y: ((1 - projected.y) / 2) * bounds.height };
  };
  const pickLink = (pixel: ScreenPoint, bounds: DOMRect): ProjectedLink | undefined => {
    const candidates = removableLinks().flatMap((candidate) => {
      const fromPixel = toPixel(candidate.fromPosition, bounds);
      const toPixelPoint = toPixel(candidate.toPosition, bounds);
      return fromPixel === undefined || toPixelPoint === undefined
        ? []
        : [{ from: candidate.from, to: candidate.to, fromPixel, toPixel: toPixelPoint }];
    });
    return nearestLinkWithinPixels(pixel, candidates, linkHalfWidthPixels + linkHitPaddingPixels);
  };
  const onPointerDown = (event: PointerEvent) => {
    downX = event.clientX;
    downY = event.clientY;
  };
  const onPointerUp = (event: PointerEvent) => {
    const instances = planets();
    if (instances === undefined || Math.hypot(event.clientX - downX, event.clientY - downY) > clickTolerancePixels) {
      return;
    }
    const bounds = element.getBoundingClientRect();
    const pixel = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    pointer.set((pixel.x / bounds.width) * 2 - 1, -(pixel.y / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObject(instances.mesh, false);
    const planetId = hit?.instanceId === undefined ? undefined : instances.planetIdAt(hit.instanceId);
    if (planetId !== undefined) {
      onPick(planetId);
      return;
    }
    const link = pickLink(pixel, bounds);
    if (link !== undefined) {
      onPickLink(link.from, link.to);
    } else {
      onPickNothing();
    }
  };
  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointerup", onPointerUp);
  return () => {
    element.removeEventListener("pointerdown", onPointerDown);
    element.removeEventListener("pointerup", onPointerUp);
  };
}
