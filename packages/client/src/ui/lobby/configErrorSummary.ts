import type { ConfigError } from "@node-stream/shared";
import { parameterLabel } from "./config/configFields.js";
export function configErrorSummary(errors: readonly ConfigError[]): string {
  return errors.map((error) => `${parameterLabel(error.parameter)}: ${error.message}`).join("; ");
}
