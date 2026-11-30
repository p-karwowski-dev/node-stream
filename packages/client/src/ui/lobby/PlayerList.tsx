import type { LobbyPlayer, PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { freeSeatCount } from "../../state/index.js";
import type { LobbyView } from "../../state/index.js";
import { GlassPanel } from "../shared/GlassPanel.js";
import { AddAiForm } from "./AddAiForm.js";
import { PlayerRow } from "./PlayerRow.js";
export interface PlayerListProps {
  readonly client: GameClient;
  readonly lobby: LobbyView;
  readonly myId: PlayerId;
  readonly isHost: boolean;
}
function freeSeatText(freeSeats: number): string {
  if (freeSeats === 0) {
    return "No free seats";
  }
  return freeSeats === 1 ? "1 free seat" : `${freeSeats} free seats`;
}
export function PlayerList({ client, lobby, myId, isHost }: PlayerListProps) {
  const freeSeats = freeSeatCount(lobby);
  const removeAi = (player: LobbyPlayer) => client.removeAi(player.id);
  const addAi = (strategy: string, count: number) => {
    for (let added = 0; added < Math.min(count, freeSeats); added += 1) {
      client.addAi(strategy);
    }
  };
  return (
    <GlassPanel className="flex min-h-0 flex-col">
      <div className="flex items-center justify-between px-5 pb-2 pt-4">
        <h2 className="text-lg font-semibold">Players</h2>
        <span className="text-sm text-muted" aria-label="Players and max players">
          <b className="text-foreground tabular-nums">{lobby.players.length}</b> /{" "}
          <span className="tabular-nums">{lobby.config.maxPlayers}</span>
        </span>
      </div>
      <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {lobby.players.map((player) => (
          <PlayerRow
            key={player.id}
            player={player}
            isMe={player.id === myId}
            isHostPlayer={player.id === lobby.hostId}
            canRemove={isHost && player.kind === "ai"}
            onRemove={removeAi}
          />
        ))}
      </ul>
      <p className="free-seats px-5 py-3 text-sm text-muted">{freeSeatText(freeSeats)}</p>
      {isHost ? <AddAiForm players={lobby.players} freeSeats={freeSeats} onAdd={addAi} /> : null}
    </GlassPanel>
  );
}
