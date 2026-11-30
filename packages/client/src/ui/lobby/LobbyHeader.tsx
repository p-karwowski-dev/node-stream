import { PlanetEarth, Signal } from "@gravity-ui/icons";
import type { ConnectionStatus } from "../../state/index.js";
export interface LobbyHeaderProps {
  readonly connection: ConnectionStatus;
  readonly serverUrl: string;
}
const connectionTexts: Readonly<Record<ConnectionStatus, string>> = {
  connecting: "Connecting to",
  open: "Connected to",
  closed: "Disconnected from",
};
export function LobbyHeader({ connection, serverUrl }: LobbyHeaderProps) {
  return (
    <header className="lobby-top-bar flex items-center justify-between px-8 py-4">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-wide">
          <PlanetEarth className="size-7" />
          Orbital Conquest
        </h1>
        <span className="flex items-center gap-2 text-xs text-muted">
          <span className={`size-2 rounded-full ${connection === "open" ? "bg-success" : "bg-danger"}`} />
          {connectionTexts[connection]} {serverUrl}
        </span>
      </div>
      <Signal className="size-6 text-muted" aria-hidden="true" />
    </header>
  );
}
