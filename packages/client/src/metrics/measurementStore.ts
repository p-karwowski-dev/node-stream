import type { ServerStatsMessage } from "@node-stream/shared";
import type { ClientWindowSample } from "./clientWindowSample.js";
export interface MeasurementState {
  readonly visible: boolean;
  readonly planetListVisible: boolean;
  readonly labelsVisible: boolean;
  readonly client: ClientWindowSample | null;
  readonly server: ServerStatsMessage | null;
  readonly recordedClientSamples: number;
  readonly recordedServerSamples: number;
}
export interface MeasurementStore {
  getState(): MeasurementState;
  subscribe(listener: () => void): () => void;
  toggleVisible(): void;
  setPlanetListVisible(visible: boolean): void;
  setLabelsVisible(visible: boolean): void;
  showClientSample(sample: ClientWindowSample): void;
  showServerStats(message: ServerStatsMessage): void;
  setRecordedCounts(clientSamples: number, serverSamples: number): void;
}
const initialMeasurementState: MeasurementState = {
  visible: false,
  planetListVisible: true,
  labelsVisible: true,
  client: null,
  server: null,
  recordedClientSamples: 0,
  recordedServerSamples: 0,
};
export function createMeasurementStore(): MeasurementStore {
  let state = initialMeasurementState;
  const listeners = new Set<() => void>();
  const update = (change: (current: MeasurementState) => MeasurementState) => {
    const next = change(state);
    if (next === state) {
      return;
    }
    state = next;
    listeners.forEach((listener) => listener());
  };
  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    toggleVisible: () => update((current) => ({ ...current, visible: !current.visible })),
    setPlanetListVisible: (planetListVisible) =>
      update((current) => (current.planetListVisible === planetListVisible ? current : { ...current, planetListVisible })),
    setLabelsVisible: (labelsVisible) =>
      update((current) => (current.labelsVisible === labelsVisible ? current : { ...current, labelsVisible })),
    showClientSample: (client) => update((current) => ({ ...current, client })),
    showServerStats: (server) => update((current) => ({ ...current, server })),
    setRecordedCounts: (recordedClientSamples, recordedServerSamples) =>
      update((current) =>
        current.recordedClientSamples === recordedClientSamples &&
        current.recordedServerSamples === recordedServerSamples
          ? current
          : { ...current, recordedClientSamples, recordedServerSamples },
      ),
  };
}
