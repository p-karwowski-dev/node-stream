import type { MatchConfigParameter } from "@node-stream/shared";
import type { DraftParameter, NumericConfigParameter } from "../../../state/index.js";
export type PlainConfigParameter = Exclude<NumericConfigParameter, "seed">;
export type ConfigGroupId = "match" | "map" | "ships" | "production";
export interface ConfigGroupSpec {
  readonly id: ConfigGroupId;
  readonly title: string;
}
export interface ConfigFieldSpec {
  readonly parameter: PlainConfigParameter;
  readonly group: ConfigGroupId;
  readonly label: string;
  readonly unit: string;
}
export const configGroups: readonly ConfigGroupSpec[] = [
  { id: "match", title: "Match" },
  { id: "map", title: "Map" },
  { id: "ships", title: "Ships and movement" },
  { id: "production", title: "Production and combat" },
];
export const initiallyExpandedGroups: readonly ConfigGroupId[] = ["match", "map"];
export const configFields: readonly ConfigFieldSpec[] = [
  { parameter: "maxPlayers", group: "match", label: "Max players", unit: "players" },
  { parameter: "matchDurationSeconds", group: "match", label: "Match duration", unit: "seconds" },
  { parameter: "startCountdownSeconds", group: "match", label: "Start countdown", unit: "seconds" },
  { parameter: "dominationPercent", group: "match", label: "Domination", unit: "% of planets" },
  { parameter: "minPlanetDistance", group: "map", label: "Min planet distance", unit: "units" },
  { parameter: "minReachablePlanets", group: "map", label: "Min reachable planets", unit: "planets" },
  { parameter: "mapScale", group: "map", label: "Map scale", unit: "×" },
  { parameter: "maxHopDistance", group: "ships", label: "Max hop distance", unit: "units" },
  { parameter: "initialShipSpeed", group: "ships", label: "Initial ship speed", unit: "units/s" },
  { parameter: "speedDecayPercent", group: "ships", label: "Speed decay", unit: "% per hop" },
  { parameter: "hopDelayTicks", group: "ships", label: "Hop delay", unit: "ticks" },
  { parameter: "tickLengthMs", group: "production", label: "Tick length", unit: "ms" },
  { parameter: "productionIntervalTicks", group: "production", label: "Production interval", unit: "ticks" },
  { parameter: "shipsPerProduction", group: "production", label: "Ships per production", unit: "ships" },
  { parameter: "planetPointsMin", group: "production", label: "Planet points min", unit: "points" },
  { parameter: "planetPointsMax", group: "production", label: "Planet points max", unit: "points" },
  { parameter: "attackDamagePerShip", group: "production", label: "Attack damage per ship", unit: "points" },
  { parameter: "reinforcementPerShip", group: "production", label: "Reinforcement per ship", unit: "points" },
  { parameter: "capturePoints", group: "production", label: "Capture points", unit: "points" },
];
export const seedFieldGroup: ConfigGroupId = "map";
export const optionGroupIds: readonly ConfigGroupId[] = ["match", "ships", "production"];
export const mapGroupIds: readonly ConfigGroupId[] = ["map"];
export const distributionFieldGroup: ConfigGroupId = "map";
const specialFieldLabels: Readonly<Partial<Record<MatchConfigParameter, string>>> = {
  seed: "Seed",
  planetDistribution: "Planet distribution",
  unitToPixel: "Unit to pixel",
};
export function fieldsInGroup(group: ConfigGroupId): readonly ConfigFieldSpec[] {
  return configFields.filter((field) => field.group === group);
}
export function groupParameters(group: ConfigGroupId): readonly DraftParameter[] {
  const special: DraftParameter[] = [];
  if (group === seedFieldGroup) {
    special.push("seed");
  }
  if (group === distributionFieldGroup) {
    special.push("planetDistribution");
  }
  return [...special, ...fieldsInGroup(group).map((field) => field.parameter)];
}
export function parameterLabel(parameter: MatchConfigParameter): string {
  return (
    specialFieldLabels[parameter] ?? configFields.find((field) => field.parameter === parameter)?.label ?? parameter
  );
}
