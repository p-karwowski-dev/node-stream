import type { DraftNumber } from "../../../state/index.js";
export function fromNumberField(value: number | undefined): DraftNumber {
  return value === undefined || Number.isNaN(value) ? undefined : value;
}
export function toNumberField(value: DraftNumber): number {
  return value ?? Number.NaN;
}
