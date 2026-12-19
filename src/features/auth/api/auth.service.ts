import type { InitialAuthState } from "@/features/auth/initial-auth-state";
import { getCurrentUser, login, logout } from "@/services/auth";
import type { LoginFormValues } from "@/features/auth/auth.schema";

export const authService = {
  async login(values: LoginFormValues, tenantClientKey?: string) {
    await login({ identifier: values.email, password: values.password }, { tenantClientKey });
    return await getCurrentUser();
  },
  async logout() {
    await logout();
  },
  /** Resolves the current session, or null when there is none; never throws */
  async bootstrapSession(initialAuthState: InitialAuthState) {
    if (!initialAuthState.hasSession) return null;

    try {
      return await getCurrentUser();
    } catch {
      return null;
    }
  },
};
