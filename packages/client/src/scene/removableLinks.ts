import { findPlanet, outgoingLinks } from "../state/index.js";
import type { LinkPickCandidate } from "./planetPicker.js";
import type { SceneFrame } from "./sceneFrame.js";
export function removableLinks(frame: SceneFrame | null): readonly LinkPickCandidate[] {
  if (frame === null || frame.selectedSourceId === null) {
    return [];
  }
  const { match } = frame;
  const source = findPlanet(match, frame.selectedSourceId);
  if (source === undefined || source.ownerId !== frame.myId) {
    return [];
  }
  return outgoingLinks(match, source.id).flatMap((link) => {
    const target = findPlanet(match, link.to);
    return target === undefined
      ? []
      : [{ from: link.from, to: link.to, fromPosition: source.position, toPosition: target.position }];
  });
}
