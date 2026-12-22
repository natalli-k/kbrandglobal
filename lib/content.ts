import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const httpsUrl = z.url({ protocol: /^https$/ }).max(500);
const optionalUrl = z.union([z.literal(""), httpsUrl]);

export const MARKETS = ["USA", "India", "Japan"] as const;
export const COLORS = ["pink", "yellow", "mint", "cream", "lilac"] as const;

export const pickSchema = z.object({
  id: z.string().min(1).max(60),
  title: text(80).min(1, "제목을 넣어 주세요"),
  category: z.enum(["K-Beauty", "K-Food"]),
  market: z.enum(["", ...MARKETS]),
  note: text(240),
  image: optionalUrl,
  link: optionalUrl,
  color: z.enum(COLORS),
  visible: z.boolean(),
});

export const videoSchema = z.object({
  id: z.string().min(1).max(60),
  title: text(100).min(1, "제목을 넣어 주세요"),
  url: httpsUrl.refine((u) => youtubeId(u) !== null, "유튜브 주소를 넣어 주세요"),
  visible: z.boolean(),
});

export const contentSchema = z.object({
  headline: text(80).min(1, "큰 제목을 넣어 주세요"),
  intro: text(300),
  notice: text(140),
  picks: z.array(pickSchema).max(60),
  videos: z.array(videoSchema).max(60),
  about: text(1200),
  instagram: optionalUrl,
  youtube: optionalUrl,
});

export type Content = z.infer<typeof contentSchema>;
export type Pick = z.infer<typeof pickSchema>;
export type Video = z.infer<typeof videoSchema>;

/** 유튜브 쇼츠·일반·공유 주소에서 영상 ID만 꺼냅니다. */
export function youtubeId(raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1);
  else if (host === "youtube.com") {
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/);
    id = m ? m[2] : u.pathname === "/watch" ? u.searchParams.get("v") : null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** 관리자가 처음 저장하기 전까지 보이는 내용입니다. 상품 이름·가격은 확정 전이라 넣지 않았습니다. */
export const defaultContent: Content = {
  headline: "We pick. You vote.",
  intro: "K-Beauty and K-Food, up close. We try things in Korea first, then ask what you would actually buy.",
  notice: "",
  picks: [
    { id: "scalp-hair", title: "Scalp or hair?", category: "K-Beauty", market: "USA", note: "Which one does your routine need first?", image: "", link: "", color: "mint", visible: true },
    { id: "gim-gimbap", title: "Gim or gimbap?", category: "K-Food", market: "", note: "Crispy sheet or full roll.", image: "", link: "", color: "yellow", visible: true },
    { id: "sheet-patch", title: "Sheet or patch?", category: "K-Beauty", market: "Japan", note: "Whole face, or just under the eyes.", image: "", link: "", color: "lilac", visible: true },
    { id: "hot-iced", title: "Hot or iced?", category: "K-Food", market: "India", note: "Same drink, two moods.", image: "", link: "", color: "cream", visible: true },
  ],
  videos: [],
  about: "K-BRAND GLOBAL finds Korean beauty and food worth sharing, shows it on video, and works toward bringing it to the USA, India and Japan.",
  instagram: "https://www.instagram.com/kbrandglobal",
  youtube: "https://www.youtube.com/@kbrandglobal",
};
