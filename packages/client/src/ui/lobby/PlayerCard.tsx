import { CrownDiamond, Person, PersonXmark } from "@gravity-ui/icons";
import { Avatar, Button, Card, Chip, Separator } from "@heroui/react";
import type { LobbyPlayer } from "@node-stream/shared";
export interface PlayerCardProps {
  readonly player: LobbyPlayer;
  readonly isMe: boolean;
  readonly isHostPlayer: boolean;
  readonly canRemove: boolean;
  readonly onRemove: (player: LobbyPlayer) => void;
}
const placeholderScore = 0;
export function PlayerCard({ player, isMe, isHostPlayer, canRemove, onRemove }: PlayerCardProps) {
  const isHuman = player.kind === "human";
  return (
    <Card className="player-card" data-player-id={player.id}>
      {canRemove ? (
        <Button
          className="remove-player-layer"
          variant="ghost"
          aria-label={`Remove ${player.name}`}
          onPress={() => onRemove(player)}
        >
          <PersonXmark className="remove-player-icon size-10" />
          Remove player
        </Button>
      ) : null}
      <Card.Content className="relative flex flex-col items-center justify-center gap-1.5">
        {isHuman ? (
          <span
            className={`absolute left-1 top-1 size-2 rounded-full ${player.connected ? "bg-success" : "bg-muted"}`}
            title={player.connected ? "Connected" : "Disconnected"}
          />
        ) : null}
        <Avatar className="player-avatar size-[4.5rem]">
          <Avatar.Fallback>
            <Person className="size-9" />
          </Avatar.Fallback>
        </Avatar>
        <span className="max-w-full truncate text-lg font-semibold">{player.name}</span>
        <span className="flex min-h-5 flex-wrap items-center justify-center gap-1">
          {isMe ? <span className="text-xs text-muted">(you)</span> : null}
          {isHostPlayer ? (
            <Chip size="sm" color="warning">
              Host
            </Chip>
          ) : null}
          {player.strategy === null ? null : (
            <Chip size="sm" variant="tertiary">
              {player.strategy}
            </Chip>
          )}
          {isHuman && !player.connected ? (
            <Chip size="sm" variant="soft">
              Disconnected
            </Chip>
          ) : null}
        </span>
        <Separator className="player-card-divider" />
        <span className="player-card-score flex items-center gap-2 tabular-nums">
          <CrownDiamond />
          {placeholderScore}
        </span>
      </Card.Content>
    </Card>
  );
}
