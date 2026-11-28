import type { StatSummary } from "@node-stream/shared";
const percentile95 = 0.95;
export function summarize(values: readonly number[]): StatSummary {
  if (values.length === 0) {
    return { average: 0, p95: 0, max: 0 };
  }
  const sorted = [...values].sort((left, right) => left - right);
  const total = sorted.reduce((sum, value) => sum + value, 0);
  const rankIndex = Math.ceil(percentile95 * sorted.length) - 1;
  return {
    average: total / sorted.length,
    p95: sorted[rankIndex] ?? 0,
    max: sorted[sorted.length - 1] ?? 0,
  };
}
