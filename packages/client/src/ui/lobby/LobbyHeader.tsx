import { PlanetEarth } from "@gravity-ui/icons";
import type { ConnectionStatus } from "../../state/index.js";
import { VolumeBarsIcon } from "./VolumeBarsIcon.js";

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
    <header className="flex items-center justify-between px-8 pb-2 pt-5">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-3 text-lg font-semibold uppercase italic tracking-[0.3em]">
          <PlanetEarth className="size-7" />
          Orbital Conquest
        </h1>
        <span className="flex items-center gap-2 text-[0.7rem] text-muted opacity-70">
          <span className={`size-1.5 rounded-full ${connection === "open" ? "bg-success" : "bg-danger"}`} />
          {connectionTexts[connection]} {serverUrl}
        </span>
      </div>
      <VolumeBarsIcon className="size-6 text-muted" />
    </header>
  );
}
