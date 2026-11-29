import { Sprite, SpriteNodeMaterial } from "three/webgpu";
import { Fn, cameraPosition, cameraWorldMatrix, float, floor, fract, instancedArray, mod, pow, select, texture, uv, vec2, vec4 } from "three/tsl";
import type { PlanetId, PlanetSnapshot } from "@node-stream/shared";
import { createDigitAtlas, digitAtlasCellAspect, digitAtlasDigitCount } from "./digitAtlas.js";
import { selectedPlanetScale } from "./planetInstances.js";
export interface PlanetLabels {
  readonly object: Sprite;
  update(planets: readonly PlanetSnapshot[], selectedSourceId: PlanetId | null): void;
  setVisible(visible: boolean): void;
  dispose(): void;
}
const maxTextHeightRatio = 0.9;
const maxTextWidthRatio = 1.6;
const glyphAlphaThreshold = 0.5;
const surfaceClearanceRatio = 1.01;
const minimumViewAlignment = 0.1;
const floatsPerPlacement = 4;
const floatsPerNumber = 2;
function shownPoints(points: number): number {
  return Math.max(Math.floor(points), 0);
}
function digitCountOf(value: number): number {
  return String(shownPoints(value)).length;
}
export function createPlanetLabels(
  planets: readonly PlanetSnapshot[],
  planetRadius: number,
  maxPoints: number,
  selectedSourceId: PlanetId | null,
): PlanetLabels {
  const capacity = Math.max(planets.length, 1);
  const slotCount = digitCountOf(maxPoints);
  const textHeight = Math.min(
    planetRadius * maxTextHeightRatio,
    (planetRadius * maxTextWidthRatio) / (slotCount * digitAtlasCellAspect),
  );
  const textWidth = textHeight * slotCount * digitAtlasCellAspect;
  const placements = instancedArray(capacity, "vec4");
  const numbers = instancedArray(capacity, "vec2");
  const placementFloats = placements.value.array as Float32Array;
  const numberFloats = numbers.value.array as Float32Array;
  const atlas = createDigitAtlas();
  const material = new SpriteNodeMaterial({ transparent: false, depthWrite: true, alphaTest: glyphAlphaThreshold });
  const placement = placements.toAttribute();
  const number = numbers.toAttribute();
  const centre = placement.xyz;
  const planetScale = placement.w;
  const towardViewer = cameraWorldMatrix.mul(vec4(0, 0, 1, 0)).xyz.normalize();
  const towardCamera = cameraPosition.sub(centre).normalize();
  const viewAlignment = towardCamera.dot(towardViewer).max(minimumViewAlignment);
  const surfaceOffset = planetScale.mul(planetRadius * surfaceClearanceRatio).div(viewAlignment);
  material.positionNode = centre.add(towardCamera.mul(surfaceOffset));
  material.scaleNode = vec2(textWidth, textHeight).mul(planetScale);
  material.colorNode = Fn(() => {
    const value = floor(number.x.add(0.5));
    const digits = floor(number.y.add(0.5));
    const local = uv().x.mul(slotCount).sub(float(slotCount).sub(digits).mul(0.5));
    const cell = floor(local);
    const inside = local.greaterThanEqual(0).and(local.lessThan(digits));
    const digit = mod(floor(value.add(0.5).div(pow(float(10), digits.sub(1).sub(cell)))), 10);
    const glyph = texture(atlas, vec2(digit.add(fract(local)).div(digitAtlasDigitCount), uv().y));
    return vec4(1, 1, 1, select(inside, glyph.a, float(0)));
  })();
  const sprite = new Sprite(material);
  sprite.frustumCulled = false;
  sprite.count = planets.length;
  let shownPlanets: readonly (PlanetSnapshot | undefined)[] = [];
  let shownSelection: PlanetId | null = null;
  const update = (current: readonly PlanetSnapshot[], selection: PlanetId | null) => {
    let changed = false;
    current.forEach((planet, index) => {
      const selectionChanged = planet.id === selection || planet.id === shownSelection;
      if (planet !== shownPlanets[index] || (selection !== shownSelection && selectionChanged)) {
        const scale = planet.id === selection ? selectedPlanetScale : 1;
        placementFloats.set([planet.position.x, planet.position.y, planet.position.z, scale], index * floatsPerPlacement);
        numberFloats.set([shownPoints(planet.points), digitCountOf(planet.points)], index * floatsPerNumber);
        changed = true;
      }
    });
    shownPlanets = current;
    shownSelection = selection;
    if (changed) {
      placements.value.needsUpdate = true;
      numbers.value.needsUpdate = true;
    }
  };
  update(planets, selectedSourceId);
  return {
    object: sprite,
    update,
    setVisible: (visible) => {
      sprite.visible = visible;
    },
    dispose: () => {
      material.dispose();
      atlas.dispose();
    },
  };
}
