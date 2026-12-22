import { revalidatePath } from "next/cache";
import { fail, guard } from "@/lib/admin";
import { contentSchema } from "@/lib/content";
import { ConflictError, writeContent } from "@/lib/store";

export async function PUT(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const parsed = contentSchema.safeParse(body?.content);
  if (!parsed.success) {
    const { path, message } = parsed.error.issues[0];
    return Response.json({ error: "입력한 내용을 확인해 주세요.", path, message }, { status: 400 });
  }
  try {
    const version = await writeContent(parsed.data, typeof body.version === "string" ? body.version : null);
    revalidatePath("/");
    return Response.json({ version });
  } catch (e) {
    if (e instanceof ConflictError) return fail(409, "다른 관리자가 먼저 저장했습니다. 새로고침한 뒤 다시 고쳐 주세요.");
    console.error("content save failed", e);
    return fail(500, "저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
  }
}
