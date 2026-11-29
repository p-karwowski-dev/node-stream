import { Group, Vector3 } from "three/webgpu";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { PlanetSnapshot } from "@node-stream/shared";
export interface PlanetLabels {
  readonly group: Group;
  update(planets: readonly PlanetSnapshot[]): void;
  hideOccluded(cameraPosition: Vector3): void;
  dispose(): void;
}
const labelClassName = "planet-label";
export function createPlanetLabels(planets: readonly PlanetSnapshot[], planetRadius: number): PlanetLabels {
  const group = new Group();
  const labels = planets.map((planet) => {
    const element = document.createElement("div");
    element.className = labelClassName;
    const label = new CSS2DObject(element);
    label.position.set(planet.position.x, planet.position.y, planet.position.z);
    group.add(label);
    return label;
  });
  const centres = planets.map((planet) => new Vector3(planet.position.x, planet.position.y, planet.position.z));
  const toPlanet = new Vector3();
  const toOther = new Vector3();
  const isOccluded = (cameraPosition: Vector3, index: number): boolean => {
    const target = centres[index];
    if (target === undefined) {
      return false;
    }
    toPlanet.subVectors(target, cameraPosition);
    const distance = toPlanet.length();
    toPlanet.divideScalar(distance);
    return centres.some((other, otherIndex) => {
      if (otherIndex === index) {
        return false;
      }
      toOther.subVectors(other, cameraPosition);
      const along = toOther.dot(toPlanet);
      if (along <= 0 || along >= distance) {
        return false;
      }
      return toOther.lengthSq() - along * along < planetRadius * planetRadius;
    });
  };
  const hideOccluded = (cameraPosition: Vector3) => {
    labels.forEach((label, index) => {
      label.visible = !isOccluded(cameraPosition, index);
    });
  };
  let shownPlanets: readonly (PlanetSnapshot | undefined)[] = [];
  const update = (current: readonly PlanetSnapshot[]) => {
    current.forEach((planet, index) => {
      const label = labels[index];
      if (label !== undefined && planet !== shownPlanets[index]) {
        label.element.textContent = String(planet.points);
      }
    });
    shownPlanets = current;
  };
  update(planets);
  return {
    group,
    update,
    hideOccluded,
    dispose: () => group.clear(),
  };
}
