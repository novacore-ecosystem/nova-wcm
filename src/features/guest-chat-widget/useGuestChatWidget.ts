"use client";

import { useEffect, useRef, useState } from "react";

import { env } from "@/shared/lib/env";

export function useGuestChatWidget() {
  const [state, setState] = useState<WidgetState>("closed");
  const [session, setSession] = useState<StoredGuestSession | null>(null);
  const [checkingRecovery, setCheckingRecovery] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // On mount: recover a stored guest session via GET /conversations/{id}/status (the backend's
  // actual recovery mechanism, see the audit) — never invent a separate client-side protocol.
  useEffect(() => {
    const stored = readStoredSession();
    if (!stored) {
      setCheckingRecovery(false);
      return;
    }
    guestFetch<{ status: number }>(`/conversations/${stored.conversationId}/status`, {
      method: "GET",
      token: stored.accessToken,
    })
      .then((status) => {
        const CLOSED = 4;
        if (status.status === CLOSED) {
          persistSession(null);
          setSession(null);
        } else {
          setSession(stored);
        }
      })
      .catch(() => {
        persistSession(null);
        setSession(null);
      })
      .finally(() => setCheckingRecovery(false));
  }, []);

  useEffect(() => {
    if (state === "chatting") inputRef.current?.focus();
  }, [state]);

  async function submitCreateForm() {
    if (!displayName.trim() || !phone.trim()) {
      setError("Name and phone are required.");
      return;
    }
    setIsCreating(true);
    setError(null);
    try {
      const response = await guestFetch<{
        contactId: string;
        conversationId: string;
        accessToken: string;
      }>("/guests/conversations", {
        method: "POST",
        body: {
          displayName: displayName.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          reason: reason.trim() || undefined,
        },
      });
      const next: StoredGuestSession = {
        conversationId: response.conversationId,
        accessToken: response.accessToken,
      };
      persistSession(next);
      setSession(next);
      setState("chatting");
    } catch {
      setError(
        "Couldn't start a conversation. Is the Chat Service running and its DEFAULT queue seeded?",
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function sendMessage() {
    const content = draft.trim();
    if (!content || !session) return;
    setIsSending(true);
    setError(null);
    try {
      await guestFetch(`/conversations/${session.conversationId}/messages`, {
        method: "POST",
        token: session.accessToken,
        body: { clientMessageId: crypto.randomUUID(), type: 1, content, format: 1 },
      });
      setDraft("");
      setJustSent(true);
      setTimeout(() => setJustSent(false), 1500);
    } catch {
      setError("Message failed to send — your session may have expired.");
    } finally {
      setIsSending(false);
    }
  }

  return {
    checkingRecovery,
    state,
    setState,
    session,
    error,
    displayName,
    setDisplayName,
    email,
    setEmail,
    phone,
    setPhone,
    reason,
    setReason,
    isCreating,
    draft,
    setDraft,
    isSending,
    justSent,
    inputRef,
    submitCreateForm,
    sendMessage,
  };
}

const STORAGE_KEY = "nova-wcm.guest-chat";

const CHAT_BASE = `${env.apiBaseUrl}/chat`;

interface StoredGuestSession {
  conversationId: string;
  accessToken: string;
}

function readStoredSession(): StoredGuestSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredGuestSession) : null;
  } catch {
    return null;
  }
}

function persistSession(session: StoredGuestSession | null) {
  if (typeof window === "undefined") return;
  if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(STORAGE_KEY);
}

async function guestFetch<T>(
  path: string,
  options: { method: "GET" | "POST"; token?: string; body?: unknown },
): Promise<T> {
  const response = await fetch(`${CHAT_BASE}${path}`, {
    method: options.method,
    credentials: "omit",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) throw new Error(`Chat Service request failed (${response.status})`);
  const envelope = (await response.json()) as { success: boolean; message: string; data: T };
  if (!envelope.success) throw new Error(envelope.message || "Chat Service request failed");
  return envelope.data;
}

type WidgetState = "closed" | "creating" | "chatting";
