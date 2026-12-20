import type { FormDefinition } from "@/services/integrations/forms.types";

/**
 * Mock of the form definition API. The support module of the chat service will
 * store the definitions; every save creates a new version
 */
const STORAGE_KEY = "nova-wcm.mock-forms";

function seed(): FormDefinition[] {
  const now = new Date().toISOString();
  return [
    {
      id: "form-contact",
      name: "Contact us",
      version: 1,
      replyRequired: true,
      updatedAt: now,
      fields: [
        { key: "name", label: "Họ tên", type: "text", required: true },
        { key: "email", label: "Email", type: "email", required: true },
        { key: "message", label: "Nội dung", type: "textarea", required: true },
      ],
    },
    {
      id: "form-feedback",
      name: "Feedback",
      version: 1,
      replyRequired: false,
      updatedAt: now,
      fields: [
        { key: "email", label: "Email", type: "email", required: false },
        { key: "message", label: "Góp ý", type: "textarea", required: true },
      ],
    },
  ];
}

function read(): FormDefinition[] {
  if (typeof window === "undefined") return seed();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FormDefinition[]) : seed();
  } catch {
    return seed();
  }
}

function write(forms: FormDefinition[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
}

export async function listForms(): Promise<FormDefinition[]> {
  return read();
}

export async function saveForm(form: FormDefinition): Promise<FormDefinition> {
  const keys = form.fields.map(f => f.key.trim());
  if (!form.name.trim()) throw new Error("Đặt tên cho form");
  if (form.fields.length === 0) throw new Error("Form cần ít nhất một trường");
  if (keys.some(k => !/^[a-z][a-zA-Z0-9]*$/.test(k)))
    throw new Error("Mã trường chỉ gồm chữ và số, bắt đầu bằng chữ thường");
  if (new Set(keys).size !== keys.length) throw new Error("Mã trường bị trùng");

  const saved: FormDefinition = {
    ...form,
    version: form.version + 1,
    updatedAt: new Date().toISOString(),
  };
  const forms = read();
  const next = forms.some(f => f.id === saved.id)
    ? forms.map(f => (f.id === saved.id ? saved : f))
    : [...forms, saved];
  write(next);
  return saved;
}
