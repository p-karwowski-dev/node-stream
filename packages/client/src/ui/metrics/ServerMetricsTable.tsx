import type { ServerStatsMessage, StatSummary, TickPhase } from "@node-stream/shared";
import { formatBytes, formatPercent, formatShareAsPercent } from "../../metrics/index.js";
import { SummaryCells } from "./SummaryCells.js";
export interface ServerMetricsTableProps {
  readonly stats: ServerStatsMessage | null;
}
const waitingText = "waiting for server stats";
const tickPhaseLabels: Readonly<Record<TickPhase, string>> = {
  commands: "Phase 0 commands ms",
  arrivals: "Phase 1 arrivals ms",
  production: "Phase 2 production ms",
  shipBattle: "Phase 3 ship battle ms",
  planetBattle: "Phase 4 planet battle ms",
  dispatch: "Phase 5 dispatch ms",
  outcome: "Phase 6 outcome ms",
};
const tickPhaseRows = Object.entries(tickPhaseLabels) as readonly (readonly [TickPhase, string])[];
interface SummaryRowProps {
  readonly label: string;
  readonly summary: StatSummary;
  readonly format?: (value: number) => string;
}
function SummaryRow({ label, summary, format }: SummaryRowProps) {
  return (
    <tr>
      <th>{label}</th>
      <SummaryCells summary={summary} format={format} missingText={waitingText} />
    </tr>
  );
}
function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <th>{label}</th>
      <td colSpan={3}>{value}</td>
    </tr>
  );
}
function ServerRows({ stats }: { stats: ServerStatsMessage }) {
  return (
    <>
      <ValueRow label="Ticks in window" value={`${stats.ticks} (tick ${stats.tick})`} />
      <SummaryRow label="Step ms" summary={stats.stepMs} />
      <SummaryRow label="Budget" summary={stats.budgetShare} format={formatShareAsPercent} />
      {tickPhaseRows.map(([phase, label]) => (
        <SummaryRow key={phase} label={label} summary={stats.phaseMs[phase]} />
      ))}
      <SummaryRow label="Serialize ms" summary={stats.serializeMs} />
      <SummaryRow label="Send ms" summary={stats.sendMs} />
      <ValueRow
        label="Bytes per tick"
        value={`avg ${formatBytes(stats.bytesPerTick.average)}, max ${formatBytes(stats.bytesPerTick.max)}`}
      />
      <ValueRow label="Sent per second" value={`${formatBytes(stats.bytesPerSecond)} to ${stats.recipients} recipients`} />
      <ValueRow label="CPU" value={formatPercent(stats.cpuPercent)} />
      <ValueRow label="Event-loop utilization" value={formatShareAsPercent(stats.eventLoopUtilization)} />
      <ValueRow
        label="Loop lag"
        value={`${stats.lag.cycles} cycles, ${stats.lag.capHits} cap hits, max backlog ${stats.lag.maxBacklogTicks} ticks`}
      />
      <ValueRow label="Heap used / total" value={`${formatBytes(stats.heapUsedBytes)} / ${formatBytes(stats.heapTotalBytes)}`} />
    </>
  );
}
export function ServerMetricsTable({ stats }: ServerMetricsTableProps) {
  return (
    <table className="metrics-table server-metrics">
      <caption>Server</caption>
      <thead>
        <tr>
          <th />
          <th>avg</th>
          <th>p95</th>
          <th>max</th>
        </tr>
      </thead>
      <tbody>
        {stats === null ? (
          <tr>
            <td colSpan={4}>{waitingText}</td>
          </tr>
        ) : (
          <ServerRows stats={stats} />
        )}
      </tbody>
    </table>
  );
}
