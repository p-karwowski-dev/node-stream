import type { CommandId, ErrorCode, ErrorMessage, ServerMessage, TickMessage } from "@node-stream/shared";
import { applyTick } from "./applyTickEvents.js";
import { fromMatchStarted, fromSnapshot } from "./buildMatchView.js";
import { withNotice } from "./clientState.js";
import type { ClientState } from "./clientState.js";
import { claimHintText, rejectionText } from "./noticeText.js";
import { findPlanet } from "./planetFacts.js";
const joinErrorCodes: ReadonlySet<ErrorCode> = new Set<ErrorCode>(["lobbyFull", "wrongPhase"]);
function errorText(message: ErrorMessage): string {
  const details = message.configErrors.map((error) => `${error.parameter}: ${error.message}`);
  return [message.message, ...details].join("; ");
}
function applyTickMessage(state: ClientState, message: TickMessage, receivedAt: number): ClientState {
  if (state.match === null || state.identity === null) {
    return state;
  }
  const myId = state.identity.playerId;
  const outcome = applyTick(state.match, message, receivedAt, myId);
  const ownRejections = outcome.rejected.filter((event) => state.sentCommandIds.has(event.commandId));
  let sentCommandIds = state.sentCommandIds;
  if (ownRejections.length > 0) {
    const remaining = new Set<CommandId>(sentCommandIds);
    ownRejections.forEach((event) => remaining.delete(event.commandId));
    sentCommandIds = remaining;
  }
  const source = state.selectedSourceId === null ? undefined : findPlanet(outcome.match, state.selectedSourceId);
  const keptSourceId = source?.ownerId === myId ? state.selectedSourceId : null;
  const justClaimed = !state.match.hasClaimed && outcome.match.hasClaimed;
  const selectedSourceId = justClaimed
    ? (outcome.match.planets.find((planet) => planet.ownerId === myId)?.id ?? keptSourceId)
    : keptSourceId;
  const next: ClientState = { ...state, match: outcome.match, sentCommandIds, selectedSourceId };
  return ownRejections.reduce((current, event) => withNotice(current, rejectionText(event.reason)), next);
}
export function applyServerMessage(state: ClientState, message: ServerMessage, receivedAt: number): ClientState {
  switch (message.type) {
    case "joined":
      return { ...state, identity: { playerId: message.playerId, isHost: message.isHost }, joinError: null };
    case "lobbyState":
      return {
        ...state,
        lobby: { players: message.players, config: message.config, hostId: message.hostId },
        match: null,
        selectedSourceId: null,
        configErrors: [],
        sentCommandIds: new Set(),
      };
    case "matchStarted":
    case "snapshot": {
      if (state.identity === null) {
        return state;
      }
      const match =
        message.type === "matchStarted"
          ? fromMatchStarted(message, receivedAt, state.identity.playerId, state.nextWorldKey)
          : fromSnapshot(message, receivedAt, state.identity.playerId, state.nextWorldKey);
      const next: ClientState = { ...state, match, nextWorldKey: state.nextWorldKey + 1, selectedSourceId: null };
      return match.hasClaimed ? next : withNotice(next, claimHintText);
    }
    case "tick":
      return applyTickMessage(state, message, receivedAt);
    case "serverStats":
      return state;
    case "error":
      if (state.identity === null && joinErrorCodes.has(message.code)) {
        return { ...state, joinError: message.message };
      }
      return withNotice({ ...state, configErrors: message.configErrors }, errorText(message));
  }
}
