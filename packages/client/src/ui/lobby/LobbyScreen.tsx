import { useEffect, useState } from "react";
import type { ConfigError } from "@node-stream/shared";
import { resolveServerUrl } from "../../browser/serverUrl.js";
import type { GameClient } from "../../session/index.js";
import type { ConnectionStatus, Identity, LobbyView } from "../../state/index.js";
import { ConfigPanel } from "./config/ConfigPanel.js";
import { useConfigDraft } from "./config/useConfigDraft.js";
import { LobbyBar } from "./LobbyBar.js";
import { LobbyHeader } from "./LobbyHeader.js";
import type { LobbyPanel } from "./lobbyPanel.js";
import { PlayerGrid } from "./PlayerGrid.js";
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
  const [activePanel, setActivePanel] = useState<LobbyPanel>("none");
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
    <div className="lobby-stars flex min-h-0 flex-1 flex-col">
      <LobbyHeader connection={connection} serverUrl={resolveServerUrl()} />
      {activePanel === "none" ? (
        <PlayerGrid client={client} lobby={lobby} controls={controls} myId={identity.playerId} isHost={isHost} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col px-8 py-4">
          <ConfigPanel
            panel={activePanel}
            controls={controls}
            serverErrors={configErrors}
            isEditable={isHost}
            onApply={apply}
            onClose={() => setActivePanel("none")}
          />
        </div>
      )}
      <LobbyBar
        client={client}
        lobby={lobby}
        controls={controls}
        serverErrors={configErrors}
        isHost={isHost}
        onOpenPanel={setActivePanel}
      />
    </div>
  );
}
