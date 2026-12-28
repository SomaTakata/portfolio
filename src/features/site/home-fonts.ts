import localFont from "next/font/local";
import { baseFontClassName } from "./fonts";

// トップページ用の小さい Zen Kaku。こちらは preload する。設定の理由は fonts.ts
const zenKakuHome = localFont({
  src: [
    { path: "./zen-kaku/Medium.woff2", weight: "500" },
    { path: "./zen-kaku/Bold.woff2", weight: "700" },
  ],
  variable: "--font-zen-kaku-used",
  adjustFontFallback: false,
});

/** トップページの書体の CSS 変数を定義するクラス */
export const fontClassName = `${baseFontClassName} ${zenKakuHome.variable}`;
