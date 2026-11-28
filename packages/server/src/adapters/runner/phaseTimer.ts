import { performance } from "node:perf_hooks";
import type { TickPhase } from "@node-stream/shared";
import type { TickPhaseListener } from "../../core/match/index.js";
export interface PhaseTimer {
  readonly listener: TickPhaseListener;
  take(): Readonly<Record<TickPhase, number>>;
}
export const tickPhaseOrder: readonly TickPhase[] = [
  "commands",
  "arrivals",
  "production",
  "shipBattle",
  "planetBattle",
  "dispatch",
  "outcome",
];
function zeroDurations(): Record<TickPhase, number> {
  return {
    commands: 0,
    arrivals: 0,
    production: 0,
    shipBattle: 0,
    planetBattle: 0,
    dispatch: 0,
    outcome: 0,
  };
}
export function createPhaseTimer(): PhaseTimer {
  let durations = zeroDurations();
  const startedAt = zeroDurations();
  return {
    listener: (phase, boundary) => {
      const now = performance.now();
      if (boundary === "start") {
        startedAt[phase] = now;
        return;
      }
      durations[phase] += now - startedAt[phase];
    },
    take: () => {
      const taken = durations;
      durations = zeroDurations();
      return taken;
    },
  };
}
