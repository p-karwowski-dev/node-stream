import { Button } from "@heroui/react";
import type { ConfigError } from "@node-stream/shared";
import { configErrorSummary } from "./configErrorSummary.js";
export interface LobbyFooterProps {
  readonly isHost: boolean;
  readonly isDirty: boolean;
  readonly draftErrors: readonly ConfigError[];
  readonly serverErrors: readonly ConfigError[];
  readonly onApply: () => void;
  readonly onStart: () => void;
}
const waitingText = "Waiting for the host to start the match";
const fixErrorsText = "Fix the highlighted parameters before starting.";
const applyEditsText = "Apply or reset your edits before starting.";
function startBlockedReason(isDirty: boolean, hasErrors: boolean): string | null {
  if (hasErrors) {
    return fixErrorsText;
  }
  return isDirty ? applyEditsText : null;
}
export function LobbyFooter({ isHost, isDirty, draftErrors, serverErrors, onApply, onStart }: LobbyFooterProps) {
  if (!isHost) {
    return (
      <footer className="lobby-footer px-8 py-4">
        <p className="text-sm text-muted">{waitingText}</p>
      </footer>
    );
  }
  const hasErrors = draftErrors.length > 0 || serverErrors.length > 0;
  const reason = startBlockedReason(isDirty, hasErrors);
  const shownErrors = draftErrors.length > 0 ? draftErrors : serverErrors;
  return (
    <footer className="lobby-footer flex items-center justify-between gap-6 px-8 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <Button variant="secondary" isDisabled={!isDirty || draftErrors.length > 0} onPress={onApply}>
          Apply changes
        </Button>
        <div className="flex min-w-0 flex-col text-sm">
          {reason === null ? null : <span className="text-muted">{reason}</span>}
          {shownErrors.length > 0 ? (
            <span className="text-danger" role="alert">
              {serverErrors.length > 0 && draftErrors.length === 0 ? "Rejected by the server: " : ""}
              {configErrorSummary(shownErrors)}
            </span>
          ) : null}
        </div>
      </div>
      <Button variant="primary" size="lg" isDisabled={reason !== null} onPress={onStart}>
        Start match
      </Button>
    </footer>
  );
}
