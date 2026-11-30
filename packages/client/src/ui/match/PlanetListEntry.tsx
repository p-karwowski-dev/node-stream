import { memo } from "react";
import type { PlanetId, PlanetSnapshot } from "@node-stream/shared";
import { planetName } from "../../state/index.js";
import type { PlanetStatus } from "../../state/index.js";
export interface PlanetListEntryProps {
  readonly planet: PlanetSnapshot;
  readonly status: PlanetStatus;
  readonly selected: boolean;
  readonly onChoose: (planetId: PlanetId) => void;
}
function rowClassName(status: PlanetStatus, selected: boolean): string {
  const selectedClass = selected ? " planet-row-selected" : "";
  return `planet-row planet-status-${status}${selectedClass}`;
}
function PlanetListEntryContent({ planet, status, selected, onChoose }: PlanetListEntryProps) {
  return (
    <li>
      <button
        type="button"
        data-planet-id={planet.id}
        className={rowClassName(status, selected)}
        onClick={() => onChoose(planet.id)}
      >
        <span className="flex items-center gap-2.5 font-medium">
          <span className="planet-orb" />
          {planetName(planet.id)}
        </span>
        <span className="tabular-nums">{planet.points}</span>
      </button>
    </li>
  );
}
export const PlanetListEntry = memo(PlanetListEntryContent);
