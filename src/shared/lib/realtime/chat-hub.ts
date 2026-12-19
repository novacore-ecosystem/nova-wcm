import * as signalR from "@microsoft/signalr";

import { env } from "@/shared/lib/env";
import { mapMessage, type RawChatMessageDto } from "@/services/support-chat/support-chat.mappers";
import type { ConversationMessage } from "@/services/support-chat/support-chat.types";

/**
 * One connection to the chat hub for the whole app. The hub is push-only: the server places the
 * connection in the caller's own group (and the staff group for support agents), so there is
 * nothing to join and no history to recover over the socket. The token is read from a same-origin
 * route because the browser cannot set headers on a WebSocket
 */
let connection: signalR.HubConnection | null = null;
let startPromise: Promise<void> | null = null;

async function readAccessToken(): Promise<string> {
  const response = await fetch("/api/session/token", { cache: "no-store" });
  if (!response.ok) return "";
  const body = (await response.json()) as { data?: { accessToken?: string } };
  return body.data?.accessToken ?? "";
}

function getConnection(): signalR.HubConnection {
  connection ??= new signalR.HubConnectionBuilder().withUrl(env.chatHubUrl, { accessTokenFactory: readAccessToken }).withAutomaticReconnect().build();
  return connection;
}

export async function ensureChatHubStarted(): Promise<signalR.HubConnection> {
  const conn = getConnection();
  if (conn.state === signalR.HubConnectionState.Connected) return conn;
  startPromise ??= conn.start().finally(() => {
    startPromise = null;
  });
  await startPromise;
  return conn;
}

export async function stopChatHub(): Promise<void> {
  if (startPromise) await startPromise.catch(() => undefined);
  if (connection && connection.state !== signalR.HubConnectionState.Disconnected) await connection.stop();
}

/** Push names of the chat service */
export const ChatEvent = {
  messageReceived: "message.received",
  messageChanged: "message.changed",
  messageHidden: "message.hidden",
  conversationChanged: "conversation.changed",
  transferChanged: "transfer.changed",
  queueChanged: "queue.changed",
} as const;

/** Runs the handler on every push of an event, returns the unsubscribe */
export function onChatEvent(event: string, handler: (payload: unknown) => void): () => void {
  const conn = getConnection();
  conn.on(event, handler);
  return () => conn.off(event, handler);
}

/** Pushes of new messages, already mapped */
export function onMessageReceived(handler: (message: ConversationMessage) => void): () => void {
  return onChatEvent(ChatEvent.messageReceived, (payload) => handler(mapMessage(payload as RawChatMessageDto)));
}

/** Pushes that change a message in place (edit, recall) */
export function onMessageChanged(handler: (message: ConversationMessage) => void): () => void {
  return onChatEvent(ChatEvent.messageChanged, (payload) => handler(mapMessage(payload as RawChatMessageDto)));
}
