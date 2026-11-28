import type { MeasurementStore } from "./measurementStore.js";
import type { RunRecorder } from "./runRecorder.js";
export function showRecordedCounts(store: MeasurementStore, recorder: RunRecorder): void {
  const run = recorder.run();
  store.setRecordedCounts(run?.client.length ?? 0, run?.server.length ?? 0);
}
