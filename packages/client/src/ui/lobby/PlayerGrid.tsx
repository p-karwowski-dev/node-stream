import type { PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { draftNumber } from "../../state/index.js";
import type { LobbyView } from "../../state/index.js";
import type { ConfigDraftControls } from "./config/useConfigDraft.js";
import { AddPlayerCard } from "./AddPlayerCard.js";
import { PlayerCard } from "./PlayerCard.js";
export interface PlayerGridProps {
  readonly client: GameClient;
  readonly lobby: LobbyView;
  readonly controls: ConfigDraftControls;
  readonly myId: PlayerId;
  readonly isHost: boolean;
}
export function PlayerGrid({ client, lobby, controls, myId, isHost }: PlayerGridProps) {
  const maxPlayers = draftNumber(controls.config, controls.draft, "maxPlayers") ?? lobby.config.maxPlayers;
  const openSlots = Math.max(0, maxPlayers - lobby.players.length);
  return (
    <div className="player-grid flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mt-auto flex flex-wrap justify-center gap-4 px-8 pb-10 pt-4">
        {lobby.players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            isMe={player.id === myId}
            isHostPlayer={player.id === lobby.hostId}
            canRemove={isHost && player.kind === "ai"}
            onRemove={(target) => client.removeAi(target.id)}
          />
        ))}
        {Array.from({ length: openSlots }, (_, index) => (
          <AddPlayerCard
            key={`open-${index}`}
            players={lobby.players}
            isHost={isHost}
            onAdd={(strategy) => client.addAi(strategy)}
          />
        ))}
      </div>
    </div>
  );
}
