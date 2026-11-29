import type { Notice } from "../../state/index.js";
import { MessageCard } from "./MessageCard.js";
export interface MessageStackProps {
  readonly notices: readonly Notice[];
  readonly onDismiss: (id: number) => void;
}
export function MessageStack({ notices, onDismiss }: MessageStackProps) {
  return (
    <div
      className="pointer-events-none fixed left-1/2 top-4 z-40 flex w-[28rem] -translate-x-1/2 flex-col gap-2"
      role="status"
    >
      {notices.map((notice) => (
        <MessageCard key={notice.id} notice={notice} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
