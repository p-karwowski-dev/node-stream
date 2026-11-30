import { Label, NumberField, ToggleButton, ToggleButtonGroup } from "@heroui/react";
import type { Key } from "@heroui/react";
import { defaultMatchConfigValues } from "@node-stream/shared";
import { isPlanetCount } from "../../../state/index.js";
import type { DistributionDraft, DistributionMode, DraftNumber, GridDraft } from "../../../state/index.js";
import { EditedMarker } from "./EditedMarker.js";
import { fromNumberField, toNumberField } from "./numberFieldValue.js";
import { RestoreDefaultButton } from "./RestoreDefaultButton.js";
export interface PlanetDistributionFieldProps {
  readonly distribution: DistributionDraft;
  readonly isDirty: boolean;
  readonly isDefault: boolean;
  readonly error: string | undefined;
  readonly isEditable: boolean;
  readonly onChange: (distribution: DistributionDraft) => void;
  readonly onRestore: () => void;
}
const axisNames = ["x", "y", "z"] as const;
const countFormat: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };
function defaultDistributionText(): string {
  const distribution = defaultMatchConfigValues.planetDistribution;
  return typeof distribution === "number" ? `random ${distribution}` : `grid ${distribution.join(" × ")}`;
}
function modeFromKeys(keys: Set<Key>): DistributionMode | undefined {
  return keys.has("random") ? "random" : keys.has("grid") ? "grid" : undefined;
}
function withAxis(grid: GridDraft, axis: number, value: DraftNumber): GridDraft {
  const [x, y, z] = grid;
  return [axis === 0 ? value : x, axis === 1 ? value : y, axis === 2 ? value : z];
}
interface CountInputProps {
  readonly label: string;
  readonly value: DraftNumber;
  readonly isInvalid: boolean;
  readonly isEditable: boolean;
  readonly onChange: (value: DraftNumber) => void;
}
function CountInput({ label, value, isInvalid, isEditable, onChange }: CountInputProps) {
  return (
    <NumberField
      fullWidth
      variant="secondary"
      value={toNumberField(value)}
      onChange={(next) => onChange(fromNumberField(next))}
      isInvalid={isInvalid}
      isDisabled={!isEditable}
      formatOptions={countFormat}
    >
      <Label className="text-xs text-muted">{label}</Label>
      <NumberField.Group>
        <NumberField.DecrementButton />
        <NumberField.Input />
        <NumberField.IncrementButton />
      </NumberField.Group>
    </NumberField>
  );
}
export function PlanetDistributionField(props: PlanetDistributionFieldProps) {
  const { distribution, isDirty, isDefault, error, isEditable, onChange, onRestore } = props;
  const isInvalid = (value: DraftNumber) => error !== undefined && !isPlanetCount(value);
  const changeMode = (keys: Set<Key>) => {
    const mode = modeFromKeys(keys);
    if (mode !== undefined && mode !== distribution.mode) {
      onChange({ ...distribution, mode });
    }
  };
  return (
    <div className="col-span-3 flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2 text-sm font-medium">
        <span className="flex items-baseline gap-2">
          Planet distribution
          <EditedMarker isEdited={isDirty} />
        </span>
        <span className="text-xs font-normal text-muted">default {defaultDistributionText()}</span>
      </div>
      <div className="flex items-end gap-4">
        <ToggleButtonGroup
          aria-label="Planet distribution mode"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[distribution.mode]}
          onSelectionChange={changeMode}
          isDisabled={!isEditable}
        >
          <ToggleButton id="grid">Grid</ToggleButton>
          <ToggleButton id="random">
            <ToggleButtonGroup.Separator />
            Random
          </ToggleButton>
        </ToggleButtonGroup>
        {distribution.mode === "grid" ? (
          <div className="grid flex-1 grid-cols-3 gap-3">
            {axisNames.map((axisName, axis) => (
              <CountInput
                key={axisName}
                label={axisName}
                value={distribution.grid[axis]}
                isInvalid={isInvalid(distribution.grid[axis])}
                isEditable={isEditable}
                onChange={(value) => onChange({ ...distribution, grid: withAxis(distribution.grid, axis, value) })}
              />
            ))}
          </div>
        ) : (
          <div className="flex-1">
            <CountInput
              label="planet count"
              value={distribution.random}
              isInvalid={isInvalid(distribution.random)}
              isEditable={isEditable}
              onChange={(random) => onChange({ ...distribution, random })}
            />
          </div>
        )}
      </div>
      {error !== undefined ? <p className="text-xs text-danger">{error}</p> : null}
      {isEditable ? <RestoreDefaultButton isDisabled={isDefault} onRestore={onRestore} /> : null}
    </div>
  );
}
