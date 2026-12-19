import type {
  ConversationDetail,
  ConversationMessage,
  ConversationPriority,
  ConversationStatus,
  ConversationType,
  HandoverInvitation,
  MessageAttachment,
  MessageFormat,
  MessageSenderType,
  MessageType,
  QueueConversationItem,
} from "@/services/support-chat/support-chat.types";

/** The service writes enums as their names ("Open"); a numeric value is tolerated and falls back */
function lowerFirst<T extends string>(raw: string | number | null | undefined, fallback: T): T {
  if (typeof raw !== "string" || raw.length === 0) return fallback;
  return (raw[0].toLowerCase() + raw.slice(1)) as T;
}

export interface RawAttachmentDto {
  id: string;
  type: string;
  fileName: string;
  contentType: string;
  size: number;
  url: string;
  width?: number | null;
  height?: number | null;
}

export interface RawChatMessageDto {
  id: string;
  conversationId: string;
  sequence: number;
  senderId?: string | null;
  senderType: string;
  type: string;
  content: string;
  format: string;
  status?: string;
  createdAt: string;
  attachments?: RawAttachmentDto[];
}

function mapAttachment(raw: RawAttachmentDto): MessageAttachment {
  return {
    id: raw.id,
    type: lowerFirst(raw.type, "file"),
    fileName: raw.fileName,
    contentType: raw.contentType,
    size: raw.size,
    url: raw.url,
    width: raw.width ?? undefined,
    height: raw.height ?? undefined,
  };
}

export function mapMessage(raw: RawChatMessageDto): ConversationMessage {
  return {
    id: raw.id,
    conversationId: raw.conversationId,
    senderUserId: raw.senderId ?? undefined,
    senderType: lowerFirst<MessageSenderType>(raw.senderType, "user"),
    sequence: raw.sequence,
    type: lowerFirst<MessageType>(raw.type, "text"),
    content: raw.content,
    format: lowerFirst<MessageFormat>(raw.format, "plainText"),
    createdAt: raw.createdAt,
    isRecalled: raw.status === "Recalled",
    attachments: (raw.attachments ?? []).map(mapAttachment),
  };
}

export interface RawConversationSummaryDto {
  id: string;
  type: string;
  status: string;
  title: string;
  queueId?: string | null;
  assigneeId?: string | null;
  priority: string;
  reason: string;
  lastActivityAt: string;
}

export function mapQueueItem(raw: RawConversationSummaryDto): QueueConversationItem {
  return {
    conversationId: raw.id,
    queueId: raw.queueId ?? "",
    enqueuedAt: raw.lastActivityAt,
    title: raw.title || undefined,
    reason: raw.reason || undefined,
    type: lowerFirst<ConversationType>(raw.type, "support"),
    priority: lowerFirst<ConversationPriority>(raw.priority, "normal"),
  };
}

export interface RawConversationDto {
  id: string;
  type: string;
  status: string;
  title: string;
  description: string;
  avatarUrl: string;
  assigneeId?: string | null;
  priority: string;
  reason: string;
  lastMessageSequence: number;
  lastActivityAt: string;
  createdAt: string;
  closedAt?: string | null;
}

export interface RawSupportRecordDto {
  conversation: RawConversationDto;
  tagIds: string[];
}

export function mapConversationDetail(record: RawSupportRecordDto): ConversationDetail {
  const raw = record.conversation;
  return {
    id: raw.id,
    type: lowerFirst<ConversationType>(raw.type, "support"),
    status: lowerFirst<ConversationStatus>(raw.status, "queued"),
    title: raw.title || undefined,
    description: raw.description || undefined,
    avatar: raw.avatarUrl || undefined,
    reason: raw.reason || undefined,
    priority: lowerFirst<ConversationPriority>(raw.priority, "normal"),
    closedAt: raw.closedAt ?? undefined,
    lastActivityAt: raw.lastActivityAt,
    lastMessageSequence: raw.lastMessageSequence,
    createdAt: raw.createdAt,
    assignedUserId: raw.assigneeId ?? undefined,
  };
}

export interface RawTransferDto {
  id: string;
  conversationId: string;
  fromUserId: string;
  status: string;
  reason: string;
  requestedAt: string;
}

export function mapHandoverInvitation(raw: RawTransferDto): HandoverInvitation {
  return {
    transferRequestId: raw.id,
    conversationId: raw.conversationId,
    fromUserId: raw.fromUserId,
    reason: raw.reason || undefined,
    requestedAt: raw.requestedAt,
  };
}
