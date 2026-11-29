import { PointsNodeMaterial, Sprite } from "three/webgpu";
import type { Color, Node, WebGPURenderer } from "three/webgpu";
import { Fn, clamp, float, instanceIndex, instancedArray, mix, select, shapeCircle, uniform, vec4 } from "three/tsl";
import type { Vector3 } from "@node-stream/shared";
export interface ShipBuffers {
  readonly object: Sprite;
  write(slot: number, from: Vector3, to: Vector3, departureTime: number, arrivalTime: number, colour: Color): void;
  upload(firstSlot: number, count: number): void;
  grow(newCapacity: number): void;
  dispatch(renderer: WebGPURenderer, liveCount: number, time: number): void;
  capacity(): number;
  dispose(): void;
}
const shipSizeRatio = 0.1;
const shipShapeAlphaThreshold = 0.5;
const floatsPerRecord = 4;
function createStorage(capacity: number) {
  return {
    starts: instancedArray(capacity, "vec4"),
    ends: instancedArray(capacity, "vec4"),
    colours: instancedArray(capacity, "vec4"),
    positions: instancedArray(capacity, "vec4"),
  };
}
type ShipStorage = ReturnType<typeof createStorage>;
function floatsOf(node: ShipStorage["starts"]): Float32Array {
  return node.value.array as Float32Array;
}
export function createShipBuffers(initialCapacity: number, minPlanetDistance: number): ShipBuffers {
  const matchTime = uniform(0);
  const material = new PointsNodeMaterial({
    size: minPlanetDistance * shipSizeRatio,
    sizeAttenuation: true,
    alphaTest: shipShapeAlphaThreshold,
  });
  const sprite = new Sprite(material);
  sprite.frustumCulled = false;
  sprite.count = 0;
  let capacity = initialCapacity;
  let storage = createStorage(capacity);
  const buildCompute = (current: ShipStorage) =>
    Fn(() => {
      const start = current.starts.element(instanceIndex);
      const end = current.ends.element(instanceIndex);
      const duration = end.w.sub(start.w);
      const progress = select(duration.greaterThan(0), clamp(matchTime.sub(start.w).div(duration), 0, 1), float(1));
      current.positions.element(instanceIndex).assign(vec4(mix(start.xyz, end.xyz, progress), 1));
    })().compute(capacity);
  const bindMaterial = (current: ShipStorage) => {
    material.positionNode = current.positions.toAttribute().xyz;
    material.colorNode = vec4(current.colours.toAttribute().rgb, shapeCircle() as Node<"float">);
    material.needsUpdate = true;
  };
  let compute = buildCompute(storage);
  bindMaterial(storage);
  return {
    object: sprite,
    write: (slot, from, to, departureTime, arrivalTime, colour) => {
      const offset = slot * floatsPerRecord;
      floatsOf(storage.starts).set([from.x, from.y, from.z, departureTime], offset);
      floatsOf(storage.ends).set([to.x, to.y, to.z, arrivalTime], offset);
      floatsOf(storage.colours).set([colour.r, colour.g, colour.b, 1], offset);
    },
    upload: (firstSlot, count) => {
      if (count <= firstSlot) {
        return;
      }
      for (const node of [storage.starts, storage.ends, storage.colours]) {
        node.value.addUpdateRange(firstSlot * floatsPerRecord, (count - firstSlot) * floatsPerRecord);
        node.value.needsUpdate = true;
      }
    },
    grow: (newCapacity) => {
      const previous = storage;
      capacity = newCapacity;
      storage = createStorage(capacity);
      floatsOf(storage.starts).set(floatsOf(previous.starts));
      floatsOf(storage.ends).set(floatsOf(previous.ends));
      floatsOf(storage.colours).set(floatsOf(previous.colours));
      const previousCompute = compute;
      compute = buildCompute(storage);
      bindMaterial(storage);
      previousCompute.dispose();
    },
    dispatch: (renderer, liveCount, time) => {
      matchTime.value = time;
      compute.count = liveCount;
      sprite.count = liveCount;
      if (liveCount > 0) {
        void renderer.compute(compute);
      }
    },
    capacity: () => capacity,
    dispose: () => {
      compute.dispose();
      material.dispose();
    },
  };
}
