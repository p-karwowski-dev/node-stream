import { MagnifierMinus, MagnifierPlus, Target } from "@gravity-ui/icons";

export interface ZoomControlsProps {
  readonly onZoomIn: () => void;
  readonly onReset: () => void;
  readonly onZoomOut: () => void;
}

const buttonClasses = "zoom-button grid size-9 place-items-center rounded-full transition";

export function ZoomControls({ onZoomIn, onReset, onZoomOut }: ZoomControlsProps) {
  return (
    <div className="zoom-controls absolute bottom-4 right-4 z-10 flex items-center gap-1 p-1">
      <button type="button" aria-label="Zoom in" className={buttonClasses} onClick={onZoomIn}>
        <MagnifierPlus className="size-5" />
      </button>
      <button type="button" aria-label="Reset view" className={buttonClasses} onClick={onReset}>
        <Target className="size-5" />
      </button>
      <button type="button" aria-label="Zoom out" className={buttonClasses} onClick={onZoomOut}>
        <MagnifierMinus className="size-5" />
      </button>
    </div>
  );
}
