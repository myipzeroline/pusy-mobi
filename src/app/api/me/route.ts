import { memberIdFromToken, sessionEndReason } from "@/server/auth";
import { memberState } from "@/server/member";
import { clearSessionCookie, sessionToken } from "@/server/session";

/**
 * The signed-in member's state for the screens (null for guests). Never cached. A device whose session
 * was ended elsewhere is also told why, once: the dead cookie goes with that answer.
 */
export async function GET() {
  const token = await sessionToken();
  const userId = await memberIdFromToken(token);
  const member = userId ? await memberState(userId) : null;
  const ended = !userId && token ? await sessionEndReason(token) : null;
  if (ended) await clearSessionCookie();
  return Response.json({ member, ended }, { headers: { "cache-control": "no-store" } });
}
