import { cookies } from "next/headers";
import { fail } from "@/lib/admin";
import { COOKIE, sameOrigin } from "@/lib/session";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "허용되지 않은 요청입니다.");
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
