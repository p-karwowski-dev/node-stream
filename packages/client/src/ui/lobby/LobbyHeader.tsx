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
    <header className="flex items-center justify-between px-8 pb-4 pt-6">
      <div>
        <h1 className="text-2xl font-semibold">Lobby</h1>
        <p className="text-sm text-muted">Add players, set the parameters, then start the match</p>
      </div>
      <span className="flex items-center gap-2 text-sm text-muted">
        <span className={`size-2 rounded-full ${connection === "open" ? "bg-success" : "bg-danger"}`} />
        {connectionTexts[connection]} {serverUrl}
      </span>
    </header>
  );
}
