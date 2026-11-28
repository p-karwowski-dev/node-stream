import type { ShipInFlightSnapshot } from "@node-stream/shared";
export interface ShipArrivalHeap {
  push(ship: ShipInFlightSnapshot): void;
  peek(): ShipInFlightSnapshot | undefined;
  pop(): ShipInFlightSnapshot | undefined;
  size(): number;
  clear(): void;
}
export function createShipArrivalHeap(): ShipArrivalHeap {
  const items: ShipInFlightSnapshot[] = [];
  const arrivesBefore = (first: number, second: number) => {
    const firstShip = items[first];
    const secondShip = items[second];
    return firstShip !== undefined && secondShip !== undefined && firstShip.arrivalTime < secondShip.arrivalTime;
  };
  const swap = (first: number, second: number) => {
    const firstShip = items[first];
    const secondShip = items[second];
    if (firstShip !== undefined && secondShip !== undefined) {
      items[first] = secondShip;
      items[second] = firstShip;
    }
  };
  const siftUp = (start: number) => {
    let index = start;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (!arrivesBefore(index, parent)) {
        return;
      }
      swap(index, parent);
      index = parent;
    }
  };
  const siftDown = (start: number) => {
    let index = start;
    for (;;) {
      const left = index * 2 + 1;
      const right = left + 1;
      let earliest = index;
      if (left < items.length && arrivesBefore(left, earliest)) {
        earliest = left;
      }
      if (right < items.length && arrivesBefore(right, earliest)) {
        earliest = right;
      }
      if (earliest === index) {
        return;
      }
      swap(index, earliest);
      index = earliest;
    }
  };
  return {
    push: (ship) => {
      items.push(ship);
      siftUp(items.length - 1);
    },
    peek: () => items[0],
    pop: () => {
      const top = items[0];
      const last = items.pop();
      if (top !== undefined && last !== undefined && items.length > 0) {
        items[0] = last;
        siftDown(0);
      }
      return top;
    },
    size: () => items.length,
    clear: () => {
      items.length = 0;
    },
  };
}
