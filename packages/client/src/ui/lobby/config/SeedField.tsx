import { Button, Label, NumberField } from "@heroui/react";
import type { DraftNumber } from "../../../state/index.js";
import { EditedMarker } from "./EditedMarker.js";
import { fromNumberField, toNumberField } from "./numberFieldValue.js";
export interface SeedFieldProps {
  readonly value: DraftNumber;
  readonly isDirty: boolean;
  readonly error: string | undefined;
  readonly isEditable: boolean;
  readonly onChange: (value: DraftNumber) => void;
}
const seedFormat: Intl.NumberFormatOptions = { useGrouping: false, maximumFractionDigits: 0 };
const seedUpperBoundExclusive = 2 ** 31;
function randomSeed(): number {
  return Math.floor(Math.random() * seedUpperBoundExclusive);
}
export function SeedField({ value, isDirty, error, isEditable, onChange }: SeedFieldProps) {
  const copy = () => {
    if (value !== undefined) {
      void navigator.clipboard.writeText(String(value));
    }
  };
  return (
    <div className="col-span-2 flex flex-col gap-1">
      <div className="flex items-end gap-2">
        <NumberField
          fullWidth
          variant="secondary"
          value={toNumberField(value)}
          onChange={(next) => onChange(fromNumberField(next))}
          isInvalid={error !== undefined}
          isDisabled={!isEditable}
          formatOptions={seedFormat}
        >
          <Label className="flex items-baseline justify-between gap-2">
            <span className="flex items-baseline gap-2">
              Seed
              <EditedMarker isEdited={isDirty} />
            </span>
            <span className="text-xs text-muted">same seed, same map · default random</span>
          </Label>
          <NumberField.Group>
            <NumberField.Input />
          </NumberField.Group>
        </NumberField>
        {isEditable ? (
          <Button variant="secondary" onPress={() => onChange(randomSeed())}>
            Randomize
          </Button>
        ) : null}
        <Button variant="secondary" isDisabled={value === undefined} onPress={copy}>
          Copy
        </Button>
      </div>
      {error !== undefined ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}
