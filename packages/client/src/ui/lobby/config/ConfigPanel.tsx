import { useMemo } from "react";
import { Button, Chip, DisclosureGroup } from "@heroui/react";
import type { ConfigError, MatchConfigParameter } from "@node-stream/shared";
import {
  distributionValue,
  draftDistribution,
  draftNumber,
  errorsByParameter,
  isFieldDirty,
} from "../../../state/index.js";
import type { NumericConfigParameter } from "../../../state/index.js";
import { GlassPanel } from "../../shared/GlassPanel.js";
import { ConfigGroup } from "./ConfigGroup.js";
import { configGroups, groupParameters, initiallyExpandedGroups } from "./configFields.js";
import { ConfigSummary } from "./ConfigSummary.js";
import { GroupFields } from "./GroupFields.js";
import type { ConfigDraftControls } from "./useConfigDraft.js";
export interface ConfigPanelProps {
  readonly controls: ConfigDraftControls;
  readonly serverErrors: readonly ConfigError[];
  readonly isEditable: boolean;
}
const readOnlyText = "Only the host can change parameters. You see the current values.";
export function ConfigPanel({ controls, serverErrors, isEditable }: ConfigPanelProps) {
  const { config, draft, errors, isDirty } = controls;
  const draftErrorMap = useMemo(() => errorsByParameter(errors), [errors]);
  const serverErrorMap = useMemo(() => errorsByParameter(serverErrors), [serverErrors]);
  const errorFor = (parameter: MatchConfigParameter) => draftErrorMap.get(parameter) ?? serverErrorMap.get(parameter);
  const number = (parameter: NumericConfigParameter) => draftNumber(config, draft, parameter);
  return (
    <GlassPanel className="flex min-h-0 flex-col">
      {isEditable ? null : <p className="readonly-note rounded-t-2xl px-5 py-2 text-sm">{readOnlyText}</p>}
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-lg font-semibold">Match parameters</h2>
        {isEditable ? (
          <div className="flex items-center gap-3">
            {isDirty ? (
              <Chip size="sm" variant="soft" color="warning">
                Unapplied edits
              </Chip>
            ) : null}
            <Button variant="tertiary" size="sm" isDisabled={!isDirty} onPress={controls.reset}>
              Reset edits
            </Button>
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 pt-3">
        <ConfigSummary
          distribution={distributionValue(draftDistribution(config, draft))}
          dominationPercent={number("dominationPercent")}
          matchDurationSeconds={number("matchDurationSeconds")}
          startCountdownSeconds={number("startCountdownSeconds")}
        />
        <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={initiallyExpandedGroups}>
          {configGroups.map((group) => {
            const parameters = groupParameters(group.id);
            return (
              <ConfigGroup
                key={group.id}
                group={group}
                parameterCount={parameters.length}
                isDirty={parameters.some((parameter) => isFieldDirty(config, draft, parameter))}
                hasErrors={parameters.some((parameter) => errorFor(parameter) !== undefined)}
              >
                <GroupFields group={group.id} controls={controls} errorFor={errorFor} isEditable={isEditable} />
              </ConfigGroup>
            );
          })}
        </DisclosureGroup>
      </div>
    </GlassPanel>
  );
}
