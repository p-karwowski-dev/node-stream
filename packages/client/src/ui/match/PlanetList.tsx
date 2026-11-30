import { useMemo } from "react";
import { ScrollShadow } from "@heroui/react";
import type { PlanetId, PlanetSnapshot, PlayerId } from "@node-stream/shared";
import type { GameClient } from "../../session/index.js";
import { planetStatuses } from "../../state/index.js";
import type { MatchView, PlanetStatus } from "../../state/index.js";
import { GlassPanel } from "../shared/GlassPanel.js";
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
    <GlassPanel className="absolute inset-y-4 left-4 z-10 flex w-64 flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span className="planet-list-live-dot size-2 rounded-full" />
          Your Planets
        </span>
        <span className="text-sm tabular-nums text-muted">{ownPlanets.length}</span>
      </div>
      <ScrollShadow className="min-h-0 flex-1 pb-3">
        {ownPlanets.length === 0 ? <p className="px-4 text-sm text-muted">{emptyListText}</p> : null}
        {groups.map((group) => (
          <section key={group.status}>
            <h3 className={`planet-group-header planet-group-header-${group.status} sticky top-0 z-10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide`}>
              {group.title}
            </h3>
            <ul className="flex flex-col gap-1 px-2 py-1">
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
    </GlassPanel>
  );
}
