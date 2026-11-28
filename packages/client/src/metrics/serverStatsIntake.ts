import type { ServerStatsMessage } from "@node-stream/shared";
import type { MatchView } from "../state/index.js";
import type { MeasurementStore } from "./measurementStore.js";
import { showRecordedCounts } from "./recordedCounts.js";
import type { RunRecorder } from "./runRecorder.js";
export interface ServerStatsIntakeOptions {
  readonly store: MeasurementStore;
  readonly recorder: RunRecorder;
  readonly readMatch: () => MatchView | null;
  readonly now: () => number;
}
export function createServerStatsIntake(options: ServerStatsIntakeOptions): (message: ServerStatsMessage) => void {
  const { store, recorder, readMatch, now } = options;
  return (message) => {
    const match = readMatch();
    if (!store.getState().visible || match === null) {
      return;
    }
    recorder.addServer(match, message, now());
    store.showServerStats(message);
    showRecordedCounts(store, recorder);
  };
}
