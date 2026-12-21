"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ConversationMessage } from "@/services/support-chat";

export function useConversationBody({
  conversationId,
  messages,
}: {
  conversationId: string;
  messages: ConversationMessage[];
  isLoading: boolean;
  myMessageIds: Set<string>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prevMessageCountRef = useRef(0);
  const isFirstLoadRef = useRef(true);
  const [hasNewBelow, setHasNewBelow] = useState(false);

  useEffect(() => {
    isFirstLoadRef.current = true;
    prevMessageCountRef.current = 0;
    setHasNewBelow(false);
  }, [conversationId]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (isFirstLoadRef.current && messages.length > 0) {
      container.scrollTop = container.scrollHeight;
      isFirstLoadRef.current = false;
    } else if (messages.length > prevMessageCountRef.current) {
      const distanceFromBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight;
      if (distanceFromBottom < NEAR_BOTTOM_PX) container.scrollTop = container.scrollHeight;
      else setHasNewBelow(true);
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length]);

  function scrollToBottom() {
    const container = containerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    setHasNewBelow(false);
  }

  return {
    containerRef,
    hasNewBelow,
    scrollToBottom,
  };
}

const NEAR_BOTTOM_PX = 150;
