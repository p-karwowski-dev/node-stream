import type { PlanetId, PlayerId } from "@node-stream/shared";
import type { Measurement } from "../../metrics/index.js";
import type { GpuContext } from "../../scene/index.js";
import type { GameClient } from "../../session/index.js";
import type { ClientStore, MatchView } from "../../state/index.js";
import { CountdownOverlay } from "./CountdownOverlay.js";
import { PlanetList } from "./PlanetList.js";
import { SelectionPanel } from "./SelectionPanel.js";
import { useMeasurementState } from "../useMeasurementState.js";
import { SpaceView } from "./SpaceView.js";
export interface MatchScreenProps {
  readonly client: GameClient;
  readonly store: ClientStore;
  readonly gpu: GpuContext;
  readonly measurement: Measurement;
  readonly match: MatchView;
  readonly myId: PlayerId;
  readonly selectedSourceId: PlanetId | null;
}
const planetListHiddenText = "Planet list hidden (F1 overlay)";
export function MatchScreen({ client, store, gpu, measurement, match, myId, selectedSourceId }: MatchScreenProps) {
  const planetListVisible = useMeasurementState(measurement.store, (current) => current.planetListVisible);
  return (
    <div className="match">
      <aside className="planet-list panel">
        {planetListVisible ? (
          <PlanetList client={client} match={match} myId={myId} selectedSourceId={selectedSourceId} />
        ) : (
          <p className="planet-list-hidden">{planetListHiddenText}</p>
        )}
      </aside>
      <main className="space">
        <SpaceView client={client} store={store} gpu={gpu} measurement={measurement.frame} />
        <SelectionPanel client={client} match={match} myId={myId} selectedSourceId={selectedSourceId} />
        <CountdownOverlay match={match} />
      </main>
    </div>
  );
}
