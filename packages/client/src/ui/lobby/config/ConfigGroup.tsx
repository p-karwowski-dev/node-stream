import type { ReactNode } from "react";
import { Button, Chip, Disclosure } from "@heroui/react";
import type { ConfigGroupSpec } from "./configFields.js";
export interface ConfigGroupProps {
  readonly group: ConfigGroupSpec;
  readonly parameterCount: number;
  readonly isDirty: boolean;
  readonly hasErrors: boolean;
  readonly children: ReactNode;
}
export function ConfigGroup({ group, parameterCount, isDirty, hasErrors, children }: ConfigGroupProps) {
  return (
    <Disclosure id={group.id} className="config-group">
      <Disclosure.Heading>
        <Button slot="trigger" variant="ghost" fullWidth className="justify-between">
          <span className="flex items-center gap-3">
            <span className="font-semibold">{group.title}</span>
            <span className="text-xs text-muted">{parameterCount} parameters</span>
            {isDirty ? (
              <Chip size="sm" variant="soft" color="warning">
                edited
              </Chip>
            ) : null}
            {hasErrors ? (
              <Chip size="sm" variant="soft" color="danger">
                errors
              </Chip>
            ) : null}
          </span>
          <Disclosure.Indicator />
        </Button>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body className="grid grid-cols-3 gap-x-4 gap-y-3 px-2 pb-4 pt-2">{children}</Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  );
}
