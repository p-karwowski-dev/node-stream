import { useSyncExternalStore } from "react";
import type { MeasurementState, MeasurementStore } from "../metrics/index.js";
export function useMeasurementState<Selected>(
  store: MeasurementStore,
  select: (state: MeasurementState) => Selected,
): Selected {
  return useSyncExternalStore(store.subscribe, () => select(store.getState()));
}
