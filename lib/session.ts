import { createHmac } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

export const COOKIE = "kbg_admin";
export const MAX_AGE = 60 * 60 * 12;

export function adminEmails(raw = process.env.ADMIN_EMAILS): string[] {
  return (raw ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export const isAdmin = (email: string) => adminEmails().includes(email.toLowerCase());

function key(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (secret) {
    if (secret.length < 32) throw new Error("SESSION_SECRET이 32자보다 짧습니다.");
    return new TextEncoder().encode(secret);
  }
  // 따로 정하지 않으면 Vercel이 넣어 주는 Blob 비밀 토큰에서 서명용 키를 만듭니다.
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) throw new Error("SESSION_SECRET 또는 BLOB_READ_WRITE_TOKEN이 필요합니다.");
  return createHmac("sha256", blobToken).update("kbrandglobal-admin-session").digest();
}

export function signSession(email: string): Promise<string> {
  return new SignJWT({ email: email.toLowerCase() })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("kbrandglobal-admin")
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
}

/** 매번 현재 관리자 목록과 다시 비교하므로, 목록에서 빼면 바로 막힙니다. */
export async function verifySession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const secret = key();
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"], audience: "kbrandglobal-admin" });
    return typeof payload.email === "string" && isAdmin(payload.email) ? payload.email : null;
  } catch {
    return null;
  }
}

/** 다른 사이트에서 보낸 요청을 막습니다. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
