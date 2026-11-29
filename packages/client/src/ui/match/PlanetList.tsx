import { useMemo } from "react";
import { Chip, ScrollShadow } from "@heroui/react";
import type { PlanetId, PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { planetStatuses } from "../../state/index.js";
import type { MatchView } from "../../state/index.js";
import { GlassPanel } from "../shared/GlassPanel.js";
import { PlanetListEntry } from "./PlanetListEntry.js";
import { PlanetStatusLegend } from "./PlanetStatusLegend.js";
export interface PlanetListProps {
  readonly client: GameClient;
  readonly match: MatchView;
  readonly myId: PlayerId;
  readonly selectedSourceId: PlanetId | null;
}
const emptyListText = "No planets yet";
export function PlanetList({ client, match, myId, selectedSourceId }: PlanetListProps) {
  const ownPlanets = useMemo(() => match.planets.filter((planet) => planet.ownerId === myId), [match.planets, myId]);
  const statuses = useMemo(() => planetStatuses(match.statusWindow), [match.statusWindow]);
  return (
    <GlassPanel className="absolute bottom-4 left-4 top-4 z-10 flex w-64 flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm font-semibold uppercase tracking-wide">Your planets</span>
        <Chip size="sm">{ownPlanets.length}</Chip>
      </div>
      <PlanetStatusLegend />
      <ScrollShadow className="min-h-0 flex-1 pb-3">
        {ownPlanets.length === 0 ? <p className="px-4 text-sm text-muted">{emptyListText}</p> : null}
        <ul className="flex flex-col">
          {ownPlanets.map((planet) => (
            <PlanetListEntry
              key={planet.id}
              planet={planet}
              status={statuses.get(planet.id) ?? "other"}
              selected={planet.id === selectedSourceId}
              onChoose={client.choosePlanet}
            />
          ))}
        </ul>
      </ScrollShadow>
    </GlassPanel>
  );
}
