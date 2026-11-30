import { BackSide, Color, Mesh, MeshBasicNodeMaterial, SphereGeometry } from "three/webgpu";
import { Fn, float, fwidth, mix, normalView, positionView, smoothstep, vec4 } from "three/tsl";
import type { Vector3 } from "@node-stream/shared";
import { rangeColours } from "../palette/rangeColours.js";
export interface PlanetRange {
  readonly mesh: Mesh;
  show(centre: Vector3 | null): void;
  dispose(): void;
}
const fillOpacity = 0.08;
const outlineOpacity = 0.55;
const outlineWidthPixels = 1.5;
const sphereWidthSegments = 96;
const sphereHeightSegments = 48;
const drawnBeforeOtherTranslucentObjects = -1;
export function createPlanetRange(radius: number): PlanetRange {
  const geometry = new SphereGeometry(1, sphereWidthSegments, sphereHeightSegments);
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: BackSide });
  const fillColour = new Color(rangeColours.fill);
  const outlineColour = new Color(rangeColours.outline);
  material.colorNode = Fn(() => {
    const facing = normalView.dot(positionView.negate().normalize()).abs();
    const outline = float(1).sub(smoothstep(0, fwidth(facing).mul(outlineWidthPixels), facing));
    return mix(vec4(fillColour, fillOpacity), vec4(outlineColour, outlineOpacity), outline);
  })();
  const mesh = new Mesh(geometry, material);
  mesh.scale.setScalar(radius);
  mesh.renderOrder = drawnBeforeOtherTranslucentObjects;
  mesh.visible = false;
  return {
    mesh,
    show: (centre) => {
      mesh.visible = centre !== null;
      if (centre !== null) {
        mesh.position.set(centre.x, centre.y, centre.z);
      }
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
