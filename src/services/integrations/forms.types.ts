export type FormFieldType = "text" | "email" | "phone" | "textarea";

export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  required: boolean;
}

export interface FormDefinition {
  id: string;
  name: string;
  version: number;
  replyRequired: boolean;
  fields: FormField[];
  updatedAt: string;
}
