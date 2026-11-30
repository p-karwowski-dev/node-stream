import type { ReactNode } from "react";
import { Clock, Persons, Play } from "@gravity-ui/icons";
import { Button, ListBox, Select } from "@heroui/react";
import type { Key } from "@heroui/react";
import type { ConfigError } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { draftNumber } from "../../state/index.js";
import type { LobbyView } from "../../state/index.js";
import type { ConfigDraftControls } from "./config/useConfigDraft.js";
import type { LobbyPanel } from "./lobbyPanel.js";
export interface LobbyBarProps {
  readonly client: GameClient;
  readonly lobby: LobbyView;
  readonly controls: ConfigDraftControls;
  readonly serverErrors: readonly ConfigError[];
  readonly isHost: boolean;
  readonly onOpenPanel: (panel: LobbyPanel) => void;
}
interface Choice {
  readonly id: string;
  readonly label: string;
}
const minimumPlayers = 2;
const maximumPlayers = 20;
const durationSeconds: readonly number[] = [180, 300, 600];
const waitingText = "Waiting for the host to start the match";
const fixErrorsText = "Fix the highlighted parameters before starting.";
const applyEditsText = "Apply or reset your edits before starting.";
const playerChoices: readonly Choice[] = Array.from({ length: maximumPlayers - minimumPlayers + 1 }, (_, index) => {
  const count = minimumPlayers + index;
  return { id: String(count), label: `${count} players` };
});
function durationChoices(current: number | undefined): readonly Choice[] {
  const presets = durationSeconds.map((seconds) => ({ id: String(seconds), label: `${seconds / 60} min` }));
  if (current === undefined || durationSeconds.includes(current)) {
    return presets;
  }
  return [...presets, { id: String(current), label: "custom" }];
}
function startBlockedReason(isDirty: boolean, hasErrors: boolean): string | null {
  if (hasErrors) {
    return fixErrorsText;
  }
  return isDirty ? applyEditsText : null;
}
interface ChoiceSelectProps {
  readonly label: string;
  readonly icon: ReactNode;
  readonly choices: readonly Choice[];
  readonly value: number | undefined;
  readonly disabledKeys?: readonly string[];
  readonly isDisabled: boolean;
  readonly onChange: (value: number) => void;
}
function ChoiceSelect({ label, icon, choices, value, disabledKeys, isDisabled, onChange }: ChoiceSelectProps) {
  const change = (key: Key | Key[] | null) => {
    if (typeof key === "string") {
      onChange(Number(key));
    }
  };
  return (
    <div className="flex items-center gap-2">
      {icon}
      <Select
        className="w-36"
        variant="secondary"
        aria-label={label}
        value={value === undefined ? null : String(value)}
        onChange={change}
        isDisabled={isDisabled}
        disabledKeys={disabledKeys}
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover placement="top">
          <ListBox>
            {choices.map((choice) => (
              <ListBox.Item key={choice.id} id={choice.id} textValue={choice.label}>
                {choice.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
export function LobbyBar({ client, lobby, controls, serverErrors, isHost, onOpenPanel }: LobbyBarProps) {
  const { config, draft } = controls;
  const hasErrors = controls.errors.length > 0 || serverErrors.length > 0;
  const reason = startBlockedReason(controls.isDirty, hasErrors);
  const maxPlayers = draftNumber(config, draft, "maxPlayers");
  const duration = draftNumber(config, draft, "matchDurationSeconds");
  const lockedPlayerCounts = playerChoices
    .filter((choice) => Number(choice.id) < lobby.players.length)
    .map((choice) => choice.id);
  const changeField = (field: "maxPlayers" | "matchDurationSeconds") => (value: number) => {
    controls.setNumber(field, value);
    client.setConfig({ [field]: value });
  };
  return (
    <div className="flex items-center justify-center gap-4 px-8 pb-6 pt-2">
      <div className="lobby-pill flex items-center gap-4 px-6 py-3">
        <Button variant="ghost" onPress={() => onOpenPanel("options")}>
          Game Options
        </Button>
        <Button variant="ghost" onPress={() => onOpenPanel("map")}>
          Map
        </Button>
        <ChoiceSelect
          label="Players"
          icon={<Persons />}
          choices={playerChoices}
          value={maxPlayers}
          disabledKeys={lockedPlayerCounts}
          isDisabled={!isHost}
          onChange={changeField("maxPlayers")}
        />
        <ChoiceSelect
          label="Duration"
          icon={<Clock />}
          choices={durationChoices(duration)}
          value={duration}
          isDisabled={!isHost}
          onChange={changeField("matchDurationSeconds")}
        />
        {isHost ? (
          <div className="flex items-center gap-4">
            {reason === null ? null : (
              <span className="text-sm text-muted" role="alert">
                {reason}
              </span>
            )}
            <Button variant="primary" size="lg" isDisabled={reason !== null} onPress={() => client.startMatch()}>
              <Play />
              Start Match
            </Button>
          </div>
        ) : (
          <span className="text-sm text-muted">{waitingText}</span>
        )}
      </div>
    </div>
  );
}
