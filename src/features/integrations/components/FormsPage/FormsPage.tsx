"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Input,
  PageContainer,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAppTranslation } from "@/shared/i18n";
import { listForms, saveForm } from "@/services/integrations/forms.mock";
import type {
  FormDefinition,
  FormField,
  FormFieldType,
} from "@/services/integrations/forms.types";

const TYPES: FormFieldType[] = ["text", "email", "phone", "textarea"];

export function FormsPage() {
  const { t } = useAppTranslation();
  const [forms, setForms] = useState<FormDefinition[]>([]);
  const [draft, setDraft] = useState<FormDefinition | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void listForms().then(list => {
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

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("forms.title", "Biểu mẫu liên hệ")}
          description={t(
            "forms.description",
            "Thiết kế form nhúng vào website. Bài nộp được xử lý trong Nova CS.")}
          actions={
            <Button variant="outline" onClick={addForm}>
              <Plus className="size-4" /> {t("forms.new", "Form mới")}
            </Button>
          }
        />
        <Badge variant="secondary" className="w-fit">
          {t("forms.mock", "Dữ liệu mô phỏng, chưa lưu lên máy chủ")}
        </Badge>

        <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
          <ul className="space-y-1.5">
            {forms.map(f => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => setDraft(f)}
                  className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                    draft?.id === f.id ? "border-primary bg-accent" : "border-border"
                  }`}
                >
                  {f.name} <span className="text-xs text-muted-foreground">v{f.version}</span>
                </button>
              </li>
            ))}
          </ul>

          {draft ? (
            <div className="space-y-4 text-sm">
              <label className="block space-y-1">
                <span className="font-medium">{t("forms.name", "Tên form")}</span>
                <Input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.replyRequired}
                  onChange={e => setDraft({ ...draft, replyRequired: e.target.checked })}
                />
                {t("forms.replyRequired", "Cần phản hồi khách (bỏ chọn nếu chỉ để ghi nhận)")}
              </label>

              <div className="space-y-2">
                <p className="font-medium">{t("forms.fields", "Các trường")}</p>
                {draft.fields.map((f, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2">
                    <Input
                      aria-label="key"
                      className="w-32"
                      value={f.key}
                      onChange={e => patchField(i, { key: e.target.value })}
                    />
                    <Input
                      aria-label="label"
                      className="w-48"
                      placeholder={t("forms.label", "Nhãn hiển thị")}
                      value={f.label}
                      onChange={e => patchField(i, { label: e.target.value })}
                    />
                    <select
                      aria-label="type"
                      className="h-9 rounded-md border border-input bg-background px-2"
                      value={f.type}
                      onChange={e => patchField(i, { type: e.target.value as FormFieldType })}
                    >
                      {TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={f.required}
                        onChange={e => patchField(i, { required: e.target.checked })}
                      />
                      {t("forms.required", "Bắt buộc")}
                    </label>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="remove"
                      onClick={() =>
                        setDraft({ ...draft, fields: draft.fields.filter((_, j) => j !== i) })}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addField}>
                  <Plus className="size-4" /> {t("forms.addField", "Thêm trường")}
                </Button>
              </div>

              {error ? <p className="text-destructive">{error}</p> : null}
              {message ? <p className="text-muted-foreground">{message}</p> : null}
              <Button onClick={submit}>{t("common.save", "Lưu thay đổi")}</Button>

              {draft.version > 0 ? (
                <div className="space-y-1">
                  <p className="font-medium">{t("forms.snippet", "Mã nhúng")}</p>
                  <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs">{snippet}</pre>
                  <p className="text-xs text-muted-foreground">
                    {t(
                      "forms.originsHint",
                      "Website được phép nhúng quản lý trong Nova Account, mục Developer.")}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </PageContainer>
  );
}
