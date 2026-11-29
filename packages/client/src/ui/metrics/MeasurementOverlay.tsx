import type { GpuAdapterDescription, Measurement } from "../../metrics/index.js";
import { GpuStatusLine } from "../GpuStatusLine.js";
import { useMeasurementState } from "../useMeasurementState.js";
import { ClientMetricsTable } from "./ClientMetricsTable.js";
import { MeasurementControls } from "./MeasurementControls.js";
import { ServerMetricsTable } from "./ServerMetricsTable.js";
export interface MeasurementOverlayProps {
  readonly measurement: Measurement;
  readonly adapter: GpuAdapterDescription;
}
export function MeasurementOverlay({ measurement, adapter }: MeasurementOverlayProps) {
  const state = useMeasurementState(measurement.store, (current) => current);
  return (
    <section className="measurement-overlay" aria-label="Measurements">
      <h2>Measurements</h2>
      <GpuStatusLine adapter={adapter} />
      <ClientMetricsTable sample={state.client} timestampQuery={adapter.timestampQuery} />
      <ServerMetricsTable stats={state.server} />
      <MeasurementControls
        store={measurement.store}
        planetListVisible={state.planetListVisible}
        labelsVisible={state.labelsVisible}
        recordedClientSamples={state.recordedClientSamples}
        recordedServerSamples={state.recordedServerSamples}
        saveRun={measurement.saveRun}
      />
    </section>
  );
}
