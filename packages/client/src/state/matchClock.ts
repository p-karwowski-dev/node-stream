import type { MatchView } from "./clientState.js";
const millisecondsPerSecond = 1000;
const secondsPerMinute = 60;
export function displayMatchTime(match: MatchView, now: number): number {
  const tickTime = match.tick * match.config.tickLengthMs;
  if (match.tick === 0 || match.result !== null) {
    return tickTime;
  }
  const simulatedSinceTick = Math.max(now - match.tickReceivedAt, 0) * match.gameSpeed;
  return tickTime + Math.min(simulatedSinceTick, match.config.tickLengthMs);
}
export function countdownRemainingSeconds(match: MatchView, now: number): number | null {
  if (match.countdownEndsAt === null) {
    return null;
  }
  return Math.max(0, Math.ceil((match.countdownEndsAt - now) / millisecondsPerSecond));
}

export function remainingMatchSeconds(match: MatchView, now: number): number {
  return Math.max(0, match.config.matchDurationSeconds - displayMatchTime(match, now) / millisecondsPerSecond);
}

export function formatClock(seconds: number): string {
  const wholeSeconds = Math.ceil(seconds);
  const minutes = Math.floor(wholeSeconds / secondsPerMinute);
  return `${String(minutes).padStart(2, "0")}:${String(wholeSeconds % secondsPerMinute).padStart(2, "0")}`;
}
