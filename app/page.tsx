import { Bag, Cup, cardArt, Dropper, Gim, KMark } from "@/components/art";
import { youtubeId } from "@/lib/content";
import { readContent } from "@/lib/store";

export const revalidate = 300;

export default async function Home() {
  const { content: c } = await readContent();
  const picks = c.picks.filter((p) => p.visible);
  const videos = c.videos.filter((v) => v.visible);
  const socials = [["Instagram", c.instagram], ["YouTube", c.youtube]].filter(([, url]) => url);

  return (
    <>
      <header className="hero">
        <nav className="bar wrap" aria-label="Main">
          <a className="brand" href="/"><KMark size={38} /> K-BRAND GLOBAL</a>
          <div className="links">
            {picks.length > 0 && <a href="#picks">Picks</a>}
            {videos.length > 0 && <a href="#videos">Videos</a>}
            {c.about && <a href="#about">About</a>}
          </div>
        </nav>
        <div className="hero-body wrap">
          <div>
            <h1>{c.headline}</h1>
            {c.intro && <p className="intro">{c.intro}</p>}
            <div className="actions">
              {socials.map(([name, url], i) => (
                <a key={name} className={i === 0 ? "btn sun" : "btn line"} href={url}>{name}</a>
              ))}
            </div>
          </div>
          <div className="scene">
            <span className="s-gim"><Gim /></span>
            <span className="s-bag"><Bag /></span>
            <span className="s-drop"><Dropper /></span>
            <span className="s-cup"><Cup /></span>
          </div>
        </div>
      </header>

      {c.notice && <p className="notice">{c.notice}</p>}

      <main>
        {picks.length > 0 && (
          <section id="picks" className="wrap">
            <h2>What would you pick?</h2>
            <ul className="picks">
              {picks.map((p) => {
                const Art = cardArt[p.color];
                const body = (
                  <>
                    <span className="tag">{[p.category, p.market].filter(Boolean).join(" · ")}</span>
                    <h3>{p.title}</h3>
                    {p.note && <p>{p.note}</p>}
                    <span className="pic">
                      {/* 관리자가 올린 사진이라 크기를 미리 알 수 없습니다. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.image ? <img src={p.image} alt="" loading="lazy" /> : <Art />}
                    </span>
                  </>
                );
                return <li key={p.id} className={`pick ${p.color}`}>{p.link ? <a href={p.link}>{body}</a> : <div>{body}</div>}</li>;
              })}
            </ul>
          </section>
        )}

        {videos.length > 0 && (
          <section id="videos" className="wrap">
            <h2>Watch it first</h2>
            <ul className="videos">
              {videos.map((v) => (
                <li key={v.id}>
                  <a href={v.url}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${youtubeId(v.url)}/hqdefault.jpg`} alt="" loading="lazy" />
                    <span>{v.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.about && (
          <section id="about" className="about">
            <div className="wrap">
              <h2>From Korea, for everyday shelves</h2>
              <p>{c.about}</p>
            </div>
          </section>
        )}
      </main>

      <footer className="wrap foot">
        <span className="brand"><KMark size={28} /> K-BRAND GLOBAL</span>
        <span>{socials.map(([name, url]) => <a key={name} href={url}>{name}</a>)}</span>
      </footer>
    </>
  );
}
