import { Alert, Button } from "@heroui/react";
import type { GameClient } from "../session/index.js";
export interface ConnectionBannerProps {
  readonly client: GameClient;
}
export function ConnectionBanner({ client }: ConnectionBannerProps) {
  return (
    <Alert status="danger" className="rounded-none">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>Disconnected from the server</Alert.Title>
      </Alert.Content>
      <Button variant="danger" size="sm" onPress={() => client.connect()}>
        Reconnect
      </Button>
    </Alert>
  );
}
