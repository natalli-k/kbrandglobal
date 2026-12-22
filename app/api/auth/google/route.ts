import { OAuth2Client } from "google-auth-library";
import { cookies } from "next/headers";
import { fail } from "@/lib/admin";
import { COOKIE, isAdmin, MAX_AGE, sameOrigin, signSession } from "@/lib/session";

const google = new OAuth2Client();

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "허용되지 않은 요청입니다.");
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) return fail(503, "구글 로그인이 아직 설정되지 않았습니다.");

  const body = await req.json().catch(() => null);
  if (typeof body?.credential !== "string") return fail(400, "로그인 정보가 없습니다.");

  let email: string | undefined;
  try {
    const p = (await google.verifyIdToken({ idToken: body.credential, audience })).getPayload();
    if (p?.email_verified) email = p.email;
  } catch {
    return fail(401, "구글 로그인을 확인하지 못했습니다. 다시 시도해 주세요.");
  }
  if (!email || !isAdmin(email)) return fail(403, "관리자로 등록되지 않은 구글 계정입니다.");

  (await cookies()).set(COOKIE, await signSession(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE,
  });
  return Response.json({ ok: true });
}
