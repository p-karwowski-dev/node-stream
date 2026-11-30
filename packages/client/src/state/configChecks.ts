import type { ConfigError, MatchConfig, MatchConfigParameter } from "@node-stream/shared";
import { draftDistribution, draftNumber } from "./configDraft.js";
import type { ConfigDraft, DraftNumber, NumericConfigParameter } from "./configDraft.js";
interface NumberRule {
  readonly integer: boolean;
  readonly minimum?: number;
  readonly above?: number;
  readonly maximum?: number;
}
const numberRules: Readonly<Record<NumericConfigParameter, NumberRule>> = {
  maxPlayers: { integer: true, minimum: 1 },
  matchDurationSeconds: { integer: false, above: 0 },
  startCountdownSeconds: { integer: false, minimum: 0 },
  dominationPercent: { integer: false, above: 0, maximum: 100 },
  minPlanetDistance: { integer: false, above: 0 },
  minReachablePlanets: { integer: true, minimum: 0 },
  mapScale: { integer: false, minimum: 1 },
  maxHopDistance: { integer: false },
  initialShipSpeed: { integer: false, above: 0 },
  speedDecayPercent: { integer: false, minimum: 0 },
  hopDelayTicks: { integer: true, minimum: 0 },
  tickLengthMs: { integer: true, above: 0 },
  productionIntervalTicks: { integer: true, minimum: 1 },
  shipsPerProduction: { integer: true, minimum: 1 },
  planetPointsMin: { integer: true, minimum: 1 },
  planetPointsMax: { integer: true },
  attackDamagePerShip: { integer: true, minimum: 1 },
  reinforcementPerShip: { integer: true, minimum: 1 },
  capturePoints: { integer: true, minimum: 1 },
  seed: { integer: true },
};
const missingNumberText = "must be a number";
const notIntegerText = "must be a whole number";
const gridText = "x, y and z must be whole numbers of at least 1";
const randomText = "planet count must be a whole number of at least 1";
export function isIntegerParameter(parameter: NumericConfigParameter): boolean {
  return numberRules[parameter].integer;
}
function numberProblem(value: DraftNumber, rule: NumberRule): string | undefined {
  if (value === undefined || !Number.isFinite(value)) {
    return missingNumberText;
  }
  if (rule.integer && !Number.isInteger(value)) {
    return notIntegerText;
  }
  if (rule.minimum !== undefined && value < rule.minimum) {
    return `must be at least ${rule.minimum}`;
  }
  if (rule.above !== undefined && value <= rule.above) {
    return `must be greater than ${rule.above}`;
  }
  if (rule.maximum !== undefined && value > rule.maximum) {
    return `must be at most ${rule.maximum}`;
  }
  return undefined;
}
export function isPlanetCount(value: DraftNumber): boolean {
  return value !== undefined && Number.isInteger(value) && value >= 1;
}
function distributionProblem(config: MatchConfig, draft: ConfigDraft): string | undefined {
  const distribution = draftDistribution(config, draft);
  if (distribution.mode === "random") {
    return isPlanetCount(distribution.random) ? undefined : randomText;
  }
  return distribution.grid.every(isPlanetCount) ? undefined : gridText;
}
function orderProblems(config: MatchConfig, draft: ConfigDraft): readonly ConfigError[] {
  const value = (parameter: NumericConfigParameter) => draftNumber(config, draft, parameter);
  const problems: ConfigError[] = [];
  const minPlanetDistance = value("minPlanetDistance");
  const maxHopDistance = value("maxHopDistance");
  if (minPlanetDistance !== undefined && maxHopDistance !== undefined && maxHopDistance < minPlanetDistance) {
    problems.push({ parameter: "maxHopDistance", message: "must be at least the min planet distance" });
  }
  const planetPointsMin = value("planetPointsMin");
  const planetPointsMax = value("planetPointsMax");
  if (planetPointsMin !== undefined && planetPointsMax !== undefined && planetPointsMax < planetPointsMin) {
    problems.push({ parameter: "planetPointsMax", message: "must be at least planet points min" });
  }
  return problems;
}
export function draftErrors(config: MatchConfig, draft: ConfigDraft): readonly ConfigError[] {
  const parameters = Object.keys(numberRules) as NumericConfigParameter[];
  const numberErrors = parameters.flatMap((parameter): ConfigError[] => {
    const message = numberProblem(draftNumber(config, draft, parameter), numberRules[parameter]);
    return message === undefined ? [] : [{ parameter, message }];
  });
  const distribution = distributionProblem(config, draft);
  const distributionErrors: ConfigError[] =
    distribution === undefined ? [] : [{ parameter: "planetDistribution", message: distribution }];
  const ordered = orderProblems(config, draft).filter(
    (problem) => !numberErrors.some((error) => error.parameter === problem.parameter),
  );
  return [...numberErrors, ...distributionErrors, ...ordered];
}
export function errorsByParameter(errors: readonly ConfigError[]): ReadonlyMap<MatchConfigParameter, string> {
  const grouped = new Map<MatchConfigParameter, string>();
  for (const error of errors) {
    const existing = grouped.get(error.parameter);
    grouped.set(error.parameter, existing === undefined ? error.message : `${existing}; ${error.message}`);
  }
  return grouped;
}
