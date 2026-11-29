import { memo } from "react";
import { PlanetEarth } from "@gravity-ui/icons";
import type { PlanetId, PlanetSnapshot } from "@node-stream/shared";
import { planetName } from "../../state/index.js";
import type { PlanetStatus } from "../../state/index.js";
export interface PlanetListEntryProps {
  readonly planet: PlanetSnapshot;
  readonly status: PlanetStatus;
  readonly selected: boolean;
  readonly onChoose: (planetId: PlanetId) => void;
}
const rowLayoutClasses =
  "flex w-full items-center justify-between px-3 py-2 text-left text-sm transition hover:brightness-125";
function rowClassName(status: PlanetStatus, selected: boolean): string {
  const selectedClass = selected ? " planet-row-selected" : "";
  return `planet-row planet-row-${status}${selectedClass} ${rowLayoutClasses}`;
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
          <span className="grid size-4 place-items-center">{selected ? <PlanetEarth className="size-4" /> : null}</span>
          {planetName(planet.id)}
        </span>
        <span className="tabular-nums">{planet.points}</span>
      </button>
    </li>
  );
}
export const PlanetListEntry = memo(PlanetListEntryContent);
