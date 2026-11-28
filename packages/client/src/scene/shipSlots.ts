import type { ShipInFlightSnapshot } from "@node-stream/shared";
import { createShipArrivalHeap } from "./shipArrivalHeap.js";
export interface ShipSlotWrite {
  readonly slot: number;
  readonly ship: ShipInFlightSnapshot;
}
export interface ShipSlotUpdate {
  readonly count: number;
  readonly writes: readonly ShipSlotWrite[];
  readonly firstWrittenSlot: number;
}
export interface ShipSlots {
  reset(ships: readonly ShipInFlightSnapshot[]): ShipSlotUpdate;
  sync(ships: readonly ShipInFlightSnapshot[], arrivedBy: number): ShipSlotUpdate;
}
export function createShipSlots(): ShipSlots {
  const slotShips: ShipInFlightSnapshot[] = [];
  const slotOf = new Map<ShipInFlightSnapshot, number>();
  const arrivals = createShipArrivalHeap();
  const append = (ship: ShipInFlightSnapshot, written: Set<number>) => {
    written.add(slotShips.length);
    slotOf.set(ship, slotShips.length);
    slotShips.push(ship);
    arrivals.push(ship);
  };
  const remove = (ship: ShipInFlightSnapshot, written: Set<number>) => {
    const slot = slotOf.get(ship);
    if (slot === undefined) {
      return;
    }
    slotOf.delete(ship);
    const last = slotShips.pop();
    if (last !== undefined && last !== ship) {
      slotShips[slot] = last;
      slotOf.set(last, slot);
      written.add(slot);
    }
  };
  const appendDepartures = (ships: readonly ShipInFlightSnapshot[], written: Set<number>) => {
    let firstNew = ships.length;
    while (firstNew > 0) {
      const ship = ships[firstNew - 1];
      if (ship === undefined || slotOf.has(ship)) {
        break;
      }
      firstNew -= 1;
    }
    ships.slice(firstNew).forEach((ship) => append(ship, written));
  };
  const collect = (written: Set<number>): ShipSlotUpdate => {
    const count = slotShips.length;
    const writes: ShipSlotWrite[] = [];
    let firstWrittenSlot = count;
    for (const slot of written) {
      const ship = slotShips[slot];
      if (ship !== undefined) {
        writes.push({ slot, ship });
        firstWrittenSlot = Math.min(firstWrittenSlot, slot);
      }
    }
    return { count, writes, firstWrittenSlot };
  };
  return {
    reset: (ships) => {
      slotShips.length = 0;
      slotOf.clear();
      arrivals.clear();
      const written = new Set<number>();
      ships.forEach((ship) => append(ship, written));
      return collect(written);
    },
    sync: (ships, arrivedBy) => {
      const written = new Set<number>();
      for (let next = arrivals.peek(); next !== undefined && next.arrivalTime <= arrivedBy; next = arrivals.peek()) {
        arrivals.pop();
        remove(next, written);
      }
      appendDepartures(ships, written);
      return collect(written);
    },
  };
}
