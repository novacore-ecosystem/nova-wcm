"use client";

import { AlertTriangle, Check, Sparkles, X } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@novacore-ecosystem/frontend-next-shadcn";

import type { AiWritingAssistantState } from "@/features/article/ai/useAiWritingAssistant";
import { renderMarkdownLite } from "@/features/article/lib/renderMarkdownLite";
import { useAppTranslation } from "@/shared/i18n";

const ACTION_LABELS: Record<string, string> = {
  improve: "editor.actionImprove",
  rewrite: "editor.actionRewrite",
  expand: "editor.actionExpand",
  shorten: "editor.actionShorten",
  changeTone: "editor.actionChangeTone",
  correctGrammar: "editor.actionCorrectGrammar",
  generateIntro: "editor.actionGenerateIntro",
  generateConclusion: "editor.actionGenerateConclusion",
  generateTitle: "editor.actionGenerateTitle",
  generateOutline: "editor.actionGenerateOutline",
  translate: "editor.actionTranslate",
  summarize: "editor.actionSummarize",
};

/**
 * Renders every non-idle state of `useAiWritingAssistant`. Nothing here ever mutates the
 * article's content directly — "Use this suggestion" is the one path that does, and it goes
 * through the caller's `onAccept`, which the hook wires to its own accept handler.
 */
export function AiSuggestionPanel({
  state,
  onAccept,
  onDismiss,
}: {
  state: AiWritingAssistantState;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  const { t } = useAppTranslation();
  const label = (action: string) =>
    ACTION_LABELS[action] ? t(ACTION_LABELS[action], action) : action;

  if (state.status === "idle") return null;

  if (state.status === "notConfigured") {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-start gap-3 pt-6">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="flex-1 text-sm">
            <p className="font-medium">
              {t("editor.notAvailable", "{{action}} isn't available yet", { action: label(state.action) })}
            </p>
            <p className="mt-1 text-muted-foreground">
              {t("editor.notAvailableNote", "This workspace is wired up for AI writing actions, but no AI Service is connected for this tenant yet. Once one is, this button will produce a suggestion here — never overwrite your draft directly.")}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onDismiss} aria-label={t("editor.dismiss", "Dismiss")}>
            <X className="size-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (state.status === "loading") {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 pt-6 text-sm text-muted-foreground">
          <Sparkles className="size-4 animate-pulse" />
          {t("editor.generating", "Generating {{action}} suggestion…", { action: label(state.action).toLowerCase() })}
        </CardContent>
      </Card>
    );
  }

  if (state.status === "error") {
    return (
      <Card className="border-destructive/50">
        <CardContent className="flex items-start gap-3 pt-6">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div className="flex-1 text-sm">
            <p className="font-medium text-destructive">{t("editor.wentWrong", "Something went wrong")}</p>
            <p className="mt-1 text-muted-foreground">{state.message}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onDismiss} aria-label={t("editor.dismiss", "Dismiss")}>
            <X className="size-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Sparkles className="size-4 text-primary" />
          {t("editor.suggestion", "{{action}} suggestion", { action: label(state.action) })}
        </CardTitle>
        <Badge variant="outline">{t("editor.preview", "Preview — not applied yet")}</Badge>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("editor.original", "Original")}</p>
          <div className="max-h-64 overflow-y-auto rounded-md border border-border bg-muted/30 p-3">{renderMarkdownLite(state.original)}</div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary">{t("editor.aiSuggested", "AI suggested")}</p>
          <div className="max-h-64 overflow-y-auto rounded-md border border-primary/40 bg-primary/5 p-3">{renderMarkdownLite(state.suggestion)}</div>
        </div>
      </CardContent>
      <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-3">
        <Button variant="outline" size="sm" onClick={onDismiss}>
          <X className="mr-1.5 size-3.5" />
          {t("editor.reject", "Reject")}
        </Button>
        <Button size="sm" onClick={onAccept}>
          <Check className="mr-1.5 size-3.5" />
          Use this suggestion
        </Button>
      </div>
    </Card>
  );
}
