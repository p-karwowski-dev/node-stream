import type { PlanetStatus } from "../../state/index.js";
const legendEntries: readonly { readonly status: PlanetStatus; readonly label: string }[] = [
  { status: "attacked", label: "Attacked" },
  { status: "growing", label: "Growing" },
  { status: "other", label: "Other" },
];
export function PlanetStatusLegend() {
  return (
    <div className="planet-status-legend mx-3 mb-3 flex justify-between px-1 py-2 text-[11px] text-muted">
      {legendEntries.map((entry) => (
        <span key={entry.status} className="flex items-center gap-1">
          <span className={`planet-status-dot planet-status-dot-${entry.status} size-2 rounded-full`} />
          {entry.label}
        </span>
      ))}
    </div>
  );
}
