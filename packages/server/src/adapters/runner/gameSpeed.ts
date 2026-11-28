export const defaultGameSpeed = 1;
export function realTickIntervalMs(tickLengthMs: number, gameSpeed: number): number {
  return tickLengthMs / gameSpeed;
}
