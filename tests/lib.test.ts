import assert from "node:assert/strict";
import { test } from "node:test";
import { SignJWT } from "jose";
import { contentSchema, defaultContent, youtubeId } from "../lib/content.ts";
import { sameOrigin, signSession, verifySession } from "../lib/session.ts";

process.env.SESSION_SECRET = "t".repeat(40);
process.env.ADMIN_EMAILS = "one@example.com, Two@example.com";

test("관리자만 세션이 통한다", async () => {
  assert.equal(await verifySession(await signSession("TWO@example.com")), "two@example.com");
  assert.equal(await verifySession(await signSession("other@example.com")), null);
  assert.equal(await verifySession("garbage"), null);
  assert.equal(await verifySession(undefined), null);
});

test("목록에서 빠지면 기존 세션도 막힌다", async () => {
  const token = await signSession("one@example.com");
  process.env.ADMIN_EMAILS = "two@example.com";
  assert.equal(await verifySession(token), null);
  process.env.ADMIN_EMAILS = "one@example.com,two@example.com";
});

test("다른 키로 서명했거나 만료된 세션은 막힌다", async () => {
  const make = (secret: string, exp: number) =>
    new SignJWT({ email: "one@example.com" }).setProtectedHeader({ alg: "HS256" }).setAudience("kbrandglobal-admin").setExpirationTime(exp).sign(new TextEncoder().encode(secret));
  const now = Math.floor(Date.now() / 1000);
  assert.equal(await verifySession(await make("x".repeat(40), now + 60)), null);
  assert.equal(await verifySession(await make("t".repeat(40), now - 60)), null);
  assert.equal(await verifySession(await make("t".repeat(40), now + 60)), "one@example.com");
});

test("다른 출처의 요청은 막힌다", () => {
  const req = (h: Record<string, string>) => new Request("https://a.com/x", { headers: h });
  assert.equal(sameOrigin(req({ origin: "https://a.com", host: "a.com" })), true);
  assert.equal(sameOrigin(req({ origin: "https://b.com", host: "a.com" })), false);
  assert.equal(sameOrigin(req({ host: "a.com" })), false);
});

test("유튜브 주소", () => {
  assert.equal(youtubeId("https://youtube.com/shorts/abcdefghijk?si=1"), "abcdefghijk");
  assert.equal(youtubeId("https://www.youtube.com/watch?v=abcdefghijk"), "abcdefghijk");
  assert.equal(youtubeId("https://youtu.be/abcdefghijk"), "abcdefghijk");
  assert.equal(youtubeId("https://evil.com/shorts/abcdefghijk"), null);
});

test("내용 검사", () => {
  assert.ok(contentSchema.safeParse(defaultContent).success);
  assert.ok(!contentSchema.safeParse({ ...defaultContent, instagram: "javascript:alert(1)" }).success);
});

test("SESSION_SECRET이 없으면 Blob 토큰으로 서명한다", async () => {
  const saved = process.env.SESSION_SECRET;
  delete process.env.SESSION_SECRET;
  await assert.rejects(async () => signSession("one@example.com"));
  process.env.BLOB_READ_WRITE_TOKEN = "blob-a";
  const token = await signSession("one@example.com");
  assert.equal(await verifySession(token), "one@example.com");
  process.env.BLOB_READ_WRITE_TOKEN = "blob-b";
  assert.equal(await verifySession(token), null);
  delete process.env.BLOB_READ_WRITE_TOKEN;
  process.env.SESSION_SECRET = saved;
});
