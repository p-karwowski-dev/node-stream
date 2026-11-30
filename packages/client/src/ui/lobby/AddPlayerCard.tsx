import { useState } from "react";
import { Plus } from "@gravity-ui/icons";
import { Button, Card, ListBox, Select } from "@heroui/react";
import type { Key } from "@heroui/react";
import type { LobbyPlayer } from "@node-stream/shared";
import { defaultAiStrategy, lobbyStrategyOptions } from "../../state/index.js";
export interface AddPlayerCardProps {
  readonly players: readonly LobbyPlayer[];
  readonly isHost: boolean;
  readonly onAdd: (strategy: string) => void;
}
export function AddPlayerCard({ players, isHost, onAdd }: AddPlayerCardProps) {
  const [strategy, setStrategy] = useState(defaultAiStrategy);
  const changeStrategy = (value: Key | Key[] | null) => {
    if (typeof value === "string") {
      setStrategy(value);
    }
  };
  if (!isHost) {
    return (
      <Card className="player-card">
        <Card.Content className="flex flex-col items-center justify-center gap-2 text-muted">Open slot</Card.Content>
      </Card>
    );
  }
  return (
    <Card className="player-card add-ai-card">
      <Card.Content className="flex flex-col items-center justify-center gap-3">
        <Button className="add-ai-button" variant="ghost" onPress={() => onAdd(strategy)}>
          <Plus className="add-ai-plus size-10" />
          Add AI
        </Button>
        <Select
          className="lobby-select w-full"
          variant="secondary"
          aria-label="AI strategy"
          value={strategy}
          onChange={changeStrategy}
        >
          <Select.Trigger className="lobby-select-trigger">
            <Select.Value />
            <Select.Indicator className="size-3" />
          </Select.Trigger>
          <Select.Popover className="lobby-select-popover" placement="top">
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
      </Card.Content>
    </Card>
  );
}
