import { Color, Sprite, SpriteNodeMaterial } from "three/webgpu";
import { Fn, float, instancedArray, smoothstep, uv, vec4 } from "three/tsl";
import type { PlanetSnapshot, PlayerId, Vector3 } from "@node-stream/shared";
import { relationColours } from "../palette/relationColours.js";
import { planetRelation } from "../state/index.js";
export interface PlanetHalos {
  readonly object: Sprite;
  update(planets: readonly PlanetSnapshot[], myId: PlayerId): void;
  highlightInRange(centre: Vector3 | null, radius: number): void;
  dispose(): void;
}
const haloRadiusRatio = 1.65;
const haloOpacity = 0.05;
const haloSoftEdgeStart = 0.8;
const inRangeGlowStrength = 3;
const inRangeGlowWhitenAmount = 0.2;
const whiteColour = new Color("#ffffff");
const floatsPerRecord = 4;
export function createPlanetHalos(
  planets: readonly PlanetSnapshot[],
  planetRadius: number,
  myId: PlayerId
): PlanetHalos {
  const capacity = Math.max(planets.length, 1);
  const centres = instancedArray(capacity, "vec4");
  const colours = instancedArray(capacity, "vec4");
  const centreFloats = centres.value.array as Float32Array;
  const colourFloats = colours.value.array as Float32Array;
  const haloDiameter = planetRadius * haloRadiusRatio * 2;
  const material = new SpriteNodeMaterial({
    transparent: true,
    depthWrite: false,
  });
  material.positionNode = centres.toAttribute().xyz;
  material.scaleNode = float(haloDiameter);
  material.colorNode = Fn(() => {
    const distanceFromCentre = uv().sub(0.5).length().mul(2);
    const edgeFade = float(1).sub(
      smoothstep(haloSoftEdgeStart, 1, distanceFromCentre)
    );
    return vec4(
      colours.toAttribute().rgb,
      edgeFade.mul(haloOpacity).mul(colours.toAttribute().w)
    );
  })();
  const sprite = new Sprite(material);
  sprite.frustumCulled = false;
  sprite.count = planets.length;
  planets.forEach((planet, index) => {
    centreFloats.set(
      [planet.position.x, planet.position.y, planet.position.z, 1],
      index * floatsPerRecord
    );
  });
  centres.value.needsUpdate = true;
  const colour = new Color();
  let shownPlanets: readonly PlanetSnapshot[] = planets;
  let shownPlayer: PlayerId = myId;
  let highlightCentre: Vector3 | null = null;
  let highlightRadiusSquared = 0;
  const glowStrength = (planet: PlanetSnapshot): number => {
    if (highlightCentre === null) {
      return 1;
    }
    const dx = planet.position.x - highlightCentre.x;
    const dy = planet.position.y - highlightCentre.y;
    const dz = planet.position.z - highlightCentre.z;
    const distanceSquared = dx * dx + dy * dy + dz * dz;
    return distanceSquared > 0 && distanceSquared <= highlightRadiusSquared
      ? inRangeGlowStrength
      : 1;
  };
  const writeAll = () => {
    shownPlanets.forEach((planet, index) => {
      colour.set(relationColours[planetRelation(planet.ownerId, shownPlayer)]);
      const strength = glowStrength(planet);
      if (strength > 1) {
        colour.lerp(whiteColour, inRangeGlowWhitenAmount);
      }
      colourFloats.set(
        [colour.r, colour.g, colour.b, strength],
        index * floatsPerRecord
      );
    });
    colours.value.needsUpdate = true;
  };
  const update = (current: readonly PlanetSnapshot[], player: PlayerId) => {
    shownPlanets = current;
    shownPlayer = player;
    writeAll();
  };
  const highlightInRange = (centre: Vector3 | null, radius: number) => {
    highlightCentre = centre;
    highlightRadiusSquared = radius * radius;
    writeAll();
  };
  update(planets, myId);
  return {
    object: sprite,
    update,
    highlightInRange,
    dispose: () => {
      material.dispose();
    },
  };
}
