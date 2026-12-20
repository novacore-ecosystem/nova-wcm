"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { Button, Input, Textarea } from "@novacore-ecosystem/frontend-next-shadcn";
import { useGuestChatWidget } from "./useGuestChatWidget";

export function GuestChatWidget() {
  const {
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
  } = useGuestChatWidget();

  if (checkingRecovery) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {state === "creating" ? (
        <div className="w-72 rounded-lg border border-border bg-card p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">Start a chat</p>
            <Button
              variant="ghost"
              size="icon"
              className="size-6"
              onClick={() => setState("closed")}
            >
              <X className="size-3.5" />
            </Button>
          </div>
          <div className="grid gap-2">
            <Input
              placeholder="Your name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Textarea
              placeholder="What do you need help with? (optional)"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <Button size="sm" loading={isCreating} onClick={submitCreateForm}>
              Start chatting
            </Button>
          </div>
        </div>
      ) : null}

      {state === "chatting" && session ? (
        <div className="flex w-72 items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-lg">
          <Input
            ref={inputRef}
            placeholder="Type a message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void sendMessage();
            }}
            disabled={isSending}
          />
          <Button
            size="icon"
            className="shrink-0"
            disabled={isSending || !draft.trim()}
            onClick={() => void sendMessage()}
            aria-label="Send"
          >
            <Send className="size-4" />
          </Button>
        </div>
      ) : null}
      {state === "chatting" && error ? (
        <p className="max-w-72 text-right text-xs text-destructive">{error}</p>
      ) : null}
      {state === "chatting" && justSent ? (
        <p className="text-xs text-muted-foreground">Sent ✓</p>
      ) : null}

      <Button
        size="icon"
        className="size-12 rounded-full shadow-lg"
        onClick={() =>
          setState((current) =>
            current === "closed" ? (session ? "chatting" : "creating") : "closed",
          )
        }
        aria-label="Chat with us"
      >
        <MessageCircle className="size-5" />
      </Button>
    </div>
  );
}
