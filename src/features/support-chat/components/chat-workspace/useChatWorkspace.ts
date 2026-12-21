"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { conversationKeys } from "@/features/support-chat/api/support-chat.queries";
import { ChatEvent, ensureChatHubStarted, onChatEvent, stopChatHub } from "@/shared/lib/realtime/chat-hub";
import type { ConversationListTab } from "@/services/support-chat";

/**
 * Owns the cross-cutting UI state both panes need to coordinate on, plus the one `ChatHub`
 * connection's lifecycle — scoped to this workspace (started on mount, stopped on unmount) since
 * it's the only route in the app that needs a realtime connection.
 */
export function useChatWorkspace() {
  const [activeTab, setActiveTab] = useState<ConversationListTab>("unassigned");
  const [searchQuery, setSearchQuery] = useState("");
  const [openedConversationId, setOpenedConversationId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  useEffect(() => {
    const refresh = () => void queryClient.invalidateQueries({ queryKey: conversationKeys.all });
    const offQueue = onChatEvent(ChatEvent.queueChanged, refresh);
    const offTransfer = onChatEvent(ChatEvent.transferChanged, refresh);
    const offConversation = onChatEvent(ChatEvent.conversationChanged, refresh);
    void ensureChatHubStarted();
    return () => {
      offQueue();
      offTransfer();
      offConversation();
      void stopChatHub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openConversation(id: string) {
    setOpenedConversationId(id);
  }

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    openedConversationId,
    openConversation,
  };
}
