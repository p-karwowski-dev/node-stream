import { performance } from "node:perf_hooks";
import type {
  Command,
  MatchEndedEvent,
  PlayerId,
  TickPhase,
  TickResult,
} from "@node-stream/shared";
import type { Match } from "../../core/match/index.js";
import { createCommandLog } from "./commandLog.js";
import type { CommandLogEntry } from "./commandLog.js";
import { defaultGameSpeed, realTickIntervalMs } from "./gameSpeed.js";
import { createPhaseTimer } from "./phaseTimer.js";
import { startRealTimeLoop } from "./realTimeLoop.js";
import type { LoopCycleReport } from "./realTimeLoop.js";
export interface TickTiming {
  readonly tick: number;
  readonly stepMs: number;
  readonly phaseMs: Readonly<Record<TickPhase, number>>;
}
export interface RunnerHooks {
  readonly beforeStep?: () => void;
  readonly onTickTiming?: (timing: TickTiming) => void;
  readonly onTick?: (result: TickResult) => void;
}
export interface RealTimeHooks extends RunnerHooks {
  readonly onEnd: (lastTick: number, ending: MatchEndedEvent) => void;
  readonly onCycle?: (report: LoopCycleReport) => void;
}
export interface RealTimeOptions {
  readonly maxCatchUpTicksPerCycle?: number;
  readonly gameSpeed?: number;
}
export interface RealTimeRun {
  stop(): void;
}
export interface FastRunResult {
  readonly lastTick: number;
  readonly ending: MatchEndedEvent;
}
export interface Runner {
  submit(playerId: PlayerId, command: Command): void;
  runFast(hooks?: RunnerHooks): FastRunResult;
  runRealTime(hooks: RealTimeHooks, options?: RealTimeOptions): RealTimeRun;
  commandLog(): readonly CommandLogEntry[];
}
interface PendingCommand {
  readonly playerId: PlayerId;
  readonly command: Command;
}
interface StepOutcome {
  readonly result: TickResult;
  readonly ending: MatchEndedEvent | undefined;
}
const defaultMaxCatchUpTicksPerCycle = 5;
function findMatchEnded(result: TickResult): MatchEndedEvent | undefined {
  return result.events.find(
    (event): event is MatchEndedEvent => event.type === "matchEnded"
  );
}
export function createRunner(match: Match): Runner {
  const log = createCommandLog();
  const timer = createPhaseTimer();
  let pending: PendingCommand[] = [];
  const recordPending = (tick: number) => {
    for (const { playerId, command } of pending) {
      log.record({ tick, playerId, command });
    }
    pending = [];
  };
  const timedStep = (onTickTiming: (timing: TickTiming) => void): TickResult => {
    const started = performance.now();
    const result = match.step(timer.listener);
    const stepMs = performance.now() - started;
    onTickTiming({ tick: result.tick, stepMs, phaseMs: timer.take() });
    return result;
  };
  const stepOnce = (hooks: RunnerHooks): StepOutcome => {
    hooks.beforeStep?.();
    const result = hooks.onTickTiming === undefined ? match.step() : timedStep(hooks.onTickTiming);
    recordPending(result.tick);
    hooks.onTick?.(result);
    return { result, ending: findMatchEnded(result) };
  };
  return {
    submit: (playerId, command) => {
      pending.push({ playerId, command });
      match.submit(playerId, command);
    },
    runFast: (hooks = {}) => {
      for (;;) {
        const { result, ending } = stepOnce(hooks);
        if (ending !== undefined) {
          return { lastTick: result.tick, ending };
        }
      }
    },
    runRealTime: (hooks, options = {}) =>
      startRealTimeLoop({
        tickIntervalMs: realTickIntervalMs(
          match.view().config.tickLengthMs,
          options.gameSpeed ?? defaultGameSpeed
        ),
        maxTicksPerCycle:
          options.maxCatchUpTicksPerCycle ?? defaultMaxCatchUpTicksPerCycle,
        onCycle: hooks.onCycle,
        runTick: () => {
          const { result, ending } = stepOnce(hooks);
          if (ending === undefined) {
            return false;
          }
          hooks.onEnd(result.tick, ending);
          return true;
        },
      }),
    commandLog: () => log.entries(),
  };
}
