"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Badge,
  Input,
  PageContainer,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAppTranslation } from "@/shared/i18n";
import {
  readSiteMode,
  subscribeSiteMode,
  writeSiteMode,
  type SiteMode,
} from "@/services/integrations/site-mode";

type WidgetKind = "articles" | "products";

export function EmbedPage() {
  const { t } = useAppTranslation();
  const mode = useSyncExternalStore(subscribeSiteMode, readSiteMode, () => "Hosted");
  const [kind, setKind] = useState<WidgetKind>("articles");
  const [category, setCategory] = useState("");
  const [count, setCount] = useState("6");

  const attributes = [
    `data-nova-widget="${kind}"`,
    category.trim() ? `data-category="${category.trim()}"` : "",
    `data-count="${Number(count) || 6}"`,
  ].filter(Boolean).join(" ");
  const snippet = `<div ${attributes}></div>\n<script src="https://cdn.novacore.example/widgets.js" async></script>`;

  const modes: { value: SiteMode; label: string; hint: string }[] = [
    {
      value: "Hosted",
      label: t("embed.hosted", "Website do Nova WCM dựng"),
      hint: t("embed.hostedHint", "Quản lý trang, điều hướng và SEO ngay tại đây."),
    },
    {
      value: "Embedded",
      label: t("embed.embedded", "Website riêng, nhúng nội dung"),
      hint: t(
        "embed.embeddedHint",
        "Giữ website hiện có và nhúng bài viết, sản phẩm, form. Mục Website sẽ được ẩn."),
    },
  ];

  return (
    <PageContainer>
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("embed.title", "Nhúng vào website")}
          description={t("embed.description", "Chọn cách bạn dùng Nova WCM với website.")}
        />
        <Badge variant="secondary" className="w-fit">
          {t("forms.mock", "Dữ liệu mô phỏng, chưa lưu lên máy chủ")}
        </Badge>

        <section className="space-y-2 text-sm">
          <h2 className="font-semibold">{t("embed.mode", "Chế độ website")}</h2>
          {modes.map(m => (
            <label key={m.value} className="flex items-start gap-2">
              <input
                type="radio"
                name="site-mode"
                className="mt-1"
                checked={mode === m.value}
                onChange={() => writeSiteMode(m.value)}
              />
              <span>
                <span className="block font-medium">{m.label}</span>
                <span className="block text-muted-foreground">{m.hint}</span>
              </span>
            </label>
          ))}
        </section>

        <section className="space-y-3 text-sm">
          <h2 className="font-semibold">{t("embed.widget", "Widget nội dung")}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="widget"
              className="h-9 rounded-md border border-input bg-background px-2"
              value={kind}
              onChange={e => setKind(e.target.value as WidgetKind)}
            >
              <option value="articles">{t("embed.articles", "Bài viết")}</option>
              <option value="products">{t("embed.products", "Sản phẩm")}</option>
            </select>
            <Input
              aria-label="category"
              className="w-48"
              placeholder={t("embed.category", "Mã danh mục (tuỳ chọn)")}
              value={category}
              onChange={e => setCategory(e.target.value)}
            />
            <Input
              aria-label="count"
              className="w-20"
              value={count}
              onChange={e => setCount(e.target.value)}
            />
          </div>
          <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs">{snippet}</pre>
          <p className="text-xs text-muted-foreground">
            {t(
              "forms.originsHint",
              "Website được phép nhúng quản lý trong Nova Account, mục Developer.")}
          </p>
        </section>
      </div>
    </PageContainer>
  );
}
