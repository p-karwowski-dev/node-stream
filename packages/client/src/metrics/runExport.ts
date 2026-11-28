import type { MatchConfig } from "@node-stream/shared";
import type { ClientWindowSample } from "./clientWindowSample.js";
import type { GpuAdapterDescription } from "./gpuAdapterDescription.js";
import type { RecordedRun, RecordedServerStats } from "./runRecorder.js";
export interface BrowserBrandVersion {
  readonly brand: string;
  readonly version: string;
}
export interface BrowserDescription {
  readonly userAgent: string;
  readonly fullVersionList: readonly BrowserBrandVersion[] | null;
}
export interface RunEnvironment {
  readonly adapter: GpuAdapterDescription;
  readonly browser: BrowserDescription;
}
export interface RunExport {
  readonly format: "node-stream-run";
  readonly version: 1;
  readonly recordedAt: string;
  readonly backend: "WebGPU";
  readonly adapter: GpuAdapterDescription;
  readonly browser: BrowserDescription;
  readonly config: MatchConfig;
  readonly seed: number;
  readonly planets: number;
  readonly players: number;
  readonly client: readonly ClientWindowSample[];
  readonly server: readonly RecordedServerStats[];
}
export function buildRunExport(run: RecordedRun, environment: RunEnvironment, recordedAt: string): RunExport {
  return {
    format: "node-stream-run",
    version: 1,
    recordedAt,
    backend: "WebGPU",
    adapter: environment.adapter,
    browser: environment.browser,
    config: run.config,
    seed: run.config.seed,
    planets: run.planets,
    players: run.players,
    client: [...run.client],
    server: [...run.server],
  };
}
export function runFileName(run: RecordedRun, recordedAt: string): string {
  const timestamp = recordedAt.replace(/[:.]/g, "-");
  return `node-stream-run-seed${run.config.seed}-${run.planets}-planets-${timestamp}.json`;
}
