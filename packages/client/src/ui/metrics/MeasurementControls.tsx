import type { MeasurementStore } from "../../metrics/index.js";
export interface MeasurementControlsProps {
  readonly store: MeasurementStore;
  readonly planetListVisible: boolean;
  readonly labelsVisible: boolean;
  readonly recordedClientSamples: number;
  readonly recordedServerSamples: number;
  readonly saveRun: () => void;
}
const hintText = "F1 hides this overlay; nothing is measured while it is hidden";
export function MeasurementControls(props: MeasurementControlsProps) {
  const { store, planetListVisible, labelsVisible, recordedClientSamples, recordedServerSamples, saveRun } = props;
  const hasRun = recordedClientSamples + recordedServerSamples > 0;
  return (
    <div className="measurement-controls">
      <label>
        <input
          type="checkbox"
          checked={planetListVisible}
          onChange={(event) => store.setPlanetListVisible(event.target.checked)}
        />
        Planet list
      </label>
      <label>
        <input type="checkbox" checked={labelsVisible} onChange={(event) => store.setLabelsVisible(event.target.checked)} />
        Labels
      </label>
      <button type="button" disabled={!hasRun} onClick={saveRun}>
        Save run (JSON)
      </button>
      <p className="recorded-counts">
        Recorded: {recordedClientSamples} client samples, {recordedServerSamples} server samples
      </p>
      <p className="hint">{hintText}</p>
    </div>
  );
}
