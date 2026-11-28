import type { MatchView } from "../state/index.js";
import { createFrameMeter } from "./frameMeter.js";
import type { GpuPassKind } from "./gpuPassKind.js";
import type { MeasurementStore } from "./measurementStore.js";
import { showRecordedCounts } from "./recordedCounts.js";
import type { RunRecorder } from "./runRecorder.js";
export interface FrameMeasurementFacts {
  readonly match: MatchView;
  readonly shipCapacity: number;
}
export interface FrameMeasurement {
  isActive(): boolean;
  areLabelsVisible(): boolean;
  frameStarted(now: number): void;
  frameEnded(now: number, facts: FrameMeasurementFacts): void;
  gpuTime(kind: GpuPassKind, ms: number): void;
  stop(): void;
}
export interface FrameMeasurementOptions {
  readonly store: MeasurementStore;
  readonly recorder: RunRecorder;
  readonly windowMs: number;
}
export function createFrameMeasurement(options: FrameMeasurementOptions): FrameMeasurement {
  const { store, recorder, windowMs } = options;
  let latestMatch: MatchView | null = null;
  const meter = createFrameMeter(windowMs, (sample) => {
    if (latestMatch === null) {
      return;
    }
    recorder.addClient(latestMatch, sample);
    store.showClientSample(sample);
    showRecordedCounts(store, recorder);
  });
  return {
    isActive: () => store.getState().visible,
    areLabelsVisible: () => store.getState().labelsVisible,
    frameStarted: (now) => meter.frameStarted(now),
    frameEnded: (now, { match, shipCapacity }) => {
      latestMatch = match;
      const { planetListVisible, labelsVisible } = store.getState();
      meter.frameEnded(now, {
        matchTick: match.tick,
        shipsInFlight: match.ships.length,
        shipCapacity,
        planetListVisible,
        labelsVisible,
      });
    },
    gpuTime: (kind, ms) => meter.gpuTime(kind, ms),
    stop: () => {
      meter.stop();
      latestMatch = null;
    },
  };
}
