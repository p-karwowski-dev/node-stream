import type { FrameMeasurement } from "./frameMeasurement.js";
import type { MeasurementStore } from "./measurementStore.js";
export interface Measurement {
  readonly store: MeasurementStore;
  readonly frame: FrameMeasurement;
  readonly saveRun: () => void;
}
