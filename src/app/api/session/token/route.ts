import { cookies } from "next/headers";

import { SESSION_COOKIE } from "@/shared/lib/server/session";

/** Hands the session token to the browser for the realtime socket, which cannot send headers */
export async function GET(): Promise<Response> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return Response.json({ success: false }, { status: 401 });
  return Response.json({ success: true, data: { accessToken: token } }, { headers: { "cache-control": "no-store" } });
}
