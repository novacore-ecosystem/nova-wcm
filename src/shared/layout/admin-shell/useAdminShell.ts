"use client";

import { useState } from "react";
import { useCommandPalette } from "@novacore-ecosystem/frontend-next-shadcn";
import { usePathname, useRouter } from "next/navigation";

import { useLogoutMutation } from "@/features/auth";
import { useAppTranslation } from "@/shared/i18n";
import { useSidebarPreferences } from "@/shared/layout/useSidebarPreferences";
import { useVisibleNavigation } from "@/shared/layout/useVisibleNavigation";
import { NO_PERMISSIONS, useSessionStore } from "@/shared/stores/session.store";

export function useAdminShell() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useAppTranslation();
  const user = useSessionStore((state) => state.user);
  const logoutMutation = useLogoutMutation();
  const commandPalette = useCommandPalette();
  const sidebarPreferences = useSidebarPreferences();
  const navigation = useVisibleNavigation();
  const [aboutOpen, setAboutOpen] = useState(false);

  const ownedPermissions = user?.permissions ?? NO_PERMISSIONS;
  const userName = user?.name ?? "";
  const userRole = user?.roles[0]
    ? user.roles[0][0]?.toUpperCase() + user.roles[0].slice(1)
    : undefined;

  const logout = () => logoutMutation.mutate();
  const openProfile = () => router.push("/profile");
  const navigateTo = (href?: string) => {
    if (href) router.push(href);
  };

  return {
    pathname,
    t,
    userName,
    userRole,
    userEmail: user?.email,
    ownedPermissions,
    isLoggingOut: logoutMutation.isPending,
    commandPalette,
    sidebarPreferences,
    navigation,
    aboutOpen,
    setAboutOpen,
    logout,
    openProfile,
    navigateTo,
  };
}
