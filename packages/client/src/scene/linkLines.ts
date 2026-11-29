import { BufferAttribute, BufferGeometry, Color, LineBasicNodeMaterial, LineSegments } from "three/webgpu";
import type { PlayerId, Vector3 } from "@node-stream/shared";
import { relationColours } from "../palette/relationColours.js";
import { findPlanet, planetRelation } from "../state/index.js";
import type { MatchView } from "../state/index.js";
export interface LinkLines {
  readonly lines: LineSegments;
  update(match: MatchView, myId: PlayerId): void;
  dispose(): void;
}
type LinkEnd = "source" | "target";
interface GradientStop {
  readonly ratio: number;
  readonly end: LinkEnd;
  readonly alpha: number;
}
const sourceFadeEndRatio = 0.65;
const targetRiseStartRatio = 0.8;
const endAlpha = 0.65;
const middleAlpha = 0.05;
const gradientStops: readonly GradientStop[] = [
  { ratio: 0, end: "source", alpha: endAlpha },
  { ratio: sourceFadeEndRatio, end: "source", alpha: middleAlpha },
  { ratio: targetRiseStartRatio, end: "target", alpha: middleAlpha },
  { ratio: 1, end: "target", alpha: endAlpha },
];
const segmentStopOrder: readonly number[] = [0, 1, 1, 2, 2, 3];
const verticesPerLink = segmentStopOrder.length;
const positionSize = 3;
const colourSize = 4;
const initialLinkCapacity = 16;
function pointAlong(from: Vector3, to: Vector3, ratio: number): readonly [number, number, number] {
  return [from.x + (to.x - from.x) * ratio, from.y + (to.y - from.y) * ratio, from.z + (to.z - from.z) * ratio];
}
function createAttributes(linkCapacity: number) {
  return {
    positions: new BufferAttribute(new Float32Array(linkCapacity * verticesPerLink * positionSize), positionSize),
    colours: new BufferAttribute(new Float32Array(linkCapacity * verticesPerLink * colourSize), colourSize),
  };
}
export function createLinkLines(): LinkLines {
  const geometry = new BufferGeometry();
  const material = new LineBasicNodeMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;
  const sourceColour = new Color();
  const targetColour = new Color();
  let linkCapacity = initialLinkCapacity;
  let attributes = createAttributes(linkCapacity);
  const bindAttributes = () => {
    geometry.setAttribute("position", attributes.positions);
    geometry.setAttribute("color", attributes.colours);
  };
  bindAttributes();
  geometry.setDrawRange(0, 0);
  const ensureCapacity = (linkCount: number) => {
    if (linkCount <= linkCapacity) {
      return;
    }
    while (linkCapacity < linkCount) {
      linkCapacity *= 2;
    }
    attributes = createAttributes(linkCapacity);
    bindAttributes();
  };
  return {
    lines,
    update: (match, myId) => {
      ensureCapacity(match.links.length);
      const positions = attributes.positions.array as Float32Array;
      const colours = attributes.colours.array as Float32Array;
      let vertex = 0;
      for (const link of match.links) {
        const from = findPlanet(match, link.from);
        const to = findPlanet(match, link.to);
        if (from === undefined || to === undefined) {
          continue;
        }
        sourceColour.set(relationColours[planetRelation(from.ownerId, myId)]);
        targetColour.set(relationColours[planetRelation(to.ownerId, myId)]);
        for (const stopIndex of segmentStopOrder) {
          const stop = gradientStops[stopIndex];
          if (stop === undefined) {
            continue;
          }
          const colour = stop.end === "source" ? sourceColour : targetColour;
          positions.set(pointAlong(from.position, to.position, stop.ratio), vertex * positionSize);
          colours.set([colour.r, colour.g, colour.b, stop.alpha], vertex * colourSize);
          vertex += 1;
        }
      }
      attributes.positions.needsUpdate = true;
      attributes.colours.needsUpdate = true;
      geometry.setDrawRange(0, vertex);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
