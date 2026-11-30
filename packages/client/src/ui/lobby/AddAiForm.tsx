import { useState } from "react";
import { Button, Label, ListBox, NumberField, Select } from "@heroui/react";
import type { Key } from "@heroui/react";
import type { LobbyPlayer } from "@node-stream/shared";
import { defaultAiStrategy, lobbyStrategyOptions } from "../../state/index.js";
export interface AddAiFormProps {
  readonly players: readonly LobbyPlayer[];
  readonly freeSeats: number;
  readonly onAdd: (strategy: string, count: number) => void;
}
const countFormat: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };
const minimumCount = 1;
const fullText = "The lobby is full.";
const cappedText = "Count is limited to the free seats.";
export function AddAiForm({ players, freeSeats, onAdd }: AddAiFormProps) {
  const [strategy, setStrategy] = useState(defaultAiStrategy);
  const [count, setCount] = useState(minimumCount);
  const isFull = freeSeats === 0;
  const maximumCount = Math.max(minimumCount, freeSeats);
  const cappedCount = Math.min(Math.max(minimumCount, count), maximumCount);
  const changeStrategy = (value: Key | Key[] | null) => {
    if (typeof value === "string") {
      setStrategy(value);
    }
  };
  const changeCount = (value: number | undefined) => {
    if (value !== undefined && !Number.isNaN(value)) {
      setCount(value);
    }
  };
  return (
    <div className="flex flex-col gap-2 px-4 pb-4">
      <div className="flex items-end gap-3">
        <Select className="flex-1" variant="secondary" value={strategy} onChange={changeStrategy} isDisabled={isFull}>
          <Label>AI strategy</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {lobbyStrategyOptions(players).map((option) => (
                <ListBox.Item key={option} id={option} textValue={option}>
                  {option}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
        <NumberField
          className="w-28"
          variant="secondary"
          value={cappedCount}
          onChange={changeCount}
          minValue={minimumCount}
          maxValue={maximumCount}
          isDisabled={isFull}
          formatOptions={countFormat}
        >
          <Label>Count</Label>
          <NumberField.Group>
            <NumberField.DecrementButton />
            <NumberField.Input className="px-1 text-center" />
            <NumberField.IncrementButton />
          </NumberField.Group>
        </NumberField>
        <Button variant="primary" isDisabled={isFull} onPress={() => onAdd(strategy, cappedCount)}>
          Add AI
        </Button>
      </div>
      <p className="text-xs text-muted">{isFull ? fullText : cappedText}</p>
    </div>
  );
}
