import type { LobbyView } from "./clientState.js";
export function freeSeatCount(lobby: LobbyView): number {
  return Math.max(0, lobby.config.maxPlayers - lobby.players.length);
}
