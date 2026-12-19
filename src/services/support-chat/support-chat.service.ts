import type { ApiResponse } from "@novacore-ecosystem/frontend-foundation";

import { httpClient, unwrapApiResponse } from "@/shared/lib/api/client";
import { BASE_PATH } from "@/services/support-chat/_base";
import {
  mapConversationDetail,
  mapHandoverInvitation,
  mapMessage,
  mapQueueItem,
  type RawChatMessageDto,
  type RawConversationSummaryDto,
  type RawSupportRecordDto,
  type RawTransferDto,
} from "@/services/support-chat/support-chat.mappers";
import type {
  ConversationDetail,
  ConversationMessage,
  ConversationReasonSuggestion,
  HandoverInvitation,
  QueueConversationItem,
} from "@/services/support-chat/support-chat.types";

/** Page of a list; `nextCursor` is the next page number as text */
export interface CursorPaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

interface RawPage<T> {
  items: T[];
  pageNumber: number;
  hasNextPage: boolean;
}

const SUPPORT = `${BASE_PATH}/admin/support`;

/** Chat service adapter: support workflow under `/admin/support`, messages under `/conversations` */
export const supportChatService = {
  /** Conversations waiting for an agent, paged */
  async getConversationQueue(params: { queueId?: string; cursor?: string | null; limit: number }): Promise<CursorPaginatedResult<QueueConversationItem>> {
    const page = Number(params.cursor ?? 1);
    const response = await httpClient.get<ApiResponse<RawPage<RawConversationSummaryDto>>>(`${SUPPORT}/conversations`, {
      query: { status: "Queued", queueId: params.queueId, page, pageSize: params.limit },
    });
    const result = unwrapApiResponse(response);
    return {
      items: result.items.map(mapQueueItem),
      nextCursor: result.hasNextPage ? String(page + 1) : null,
      hasMore: result.hasNextPage,
    };
  },

  /** Conversations an agent is serving */
  async getAssignedConversations(assigneeId: string): Promise<QueueConversationItem[]> {
    const response = await httpClient.get<ApiResponse<RawPage<RawConversationSummaryDto>>>(`${SUPPORT}/conversations`, {
      query: { status: "Open", assigneeId, page: 1, pageSize: 50 },
    });
    return unwrapApiResponse(response).items.map(mapQueueItem);
  },

  /** Takes a queued conversation for the caller */
  async acceptConversation(conversationId: string): Promise<void> {
    await httpClient.post(`${SUPPORT}/conversations/${conversationId}/accept`);
  },

  /** Ends a conversation */
  async completeConversation(conversationId: string): Promise<void> {
    await httpClient.post(`${SUPPORT}/conversations/${conversationId}/complete`);
  },

  async getConversationDetail(conversationId: string): Promise<ConversationDetail> {
    const response = await httpClient.get<ApiResponse<RawSupportRecordDto>>(`${SUPPORT}/conversations/${conversationId}`);
    return mapConversationDetail(unwrapApiResponse(response));
  },

  /** Newest `limit` messages, or those after a sequence */
  async listMessages(conversationId: string, params: { afterSequence?: number; limit?: number } = {}): Promise<ConversationMessage[]> {
    const response = await httpClient.get<ApiResponse<RawChatMessageDto[]>>(`${BASE_PATH}/conversations/${conversationId}/messages`, {
      query: { afterSequence: params.afterSequence, limit: params.limit ?? 100 },
    });
    return unwrapApiResponse(response).map(mapMessage);
  },

  /** The created message also arrives as a `message.received` push */
  async sendMessage(conversationId: string, content: string): Promise<ConversationMessage> {
    const response = await httpClient.post<ApiResponse<RawChatMessageDto>>(`${BASE_PATH}/conversations/${conversationId}/messages`, {
      clientMessageId: crypto.randomUUID(),
      type: "Text",
      content,
      format: "PlainText",
    });
    return mapMessage(unwrapApiResponse(response));
  },

  /** Pending transfers addressed to the caller */
  async listHandoverInvitations(): Promise<HandoverInvitation[]> {
    const response = await httpClient.get<ApiResponse<RawTransferDto[]>>(`${SUPPORT}/transfers/mine`);
    return unwrapApiResponse(response)
      .filter((transfer) => transfer.status === "Pending")
      .map(mapHandoverInvitation);
  },

  async requestTransfer(conversationId: string, toUserId: string, reason?: string): Promise<void> {
    await httpClient.post(`${SUPPORT}/conversations/${conversationId}/transfers`, { toUserId, reason });
  },

  async acceptHandover(conversationId: string, transferId: string): Promise<void> {
    await httpClient.post(`${SUPPORT}/conversations/${conversationId}/transfers/${transferId}/accept`);
  },

  async rejectHandover(conversationId: string, transferId: string): Promise<void> {
    await httpClient.post(`${SUPPORT}/conversations/${conversationId}/transfers/${transferId}/reject`);
  },

  /** Active reasons customers can pick, text in the requested language */
  async listReasonSuggestions(language: string): Promise<ConversationReasonSuggestion[]> {
    const response = await httpClient.get<ApiResponse<{ id: string; code: string; texts: Record<string, string> }[]>>(`${BASE_PATH}/reason-suggestions/active`);
    return unwrapApiResponse(response).map((item) => ({
      id: item.id,
      code: item.code,
      text: item.texts[language] ?? Object.values(item.texts)[0] ?? item.code,
    }));
  },
};

export type { RawChatMessageDto };
export { mapMessage };
