import { useCallback, useEffect, useMemo, useState } from "react";
import type { ConfigChanges, ConfigError, MatchConfig } from "@node-stream/shared";
import {
  draftChanges,
  draftErrors,
  emptyConfigDraft,
  isDraftDirty,
  restoreDefault,
  setDraftDistribution,
  setDraftNumber,
} from "../../../state/index.js";
import type {
  ConfigDraft,
  DistributionDraft,
  DraftNumber,
  DraftParameter,
  NumericConfigParameter,
} from "../../../state/index.js";
export interface ConfigDraftControls {
  readonly config: MatchConfig;
  readonly draft: ConfigDraft;
  readonly errors: readonly ConfigError[];
  readonly changes: ConfigChanges;
  readonly isDirty: boolean;
  readonly setNumber: (parameter: NumericConfigParameter, value: DraftNumber) => void;
  readonly setDistribution: (distribution: DistributionDraft) => void;
  readonly restore: (parameter: DraftParameter) => void;
  readonly reset: () => void;
}
export function useConfigDraft(config: MatchConfig): ConfigDraftControls {
  const [draft, setDraft] = useState(emptyConfigDraft);
  const configKey = JSON.stringify(config);
  useEffect(() => setDraft(emptyConfigDraft()), [configKey]);
  const errors = useMemo(() => draftErrors(config, draft), [config, draft]);
  const changes = useMemo(() => draftChanges(config, draft), [config, draft]);
  const isDirty = useMemo(() => isDraftDirty(config, draft), [config, draft]);
  const setNumber = useCallback(
    (parameter: NumericConfigParameter, value: DraftNumber) =>
      setDraft((current) => setDraftNumber(current, parameter, value)),
    [],
  );
  const setDistribution = useCallback(
    (distribution: DistributionDraft) => setDraft((current) => setDraftDistribution(current, distribution)),
    [],
  );
  const restore = useCallback(
    (parameter: DraftParameter) => setDraft((current) => restoreDefault(current, parameter)),
    [],
  );
  const reset = useCallback(() => setDraft(emptyConfigDraft()), []);
  return { config, draft, errors, changes, isDirty, setNumber, setDistribution, restore, reset };
}
