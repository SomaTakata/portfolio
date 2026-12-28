import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { HomeView } from "@/features/home/home-view";
import { paintings } from "@/features/paintings/manifest";
import { orderPaintings } from "@/features/paintings/order";
import { PAINTING_ORDER } from "@/features/paintings/painting-order";

// 小さくした Zen Kaku に入れる文字を集める。テストと scripts/subset-zen-kaku.mjs だけが使う

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#x27;": "'" };
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

/** 画面に出る文（属性は入れない） */
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&(amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e]);

/**
 * 描画せずに文字を拾うファイル。JS が後から入れる文と、404・エラー画面
 * （next/font を読むので Next の外では描画できない）。コメントを除いた ASCII 以外の文字を集める
 */
const SOURCES = [
  "features/home/motion.ts",
  "features/home/scatter.ts",
  "features/site/plain-page.tsx",
  "app/not-found.tsx",
  "app/error.tsx",
];

const sourceText = (file: string) =>
  readFileSync(`${process.cwd()}/src/${file}`, "utf8")
    .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$| \/\/ .*$/gm, "")
    .replace(/[\x00-\x7f]/g, "");

/** 1ページのトップ、404、エラー画面に出る文字（重なりなし、コード順） */
export function pageCharacters(): string {
  const home = renderToStaticMarkup(<HomeView paintings={orderPaintings(paintings, PAINTING_ORDER)} />);
  const all = [ASCII, "←→", text(home), ...SOURCES.map(sourceText)].join("");
  return [...new Set(all)]
    .filter((c) => c === " " || c === "\u3000" || !/\s/.test(c))
    .sort()
    .join("");
}
