import type { LobbyPlayer, PlayerId } from "@node-stream/shared";

export type SeatAssignments = ReadonlyMap<PlayerId, number>;

export function arrangeSeats(
  players: readonly LobbyPlayer[],
  assignments: SeatAssignments,
  seatCount: number,
): readonly (LobbyPlayer | null)[] {
  const seats: (LobbyPlayer | null)[] = Array.from({ length: seatCount }, () => null);
  const unplaced: LobbyPlayer[] = [];
  for (const player of players) {
    const wanted = assignments.get(player.id);
    if (wanted !== undefined && wanted < seatCount && seats[wanted] === null) {
      seats[wanted] = player;
    } else {
      unplaced.push(player);
    }
  }
  for (const player of unplaced) {
    const freeIndex = seats.indexOf(null);
    if (freeIndex === -1) {
      break;
    }
    seats[freeIndex] = player;
  }
  return seats;
}
