import { PerspectiveCamera, Scene } from "three/webgpu";
import type { WebGPURenderer } from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import type { PlanetId } from "@node-stream/shared";
import { fitCameraToPlanets, limitZoomOutToWholeMap } from "./cameraFit.js";
import type { FrameMeasurement, GpuPassKind } from "../metrics/index.js";
import { createGpuTimer } from "./gpuTimer.js";
import { attachPlanetPicker } from "./planetPicker.js";
import type { SceneFrame } from "./sceneFrame.js";
import { createSceneWorld } from "./sceneWorld.js";
import type { SceneWorld } from "./sceneWorld.js";
export interface SpaceSceneOptions {
  readonly renderer: WebGPURenderer;
  readonly container: HTMLElement;
  readonly onPlanetClick: (planetId: PlanetId) => void;
  readonly onEmptyClick: () => void;
  readonly readFrame: () => SceneFrame | null;
  readonly measurement: FrameMeasurement;
  readonly timestampQuery: boolean;
  readonly maxStorageBufferBindingSize: number;
}
export interface SpaceScene {
  dispose(): void;
}
const fieldOfViewDegrees = 50;
const zoomSpeed = 2;
const timedPassKinds: readonly GpuPassKind[] = ["render", "compute"];
export function createSpaceScene(options: SpaceSceneOptions): SpaceScene {
  const { renderer, container, onPlanetClick, onEmptyClick, readFrame, measurement, timestampQuery, maxStorageBufferBindingSize } = options;
  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.className = "label-layer";
  container.append(renderer.domElement, labelRenderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(fieldOfViewDegrees, 1);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.zoomSpeed = zoomSpeed;
  const gpuTimer = createGpuTimer(renderer, timestampQuery, timedPassKinds);
  let world: SceneWorld | undefined;
  let mapRadius: number | undefined;
  let wasMeasuring = false;
  let labelsShown = true;
  const showLabels = (visible: boolean) => {
    if (visible !== labelsShown) {
      labelsShown = visible;
      labelRenderer.domElement.style.display = visible ? "" : "none";
    }
  };
  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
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
    onPick: onPlanetClick,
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
    controls.update();
    renderer.render(scene, camera);
    showLabels(measurement.areLabelsVisible());
    if (labelsShown) {
      world.hideOccludedLabels(camera.position);
      labelRenderer.render(scene, camera);
    }
    if (measuring) {
      measurement.frameEnded(performance.now(), { match: frame.match, shipCapacity: world.shipCapacity() });
      gpuTimer.collect(measurement.gpuTime);
    }
  });
  return {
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
      labelRenderer.domElement.remove();
    },
  };
}
