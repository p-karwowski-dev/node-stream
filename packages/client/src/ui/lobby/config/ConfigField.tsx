import { FieldError, Label, NumberField } from "@heroui/react";
import { isIntegerParameter } from "../../../state/index.js";
import type { DraftNumber } from "../../../state/index.js";
import type { ConfigFieldSpec } from "./configFields.js";
import { EditedMarker } from "./EditedMarker.js";
import { fromNumberField, toNumberField } from "./numberFieldValue.js";
import { RestoreDefaultButton } from "./RestoreDefaultButton.js";
export interface ConfigFieldProps {
  readonly spec: ConfigFieldSpec;
  readonly value: DraftNumber;
  readonly defaultValue: number;
  readonly isDefault: boolean;
  readonly isDirty: boolean;
  readonly error: string | undefined;
  readonly isEditable: boolean;
  readonly onChange: (value: DraftNumber) => void;
  readonly onRestore: () => void;
}
const integerFormat: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };
const decimalFormat: Intl.NumberFormatOptions = { maximumFractionDigits: 3 };
export function ConfigField(props: ConfigFieldProps) {
  const { spec, value, defaultValue, isDefault, isDirty, error, isEditable, onChange, onRestore } = props;
  return (
    <div className="flex flex-col gap-1">
      <NumberField
        fullWidth
        variant="secondary"
        value={toNumberField(value)}
        onChange={(next) => onChange(fromNumberField(next))}
        isInvalid={error !== undefined}
        isDisabled={!isEditable}
        formatOptions={isIntegerParameter(spec.parameter) ? integerFormat : decimalFormat}
      >
        <Label className="flex items-baseline justify-between gap-2">
          <span className="flex items-baseline gap-2">
            {spec.label}
            <EditedMarker isEdited={isDirty} />
          </span>
          <span className="text-xs text-muted">
            {spec.unit} · default {defaultValue}
          </span>
        </Label>
        <NumberField.Group>
          <NumberField.DecrementButton />
          <NumberField.Input />
          <NumberField.IncrementButton />
        </NumberField.Group>
        {error !== undefined ? <FieldError>{error}</FieldError> : null}
      </NumberField>
      {isEditable ? <RestoreDefaultButton isDisabled={isDefault} onRestore={onRestore} /> : null}
    </div>
  );
}
