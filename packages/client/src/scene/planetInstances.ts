import { Color, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from "three/webgpu";
import type { PlanetId, PlanetSnapshot, PlayerId } from "@node-stream/shared";
import { relationColours } from "../palette/relationColours.js";
import { planetRelation } from "../state/index.js";
import type { MatchView } from "../state/index.js";
export interface PlanetInstances {
  readonly mesh: InstancedMesh;
  readonly radius: number;
  update(planets: readonly PlanetSnapshot[]): void;
  planetIdAt(instanceId: number): PlanetId | undefined;
  dispose(): void;
}
const planetRadiusRatio = 0.1;
const sphereWidthSegments = 16;
const sphereHeightSegments = 12;
export function createPlanetInstances(match: MatchView, myId: PlayerId): PlanetInstances {
  const radius = match.config.minPlanetDistance * planetRadiusRatio;
  const geometry = new SphereGeometry(radius, sphereWidthSegments, sphereHeightSegments);
  const material = new MeshBasicMaterial();
  const mesh = new InstancedMesh(geometry, material, Math.max(match.planets.length, 1));
  mesh.count = match.planets.length;
  const placement = new Object3D();
  const colour = new Color();
  const planetIds = match.planets.map((planet) => planet.id);
  let shownPlanets: readonly (PlanetSnapshot | undefined)[] = [];
  const writeInstance = (index: number, planet: PlanetSnapshot) => {
    placement.position.set(planet.position.x, planet.position.y, planet.position.z);
    placement.updateMatrix();
    mesh.setMatrixAt(index, placement.matrix);
    mesh.setColorAt(index, colour.set(relationColours[planetRelation(planet.ownerId, myId)]));
  };
  const update = (planets: readonly PlanetSnapshot[]) => {
    let changed = false;
    planets.forEach((planet, index) => {
      if (planet !== shownPlanets[index]) {
        writeInstance(index, planet);
        changed = true;
      }
    });
    shownPlanets = planets;
    if (changed) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor !== null) {
        mesh.instanceColor.needsUpdate = true;
      }
      mesh.computeBoundingSphere();
    }
  };
  update(match.planets);
  return {
    mesh,
    radius,
    update,
    planetIdAt: (instanceId) => planetIds[instanceId],
    dispose: () => {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
