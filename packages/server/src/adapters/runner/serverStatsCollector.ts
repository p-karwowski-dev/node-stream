import { performance } from "node:perf_hooks";
import type {
  ServerStatsMessage,
  StatSummary,
  TickPhase,
} from "@node-stream/shared";
import type { BroadcastReport } from "../lobby/index.js";
import { realTickIntervalMs } from "./gameSpeed.js";
import { tickPhaseOrder } from "./phaseTimer.js";
import { createProcessLoad } from "./processLoad.js";
import type { LoopCycleReport } from "./realTimeLoop.js";
import type { TickTiming } from "./runner.js";
import { summarize } from "./statSummary.js";
export interface ServerStatsCollectorOptions {
  readonly tickLengthMs: number;
  readonly gameSpeed: number;
  readonly windowMs?: number;
}
export interface ServerStatsCollector {
  recordTick(timing: TickTiming): void;
  recordBroadcast(report: BroadcastReport): void;
  recordCycle(report: LoopCycleReport): void;
  takeIfDue(tick: number): ServerStatsMessage | undefined;
  takeRemaining(tick: number): ServerStatsMessage | undefined;
}
export const statsWindowMs = 1000;
const millisecondsPerSecond = 1000;
function summarizePhases(
  timings: readonly TickTiming[]
): Record<TickPhase, StatSummary> {
  const entries = tickPhaseOrder.map((phase) => [
    phase,
    summarize(timings.map((timing) => timing.phaseMs[phase])),
  ]);
  return Object.fromEntries(entries) as Record<TickPhase, StatSummary>;
}
export function createServerStatsCollector(
  options: ServerStatsCollectorOptions
): ServerStatsCollector {
  const { tickLengthMs, gameSpeed } = options;
  const tickIntervalMs = realTickIntervalMs(tickLengthMs, gameSpeed);
  const windowMs = options.windowMs ?? statsWindowMs;
  const load = createProcessLoad();
  let windowStart = performance.now();
  let timings: TickTiming[] = [];
  let broadcasts: BroadcastReport[] = [];
  let cycles: LoopCycleReport[] = [];
  const take = (tick: number): ServerStatsMessage => {
    const now = performance.now();
    const elapsedMs = now - windowStart;
    const stepTimes = timings.map((timing) => timing.stepMs);
    const totalBytes = broadcasts.reduce(
      (sum, report) => sum + report.bytes,
      0
    );
    const message: ServerStatsMessage = {
      type: "serverStats",
      tick,
      windowMs: elapsedMs,
      ticks: timings.length,
      tickLengthMs,
      stepMs: summarize(stepTimes),
      budgetShare: summarize(stepTimes.map((stepMs) => stepMs / tickIntervalMs)),
      phaseMs: summarizePhases(timings),
      serializeMs: summarize(broadcasts.map((report) => report.serializeMs)),
      sendMs: summarize(broadcasts.map((report) => report.sendMs)),
      recipients: broadcasts[broadcasts.length - 1]?.recipients ?? 0,
      bytesPerTick: summarize(broadcasts.map((report) => report.bytes)),
      bytesPerSecond:
        elapsedMs > 0 ? (totalBytes / elapsedMs) * millisecondsPerSecond : 0,
      lag: {
        cycles: cycles.length,
        capHits: cycles.filter((report) => report.capHit).length,
        maxBacklogTicks: cycles.reduce(
          (max, report) => Math.max(max, report.backlogTicks),
          0
        ),
      },
      ...load.take(elapsedMs),
    };
    windowStart = now;
    timings = [];
    broadcasts = [];
    cycles = [];
    return message;
  };
  return {
    recordTick: (timing) => {
      timings.push(timing);
    },
    recordBroadcast: (report) => {
      broadcasts.push(report);
    },
    recordCycle: (report) => {
      cycles.push(report);
    },
    takeIfDue: (tick) =>
      performance.now() - windowStart >= windowMs ? take(tick) : undefined,
    takeRemaining: (tick) => (timings.length > 0 ? take(tick) : undefined),
  };
}
