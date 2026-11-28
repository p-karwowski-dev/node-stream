import { findStrategy, strategyNames } from "../../adapters/ai/index.js";
import type { Strategy } from "../../adapters/ai/index.js";
import { isPlainObject } from "../jsonFile.js";
import type { SectionResult } from "./setupSection.js";
const playerFields = new Set(["kind", "strategy", "count"]);
const aiKind = "ai";
const defaultCount = 1;
interface PlayerEntry {
  readonly strategy: Strategy | undefined;
  readonly count: number;
  readonly problems: readonly string[];
}
function knownStrategiesText(): string {
  return `known: ${strategyNames().join(", ")}`;
}
function readStrategy(value: unknown, label: string): SectionResult<Strategy | undefined> {
  if (typeof value !== "string") {
    return { value: undefined, problems: [`${label}.strategy must be a string naming an AI strategy (${knownStrategiesText()})`] };
  }
  const strategy = findStrategy(value);
  if (strategy === undefined) {
    return { value: undefined, problems: [`${label}.strategy: no AI strategy named "${value}" (${knownStrategiesText()})`] };
  }
  return { value: strategy, problems: [] };
}
function readCount(value: unknown, label: string): SectionResult<number> {
  if (value === undefined) {
    return { value: defaultCount, problems: [] };
  }
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    return { value: 0, problems: [`${label}.count must be an integer of at least 1`] };
  }
  return { value, problems: [] };
}
function readEntry(value: unknown, index: number): PlayerEntry {
  const label = `players[${index}]`;
  if (!isPlainObject(value)) {
    return { strategy: undefined, count: 0, problems: [`${label} must be an object`] };
  }
  const fieldProblems = Object.keys(value)
    .filter((key) => !playerFields.has(key))
    .map((key) => `${label}.${key} is not a player field`);
  const kindProblems = value.kind === aiKind ? [] : [`${label}.kind must be "${aiKind}"`];
  const strategy = readStrategy(value.strategy, label);
  const count = readCount(value.count, label);
  return {
    strategy: strategy.value,
    count: count.value,
    problems: [...fieldProblems, ...kindProblems, ...strategy.problems, ...count.problems],
  };
}
export interface AiPlayerGroup {
  readonly strategy: Strategy;
  readonly count: number;
}
export function readAiPlayerGroups(value: unknown): SectionResult<AiPlayerGroup[]> {
  if (value === undefined) {
    return { value: [], problems: [] };
  }
  if (!Array.isArray(value)) {
    return { value: [], problems: ["players must be an array"] };
  }
  const entries = value.map(readEntry);
  const groups = entries.flatMap(({ strategy, count, problems }) =>
    strategy === undefined || problems.length > 0 ? [] : [{ strategy, count }],
  );
  return { value: groups, problems: entries.flatMap((entry) => entry.problems) };
}
export function countAiPlayers(groups: readonly AiPlayerGroup[]): number {
  return groups.reduce((total, group) => total + group.count, 0);
}
export function expandAiStrategies(groups: readonly AiPlayerGroup[]): Strategy[] {
  return groups.flatMap(({ strategy, count }) => Array.from({ length: count }, () => strategy));
}
