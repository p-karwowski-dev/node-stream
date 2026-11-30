import { PerspectiveCamera, Scene } from "three/webgpu";
import type { WebGPURenderer } from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { PlanetId } from "@node-stream/shared";
import { fitCameraToPlanets, limitZoomOutToWholeMap, resetCameraView, stepCameraZoom } from "./cameraFit.js";
import type { FrameMeasurement, GpuPassKind } from "../metrics/index.js";
import { createGpuTimer } from "./gpuTimer.js";
import { attachPlanetPicker } from "./planetPicker.js";
import { removableLinks } from "./removableLinks.js";
import type { SceneFrame } from "./sceneFrame.js";
import { createSceneWorld } from "./sceneWorld.js";
import type { SceneWorld } from "./sceneWorld.js";
export interface SpaceSceneOptions {
  readonly renderer: WebGPURenderer;
  readonly container: HTMLElement;
  readonly onPlanetClick: (planetId: PlanetId) => void;
  readonly onLinkClick: (from: PlanetId, to: PlanetId) => void;
  readonly onEmptyClick: () => void;
  readonly readFrame: () => SceneFrame | null;
  readonly measurement: FrameMeasurement;
  readonly timestampQuery: boolean;
  readonly maxStorageBufferBindingSize: number;
}
export interface SpaceScene {
  zoomIn(): void;
  zoomOut(): void;
  resetView(): void;
  dispose(): void;
}
const fieldOfViewDegrees = 50;
const zoomSpeed = 2;
const zoomInFactor = 0.8;
const zoomOutFactor = 1.25;
const timedPassKinds: readonly GpuPassKind[] = ["render", "compute"];
export function createSpaceScene(options: SpaceSceneOptions): SpaceScene {
  const {
    renderer,
    container,
    onPlanetClick,
    onLinkClick,
    onEmptyClick,
    readFrame,
    measurement,
    timestampQuery,
    maxStorageBufferBindingSize,
  } = options;
  container.append(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(fieldOfViewDegrees, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.zoomSpeed = zoomSpeed;
  const gpuTimer = createGpuTimer(renderer, timestampQuery, timedPassKinds);
  let world: SceneWorld | undefined;
  let mapRadius: number | undefined;
  let wasMeasuring = false;
  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (mapRadius !== undefined) {
      limitZoomOutToWholeMap(camera, controls, mapRadius);
    }
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const detachPicker = attachPlanetPicker({
    element: renderer.domElement,
    camera,
    planets: () => world?.planets,
    removableLinks: () => removableLinks(readFrame()),
    onPick: onPlanetClick,
    onPickLink: onLinkClick,
    onPickNothing: onEmptyClick,
  });
  void renderer.setAnimationLoop(() => {
    const frame = readFrame();
    if (frame === null) {
      return;
    }
    const measuring = measurement.isActive();
    gpuTimer.setEnabled(measuring);
    if (measuring) {
      measurement.frameStarted(performance.now());
    } else if (wasMeasuring) {
      measurement.stop();
    }
    wasMeasuring = measuring;
    if (world?.worldKey !== frame.match.worldKey) {
      world?.dispose();
      world = createSceneWorld(scene, frame, renderer, maxStorageBufferBindingSize);
      mapRadius = fitCameraToPlanets(camera, controls, frame.match.planets);
    }
    world.draw(frame);
    world.setLabelsVisible(measurement.areLabelsVisible());
    controls.update();
    renderer.render(scene, camera);
    if (measuring) {
      measurement.frameEnded(performance.now(), { match: frame.match, shipCapacity: world.shipCapacity() });
      gpuTimer.collect(measurement.gpuTime);
    }
  });
  return {
    zoomIn: () => stepCameraZoom(camera, controls, zoomInFactor),
    zoomOut: () => stepCameraZoom(camera, controls, zoomOutFactor),
    resetView: () => {
      if (mapRadius !== undefined) {
        resetCameraView(camera, controls, mapRadius);
      }
    },
    dispose: () => {
      void renderer.setAnimationLoop(null);
      gpuTimer.setEnabled(false);
      if (wasMeasuring) {
        measurement.stop();
      }
      resizeObserver.disconnect();
      detachPicker();
      controls.dispose();
      world?.dispose();
      world = undefined;
      renderer.domElement.remove();
    },
  };
}
