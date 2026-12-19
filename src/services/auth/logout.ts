/** Clears the session cookie */
export async function logout(): Promise<void> {
  await fetch("/api/session/logout", { method: "POST" });
}
