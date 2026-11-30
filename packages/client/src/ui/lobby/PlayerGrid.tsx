import type { PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { arrangeSeats, draftNumber } from "../../state/index.js";
import type { LobbyView } from "../../state/index.js";
import type { ConfigDraftControls } from "./config/useConfigDraft.js";
import { AddPlayerCard } from "./AddPlayerCard.js";
import { PlayerCard } from "./PlayerCard.js";
import { useSeatAssignments } from "./useSeatAssignments.js";
export interface PlayerGridProps {
  readonly client: GameClient;
  readonly lobby: LobbyView;
  readonly controls: ConfigDraftControls;
  readonly myId: PlayerId;
  readonly isHost: boolean;
}
export function PlayerGrid({ client, lobby, controls, myId, isHost }: PlayerGridProps) {
  const maxPlayers = draftNumber(controls.config, controls.draft, "maxPlayers") ?? lobby.config.maxPlayers;
  const { assignments, requestSeat } = useSeatAssignments(lobby.players);
  const seats = arrangeSeats(lobby.players, assignments, maxPlayers);
  return (
    <div className="player-grid flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mt-auto flex flex-wrap justify-center gap-4 px-8 pb-10 pt-4">
        {seats.map((player, seatIndex) =>
          player === null ? (
            <AddPlayerCard
              key={`open-${seatIndex}`}
              players={lobby.players}
              isHost={isHost}
              onAdd={(strategy) => {
                requestSeat(seatIndex);
                client.addAi(strategy);
              }}
            />
          ) : (
            <PlayerCard
              key={player.id}
              player={player}
              isMe={player.id === myId}
              isHostPlayer={player.id === lobby.hostId}
              canRemove={isHost && player.kind === "ai"}
              onRemove={(target) => client.removeAi(target.id)}
            />
          ),
        )}
      </div>
    </div>
  );
}
