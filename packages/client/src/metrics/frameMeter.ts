import type { ClientWindowSample } from "./clientWindowSample.js";
import type { GpuPassKind } from "./gpuPassKind.js";
import { summarizeSamples } from "./statSummary.js";
export interface FrameFacts {
  readonly matchTick: number;
  readonly shipsInFlight: number;
  readonly shipCapacity: number;
  readonly planetListVisible: boolean;
  readonly labelsVisible: boolean;
}
export interface FrameMeter {
  frameStarted(now: number): void;
  frameEnded(now: number, facts: FrameFacts): void;
  gpuTime(kind: GpuPassKind, ms: number): void;
  stop(): void;
}
const millisecondsPerSecond = 1000;
export function createFrameMeter(windowMs: number, onWindow: (sample: ClientWindowSample) => void): FrameMeter {
  let windowStart: number | null = null;
  let previousStart: number | null = null;
  let currentStart: number | null = null;
  let frames = 0;
  let frameIntervals: number[] = [];
  let cpuTimes: number[] = [];
  let gpuTimes: Record<GpuPassKind, number[]> = { render: [], compute: [] };
  const clearWindow = () => {
    frames = 0;
    frameIntervals = [];
    cpuTimes = [];
    gpuTimes = { render: [], compute: [] };
  };
  return {
    frameStarted: (now) => {
      if (previousStart !== null) {
        frameIntervals.push(now - previousStart);
      }
      previousStart = now;
      currentStart = now;
      windowStart ??= now;
    },
    frameEnded: (now, facts) => {
      if (currentStart === null || windowStart === null) {
        return;
      }
      cpuTimes.push(now - currentStart);
      currentStart = null;
      frames += 1;
      const elapsed = now - windowStart;
      if (elapsed < windowMs) {
        return;
      }
      onWindow({
        endedAt: now,
        windowMs: elapsed,
        matchTick: facts.matchTick,
        frames,
        fps: (frames / elapsed) * millisecondsPerSecond,
        frameMs: summarizeSamples(frameIntervals),
        cpuMs: summarizeSamples(cpuTimes),
        gpuRenderMs: summarizeSamples(gpuTimes.render),
        gpuComputeMs: summarizeSamples(gpuTimes.compute),
        shipsInFlight: facts.shipsInFlight,
        shipCapacity: facts.shipCapacity,
        planetListVisible: facts.planetListVisible,
        labelsVisible: facts.labelsVisible,
      });
      clearWindow();
      windowStart = now;
    },
    gpuTime: (kind, ms) => {
      if (windowStart !== null) {
        gpuTimes[kind].push(ms);
      }
    },
    stop: () => {
      clearWindow();
      windowStart = null;
      previousStart = null;
      currentStart = null;
    },
  };
}
