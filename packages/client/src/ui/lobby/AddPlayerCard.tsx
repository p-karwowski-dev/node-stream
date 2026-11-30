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
      <Card className="player-card add-player-card">
        <Card.Content className="flex flex-col items-center justify-center gap-2 text-muted">Open slot</Card.Content>
      </Card>
    );
  }
  return (
    <Card className="player-card add-player-card">
      <Card.Content className="flex flex-col items-center justify-center gap-3">
        <Button variant="ghost" onPress={() => onAdd(strategy)}>
          <Plus />
          Add Player
        </Button>
        <Select
          className="w-full"
          variant="secondary"
          aria-label="AI strategy"
          value={strategy}
          onChange={changeStrategy}
        >
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover placement="top">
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
