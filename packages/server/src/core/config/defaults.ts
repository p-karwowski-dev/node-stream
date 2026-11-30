import { defaultMatchConfigValues } from "@node-stream/shared";
import type { MatchConfig } from "@node-stream/shared";
export function createDefaultConfig(seed: number): MatchConfig {
  return { ...defaultMatchConfigValues, seed };
}
