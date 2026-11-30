import { Color, Sprite, SpriteNodeMaterial } from "three/webgpu";
import { Fn, float, instancedArray, smoothstep, uv, vec4 } from "three/tsl";
import type { PlanetSnapshot, PlayerId } from "@node-stream/shared";
import { relationColours } from "../palette/relationColours.js";
import { planetRelation } from "../state/index.js";
export interface PlanetHalos {
  readonly object: Sprite;
  update(planets: readonly PlanetSnapshot[], myId: PlayerId): void;
  dispose(): void;
}
const haloRadiusRatio = 1.65;
const haloOpacity = 0.14;
const haloSoftEdgeStart = 0.8;
const floatsPerRecord = 4;
export function createPlanetHalos(planets: readonly PlanetSnapshot[], planetRadius: number, myId: PlayerId): PlanetHalos {
  const capacity = Math.max(planets.length, 1);
  const centres = instancedArray(capacity, "vec4");
  const colours = instancedArray(capacity, "vec4");
  const centreFloats = centres.value.array as Float32Array;
  const colourFloats = colours.value.array as Float32Array;
  const haloDiameter = planetRadius * haloRadiusRatio * 2;
  const material = new SpriteNodeMaterial({ transparent: true, depthWrite: false });
  material.positionNode = centres.toAttribute().xyz;
  material.scaleNode = float(haloDiameter);
  material.colorNode = Fn(() => {
    const distanceFromCentre = uv().sub(0.5).length().mul(2);
    const edgeFade = float(1).sub(smoothstep(haloSoftEdgeStart, 1, distanceFromCentre));
    return vec4(colours.toAttribute().rgb, edgeFade.mul(haloOpacity));
  })();
  const sprite = new Sprite(material);
  sprite.frustumCulled = false;
  sprite.count = planets.length;
  planets.forEach((planet, index) => {
    centreFloats.set([planet.position.x, planet.position.y, planet.position.z, 1], index * floatsPerRecord);
  });
  centres.value.needsUpdate = true;
  const colour = new Color();
  const update = (current: readonly PlanetSnapshot[], player: PlayerId) => {
    current.forEach((planet, index) => {
      colour.set(relationColours[planetRelation(planet.ownerId, player)]);
      colourFloats.set([colour.r, colour.g, colour.b, 1], index * floatsPerRecord);
    });
    colours.value.needsUpdate = true;
  };
  update(planets, myId);
  return {
    object: sprite,
    update,
    dispose: () => {
      material.dispose();
    },
  };
}
