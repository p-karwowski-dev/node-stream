import type { MatchConfig, ServerStatsMessage } from "@node-stream/shared";
import type { MatchView } from "../state/index.js";
import type { ClientWindowSample } from "./clientWindowSample.js";
export type RecordedServerStats = Omit<ServerStatsMessage, "type"> & { readonly receivedAt: number };
export interface RecordedRun {
  readonly worldKey: number;
  readonly config: MatchConfig;
  readonly planets: number;
  readonly players: number;
  readonly client: readonly ClientWindowSample[];
  readonly server: readonly RecordedServerStats[];
}
export interface RunRecorder {
  addClient(match: MatchView, sample: ClientWindowSample): void;
  addServer(match: MatchView, message: ServerStatsMessage, receivedAt: number): void;
  run(): RecordedRun | null;
}
interface RunInProgress extends RecordedRun {
  readonly client: ClientWindowSample[];
  readonly server: RecordedServerStats[];
}
function startRun(match: MatchView): RunInProgress {
  return {
    worldKey: match.worldKey,
    config: match.config,
    planets: match.planets.length,
    players: match.players.length,
    client: [],
    server: [],
  };
}
export function createRunRecorder(): RunRecorder {
  let current: RunInProgress | null = null;
  const runFor = (match: MatchView): RunInProgress => {
    if (current === null || current.worldKey !== match.worldKey) {
      current = startRun(match);
    }
    return current;
  };
  return {
    addClient: (match, sample) => {
      runFor(match).client.push(sample);
    },
    addServer: (match, message, receivedAt) => {
      const { type, ...stats } = message;
      runFor(match).server.push({ ...stats, receivedAt });
    },
    run: () => current,
  };
}
