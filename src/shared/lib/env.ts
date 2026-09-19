/** Local gateway origin, used only when the server-only `API_BASE_URL` is unset outside production. */
const DEV_GATEWAY_ORIGIN = "http://localhost:5000";

/**
 * Backend gateway origin (no path) from the server-only `API_BASE_URL`, read at call time so it
 * follows the runtime environment. Server code only — the browser reaches the backend through the
 * `/api/*` proxy and never sees this value. Empty when unconfigured in production.
 */
export function serverApiOrigin(): string {
  const configured = process.env.API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return process.env.NODE_ENV === "production" ? "" : DEV_GATEWAY_ORIGIN;
}

/**
 * SignalR hubs are WebSocket endpoints, which a Next.js server cannot proxy, so the browser connects
 * to the gateway directly — the one place a backend origin is browser-visible. Set the
 * `NEXT_PUBLIC_*_HUB_URL` per environment (inlined at build time); the fallback only serves local dev.
 */
function hubUrl(configured: string | undefined, path: string): string {
  if (configured) return configured;
  return process.env.NODE_ENV === "production" ? "" : `${DEV_GATEWAY_ORIGIN}${path}`;
}

export const env = {
  /** Browser: the same-origin `/api` proxy. Server: the gateway directly (server-to-server, no self-hop). */
  apiBaseUrl: typeof window === "undefined" ? `${serverApiOrigin()}/api` : "/api",
  /**
   * nova-wcm's TenantClient public key (X-Tenant-Client-Key header). Deployment config, not a
   * per-user secret — see .env.example and docs/plan.md's auth note.
   */
  tenantClientKey: process.env.NEXT_PUBLIC_TENANT_CLIENT_KEY ?? "",
  /**
   * This App's stable Code (sent as the `X-App-Key` login/register/refresh-token header —
   * see Auth's `LoginHandler.ResolveAppAsync`). **Required** for any non-Root account (every
   * nova-wcm user): `ResolveAppAsync` throws when the header is missing/blank unless the
   * authenticating account is the singleton Root, which nova-wcm never logs in as. NOT the
   * App's Guid `Id` — the App's `Code` string, resolved via `IAppCollectionCache.GetByCodeAsync`.
   */
  appCode: process.env.NEXT_PUBLIC_APP_CODE ?? "",
  /**
   * `ChatHub`'s SignalR endpoint. The YARP gateway forwards hub routes at their untouched path
   * (no `/api` prefix — stripping would 404 the negotiate/connect handshake, see the gateway's
   * own `IsSignalRHub` transform), so this is the gateway's bare origin plus the Chat service's
   * hub route (`ChatHub.Path` in Chat.Infrastructure).
   */
  chatHubUrl: hubUrl(process.env.NEXT_PUBLIC_CHAT_HUB_URL, "/hubs/chat"),
  /**
   * `GlobalHub`'s SignalR endpoint (Notification service). Goes through the gateway's own
   * `/ws/v1/notification/` route rather than the bare origin: the gateway only skips its
   * path-stripping transform when a route's *configured* Path contains the literal `/hubs`
   * segment (see YarpApiGateway's `IsSignalRHub`/`BuildRoutes`), and the `NotificationHub`
   * route's Path has none, so YARP strips that prefix and forwards the remainder untouched.
   */
  notificationHubUrl: hubUrl(process.env.NEXT_PUBLIC_NOTIFICATION_HUB_URL, "/ws/v1/notification/hubs/global"),
} as const;
