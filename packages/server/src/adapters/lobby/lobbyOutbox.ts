import type { PlayerId, ServerMessage } from "@node-stream/shared";

export interface BroadcastReport {
  readonly bytes: number;
  readonly recipients: number;
  readonly serializeMs: number;
  readonly sendMs: number;
}
export interface LobbyOutbox {
  sendTo(playerId: PlayerId, message: ServerMessage): void;
  broadcast(message: ServerMessage): BroadcastReport;
}
