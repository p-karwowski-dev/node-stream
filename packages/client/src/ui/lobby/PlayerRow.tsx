import { Xmark } from "@gravity-ui/icons";
import { Button, Chip } from "@heroui/react";
import type { LobbyPlayer } from "@node-stream/shared";
export interface PlayerRowProps {
  readonly player: LobbyPlayer;
  readonly isMe: boolean;
  readonly isHostPlayer: boolean;
  readonly canRemove: boolean;
  readonly onRemove: (player: LobbyPlayer) => void;
}
function ConnectionState({ connected }: { readonly connected: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted">
      <span className={`size-2 rounded-full ${connected ? "bg-success" : "bg-muted"}`} />
      {connected ? "Connected" : "Disconnected"}
    </span>
  );
}
export function PlayerRow({ player, isMe, isHostPlayer, canRemove, onRemove }: PlayerRowProps) {
  const isHuman = player.kind === "human";
  return (
    <li className="player-row flex items-center gap-3 px-4 py-2" data-player-id={player.id}>
      <Chip size="sm" variant="soft" color={isHuman ? "accent" : "default"}>
        {isHuman ? "Human" : "AI"}
      </Chip>
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <span className="truncate font-medium">{player.name}</span>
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
      </span>
      {isHuman ? <ConnectionState connected={player.connected} /> : null}
      {canRemove ? (
        <Button
          isIconOnly
          variant="danger-soft"
          size="sm"
          aria-label={`Remove ${player.name}`}
          onPress={() => onRemove(player)}
        >
          <Xmark />
        </Button>
      ) : null}
    </li>
  );
}
