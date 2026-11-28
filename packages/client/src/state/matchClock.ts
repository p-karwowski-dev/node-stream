import type { MatchView } from "./clientState.js";
const millisecondsPerSecond = 1000;
export function displayMatchTime(match: MatchView, now: number): number {
  const tickTime = match.tick * match.config.tickLengthMs;
  if (match.tick === 0 || match.result !== null) {
    return tickTime;
  }
  return tickTime + Math.min(Math.max(now - match.tickReceivedAt, 0), match.config.tickLengthMs);
}
export function countdownRemainingSeconds(match: MatchView, now: number): number | null {
  if (match.countdownEndsAt === null) {
    return null;
  }
  return Math.max(0, Math.ceil((match.countdownEndsAt - now) / millisecondsPerSecond));
}
