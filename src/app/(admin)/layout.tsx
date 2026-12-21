import { cookies } from "next/headers";
import { SESSION_COOKIE, isTokenLive } from "@/shared/lib/server/session";

import { RequireAuth } from "@/features/auth";
import { AdminShell } from "@/shared/layout/admin-shell";

/** See `RootLayout`'s doc comment — same cookie read, scoped here so `RequireAuth`'s session-bootstrap gating works even if this layout is ever reached without the root layout's value in scope. */
export default async function AdminRouteLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const initialAuthState = { hasSession: isTokenLive(cookieStore.get(SESSION_COOKIE)?.value) };

  return (
    <RequireAuth initialAuthState={initialAuthState}>
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
