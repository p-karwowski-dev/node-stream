import { defaultMatchConfigValues } from "@node-stream/shared";
import type { ConfigChanges, MatchConfig, MatchConfigParameter, PlanetDistribution } from "@node-stream/shared";
export type NumericConfigParameter = Exclude<MatchConfigParameter, "planetDistribution" | "unitToPixel">;
export type DraftParameter = NumericConfigParameter | "planetDistribution";
export type DraftNumber = number | undefined;
export type DistributionMode = "grid" | "random";
export type GridDraft = readonly [DraftNumber, DraftNumber, DraftNumber];
export interface DistributionDraft {
  readonly mode: DistributionMode;
  readonly grid: GridDraft;
  readonly random: DraftNumber;
}
export interface ConfigDraft {
  readonly numbers: Readonly<Partial<Record<NumericConfigParameter, DraftNumber>>>;
  readonly distribution: DistributionDraft | null;
}
const gridAxisCount = 3;
export function emptyConfigDraft(): ConfigDraft {
  return { numbers: {}, distribution: null };
}
export function distributionDraftFrom(distribution: PlanetDistribution): DistributionDraft {
  if (typeof distribution === "number") {
    const side = Math.max(1, Math.round(Math.cbrt(distribution)));
    return { mode: "random", grid: [side, side, side], random: distribution };
  }
  const [x, y, z] = distribution;
  return { mode: "grid", grid: [x, y, z], random: x * y * z };
}
export function distributionValue(distribution: DistributionDraft): PlanetDistribution | undefined {
  if (distribution.mode === "random") {
    return distribution.random;
  }
  const [x, y, z] = distribution.grid;
  return x === undefined || y === undefined || z === undefined ? undefined : [x, y, z];
}
function sameDistribution(left: PlanetDistribution | undefined, right: PlanetDistribution): boolean {
  if (left === undefined || typeof left !== typeof right) {
    return false;
  }
  if (typeof left === "number" || typeof right === "number") {
    return left === right;
  }
  return left.length === gridAxisCount && left.every((count, axis) => count === right[axis]);
}
function isEdited(draft: ConfigDraft, parameter: NumericConfigParameter): boolean {
  return Object.hasOwn(draft.numbers, parameter);
}
export function setDraftNumber(draft: ConfigDraft, parameter: NumericConfigParameter, value: DraftNumber): ConfigDraft {
  return { ...draft, numbers: { ...draft.numbers, [parameter]: value } };
}
export function setDraftDistribution(draft: ConfigDraft, distribution: DistributionDraft): ConfigDraft {
  return { ...draft, distribution };
}
export function restoreDefault(draft: ConfigDraft, parameter: DraftParameter): ConfigDraft {
  if (parameter === "planetDistribution") {
    return setDraftDistribution(draft, distributionDraftFrom(defaultMatchConfigValues.planetDistribution));
  }
  return parameter === "seed" ? draft : setDraftNumber(draft, parameter, defaultMatchConfigValues[parameter]);
}
export function draftNumber(config: MatchConfig, draft: ConfigDraft, parameter: NumericConfigParameter): DraftNumber {
  return isEdited(draft, parameter) ? draft.numbers[parameter] : config[parameter];
}
export function draftDistribution(config: MatchConfig, draft: ConfigDraft): DistributionDraft {
  return draft.distribution ?? distributionDraftFrom(config.planetDistribution);
}
export function isDefaultValue(config: MatchConfig, draft: ConfigDraft, parameter: DraftParameter): boolean {
  if (parameter === "planetDistribution") {
    const value = distributionValue(draftDistribution(config, draft));
    return sameDistribution(value, defaultMatchConfigValues.planetDistribution);
  }
  return parameter !== "seed" && draftNumber(config, draft, parameter) === defaultMatchConfigValues[parameter];
}
export function isFieldDirty(config: MatchConfig, draft: ConfigDraft, parameter: DraftParameter): boolean {
  if (parameter === "planetDistribution") {
    return (
      draft.distribution !== null && !sameDistribution(distributionValue(draft.distribution), config.planetDistribution)
    );
  }
  return isEdited(draft, parameter) && draft.numbers[parameter] !== config[parameter];
}
function editedNumberParameters(draft: ConfigDraft): readonly NumericConfigParameter[] {
  return Object.keys(draft.numbers) as NumericConfigParameter[];
}
export function isDraftDirty(config: MatchConfig, draft: ConfigDraft): boolean {
  return (
    isFieldDirty(config, draft, "planetDistribution") ||
    editedNumberParameters(draft).some((parameter) => isFieldDirty(config, draft, parameter))
  );
}
export function draftChanges(config: MatchConfig, draft: ConfigDraft): ConfigChanges {
  const changes: Partial<Record<DraftParameter, MatchConfig[DraftParameter]>> = {};
  for (const parameter of editedNumberParameters(draft)) {
    const value = draft.numbers[parameter];
    if (value !== undefined && value !== config[parameter]) {
      changes[parameter] = value;
    }
  }
  const distribution = draft.distribution === null ? undefined : distributionValue(draft.distribution);
  if (distribution !== undefined && !sameDistribution(distribution, config.planetDistribution)) {
    changes.planetDistribution = distribution;
  }
  return changes as ConfigChanges;
}
