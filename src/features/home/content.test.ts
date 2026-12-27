import { describe, expect, test } from "bun:test";
import en from "@/i18n/messages/en.json";
import ja from "@/i18n/messages/ja.json";
import { BLOG, JOBS, WORKS } from "./content";
import { parsePhrases } from "./lib";

const plain = (s: string) => parsePhrases(s).map((p) => p.text).join("");

test("the note article points to its new URL in both languages", () => {
  for (const messages of [en, ja]) {
    const links = messages.news.items.map((n) => n.link);
    expect(links).toContain("https://note.com/shibayoko_sit/n/ncb8bd76f9f7a");
    expect(links.join()).not.toContain("n3b90a58d6e89");
  }
});

test("experience is the code jobs of en.json", () => {
  expect(JOBS).toHaveLength(en.experience.items.filter((i) => i.iconType === "code").length);
  expect(JOBS[0].period).toBe("2026.9–10");
});

test("work texts without the break marks", () => {
  expect(WORKS.map((w) => [w.title, plain(w.text)])).toEqual([
    ["しばよこ", "エンジニアとデザイナーの、540名のコミュニティ。"],
    ["AIXUNIQUE", "AIで、ユニークな体験をつくる屋号。"],
    ["Mita!", "TOEICの単語を、場面で覚えるアプリ。"],
    ["まなびコード", "小1〜小3のための、プログラミング家庭教師。"],
    ["ZURE-CLOCK", "10〜20分進んだ時刻で、遅刻を防ぐ時計。"],
    ["MazeMaze", "AIとポッドキャストができる。"],
    ["Artofolio", "ポートフォリオを、美術館のように見せる。"],
    ["Subscription Auto-Cancel", "サブスクを自動でキャンセルする。"],
  ]);
  // Mita! はリンク先がないので、リンクにしない
  expect(WORKS.filter((w) => !w.link).map((w) => w.title)).toEqual(["Mita!"]);
  for (const w of WORKS) if (w.link) expect(w.link).toMatch(/^https:\/\//);
});

test("every news item has its short title, and IBM has no photo", () => {
  expect(BLOG.map((b) => plain(b.title))).toEqual([
    "IBMのインターンで10チーム中1位とMVP",
    "ソラコムのブログにインターンの記事が掲載",
    "第1回 しばよこサマーハッカソン開催",
    "芝浦最大サークル『しばよこ』誕生秘話",
    "LayerX サマーインターン経験報告書",
    "How Television 3ヶ月インターン経験報告書",
  ]);
  expect(BLOG.map((b) => b.image)).toEqual([null, "blog-1", "blog-2", "blog-3", "blog-4", "blog-5"]);
});

test("images exist", async () => {
  for (const name of [...WORKS.map((w) => w.image), ...BLOG.map((b) => b.image)]) {
    if (name) expect(await Bun.file(`public/site/works/${name}.webp`).exists()).toBe(true);
  }
  expect(await Bun.file("public/site/works/blog-0.webp").exists()).toBe(false);
});
