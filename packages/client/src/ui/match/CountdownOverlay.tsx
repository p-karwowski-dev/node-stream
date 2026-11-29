import { useEffect, useState } from "react";
import { countdownRemainingSeconds } from "../../state/index.js";
import type { MatchView } from "../../state/index.js";
export interface CountdownOverlayProps {
  readonly match: MatchView;
}
const refreshIntervalMs = 100;
export function CountdownOverlay({ match }: CountdownOverlayProps) {
  const [now, setNow] = useState(() => performance.now());
  const counting = match.countdownEndsAt !== null;
  useEffect(() => {
    if (!counting) {
      return undefined;
    }
    const timer = window.setInterval(() => setNow(performance.now()), refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [counting]);
  const remaining = countdownRemainingSeconds(match, now);
  if (remaining === null) {
    return null;
  }
  return (
    <div className="countdown-backdrop fixed inset-0 z-30 grid place-items-center">
      <div className="text-center">
        <div className="text-sm uppercase tracking-[0.3em] text-muted">Match starts in</div>
        <div className="text-9xl font-black tabular-nums text-accent">{remaining}</div>
      </div>
    </div>
  );
}
