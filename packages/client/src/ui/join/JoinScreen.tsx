import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Card, Description, FieldError, Input, Label, TextField } from "@heroui/react";
import { resolveServerUrl } from "../../browser/serverUrl.js";
import type { GameClient } from "../../session/index.js";
export interface JoinScreenProps {
  readonly client: GameClient;
  readonly canJoin: boolean;
  readonly joinError: string | null;
}
const maxNameLength = 32;
const nameRuleText = `1 to ${maxNameLength} characters`;
export function JoinScreen({ client, canJoin, joinError }: JoinScreenProps) {
  const [name, setName] = useState("");
  const trimmed = name.trim();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmed !== "" && canJoin) {
      client.join(trimmed);
    }
  };
  return (
    <div className="grid flex-1 place-items-center p-8">
      <Card variant="transparent" className="glass-panel w-full max-w-sm">
        <Card.Header>
          <Card.Title>Join the lobby</Card.Title>
          <Card.Description>Pick a name to take a seat</Card.Description>
        </Card.Header>
        <form className="join flex flex-col gap-4" onSubmit={submit}>
          <Card.Content>
            <TextField fullWidth name="name" value={name} onChange={setName} isInvalid={joinError !== null}>
              <Label>Your name</Label>
              <Input autoFocus maxLength={maxNameLength} placeholder={nameRuleText} />
              {joinError === null ? <Description>{nameRuleText}</Description> : <FieldError>{joinError}</FieldError>}
            </TextField>
          </Card.Content>
          <Card.Footer className="flex flex-col items-stretch gap-2">
            <Button type="submit" variant="primary" fullWidth isDisabled={trimmed === "" || !canJoin}>
              Join
            </Button>
            <p className="text-center text-xs text-muted">Server {resolveServerUrl()}</p>
          </Card.Footer>
        </form>
      </Card>
    </div>
  );
}
