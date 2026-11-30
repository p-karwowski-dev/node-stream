import type { LobbyPlayer } from "@node-stream/shared";
export const defaultAiStrategy = "weakestInRange";
export const knownAiStrategies: readonly string[] = [defaultAiStrategy];
export function lobbyStrategyOptions(players: readonly LobbyPlayer[]): readonly string[] {
  const inLobby = players.flatMap((player) => (player.strategy === null ? [] : [player.strategy]));
  return [...new Set([...knownAiStrategies, ...inLobby])];
}
