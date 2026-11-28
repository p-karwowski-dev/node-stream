import { performance } from "node:perf_hooks";
import { scheduleAt } from "./monotonicTimer.js";
import type { ScheduledCall } from "./monotonicTimer.js";

export interface LoopCycleReport {
  readonly ticksRun: number;
  readonly backlogTicks: number;
  readonly capHit: boolean;
}
export interface RealTimeLoopOptions {
  readonly tickIntervalMs: number;
  readonly maxTicksPerCycle: number;
  readonly runTick: () => boolean;
  readonly onCycle?: (report: LoopCycleReport) => void;
}

export interface RealTimeLoop {
  stop(): void;
}

export function startRealTimeLoop(options: RealTimeLoopOptions): RealTimeLoop {
  const { tickIntervalMs, maxTicksPerCycle, runTick, onCycle } = options;
  const startedAt = performance.now();
  let ticksRun = 0;
  let stopped = false;
  let pending: ScheduledCall | undefined;
  const scheduleNextCycle = () => {
    pending = scheduleAt(startedAt + (ticksRun + 1) * tickIntervalMs, cycle);
  };
  const cycle = () => {
    pending = undefined;
    const dueTicks = Math.floor((performance.now() - startedAt) / tickIntervalMs);
    const behind = dueTicks - ticksRun;
    const count = Math.min(behind, maxTicksPerCycle);
    let ran = 0;
    for (let index = 0; index < count && !stopped; index += 1) {
      ticksRun += 1;
      ran += 1;
      if (runTick()) {
        stopped = true;
      }
    }
    onCycle?.({ ticksRun: ran, backlogTicks: Math.max(0, dueTicks - ticksRun), capHit: behind > maxTicksPerCycle });
    if (!stopped) {
      scheduleNextCycle();
    }
  };
  scheduleNextCycle();
  return {
    stop: () => {
      stopped = true;
      pending?.cancel();
      pending = undefined;
    },
  };
}
