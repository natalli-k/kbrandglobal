"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { KMark } from "@/components/art";

type Google = {
  accounts: { id: {
    initialize(o: { client_id: string; callback: (r: { credential: string }) => void; use_fedcm_for_prompt?: boolean }): void;
    renderButton(el: HTMLElement, o: Record<string, string | number>): void;
  } };
};

export function Login({ clientId }: { clientId: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(clientId ? "" : "구글 로그인이 아직 설정되지 않았습니다. 배포 안내서의 '구글 로그인' 항목을 먼저 마쳐 주세요.");

  async function signIn(credential: string) {
    setError("");
    const res = await fetch("/api/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential }) }).catch(() => null);
    if (res?.ok) return location.reload();
    setError((await res?.json().catch(() => null))?.error ?? "로그인하지 못했습니다. 인터넷 연결을 확인해 주세요.");
  }

  function start() {
    const google = (window as unknown as { google?: Google }).google;
    if (!google || !slot.current) return;
    google.accounts.id.initialize({ client_id: clientId, callback: (r) => signIn(r.credential) });
    google.accounts.id.renderButton(slot.current, { theme: "outline", size: "large", width: 300, text: "signin_with", locale: "ko" });
  }

  return (
    <div className="login" lang="ko">
      <div>
        <KMark size={48} />
        <h1>관리자 로그인</h1>
        <p>등록된 구글 계정으로만 들어올 수 있습니다.</p>
        <div ref={slot} className="gbtn" />
        {error && <p className="err" role="alert" style={{ margin: "16px 0 0" }}>{error}</p>}
        {clientId && <Script src="https://accounts.google.com/gsi/client" onReady={start} onError={() => setError("구글 로그인 버튼을 불러오지 못했습니다. 새로고침해 주세요.")} />}
      </div>
    </div>
  );
}
