"use client";

import { useSyncExternalStore } from "react";

import {
  readSiteMode,
  subscribeSiteMode,
} from "@/services/integrations/site-mode";
import { navigationConfig } from "@/shared/layout/navigation";

/** Embedded sites keep their own pages, so the Website group is hidden */
export function useVisibleNavigation() {
  const mode = useSyncExternalStore(subscribeSiteMode, readSiteMode, () => "Hosted");

  return mode === "Embedded"
    ? navigationConfig.filter(group => group.id !== "website")
    : navigationConfig;
}
