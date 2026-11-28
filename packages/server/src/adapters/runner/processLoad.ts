import { performance } from "node:perf_hooks";
import type { EventLoopUtilization } from "node:perf_hooks";
export interface ProcessLoadSample {
  readonly cpuPercent: number;
  readonly eventLoopUtilization: number;
  readonly heapUsedBytes: number;
  readonly heapTotalBytes: number;
}
export interface ProcessLoad {
  take(windowMs: number): ProcessLoadSample;
}
const microsecondsPerMillisecond = 1000;
const percent = 100;
export function createProcessLoad(): ProcessLoad {
  let previousCpu: NodeJS.CpuUsage = process.cpuUsage();
  let previousLoop: EventLoopUtilization = performance.eventLoopUtilization();
  return {
    take: (windowMs) => {
      const cpu = process.cpuUsage(previousCpu);
      const loop = performance.eventLoopUtilization(previousLoop);
      previousCpu = process.cpuUsage();
      previousLoop = performance.eventLoopUtilization();
      const cpuMs = (cpu.user + cpu.system) / microsecondsPerMillisecond;
      const memory = process.memoryUsage();
      return {
        cpuPercent: windowMs > 0 ? (cpuMs / windowMs) * percent : 0,
        eventLoopUtilization: loop.utilization,
        heapUsedBytes: memory.heapUsed,
        heapTotalBytes: memory.heapTotal,
      };
    },
  };
}
