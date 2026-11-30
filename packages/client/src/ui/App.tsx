import type { Measurement } from "../metrics/index.js";
import type { GpuContext } from "../scene/index.js";
import type { GameClient } from "../session/index.js";
import { currentScreen } from "../state/index.js";
import type { ClientState, ClientStore } from "../state/index.js";
import { ConnectionBanner } from "./ConnectionBanner.js";
import { EndScreen } from "./EndScreen.js";
import { JoinScreen } from "./join/JoinScreen.js";
import { LobbyScreen } from "./lobby/LobbyScreen.js";
import { MatchScreen } from "./match/MatchScreen.js";
import { MeasurementOverlay } from "./metrics/MeasurementOverlay.js";
import { MessageStack } from "./shared/MessageStack.js";
import { useClientState } from "./useClientState.js";
import { useMeasurementState } from "./useMeasurementState.js";
export interface AppProps {
  readonly client: GameClient;
  readonly store: ClientStore;
  readonly gpu: GpuContext;
  readonly measurement: Measurement;
}
function ScreenContent({ client, store, gpu, measurement, state }: AppProps & { readonly state: ClientState }) {
  const { identity, lobby, match } = state;
  switch (currentScreen(state)) {
    case "connecting":
      return <p className="status">Connecting...</p>;
    case "join":
      return <JoinScreen client={client} canJoin={state.connection === "open"} joinError={state.joinError} />;
    case "lobby":
      return identity !== null && lobby !== null ? (
        <LobbyScreen
          client={client}
          identity={identity}
          lobby={lobby}
          configErrors={state.configErrors}
          connection={state.connection}
        />
      ) : null;
    case "match":
      return identity !== null && match !== null ? (
        <MatchScreen
          client={client}
          store={store}
          gpu={gpu}
          measurement={measurement}
          match={match}
          myId={identity.playerId}
          selectedSourceId={state.selectedSourceId}
        />
      ) : null;
    case "ended":
      return match?.result != null ? <EndScreen client={client} result={match.result} players={match.players} /> : null;
  }
}
export function App({ client, store, gpu, measurement }: AppProps) {
  const state = useClientState(store);
  const overlayVisible = useMeasurementState(measurement.store, (current) => current.visible);
  return (
    <div className="app space-backdrop">
      <MessageStack notices={state.notices} onDismiss={client.dismissNotice} />
      {state.connection === "closed" ? <ConnectionBanner client={client} /> : null}
      <ScreenContent client={client} store={store} gpu={gpu} measurement={measurement} state={state} />
      {overlayVisible ? <MeasurementOverlay measurement={measurement} adapter={gpu.adapter} /> : null}
    </div>
  );
}
