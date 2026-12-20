"use client";

import { useRef } from "react";
import {
  useForm,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type UseFormProps,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodType, z } from "zod";

import { useAppTranslation } from "@/shared/i18n/useAppTranslation";
import { translateValidation } from "@/shared/i18n/validation";

type Translate = ReturnType<typeof useAppTranslation>["t"];

function translateErrors(errors: unknown, t: Translate): void {
  if (!errors || typeof errors !== "object") return;

  const node = errors as Record<string, unknown>;
  if (typeof node.message === "string") {
    node.message = translateValidation(node.message, t);
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === "object" && value !== node.ref) {
      translateErrors(value, t);
    }
  }
}

/** The one place business code touches react-hook-form/zod; schema messages are localized here. */
export function useAppForm<TSchema extends ZodType<FieldValues>>(
  schema: TSchema,
  options?: Omit<UseFormProps<z.infer<TSchema>>, "resolver">,
) {
  const { t } = useAppTranslation();
  const translateRef = useRef(t);
  translateRef.current = t;

  const base = zodResolver(schema as never) as unknown as Resolver<z.infer<TSchema>>;
  const resolver: Resolver<z.infer<TSchema>> = async (values, context, config) => {
    const result = await base(values, context, config);
    translateErrors(result.errors as FieldErrors, translateRef.current);
    return result;
  };

  return useForm<z.infer<TSchema>>({ ...options, resolver });
}
