import type { Scene, WebGPURenderer } from "three/webgpu";
import type { LinkSnapshot, PlanetId, PlanetSnapshot, PlayerId } from "@node-stream/shared";
import { displayMatchTime, findPlanet } from "../state/index.js";
import type { MatchView } from "../state/index.js";
import { createLinkLines } from "./linkLines.js";
import { createPlanetHalos } from "./planetHalos.js";
import { createPlanetInstances } from "./planetInstances.js";
import type { PlanetInstances } from "./planetInstances.js";
import { createPlanetLabels } from "./planetLabels.js";
import { createPlanetRange } from "./planetRange.js";
import type { SceneFrame } from "./sceneFrame.js";
import { createShipPoints } from "./shipPoints.js";
export interface SceneWorld {
  readonly worldKey: number;
  readonly planets: PlanetInstances;
  shipCapacity(): number;
  draw(frame: SceneFrame): void;
  setLabelsVisible(visible: boolean): void;
  dispose(): void;
}
const bytesPerShipRecord = 16;
function ownSelectedPlanet(match: MatchView, myId: PlayerId, selectedSourceId: PlanetId | null): PlanetSnapshot | null {
  const planet = selectedSourceId === null ? undefined : findPlanet(match, selectedSourceId);
  return planet?.ownerId === myId ? planet : null;
}
export function createSceneWorld(
  scene: Scene,
  frame: SceneFrame,
  renderer: WebGPURenderer,
  maxStorageBufferBindingSize: number,
): SceneWorld {
  const { match, myId } = frame;
  const planets = createPlanetInstances(match, myId);
  const halos = createPlanetHalos(match.planets, planets.radius, myId);
  const labels = createPlanetLabels(match.planets, planets.radius, match.config.planetPointsMax);
  const range = createPlanetRange(match.config.maxHopDistance);
  const showRange = (view: MatchView, player: PlayerId, selectedSourceId: PlanetId | null) => {
    const centre = ownSelectedPlanet(view, player, selectedSourceId)?.position ?? null;
    range.show(centre);
    halos.highlightInRange(centre, match.config.maxHopDistance);
  };
  showRange(match, myId, frame.selectedSourceId);
  const links = createLinkLines();
  const ships = createShipPoints(match, myId, renderer, Math.floor(maxStorageBufferBindingSize / bytesPerShipRecord));
  links.update(match, myId);
  scene.add(planets.mesh, halos.object, labels.object, range.mesh, links.lines, ships.object);
  let shownPlanets: readonly PlanetSnapshot[] = match.planets;
  let shownLinks: readonly LinkSnapshot[] = match.links;
  let shownOwnershipVersion = match.ownershipVersion;
  let shownSelection: PlanetId | null = frame.selectedSourceId;
  const shownPlayer: PlayerId = myId;
  return {
    worldKey: match.worldKey,
    planets,
    shipCapacity: () => ships.capacity(),
    setLabelsVisible: (visible) => labels.setVisible(visible),
    draw: (current) => {
      const view = current.match;
      if (view.planets !== shownPlanets) {
        planets.update(view.planets);
        labels.update(view.planets);
        shownPlanets = view.planets;
      }
      const ownershipChanged = view.ownershipVersion !== shownOwnershipVersion;
      if (ownershipChanged) {
        halos.update(view.planets, shownPlayer);
      }
      if (ownershipChanged || current.selectedSourceId !== shownSelection) {
        showRange(view, shownPlayer, current.selectedSourceId);
        shownSelection = current.selectedSourceId;
      }
      if (view.links !== shownLinks || ownershipChanged) {
        links.update(view, shownPlayer);
        shownLinks = view.links;
        shownOwnershipVersion = view.ownershipVersion;
      }
      ships.update(view, shownPlayer, displayMatchTime(view, current.now));
    },
    dispose: () => {
      scene.remove(planets.mesh, halos.object, labels.object, range.mesh, links.lines, ships.object);
      halos.dispose();
      labels.dispose();
      range.dispose();
      planets.dispose();
      links.dispose();
      ships.dispose();
    },
  };
}
