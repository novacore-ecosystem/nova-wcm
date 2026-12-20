"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import {
  readSiteMode,
  subscribeSiteMode,
} from "@/services/integrations/site-mode";
import { useAppTranslation } from "@/shared/i18n";
import { navigationConfig } from "@/shared/layout/navigation";

type NavItem = NavigationGroup["items"][number];

/** Embedded sites keep their own pages, so the Website group is hidden */
export function useVisibleNavigation() {
  const { t } = useAppTranslation();
  const mode = useSyncExternalStore(subscribeSiteMode, readSiteMode, () => "Hosted");

  return useMemo(
    () => {
      const translateItem = (item: NavItem): NavItem => ({
        ...item,
        label: t(`navItems.${item.id}`, item.label),
      });
      const visible = mode === "Embedded"
        ? navigationConfig.filter(group => group.id !== "website")
        : navigationConfig;

      return visible.map(group => ({
        ...group,
        title: group.title ? t(`navGroups.${group.id}`, group.title) : group.title,
        items: group.items.map(translateItem),
      }));
    },
    [mode, t]);
}
