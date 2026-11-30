import { useEffect, useState } from "react";
import { Clock } from "@gravity-ui/icons";
import { formatClock, remainingMatchSeconds } from "../../state/index.js";
import type { MatchView } from "../../state/index.js";

export interface MatchTimerProps {
  readonly match: MatchView;
}

const refreshIntervalMs = 500;

export function MatchTimer({ match }: MatchTimerProps) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(performance.now()), refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="match-timer absolute right-4 top-4 z-10 flex items-center gap-2 px-4 py-2 text-sm font-semibold tabular-nums">
      <Clock className="size-4" />
      {formatClock(remainingMatchSeconds(match, now))}
    </div>
  );
}
