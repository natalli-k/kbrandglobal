import "server-only";
import { cookies } from "next/headers";
import { COOKIE, sameOrigin, verifySession } from "./session";

export async function currentAdmin(): Promise<string | null> {
  return verifySession((await cookies()).get(COOKIE)?.value);
}

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** 저장·올리기 API 앞에서 부릅니다. 통과하면 null, 아니면 거절 응답을 돌려줍니다. */
export async function guard(req: Request): Promise<Response | null> {
  if (!sameOrigin(req)) return fail(403, "허용되지 않은 요청입니다.");
  if (!(await currentAdmin())) return fail(401, "로그인이 끝났습니다. 다시 로그인해 주세요.");
  return null;
}
