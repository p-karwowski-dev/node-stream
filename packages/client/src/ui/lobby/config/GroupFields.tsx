import type { MatchConfigParameter } from "@node-stream/shared";
import { defaultMatchConfigValues } from "@node-stream/shared";
import { draftDistribution, draftNumber, isDefaultValue, isFieldDirty } from "../../../state/index.js";
import { ConfigField } from "./ConfigField.js";
import { distributionFieldGroup, fieldsInGroup, seedFieldGroup } from "./configFields.js";
import type { ConfigGroupId } from "./configFields.js";
import { PlanetDistributionField } from "./PlanetDistributionField.js";
import { SeedField } from "./SeedField.js";
import type { ConfigDraftControls } from "./useConfigDraft.js";
export interface GroupFieldsProps {
  readonly group: ConfigGroupId;
  readonly controls: ConfigDraftControls;
  readonly errorFor: (parameter: MatchConfigParameter) => string | undefined;
  readonly isEditable: boolean;
}
export function GroupFields({ group, controls, errorFor, isEditable }: GroupFieldsProps) {
  const { config, draft } = controls;
  return (
    <>
      {group === distributionFieldGroup ? (
        <PlanetDistributionField
          distribution={draftDistribution(config, draft)}
          isDirty={isFieldDirty(config, draft, "planetDistribution")}
          isDefault={isDefaultValue(config, draft, "planetDistribution")}
          error={errorFor("planetDistribution")}
          isEditable={isEditable}
          onChange={controls.setDistribution}
          onRestore={() => controls.restore("planetDistribution")}
        />
      ) : null}
      {fieldsInGroup(group).map((spec) => (
        <ConfigField
          key={spec.parameter}
          spec={spec}
          value={draftNumber(config, draft, spec.parameter)}
          defaultValue={defaultMatchConfigValues[spec.parameter]}
          isDefault={isDefaultValue(config, draft, spec.parameter)}
          isDirty={isFieldDirty(config, draft, spec.parameter)}
          error={errorFor(spec.parameter)}
          isEditable={isEditable}
          onChange={(value) => controls.setNumber(spec.parameter, value)}
          onRestore={() => controls.restore(spec.parameter)}
        />
      ))}
      {group === seedFieldGroup ? (
        <SeedField
          value={draftNumber(config, draft, "seed")}
          isDirty={isFieldDirty(config, draft, "seed")}
          error={errorFor("seed")}
          isEditable={isEditable}
          onChange={(value) => controls.setNumber("seed", value)}
        />
      ) : null}
    </>
  );
}
