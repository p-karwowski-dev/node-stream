import type { ReactNode } from "react";
import { Clock, Globe, Persons, PlayFill, Sliders } from "@gravity-ui/icons";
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
  readonly triggerText: string;
  readonly icon: ReactNode;
  readonly choices: readonly Choice[];
  readonly value: number | undefined;
  readonly disabledKeys?: readonly string[];
  readonly isDisabled: boolean;
  readonly onChange: (value: number) => void;
}
function ChoiceSelect({ label, triggerText, icon, choices, value, disabledKeys, isDisabled, onChange }: ChoiceSelectProps) {
  const change = (key: Key | Key[] | null) => {
    if (typeof key === "string") {
      onChange(Number(key));
    }
  };
  return (
    <div className="lobby-bar-section">
      <Select
        className="lobby-select"
        variant="secondary"
        aria-label={label}
        value={value === undefined ? null : String(value)}
        onChange={change}
        isDisabled={isDisabled}
        disabledKeys={disabledKeys}
      >
        <Select.Trigger className="lobby-select-trigger">
          {icon}
          <Select.Value>{triggerText}</Select.Value>
          <Select.Indicator className="size-3" />
        </Select.Trigger>
        <Select.Popover className="lobby-select-popover" placement="top">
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
  const durationChoice = durationChoices(duration).find((choice) => choice.id === String(duration));
  return (
    <div className="flex justify-center pb-6 pt-2">
      <div className="lobby-pill flex h-12 w-[90%] items-center px-2 py-0">
        <div className="flex h-full min-w-0 flex-1 items-center">
          <div className="lobby-bar-section">
            <Button className="lobby-bar-action" variant="ghost" onPress={() => onOpenPanel("options")}>
              <Sliders />
              Game Options
            </Button>
          </div>
          <span className="lobby-bar-divider" aria-hidden="true" />
          <div className="lobby-bar-section">
            <Button className="lobby-bar-action" variant="ghost" onPress={() => onOpenPanel("map")}>
              <Globe />
              Map
            </Button>
          </div>
          <span className="lobby-bar-divider" aria-hidden="true" />
          <ChoiceSelect
            label="Players"
            triggerText={`Players: ${maxPlayers ?? "-"}`}
            icon={<Persons />}
            choices={playerChoices}
            value={maxPlayers}
            disabledKeys={lockedPlayerCounts}
            isDisabled={!isHost}
            onChange={changeField("maxPlayers")}
          />
          <span className="lobby-bar-divider" aria-hidden="true" />
          <ChoiceSelect
            label="Duration"
            triggerText={`Duration: ${durationChoice?.label ?? "-"}`}
            icon={<Clock />}
            choices={durationChoices(duration)}
            value={duration}
            isDisabled={!isHost}
            onChange={changeField("matchDurationSeconds")}
          />
        </div>
        {isHost ? (
          <div className="flex items-center gap-3 pl-2">
            {reason === null ? null : (
              <span className="max-w-44 text-xs leading-tight text-muted" role="alert">
                {reason}
              </span>
            )}
            <Button
              className="start-match-button"
              variant="primary"
              size="lg"
              isDisabled={reason !== null}
              onPress={() => client.startMatch()}
            >
              <PlayFill />
              Start Match
            </Button>
          </div>
        ) : (
          <span className="pl-2 pr-4 text-sm text-muted">{waitingText}</span>
        )}
      </div>
    </div>
  );
}
