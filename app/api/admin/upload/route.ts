import { fail, guard } from "@/lib/admin";
import { saveImage, sniffImage } from "@/lib/store";

const LIMIT = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  if (Number(req.headers.get("content-length") ?? 0) > LIMIT + 10_000) return fail(413, "사진은 4MB까지 올릴 수 있습니다.");

  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail(400, "사진을 골라 주세요.");
  if (file.size > LIMIT) return fail(413, "사진은 4MB까지 올릴 수 있습니다.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) return fail(415, "PNG, JPG, WebP 사진만 올릴 수 있습니다.");
  try {
    return Response.json({ url: await saveImage(bytes, type) });
  } catch (e) {
    console.error("image upload failed", e);
    return fail(500, "사진을 올리지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  }
}
