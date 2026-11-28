import type { TickPhase } from "../types/tickPhases.js";
export interface StatSummary {
  readonly average: number;
  readonly p95: number;
  readonly max: number;
}
export interface LoopLagStats {
  readonly cycles: number;
  readonly capHits: number;
  readonly maxBacklogTicks: number;
}
export interface ServerStatsMessage {
  readonly type: "serverStats";
  readonly tick: number;
  readonly windowMs: number;
  readonly ticks: number;
  readonly tickLengthMs: number;
  readonly stepMs: StatSummary;
  readonly budgetShare: StatSummary;
  readonly phaseMs: Readonly<Record<TickPhase, StatSummary>>;
  readonly serializeMs: StatSummary;
  readonly sendMs: StatSummary;
  readonly recipients: number;
  readonly bytesPerTick: StatSummary;
  readonly bytesPerSecond: number;
  readonly cpuPercent: number;
  readonly eventLoopUtilization: number;
  readonly lag: LoopLagStats;
  readonly heapUsedBytes: number;
  readonly heapTotalBytes: number;
}
