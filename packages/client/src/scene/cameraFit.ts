import { Box3, Sphere, Vector3 } from "three/webgpu";
import type { PerspectiveCamera } from "three/webgpu";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { PlanetSnapshot } from "@node-stream/shared";
const viewDirection = new Vector3(0, 0.6, 1).normalize();
const distanceRatio = 2.2;
const farRatio = 10;
const nearRatio = 0.01;
const minimumDistanceRatio = 0.02;
const minimumRadius = 1;
const wholeMapMargin = 1.1;
const radiansPerDegree = Math.PI / 180;
export function fitCameraToPlanets(
  camera: PerspectiveCamera,
  controls: OrbitControls,
  planets: readonly PlanetSnapshot[],
): number {
  const box = new Box3();
  planets.forEach((planet) => box.expandByPoint(new Vector3(planet.position.x, planet.position.y, planet.position.z)));
  const sphere = box.isEmpty() ? new Sphere(new Vector3(), minimumRadius) : box.getBoundingSphere(new Sphere());
  const radius = Math.max(sphere.radius, minimumRadius);
  camera.position.copy(sphere.center).addScaledVector(viewDirection, radius * distanceRatio);
  camera.near = radius * nearRatio;
  controls.target.copy(sphere.center);
  controls.minDistance = radius * minimumDistanceRatio;
  limitZoomOutToWholeMap(camera, controls, radius);
  return radius;
}
export function limitZoomOutToWholeMap(camera: PerspectiveCamera, controls: OrbitControls, mapRadius: number): void {
  const verticalHalfAngle = (camera.fov * radiansPerDegree) / 2;
  const horizontalHalfAngle = Math.atan(Math.tan(verticalHalfAngle) * camera.aspect);
  const wholeMapDistance = (mapRadius * wholeMapMargin) / Math.sin(Math.min(verticalHalfAngle, horizontalHalfAngle));
  controls.maxDistance = Math.max(mapRadius * distanceRatio, wholeMapDistance);
  camera.far = Math.max(mapRadius * farRatio, controls.maxDistance + mapRadius * wholeMapMargin);
  camera.updateProjectionMatrix();
  controls.update();
}

export function stepCameraZoom(camera: PerspectiveCamera, controls: OrbitControls, factor: number): void {
  const offset = camera.position.clone().sub(controls.target);
  const distance = Math.min(Math.max(offset.length() * factor, controls.minDistance), controls.maxDistance);
  camera.position.copy(controls.target).addScaledVector(offset.normalize(), distance);
  controls.update();
}

export function resetCameraView(camera: PerspectiveCamera, controls: OrbitControls, mapRadius: number): void {
  camera.position.copy(controls.target).addScaledVector(viewDirection, mapRadius * distanceRatio);
  controls.update();
}
