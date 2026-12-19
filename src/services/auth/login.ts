import { endpoint, HttpMethods } from "@novacore-ecosystem/frontend-foundation";

import { httpClient } from "@/shared/lib/api/client";
import { env } from "@/shared/lib/env";

export interface LoginRequestDto {
  identifier: string;
  password: string;
}

const LoginEndpoint = endpoint<LoginRequestDto>({ method: HttpMethods.Post, path: "/session/login" });

/**
 * Signs in through the app's own session route, which keeps the token in an httpOnly cookie.
 * The tenant key is overridable for the tenant picker, the app key is always sent
 */
export async function login(request: LoginRequestDto, options?: { tenantClientKey?: string }): Promise<void> {
  await httpClient.execute(LoginEndpoint, request, {
    headers: {
      "X-Tenant-Client-Key": options?.tenantClientKey ?? env.tenantClientKey,
      "X-App-Key": env.appCode,
    },
  });
}
