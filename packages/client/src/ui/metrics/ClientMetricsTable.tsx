import type { StatSummary } from "@node-stream/shared";
import type { ClientWindowSample } from "../../metrics/index.js";
import { SummaryCells } from "./SummaryCells.js";
export interface ClientMetricsTableProps {
  readonly sample: ClientWindowSample | null;
  readonly timestampQuery: boolean;
}
const waitingText = "waiting";
const notSupportedText = "not supported (no timestamp-query)";
function SummaryRow({ label, summary, missingText }: { label: string; summary: StatSummary | null; missingText: string }) {
  return (
    <tr>
      <th>{label}</th>
      <SummaryCells summary={summary} missingText={missingText} />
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
export function ClientMetricsTable({ sample, timestampQuery }: ClientMetricsTableProps) {
  const gpuMissingText = timestampQuery ? waitingText : notSupportedText;
  return (
    <table className="metrics-table client-metrics">
      <caption>Client</caption>
      <thead>
        <tr>
          <th />
          <th>avg</th>
          <th>p95</th>
          <th>max</th>
        </tr>
      </thead>
      <tbody>
        <ValueRow label="Ships in flight" value={sample === null ? waitingText : String(sample.shipsInFlight)} />
        <ValueRow label="Ship buffer capacity" value={sample === null ? waitingText : String(sample.shipCapacity)} />
        <ValueRow label="FPS" value={sample === null ? waitingText : sample.fps.toFixed(1)} />
        <SummaryRow label="Frame ms" summary={sample?.frameMs ?? null} missingText={waitingText} />
        <SummaryRow label="CPU ms" summary={sample?.cpuMs ?? null} missingText={waitingText} />
        <SummaryRow label="GPU render ms" summary={timestampQuery ? (sample?.gpuRenderMs ?? null) : null} missingText={gpuMissingText} />
        <SummaryRow label="GPU compute ms" summary={timestampQuery ? (sample?.gpuComputeMs ?? null) : null} missingText={gpuMissingText} />
      </tbody>
    </table>
  );
}
