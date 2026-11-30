import { useEffect } from "react";
import type { ConfigError } from "@node-stream/shared";
import { resolveServerUrl } from "../../browser/serverUrl.js";
import type { GameClient } from "../../session/index.js";
import type { ConnectionStatus, Identity, LobbyView } from "../../state/index.js";
import { ConfigPanel } from "./config/ConfigPanel.js";
import { useConfigDraft } from "./config/useConfigDraft.js";
import { LobbyFooter } from "./LobbyFooter.js";
import { LobbyHeader } from "./LobbyHeader.js";
import { PlayerList } from "./PlayerList.js";
export interface LobbyScreenProps {
  readonly client: GameClient;
  readonly identity: Identity;
  readonly lobby: LobbyView;
  readonly configErrors: readonly ConfigError[];
  readonly connection: ConnectionStatus;
}
export function LobbyScreen({ client, identity, lobby, configErrors, connection }: LobbyScreenProps) {
  const isHost = lobby.hostId === identity.playerId;
  const controls = useConfigDraft(lobby.config);
  const hasStaleServerErrors = !controls.isDirty && configErrors.length > 0;
  useEffect(() => {
    if (hasStaleServerErrors) {
      client.clearConfigErrors();
    }
  }, [client, hasStaleServerErrors]);
  const apply = () => {
    if (Object.keys(controls.changes).length > 0) {
      client.setConfig(controls.changes);
    }
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <LobbyHeader connection={connection} serverUrl={resolveServerUrl()} />
      <div className="grid min-h-0 flex-1 grid-cols-[24rem_minmax(0,1fr)] gap-6 px-8 pb-4">
        <PlayerList client={client} lobby={lobby} myId={identity.playerId} isHost={isHost} />
        <ConfigPanel controls={controls} serverErrors={configErrors} isEditable={isHost} />
      </div>
      <LobbyFooter
        isHost={isHost}
        isDirty={controls.isDirty}
        draftErrors={controls.errors}
        serverErrors={configErrors}
        onApply={apply}
        onStart={() => client.startMatch()}
      />
    </div>
  );
}
