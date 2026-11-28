import type { GpuAdapterDescription } from "../metrics/index.js";
export interface GpuStatusLineProps {
  readonly adapter: GpuAdapterDescription;
}
const notReported = "not reported";
function reported(value: string): string {
  return value === "" ? notReported : value;
}
export function GpuStatusLine({ adapter }: GpuStatusLineProps) {
  const parts = [
    "Backend: WebGPU",
    `vendor ${reported(adapter.vendor)}`,
    `architecture ${reported(adapter.architecture)}`,
    `device ${reported(adapter.device)}`,
    `description ${reported(adapter.description)}`,
  ];
  if (adapter.isFallbackAdapter) {
    parts.push("software adapter");
  }
  return <div className="status-line">{parts.join(" | ")}</div>;
}
