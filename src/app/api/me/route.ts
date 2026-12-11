import { memberState } from "@/server/member";
import { currentMemberId } from "@/server/session";

/** The signed-in member's state for the screens (null for guests). Never cached. */
export async function GET() {
  const userId = await currentMemberId();
  const member = userId ? await memberState(userId) : null;
  return Response.json({ member }, { headers: { "cache-control": "no-store" } });
}
