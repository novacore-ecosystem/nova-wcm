"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { conversationKeys, useClaimConversationMutation, useCloseConversationMutation, useConversationDetailQuery } from "@/features/support-chat/api/support-chat.queries";
import { useChatOwnershipStore } from "@/shared/stores/chat-ownership.store";
import { onMessageChanged, onMessageReceived } from "@/shared/lib/realtime/chat-hub";
import { supportChatService } from "@/services/support-chat/support-chat.service";
import type { AiModeFormValues } from "@/features/support-chat/support-chat.schema";
import type { AiModeConfig, ConversationMessage } from "@/services/support-chat";

function noAiMode(): AiModeConfig {
  return { state: "disabled", skills: [] };
}

/**
 * Owns everything the right pane needs for whichever conversation is currently opened.
 *
 * Messages are NOT TanStack Query state — Chat Service has no REST list-messages endpoint (see
 * the backend audit), only `ChatHub.RecoverMessages` (capped at 200, live-connection only). So
 * this hook: joins the conversation's SignalR group, calls `RecoverMessages(id, 0)` once to
 * hydrate, then keeps the list in sync purely from the `ReceiveMessage` push (which the backend
 * also sends back to the sender — see `sendMessage`'s doc comment — so the REST send call itself
 * never appends a message, only the event does).
 *
 * "Mine" bubble styling can't reliably compare `senderUserId` to the signed-in user's id: no
 * real `/me` endpoint exists yet, so `getCurrentUser()` returns a fixed dev-adapter stub, not the
 * real authenticated GUID (see `services/auth/getCurrentUser.dev-adapter.ts`). Instead this
 * tracks the ids of messages *this session actually sent* — correct for the current session,
 * honest best-effort for history loaded from elsewhere.
 */
export function useConversationDetailPane(conversationId: string | null) {
  const conversationQuery = useConversationDetailQuery(conversationId);
  const ownedIds = useChatOwnershipStore((state) => state.ownedConversationIds);
  const queryClient = useQueryClient();

  const claimMutation = useClaimConversationMutation();
  const closeMutation = useCloseConversationMutation();

  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [myMessageIds, setMyMessageIds] = useState<Set<string>>(new Set());
  const [isSending, setIsSending] = useState(false);
  const [aiMode, setAiMode] = useState<AiModeConfig>(noAiMode());

  useEffect(() => {
    setMessages([]);
    setMyMessageIds(new Set());
    setAiMode(noAiMode());
    if (!conversationId) return;

    let cancelled = false;
    setIsLoadingMessages(true);
    supportChatService
      .listMessages(conversationId)
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setIsLoadingMessages(false);
      });

        const offReceive = onMessageReceived((message) => {
      if (message.conversationId !== conversationId) return;
      setMessages((current) => (current.some((existing) => existing.id === message.id) ? current : [...current, message]));
    });
    const offChanged = onMessageChanged((message) => {
      if (message.conversationId !== conversationId) return;
      setMessages((current) => current.map((existing) => (existing.id === message.id ? message : existing)));
    });

    return () => {
      cancelled = true;
      offReceive();
      offChanged();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const conversation = conversationQuery.data;
  const isOwnedByMe = !!conversationId && ownedIds.includes(conversationId);
  const canReply = !!conversation && conversation.status !== "closed" && isOwnedByMe;
  const needsClaim = !!conversation && conversation.status !== "closed" && !isOwnedByMe;

  async function sendMessage(content: string) {
    if (!conversationId || !canReply) return;
    setIsSending(true);
    try {
      const sent = await supportChatService.sendMessage(conversationId, content);
      setMyMessageIds((current) => new Set(current).add(sent.id));
      setMessages((current) => (current.some((existing) => existing.id === sent.id) ? current : [...current, sent]));
    } finally {
      setIsSending(false);
    }
  }

  function claimConversation() {
    if (!conversationId) return;
    claimMutation.mutate(conversationId);
  }

  function closeConversation() {
    if (!conversationId) return;
    closeMutation.mutate(conversationId);
  }

  // The chat hub has no typing signal
  function notifyTyping() {}

  function notifyStoppedTyping() {}

  function enableAiMode(values: AiModeFormValues) {
    setAiMode({ state: "holding", skills: values.skills, context: values.context || undefined, enabledAt: new Date().toISOString() });
  }

  function disableAiMode() {
    setAiMode(noAiMode());
  }

  return {
    conversationQuery,
    conversation,
    isOwnedByMe,
    canReply,
    needsClaim,
    messages,
    isLoadingMessages,
    typingCount: 0,
    myMessageIds,
    sendMessage,
    isSending,
    notifyTyping,
    notifyStoppedTyping,
    claimConversation,
    isClaiming: claimMutation.isPending,
    closeConversation,
    isClosing: closeMutation.isPending,
    aiMode,
    enableAiMode,
    disableAiMode,
  };
}
