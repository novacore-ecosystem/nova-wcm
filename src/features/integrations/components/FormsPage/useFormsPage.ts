"use client";

import { useEffect, useState } from "react";

import { useAppTranslation } from "@/shared/i18n";
import { listForms, saveForm } from "@/services/integrations/forms.mock";
import type { FormDefinition, FormField } from "@/services/integrations/forms.types";

export function useFormsPage() {
  const { t } = useAppTranslation();
  const [forms, setForms] = useState<FormDefinition[]>([]);
  const [draft, setDraft] = useState<FormDefinition | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void listForms().then((list) => {
      setForms(list);
      setDraft(list[0] ?? null);
    });
  }, []);

  const patchField = (index: number, patch: Partial<FormField>) => {
    if (!draft) return;

    const fields = draft.fields.map((f, i) => (i === index ? { ...f, ...patch } : f));
    setDraft({ ...draft, fields });
  };

  const addField = () => {
    if (!draft) return;

    const key = `field${draft.fields.length + 1}`;
    setDraft({
      ...draft,
      fields: [...draft.fields, { key, label: "", type: "text", required: false }],
    });
  };

  const addForm = () => {
    setDraft({
      id: `form-${Date.now().toString(36)}`,
      name: "",
      version: 0,
      replyRequired: true,
      updatedAt: "",
      fields: [{ key: "email", label: "Email", type: "email", required: true }],
    });
  };

  const submit = async () => {
    if (!draft) return;

    setError("");
    setMessage("");
    try {
      const saved = await saveForm(draft);
      const list = await listForms();
      setForms(list);
      setDraft(saved);
      setMessage(t("forms.saved", `Đã lưu, phiên bản ${saved.version}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được");
    }
  };

  const snippet = draft
    ? `<div data-nova-form="${draft.id}" data-version="${draft.version}"></div>\n<script src="https://cdn.novacore.example/forms.js" async></script>`
    : "";

  return {
    t,
    forms,
    draft,
    setDraft,
    error,
    message,
    patchField,
    addField,
    addForm,
    submit,
    snippet,
  };
}
