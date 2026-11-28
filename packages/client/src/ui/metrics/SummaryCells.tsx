import type { StatSummary } from "@node-stream/shared";
import { formatMs } from "../../metrics/index.js";
export interface SummaryCellsProps {
  readonly summary: StatSummary | null;
  readonly format?: (value: number) => string;
  readonly missingText: string;
}
export function SummaryCells({ summary, format = formatMs, missingText }: SummaryCellsProps) {
  if (summary === null) {
    return <td colSpan={3}>{missingText}</td>;
  }
  return (
    <>
      <td>{format(summary.average)}</td>
      <td>{format(summary.p95)}</td>
      <td>{format(summary.max)}</td>
    </>
  );
}
