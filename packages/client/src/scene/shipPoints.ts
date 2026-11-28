import { Color } from "three/webgpu";
import type { Sprite, WebGPURenderer } from "three/webgpu";
import type { PlayerId, ShipInFlightSnapshot } from "@node-stream/shared";
import { relationColours } from "../palette/relationColours.js";
import { findPlanet } from "../state/index.js";
import type { MatchView } from "../state/index.js";
import { createShipBuffers } from "./shipBuffers.js";
import { createShipSlots } from "./shipSlots.js";
import type { ShipSlotUpdate } from "./shipSlots.js";
export interface ShipPoints {
  readonly object: Sprite;
  update(match: MatchView, myId: PlayerId, matchTime: number): void;
  capacity(): number;
  dispose(): void;
}
const initialCapacity = 16384;
function nextPowerOfTwo(value: number): number {
  return 2 ** Math.ceil(Math.log2(Math.max(value, 1)));
}
export function createShipPoints(
  match: MatchView,
  myId: PlayerId,
  renderer: WebGPURenderer,
  maxShips: number
): ShipPoints {
  const buffers = createShipBuffers(
    Math.min(initialCapacity, maxShips),
    match.config.minPlanetDistance
  );
  const slots = createShipSlots();
  const ownColour = new Color(relationColours.own);
  const enemyColour = new Color(relationColours.enemy);
  let shownShips: readonly ShipInFlightSnapshot[] = match.ships;
  let liveCount = 0;
  const apply = (view: MatchView, player: PlayerId, update: ShipSlotUpdate) => {
    if (update.count > buffers.capacity() && buffers.capacity() < maxShips) {
      buffers.grow(Math.min(nextPowerOfTwo(update.count), maxShips));
    }
    const capacity = buffers.capacity();
    for (const { slot, ship } of update.writes) {
      const from = findPlanet(view, ship.from);
      const to = findPlanet(view, ship.to);
      if (slot >= capacity || from === undefined || to === undefined) {
        continue;
      }
      const colour = ship.ownerId === player ? ownColour : enemyColour;
      buffers.write(
        slot,
        from.position,
        to.position,
        ship.departureTime,
        ship.arrivalTime,
        colour
      );
    }
    liveCount = Math.min(update.count, capacity);
    buffers.upload(update.firstWrittenSlot, liveCount);
  };
  apply(match, myId, slots.reset(match.ships));
  return {
    object: buffers.object,
    update: (view, player, matchTime) => {
      if (view.ships !== shownShips) {
        apply(
          view,
          player,
          slots.sync(view.ships, view.tick * view.config.tickLengthMs)
        );
        shownShips = view.ships;
      }
      buffers.dispatch(renderer, liveCount, matchTime);
    },
    capacity: () => buffers.capacity(),
    dispose: () => buffers.dispose(),
  };
}
