import type { Metadata } from "next";
import { currentAdmin } from "@/lib/admin";
import { readContent } from "@/lib/store";
import { Editor } from "./editor";
import { Login } from "./login";

export const metadata: Metadata = { title: "관리자 | K-BRAND GLOBAL", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const email = await currentAdmin();
  if (!email) return <Login clientId={process.env.GOOGLE_CLIENT_ID ?? ""} />;
  const { content, version } = await readContent();
  return <Editor email={email} initial={content} initialVersion={version} />;
}
