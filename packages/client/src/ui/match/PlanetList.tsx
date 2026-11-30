import { useMemo } from "react";
import { ScrollShadow } from "@heroui/react";
import type { PlanetId, PlanetSnapshot, PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { planetStatuses } from "../../state/index.js";
import type { MatchView, PlanetStatus } from "../../state/index.js";
import { PlanetListEntry } from "./PlanetListEntry.js";

export interface PlanetListProps {
  readonly client: GameClient;
  readonly match: MatchView;
  readonly myId: PlayerId;
  readonly selectedSourceId: PlanetId | null;
}

const emptyListText = "No planets yet";

const statusGroups: readonly { readonly status: PlanetStatus; readonly title: string }[] = [
  { status: "attacked", title: "Under Attack" },
  { status: "growing", title: "Reinforcing" },
  { status: "other", title: "Stable" },
];

export function PlanetList({ client, match, myId, selectedSourceId }: PlanetListProps) {
  const ownPlanets = useMemo(() => match.planets.filter((planet) => planet.ownerId === myId), [match.planets, myId]);
  const statuses = useMemo(() => planetStatuses(match.statusWindow), [match.statusWindow]);
  const groups = useMemo(
    () =>
      statusGroups
        .map((group) => ({
          ...group,
          planets: ownPlanets.filter((planet) => (statuses.get(planet.id) ?? "other") === group.status),
        }))
        .filter((group) => group.planets.length > 0),
    [ownPlanets, statuses],
  );
  return (
    <div className="planet-panel absolute inset-y-4 left-4 z-10 flex w-64 flex-col">
      <div className="planet-panel-header flex items-center gap-2 px-4 py-3">
        <span className="font-semibold">Your Planets</span>
        <span className="planet-panel-live-dot size-1.5 rounded-full" />
        <span className="font-semibold tabular-nums">{ownPlanets.length}</span>
      </div>
      <ScrollShadow className="min-h-0 flex-1 pb-3">
        {ownPlanets.length === 0 ? <p className="px-4 pt-3 text-sm text-muted">{emptyListText}</p> : null}
        {groups.map((group) => (
          <section key={group.status}>
            <h3 className={`planet-group-title planet-status-${group.status} sticky top-0 z-10`}>{group.title}</h3>
            <ul>
              {group.planets.map((planet: PlanetSnapshot) => (
                <PlanetListEntry
                  key={planet.id}
                  planet={planet}
                  status={group.status}
                  selected={planet.id === selectedSourceId}
                  onChoose={client.choosePlanet}
                />
              ))}
            </ul>
          </section>
        ))}
      </ScrollShadow>
    </div>
  );
}
