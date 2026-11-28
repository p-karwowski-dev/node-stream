import type { MatchConfig } from "@node-stream/shared";
import type { Strategy } from "../../adapters/ai/index.js";
import { validateConfig } from "../../core/config/index.js";
import { CliError } from "../cliError.js";
import {
  buildMatchConfig,
  describeConfigProblems,
  resolveSeed,
} from "../configFile.js";
import { isPlainObject, readJsonFile } from "../jsonFile.js";
import type { SectionResult } from "./setupSection.js";
import {
  countAiPlayers,
  expandAiStrategies,
  readAiPlayerGroups,
} from "./setupPlayers.js";
import { readGameSpeed, readServerPort } from "./setupSettings.js";
export interface GameSetup {
  readonly path: string;
  readonly port: number | undefined;
  readonly gameSpeed: number;
  readonly aiStrategies: readonly Strategy[];
  readonly config: MatchConfig;
}
const setupKeys = new Set(["server", "gameSpeed", "players", "config"]);
function readConfig(value: unknown): SectionResult<MatchConfig> {
  const content = value === undefined ? {} : value;
  if (!isPlainObject(content)) {
    const config = buildMatchConfig({}, resolveSeed(undefined, undefined));
    return { value: config, problems: ["config must be an object"] };
  }
  const overrides = Object.fromEntries(
    Object.entries(content).filter(
      ([key, entry]) => describeConfigProblems({ [key]: entry }).length === 0
    )
  ) as Partial<MatchConfig>;
  const config = buildMatchConfig(
    overrides,
    resolveSeed(undefined, overrides.seed)
  );
  const validationProblems = validateConfig(config).map(
    (error) => `config.${error.parameter} ${error.message}`
  );
  return {
    value: config,
    problems: [
      ...describeConfigProblems(content, "config."),
      ...validationProblems,
    ],
  };
}
const maxArrayLength = 2 ** 32 - 1;
function describePlayerCount(aiCount: number, maxPlayers: number): string[] {
  if (aiCount > maxPlayers) {
    return [
      `players: ${aiCount} AI players are more than config.maxPlayers (${maxPlayers})`,
    ];
  }
  if (aiCount > maxArrayLength) {
    return [
      `players: ${aiCount} AI players cannot be created (at most ${maxArrayLength})`,
    ];
  }
  return [];
}
export function loadGameSetup(path: string): GameSetup {
  const content = readJsonFile(path, "setup file");
  if (!isPlainObject(content)) {
    throw new CliError(
      `Setup file ${path} is invalid:\n  the file must contain a JSON object`
    );
  }
  const keyProblems = Object.keys(content)
    .filter((key) => !setupKeys.has(key))
    .map(
      (key) =>
        `${key} is not a setup field (allowed: ${[...setupKeys].join(", ")})`
    );
  const port = readServerPort(content.server);
  const gameSpeed = readGameSpeed(content.gameSpeed);
  const players = readAiPlayerGroups(content.players);
  const config = readConfig(content.config);
  const countProblems =
    players.problems.length === 0 && config.problems.length === 0
      ? describePlayerCount(
          countAiPlayers(players.value),
          config.value.maxPlayers
        )
      : [];
  const problems = [
    ...keyProblems,
    ...port.problems,
    ...gameSpeed.problems,
    ...players.problems,
    ...config.problems,
    ...countProblems,
  ];
  if (problems.length > 0) {
    throw new CliError(
      `Setup file ${path} is invalid:\n${problems.map((problem) => `  ${problem}`).join("\n")}`
    );
  }
  return {
    path,
    port: port.value,
    gameSpeed: gameSpeed.value,
    aiStrategies: expandAiStrategies(players.value),
    config: config.value,
  };
}
