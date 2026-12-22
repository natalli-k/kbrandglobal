"use client";

import { useEffect, useState } from "react";
import { COLORS, MARKETS, type Content, type Pick, type Video } from "@/lib/content";

const COLOR_NAME = { pink: "분홍", yellow: "노랑", mint: "민트", cream: "크림", lilac: "연보라" };
const MARKET_NAME = { USA: "미국", India: "인도", Japan: "일본" };
type Bad = { key: string; message: string } | null;

export function Editor({ email, initial, initialVersion }: { email: string; initial: Content; initialVersion: string | null }) {
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [version, setVersion] = useState(initialVersion);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [bad, setBad] = useState<Bad>(null);
  const dirty = JSON.stringify(c) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (patch: Partial<Content>) => { setNote(null); setC((old) => ({ ...old, ...patch })); };
  const setPick = (id: string, patch: Partial<Pick>) => { setNote(null); setC((old) => ({ ...old, picks: old.picks.map((p) => (p.id === id ? { ...p, ...patch } : p)) })); };
  const setVideo = (id: string, patch: Partial<Video>) => { setNote(null); setC((old) => ({ ...old, videos: old.videos.map((v) => (v.id === id ? { ...v, ...patch } : v)) })); };

  async function save() {
    setBusy("save"); setNote(null); setBad(null);
    const sent = JSON.stringify(c);
    const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: `{"content":${sent},"version":${JSON.stringify(version)}}` }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy("");
    if (res?.ok) { setVersion(data.version); setSaved(sent); return setNote({ text: "저장했습니다. 홈페이지에 반영됐습니다." }); }
    if (data?.path) {
      const key = data.path.join(".");
      setBad({ key, message: data.message });
      requestAnimationFrame(() => document.getElementById(key)?.focus());
    }
    setNote({ text: data?.error ?? "저장하지 못했습니다. 인터넷 연결을 확인해 주세요.", error: true });
  }

  async function upload(id: string, file: File | undefined) {
    if (!file) return;
    setBusy(id); setNote(null);
    const body = new FormData();
    body.set("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy("");
    if (res?.ok) setPick(id, { image: data.url });
    else setNote({ text: data?.error ?? "사진을 올리지 못했습니다. 4MB보다 작은 사진인지 확인해 주세요.", error: true });
  }

  async function logout() {
    if (dirty && !confirm("저장하지 않은 내용이 있습니다. 그래도 로그아웃할까요?")) return;
    setSaved(JSON.stringify(c));
    await fetch("/api/auth/logout", { method: "POST" });
    location.reload();
  }

  const field = (key: string) => ({ id: key, className: bad?.key === key ? "bad" : undefined, "aria-invalid": bad?.key === key || undefined });
  const why = (key: string) => bad?.key === key && <small className="err">{bad.message}</small>;

  return (
    <div className="adm" lang="ko">
      <div className="adm-bar">
        <div className="wrap">
          <button className="main" onClick={save} disabled={!dirty || busy !== ""}>{busy === "save" ? "저장하는 중" : "저장하고 공개"}</button>
          <a href="/" target="_blank">홈페이지 보기</a>
          <span className={note?.error ? "status err" : "status"} role="status">{note?.text ?? (dirty ? "저장하지 않은 내용이 있습니다" : "")}</span>
          <button onClick={logout}>로그아웃</button>
        </div>
      </div>

      <main className="wrap">
        <h1>홈페이지 관리</h1>
        <p style={{ margin: 0 }}>{email} 계정으로 들어왔습니다. 저장하면 바로 홈페이지에 보입니다.</p>

        <section>
          <h2>첫 화면</h2>
          <label>큰 제목<input {...field("headline")} value={c.headline} maxLength={80} onChange={(e) => set({ headline: e.target.value })} />{why("headline")}</label>
          <label>소개 문장<textarea {...field("intro")} value={c.intro} maxLength={300} onChange={(e) => set({ intro: e.target.value })} /></label>
          <label>알림 띠 <small>비워 두면 보이지 않습니다.</small><input {...field("notice")} value={c.notice} maxLength={140} onChange={(e) => set({ notice: e.target.value })} /></label>
        </section>

        <section>
          <div className="head">
            <h2>픽 카드</h2>
            <button onClick={() => set({ picks: [...c.picks, { id: crypto.randomUUID(), title: "", category: "K-Beauty", market: "", note: "", image: "", link: "", color: "pink", visible: true }] })}>카드 추가</button>
          </div>
          {c.picks.length === 0 && <p className="empty">카드가 없습니다. 카드를 추가하면 홈페이지에 이 칸이 나타납니다.</p>}
          {c.picks.map((p, i) => (
            <div className="item" key={p.id}>
              <label>제목<input {...field(`picks.${i}.title`)} value={p.title} maxLength={80} onChange={(e) => setPick(p.id, { title: e.target.value })} />{why(`picks.${i}.title`)}</label>
              <div className="two">
                <label>종류<select value={p.category} onChange={(e) => setPick(p.id, { category: e.target.value as Pick["category"] })}><option>K-Beauty</option><option>K-Food</option></select></label>
                <label>나라<select value={p.market} onChange={(e) => setPick(p.id, { market: e.target.value as Pick["market"] })}><option value="">표시 안 함</option>{MARKETS.map((m) => <option key={m} value={m}>{MARKET_NAME[m]}</option>)}</select></label>
              </div>
              <label>설명<textarea value={p.note} maxLength={240} onChange={(e) => setPick(p.id, { note: e.target.value })} /></label>
              <div className="two">
                <label>눌렀을 때 열 주소 <small>https://로 시작합니다. 비워도 됩니다.</small><input {...field(`picks.${i}.link`)} type="url" value={p.link} onChange={(e) => setPick(p.id, { link: e.target.value })} />{why(`picks.${i}.link`)}</label>
                <label>배경색 <small>사진이 없으면 색에 맞는 그림이 나옵니다.</small><select value={p.color} onChange={(e) => setPick(p.id, { color: e.target.value as Pick["color"] })}>{COLORS.map((k) => <option key={k} value={k}>{COLOR_NAME[k]}</option>)}</select></label>
              </div>
              <div className="shot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.image && <img src={p.image} alt="올린 사진" />}
                <label className="up" style={{ margin: 0, position: "relative" }}>{busy === p.id ? "올리는 중" : p.image ? "사진 바꾸기" : "사진 올리기"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy !== ""} onChange={(e) => { upload(p.id, e.target.files?.[0]); e.target.value = ""; }} /></label>
                {p.image && <button onClick={() => setPick(p.id, { image: "" })}>사진 빼기</button>}
              </div>
              <Tools list={c.picks} i={i} onList={(picks) => set({ picks })} onShow={(visible) => setPick(p.id, { visible })} />
            </div>
          ))}
        </section>

        <section>
          <div className="head">
            <h2>영상</h2>
            <button onClick={() => set({ videos: [{ id: crypto.randomUUID(), title: "", url: "", visible: true }, ...c.videos] })}>영상 추가</button>
          </div>
          {c.videos.length === 0 && <p className="empty">영상이 없습니다. 유튜브 주소를 넣으면 홈페이지에 영상 칸이 나타납니다.</p>}
          {c.videos.map((v, i) => (
            <div className="item" key={v.id}>
              <label>제목<input {...field(`videos.${i}.title`)} value={v.title} maxLength={100} onChange={(e) => setVideo(v.id, { title: e.target.value })} />{why(`videos.${i}.title`)}</label>
              <label>유튜브 주소<input {...field(`videos.${i}.url`)} type="url" value={v.url} placeholder="https://youtube.com/shorts/..." onChange={(e) => setVideo(v.id, { url: e.target.value })} />{why(`videos.${i}.url`)}</label>
              <Tools list={c.videos} i={i} onList={(videos) => set({ videos })} onShow={(visible) => setVideo(v.id, { visible })} />
            </div>
          ))}
        </section>

        <section>
          <h2>회사 소개와 채널</h2>
          <label>회사 소개<textarea value={c.about} maxLength={1200} rows={5} onChange={(e) => set({ about: e.target.value })} /></label>
          <div className="two">
            <label>인스타그램 주소<input {...field("instagram")} type="url" value={c.instagram} onChange={(e) => set({ instagram: e.target.value })} />{why("instagram")}</label>
            <label>유튜브 채널 주소<input {...field("youtube")} type="url" value={c.youtube} onChange={(e) => set({ youtube: e.target.value })} />{why("youtube")}</label>
          </div>
        </section>
      </main>
    </div>
  );
}

function Tools<T extends { visible: boolean; title: string }>({ list, i, onList, onShow }: { list: T[]; i: number; onList: (l: T[]) => void; onShow: (v: boolean) => void }) {
  const swap = (j: number) => { const next = [...list]; [next[i], next[j]] = [next[j], next[i]]; onList(next); };
  const name = list[i].title || `${i + 1}번째`;
  return (
    <div className="tools">
      <label className="check"><input type="checkbox" checked={list[i].visible} onChange={(e) => onShow(e.target.checked)} />홈페이지에 보이기</label>
      <button onClick={() => swap(i - 1)} disabled={i === 0} aria-label={`${name} 위로`}>위로</button>
      <button onClick={() => swap(i + 1)} disabled={i === list.length - 1} aria-label={`${name} 아래로`}>아래로</button>
      <button className="del" onClick={() => onList(list.filter((_, k) => k !== i))} aria-label={`${name} 삭제`}>삭제</button>
    </div>
  );
}
