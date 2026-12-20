"use client";

import { ArrowDown } from "lucide-react";
import { Button, SkeletonList } from "@novacore-ecosystem/frontend-next-shadcn";

import { MessageBubble } from "@/features/support-chat/components/conversation-body/MessageBubble";
import type { ConversationMessage } from "@/services/support-chat";
import { useConversationBody } from "./useConversationBody";

const GROUP_WINDOW_MS = 5 * 60_000;

function shouldShowSender(messages: ConversationMessage[], index: number) {
  const current = messages[index];
  const previous = messages[index - 1];
  if (!previous) return true;
  if (previous.senderType !== current.senderType || previous.senderUserId !== current.senderUserId)
    return true;
  return (
    new Date(current.createdAt).getTime() - new Date(previous.createdAt).getTime() > GROUP_WINDOW_MS
  );
}

export function ConversationBody(props: {
  conversationId: string;
  messages: ConversationMessage[];
  isLoading: boolean;
  myMessageIds: Set<string>;
}) {
  const { messages, isLoading, myMessageIds } = props;
  const { containerRef, hasNewBelow, scrollToBottom } = useConversationBody(props);

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={containerRef} className="h-full overflow-y-auto px-4 py-3">
        {isLoading ? (
          <SkeletonList rows={4} />
        ) : messages.length >= 200 ? (
          <p className="pb-2 text-center text-[11px] text-muted-foreground">
            Showing the most recent 200 messages — earlier history isn&apos;t available yet.
          </p>
        ) : null}
        {!isLoading ? (
          <div className="flex flex-col gap-1.5">
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isMine={myMessageIds.has(message.id)}
                showSender={shouldShowSender(messages, index)}
              />
            ))}
          </div>
        ) : null}
      </div>

      {hasNewBelow ? (
        <Button
          size="sm"
          onClick={scrollToBottom}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 shadow-md"
        >
          <ArrowDown className="mr-1.5 size-3.5" />
          New messages
        </Button>
      ) : null}
    </div>
  );
}
