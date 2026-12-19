import { cookies } from "next/headers";

/** Hands the session token to the browser for the realtime socket, which cannot send headers */
export async function GET(): Promise<Response> {
  const token = (await cookies()).get("AccessToken")?.value;
  if (!token) return Response.json({ success: false }, { status: 401 });
  return Response.json({ success: true, data: { accessToken: token } }, { headers: { "cache-control": "no-store" } });
}
