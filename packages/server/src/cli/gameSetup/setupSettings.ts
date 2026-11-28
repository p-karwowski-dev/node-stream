import { defaultGameSpeed } from "../../adapters/runner/index.js";
import { isPlainObject } from "../jsonFile.js";
import { isValidPort, maxPort, minPort } from "../portRange.js";
import type { SectionResult } from "./setupSection.js";
const portSetting = "port";
export function readServerPort(value: unknown): SectionResult<number | undefined> {
  if (value === undefined) {
    return { value: undefined, problems: [] };
  }
  if (!isPlainObject(value)) {
    return { value: undefined, problems: ["server must be an object"] };
  }
  const problems = Object.keys(value)
    .filter((key) => key !== portSetting)
    .map((key) => `server.${key} is not a server setting`);
  const port = value[portSetting];
  if (port === undefined) {
    return { value: undefined, problems };
  }
  if (!isValidPort(port)) {
    return { value: undefined, problems: [...problems, `server.port must be an integer from ${minPort} to ${maxPort}`] };
  }
  return { value: port, problems };
}
export function readGameSpeed(value: unknown): SectionResult<number> {
  if (value === undefined) {
    return { value: defaultGameSpeed, problems: [] };
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return { value: defaultGameSpeed, problems: ["gameSpeed must be a finite number greater than 0"] };
  }
  return { value, problems: [] };
}
