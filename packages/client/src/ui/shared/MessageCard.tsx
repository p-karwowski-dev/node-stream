import { useEffect } from "react";
import { Card, CloseButton } from "@heroui/react";
import type { Notice } from "../../state/index.js";
export interface MessageCardProps {
  readonly notice: Notice;
  readonly onDismiss: (id: number) => void;
}
const noticeVisibleMs = 5000;
export function MessageCard({ notice, onDismiss }: MessageCardProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(notice.id), noticeVisibleMs);
    return () => window.clearTimeout(timer);
  }, [notice.id, onDismiss]);
  return (
    <Card variant="transparent" className="message-card pointer-events-auto">
      <Card.Content className="flex flex-row items-center justify-between gap-3 py-2">
        <span className="text-sm">{notice.text}</span>
        <CloseButton aria-label="Dismiss" onPress={() => onDismiss(notice.id)} />
      </Card.Content>
    </Card>
  );
}
