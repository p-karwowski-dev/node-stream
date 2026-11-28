import type { StatSummary } from "@node-stream/shared";
export interface ClientWindowSample {
  readonly endedAt: number;
  readonly windowMs: number;
  readonly matchTick: number;
  readonly frames: number;
  readonly fps: number;
  readonly frameMs: StatSummary | null;
  readonly cpuMs: StatSummary | null;
  readonly gpuRenderMs: StatSummary | null;
  readonly gpuComputeMs: StatSummary | null;
  readonly shipsInFlight: number;
  readonly shipCapacity: number;
  readonly planetListVisible: boolean;
  readonly labelsVisible: boolean;
}
