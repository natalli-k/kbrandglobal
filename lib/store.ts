import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { contentSchema, defaultContent, type Content } from "./content";

const PATHNAME = "site/content.json";
const LOCAL = path.join(process.cwd(), ".data");

const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

/** 다른 관리자가 먼저 저장했을 때 */
export class ConflictError extends Error {}

export type Stored = { content: Content; version: string | null };

export async function readContent(): Promise<Stored> {
  let raw: string | null = null;
  let version: string | null = null;
  if (useBlob()) {
    const res = await get(PATHNAME, { access: "public", useCache: false });
    if (res?.stream) {
      raw = await new Response(res.stream).text();
      version = res.blob.etag;
    }
  } else {
    raw = await readFile(path.join(LOCAL, "content.json"), "utf8").catch(() => null);
    version = raw && hash(raw);
  }
  if (raw === null) return { content: defaultContent, version: null };
  return { content: contentSchema.parse(JSON.parse(raw)), version };
}

export async function writeContent(content: Content, expected: string | null): Promise<string> {
  const body = JSON.stringify(content, null, 2);
  if (useBlob()) {
    try {
      const saved = await put(PATHNAME, body, {
        access: "public",
        contentType: "application/json",
        cacheControlMaxAge: 60,
        // 처음 저장이면 덮어쓰기를 막고, 그다음부터는 읽었던 판과 같을 때만 저장합니다.
        ...(expected ? { allowOverwrite: true, ifMatch: expected } : { allowOverwrite: false }),
      });
      return saved.etag;
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError) throw new ConflictError();
      if (!expected && (await readContent()).version) throw new ConflictError();
      throw e;
    }
  }
  if ((await readContent()).version !== expected) throw new ConflictError();
  await mkdir(LOCAL, { recursive: true });
  await writeFile(path.join(LOCAL, "content.json"), body);
  return hash(body);
}

export async function saveImage(bytes: Buffer, type: ImageType): Promise<string> {
  if (!useBlob()) throw new Error("사진 올리기는 Vercel Blob이 연결된 곳에서만 됩니다.");
  const res = await put(`site/images/${randomUUID()}.${type.ext}`, bytes, { access: "public", contentType: type.mime });
  return res.url;
}

export type ImageType = { ext: string; mime: string };

/** 파일 이름이 아니라 실제 내용으로 사진 형식을 확인합니다. */
export function sniffImage(b: Buffer): ImageType | null {
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
