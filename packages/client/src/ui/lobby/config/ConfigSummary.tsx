import type { PlanetDistribution } from "@node-stream/shared";
import {
  estimatedDominationThreshold,
  formatMatchLength,
  minimumDominationPlanets,
  requestedPlanetCount,
} from "../../../state/index.js";
import type { DraftNumber } from "../../../state/index.js";
export interface ConfigSummaryProps {
  readonly distribution: PlanetDistribution | undefined;
  readonly dominationPercent: DraftNumber;
  readonly matchDurationSeconds: DraftNumber;
  readonly startCountdownSeconds: DraftNumber;
}
interface EstimateProps {
  readonly value: string;
  readonly title: string;
  readonly note: string;
}
const unknownValueText = "–";
function Estimate({ value, title, note }: EstimateProps) {
  return (
    <div className="estimate-card flex flex-col gap-0.5 rounded-xl px-4 py-3">
      <span className="text-xl font-semibold tabular-nums">{value}</span>
      <span className="text-sm">{title}</span>
      <span className="text-xs text-muted">
        <span className="font-semibold uppercase tracking-wide text-warning">estimate</span> {note}
      </span>
    </div>
  );
}
function formatCount(value: number | null | undefined): string {
  return value === null || value === undefined ? unknownValueText : value.toLocaleString();
}
export function ConfigSummary(props: ConfigSummaryProps) {
  const { distribution, dominationPercent, matchDurationSeconds, startCountdownSeconds } = props;
  const planets = requestedPlanetCount(distribution);
  const threshold = estimatedDominationThreshold(dominationPercent, planets);
  const percentText = dominationPercent === undefined ? unknownValueText : `${dominationPercent}%`;
  const countdownText = startCountdownSeconds === undefined ? unknownValueText : `${startCountdownSeconds} s`;
  return (
    <div className="grid grid-cols-3 gap-3" aria-label="Estimates">
      <Estimate value={formatCount(planets)} title="Planets requested" note="before generator removals" />
      <Estimate
        value={formatCount(threshold)}
        title="Domination threshold"
        note={`${percentText} of the requested planets, at least ${minimumDominationPlanets}`}
      />
      <Estimate
        value={matchDurationSeconds === undefined ? unknownValueText : formatMatchLength(matchDurationSeconds)}
        title="Match length"
        note={`simulated time, plus ${countdownText} countdown`}
      />
    </div>
  );
}
