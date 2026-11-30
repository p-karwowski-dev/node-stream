import { useMemo } from "react";
import { Xmark } from "@gravity-ui/icons";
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
import { configErrorSummary } from "../configErrorSummary.js";
import { ConfigGroup } from "./ConfigGroup.js";
import { configGroups, groupParameters, mapGroupIds, optionGroupIds } from "./configFields.js";
import { ConfigSummary } from "./ConfigSummary.js";
import { GroupFields } from "./GroupFields.js";
import type { ConfigDraftControls } from "./useConfigDraft.js";
export interface ConfigPanelProps {
  readonly panel: "options" | "map";
  readonly controls: ConfigDraftControls;
  readonly serverErrors: readonly ConfigError[];
  readonly isEditable: boolean;
  readonly onApply: () => void;
  readonly onClose: () => void;
}
const readOnlyText = "Only the host can change parameters. You see the current values.";
const panelTitles = { options: "Game Options", map: "Map" } as const;
export function ConfigPanel({ panel, controls, serverErrors, isEditable, onApply, onClose }: ConfigPanelProps) {
  const { config, draft, errors, isDirty } = controls;
  const draftErrorMap = useMemo(() => errorsByParameter(errors), [errors]);
  const serverErrorMap = useMemo(() => errorsByParameter(serverErrors), [serverErrors]);
  const errorFor = (parameter: MatchConfigParameter) => draftErrorMap.get(parameter) ?? serverErrorMap.get(parameter);
  const number = (parameter: NumericConfigParameter) => draftNumber(config, draft, parameter);
  const visibleGroupIds = panel === "options" ? optionGroupIds : mapGroupIds;
  const visibleGroups = configGroups.filter((group) => visibleGroupIds.includes(group.id));
  const shownErrors = errors.length > 0 ? errors : serverErrors;
  const singleGroup = visibleGroups.length === 1 ? visibleGroups[0] : undefined;
  return (
    <GlassPanel className="flex min-h-0 flex-1 flex-col">
      {isEditable ? null : <p className="readonly-note rounded-t-2xl px-5 py-2 text-sm">{readOnlyText}</p>}
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-lg font-semibold">{panelTitles[panel]}</h2>
        <Button isIconOnly variant="ghost" size="sm" aria-label={`Close ${panelTitles[panel]}`} onPress={onClose}>
          <Xmark />
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 pt-3">
        {panel === "options" ? (
          <ConfigSummary
            distribution={distributionValue(draftDistribution(config, draft))}
            dominationPercent={number("dominationPercent")}
            matchDurationSeconds={number("matchDurationSeconds")}
            startCountdownSeconds={number("startCountdownSeconds")}
          />
        ) : null}
        {singleGroup !== undefined ? (
          <div className="grid grid-cols-3 gap-x-4 gap-y-3 px-2 pb-4">
            <GroupFields group={singleGroup.id} controls={controls} errorFor={errorFor} isEditable={isEditable} />
          </div>
        ) : (
          <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={visibleGroupIds}>
            {visibleGroups.map((group) => {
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
        )}
      </div>
      {isEditable ? (
        <div className="config-panel-footer flex items-center justify-between gap-4 px-5 py-3">
          <div className="flex min-w-0 items-center gap-3 text-sm">
            {isDirty ? (
              <Chip size="sm" variant="soft" color="warning">
                Unapplied edits
              </Chip>
            ) : null}
            {shownErrors.length > 0 ? (
              <span className="text-danger" role="alert">
                {errors.length === 0 ? "Rejected by the server: " : ""}
                {configErrorSummary(shownErrors)}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="tertiary" isDisabled={!isDirty} onPress={controls.reset}>
              Reset edits
            </Button>
            <Button variant="secondary" isDisabled={!isDirty || errors.length > 0} onPress={onApply}>
              Apply
            </Button>
          </div>
        </div>
      ) : null}
    </GlassPanel>
  );
}
