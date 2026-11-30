import { Button, Card } from "@heroui/react";
import type { MatchEndedEvent, PlayerSnapshot } from "@node-stream/shared";
import type { GameClient } from "../session/index.js";
import { winnerLine } from "../state/index.js";
export interface EndScreenProps {
  readonly client: GameClient;
  readonly result: MatchEndedEvent;
  readonly players: readonly PlayerSnapshot[];
}
export function EndScreen({ client, result, players }: EndScreenProps) {
  return (
    <div className="grid flex-1 place-items-center p-8">
      <Card variant="transparent" className="glass-panel end w-full max-w-md">
        <Card.Header>
          <Card.Title>Match over</Card.Title>
        </Card.Header>
        <Card.Content>
          <p className="winner text-lg font-medium">{winnerLine(result, players)}</p>
        </Card.Content>
        <Card.Footer>
          <Button variant="primary" fullWidth onPress={() => client.returnToLobby()}>
            Play again
          </Button>
        </Card.Footer>
      </Card>
    </div>
  );
}
