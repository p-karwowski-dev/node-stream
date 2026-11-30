import { useCallback, useEffect, useRef, useState } from "react";
import type { LobbyPlayer, PlayerId } from "@node-stream/shared";
import type { SeatAssignments } from "../../state/index.js";

interface PendingAdd {
  readonly seatIndex: number;
  readonly knownIds: ReadonlySet<PlayerId>;
}

export interface SeatAssignmentControls {
  readonly assignments: SeatAssignments;
  readonly requestSeat: (seatIndex: number) => void;
}

export function useSeatAssignments(players: readonly LobbyPlayer[]): SeatAssignmentControls {
  const [assignments, setAssignments] = useState<SeatAssignments>(new Map());
  const pending = useRef<PendingAdd | null>(null);
  const latestPlayers = useRef(players);
  latestPlayers.current = players;

  const requestSeat = useCallback((seatIndex: number) => {
    pending.current = { seatIndex, knownIds: new Set(latestPlayers.current.map((player) => player.id)) };
  }, []);

  useEffect(() => {
    const request = pending.current;
    if (request === null) {
      return;
    }
    const added = players.find((player) => player.kind === "ai" && !request.knownIds.has(player.id));
    if (added !== undefined) {
      pending.current = null;
      setAssignments((current) => new Map(current).set(added.id, request.seatIndex));
    }
  }, [players]);

  return { assignments, requestSeat };
}
