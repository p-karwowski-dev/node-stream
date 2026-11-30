export interface EditedMarkerProps {
  readonly isEdited: boolean;
}
export function EditedMarker({ isEdited }: EditedMarkerProps) {
  return isEdited ? <span className="text-xs font-medium text-warning">edited</span> : null;
}
