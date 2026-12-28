import { Inter_Tight, Zen_Kaku_Gothic_New } from "next/font/google";
import localFont from "next/font/local";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  weight: ["500", "700", "800"],
  subsets: ["latin"],
});

// サイトで使う文字だけの Zen Kaku（zen-kaku/。作り直しは scripts/subset-zen-kaku.mjs）。
// Google 版は50個ほどに分かれていて遅いので、こちらを先に使う。
// adjustFontFallback を切らないと、Arial の代替が日本語や矢印を先に拾う。
// ここは 404 とエラー画面の分。このモジュールは全ルートに付いてくるので preload しない
// （トップ用は home-fonts.ts）
const zenKakuPlain = localFont({
  src: [
    { path: "./zen-kaku/Medium.woff2", weight: "500" },
    { path: "./zen-kaku/Bold.woff2", weight: "700" },
  ],
  variable: "--font-zen-kaku-used",
  adjustFontFallback: false,
  preload: false,
});

/** 上に無い文字だけ、ここから補われる */
const zenKaku = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku",
  weight: ["500", "700"],
  subsets: ["latin"],
  preload: false,
});

/** 小さい Zen Kaku 以外の CSS 変数を定義するクラス */
export const baseFontClassName = `${interTight.variable} ${zenKaku.variable}`;

/** 404 とエラー画面の外側の要素に付ける */
export const siteClassName = `site ${baseFontClassName} ${zenKakuPlain.variable}`;
