import type { Scene, WebGPURenderer } from "three/webgpu";
import type { LinkSnapshot, PlanetId, PlanetSnapshot, PlayerId } from "@node-stream/shared";
import { displayMatchTime } from "../state/index.js";
import { createLinkLines } from "./linkLines.js";
import { createPlanetInstances } from "./planetInstances.js";
import type { PlanetInstances } from "./planetInstances.js";
import { createPlanetLabels } from "./planetLabels.js";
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
export function createSceneWorld(
  scene: Scene,
  frame: SceneFrame,
  renderer: WebGPURenderer,
  maxStorageBufferBindingSize: number,
): SceneWorld {
  const { match, myId } = frame;
  const planets = createPlanetInstances(match, myId, frame.selectedSourceId);
  const labels = createPlanetLabels(match.planets, planets.radius, match.config.planetPointsMax, frame.selectedSourceId);
  const links = createLinkLines();
  const ships = createShipPoints(match, myId, renderer, Math.floor(maxStorageBufferBindingSize / bytesPerShipRecord));
  links.update(match, myId);
  scene.add(planets.mesh, labels.object, links.lines, ships.object);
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
      if (view.planets !== shownPlanets || current.selectedSourceId !== shownSelection) {
        planets.update(view.planets, current.selectedSourceId);
        labels.update(view.planets, current.selectedSourceId);
        shownPlanets = view.planets;
        shownSelection = current.selectedSourceId;
      }
      if (view.links !== shownLinks || view.ownershipVersion !== shownOwnershipVersion) {
        links.update(view, shownPlayer);
        shownLinks = view.links;
        shownOwnershipVersion = view.ownershipVersion;
      }
      ships.update(view, shownPlayer, displayMatchTime(view, current.now));
    },
    dispose: () => {
      scene.remove(planets.mesh, labels.object, links.lines, ships.object);
      labels.dispose();
      planets.dispose();
      links.dispose();
      ships.dispose();
    },
  };
}
