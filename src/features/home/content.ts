import en from "@/i18n/messages/en.json";
import ja from "@/i18n/messages/ja.json";
import { domain, period } from "./lib";

export const JOBS = en.experience.items
  .filter((item) => item.iconType === "code")
  .map(({ period: span, title, description, link }) => ({ period: period(span), title, description, link }));

const project = (title: string) => ja.projects.items.find((p) => p.title === title)!.link;

// 文はトップページ専用の短いもの。| は折ってよい所
export const WORKS: { title: string; link: string | null; text: string; image: string | null }[] = [
  { title: "しばよこ", link: "https://x.com/ShibaYoko_SIT", text: "エンジニアと|デザイナーの、|540名のコミュニティ。", image: "shibayoko" },
  { title: "AIXUNIQUE", link: "https://aixunique.com", text: "AIで、|ユニークな|体験をつくる屋号。", image: "aixunique" },
  { title: "Mita!", link: null, text: "TOEICの単語を、|場面で|覚えるアプリ。", image: "mita" },
  { title: "まなびコード", link: "https://manabicode-site.vercel.app/", text: "小1〜小3のための、|プログラミング家庭教師。", image: "manabicode" },
  { title: "ZURE-CLOCK", link: project("ZURE-CLOCK"), text: "10〜20分進んだ|時刻で、|遅刻を防ぐ時計。", image: "zure-clock" },
  { title: "MazeMaze", link: project("MazeMaze"), text: "AIと|ポッドキャストができる。", image: "mazemaze" },
  { title: "Artofolio", link: project("Artofolio"), text: "ポートフォリオを、|美術館のように|見せる。", image: "artofolio" },
  { title: "Subscription Auto-Cancel", link: project("Subscription Auto-Cancel"), text: "サブスクを|自動で|キャンセルする。", image: null },
];

// ニュースの記事（link）ごとの、トップページ用の短い題名と写真。llms などは元の題名のまま
const BLOG_CARDS: Record<string, { title: string; image: string | null }> = {
  // IBM の記事の写真は Adobe Stock の素材なので載せない
  "https://www.ibm.com/jp-ja/careers/blog/ibm-ai-innovator-hackathon": { title: "IBMのインターンで|10チーム中1位とMVP", image: null },
  "https://blog.soracom.com/ja-jp/2026/08/25/soma-soracom-intern-at-connectivity-hypervisor/": { title: "ソラコムのブログに|インターンの記事が掲載", image: "blog-1" },
  "https://note.com/shibayoko_sit/n/ncb8bd76f9f7a": { title: "第1回 しばよこ|サマーハッカソン開催", image: "blog-2" },
  "https://note.com/shibayoko_sit/n/n3e5a6d4d6e51": { title: "芝浦最大サークル|{『しばよこ』誕生秘話}", image: "blog-3" },
  "https://zenn.dev/soma_takata/articles/3a5ad127b57e04": { title: "LayerX サマーインターン|経験報告書", image: "blog-4" },
  "https://howtv.hatenablog.com/entry/2024/07/26/174358": { title: "How Television 3ヶ月インターン|経験報告書", image: "blog-5" },
};

export const BLOG = ja.news.items.map(({ link, date, title }) => ({
  link,
  meta: `${date}　${domain(link)}`,
  // まだ短い題名を書いていない記事は、元の題名をそのまま出す
  ...(BLOG_CARDS[link] ?? { title, image: null }),
}));

export const SKILLS = [
  ["typescript", "TypeScript"],
  ["react", "React"],
  ["nextjs", "Next.js"],
  ["tailwindcss", "Tailwind"],
  ["go", "Go"],
  ["nodejs", "Node.js"],
  ["docker", "Docker"],
  ["figma", "Figma"],
] as const;
