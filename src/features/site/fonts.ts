import { Inter_Tight, Zen_Kaku_Gothic_New } from "next/font/google";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  weight: ["500", "700", "800"],
  subsets: ["latin"],
});

const zenKaku = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku",
  weight: ["500", "700"],
  subsets: ["latin"],
  preload: false,
});

/** 新しい画面の外側の要素に付ける */
export const siteClassName = `site ${interTight.variable} ${zenKaku.variable}`;
