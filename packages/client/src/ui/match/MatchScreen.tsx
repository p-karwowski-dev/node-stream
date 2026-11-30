import { useCallback, useRef } from "react";
import type { PlanetId, PlayerId } from "@node-stream/shared";
import type { Measurement } from "../../metrics/index.js";
import type { GpuContext, SpaceScene } from "../../scene/index.js";
import type { GameClient } from "../../session/index.js";
import type { ClientStore, MatchView } from "../../state/index.js";
import { CountdownOverlay } from "./CountdownOverlay.js";
import { MatchTimer } from "./MatchTimer.js";
import { PlanetList } from "./PlanetList.js";
import { useMeasurementState } from "../useMeasurementState.js";
import { SpaceView } from "./SpaceView.js";
import { ZoomControls } from "./ZoomControls.js";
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
  const sceneRef = useRef<SpaceScene | null>(null);
  const handleSceneReady = useCallback((scene: SpaceScene | null) => {
    sceneRef.current = scene;
  }, []);
  return (
    <main className="match">
      <SpaceView client={client} store={store} gpu={gpu} measurement={measurement.frame} onSceneReady={handleSceneReady} />
      {planetListVisible ? (
        <PlanetList client={client} match={match} myId={myId} selectedSourceId={selectedSourceId} />
      ) : (
        <p className="planet-list-hidden absolute left-4 top-4 z-10 text-sm">{planetListHiddenText}</p>
      )}
      <MatchTimer match={match} />
      <ZoomControls
        onZoomIn={() => sceneRef.current?.zoomIn()}
        onReset={() => sceneRef.current?.resetView()}
        onZoomOut={() => sceneRef.current?.zoomOut()}
      />
      <CountdownOverlay match={match} />
    </main>
  );
}
