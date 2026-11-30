import { Button } from "@heroui/react";
export interface RestoreDefaultButtonProps {
  readonly isDisabled: boolean;
  readonly onRestore: () => void;
}
export function RestoreDefaultButton({ isDisabled, onRestore }: RestoreDefaultButtonProps) {
  return (
    <Button variant="ghost" size="sm" className="self-start" isDisabled={isDisabled} onPress={onRestore}>
      Restore default
    </Button>
  );
}
