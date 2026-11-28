import { TimestampQuery } from "three/webgpu";
import type { WebGPURenderer } from "three/webgpu";
import type { GpuPassKind } from "../metrics/index.js";
export interface GpuTimer {
  setEnabled(enabled: boolean): void;
  collect(onTime: (kind: GpuPassKind, ms: number) => void): void;
}
const timestampQueryTypes = {
  render: TimestampQuery.RENDER,
  compute: TimestampQuery.COMPUTE,
} as const satisfies Record<GpuPassKind, TimestampQuery>;
export function createGpuTimer(renderer: WebGPURenderer, supported: boolean, kinds: readonly GpuPassKind[]): GpuTimer {
  let enabled = false;
  const pending = new Set<GpuPassKind>();
  const resolve = (kind: GpuPassKind, onTime: (kind: GpuPassKind, ms: number) => void) => {
    pending.add(kind);
    void renderer.resolveTimestampsAsync(timestampQueryTypes[kind]).then(
      (ms) => {
        pending.delete(kind);
        if (enabled && typeof ms === "number") {
          onTime(kind, ms);
        }
      },
      () => pending.delete(kind),
    );
  };
  return {
    setEnabled: (next) => {
      if (!supported || next === enabled) {
        return;
      }
      enabled = next;
      const backend = renderer.backend;
      if ("trackTimestamp" in backend) {
        backend.trackTimestamp = next;
      }
    },
    collect: (onTime) => {
      if (!enabled) {
        return;
      }
      kinds.filter((kind) => !pending.has(kind)).forEach((kind) => resolve(kind, onTime));
    },
  };
}
