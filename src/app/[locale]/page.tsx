import type { Metadata } from "next";
import { HomeMotion } from "@/features/home/home-motion";
import { HomeView } from "@/features/home/home-view";
import "@/features/home/home.css";
import { paintings } from "@/features/paintings/manifest";
import { orderPaintings } from "@/features/paintings/order";
import { PAINTING_ORDER } from "@/features/paintings/painting-order";
import { fontClassName } from "@/features/site/home-fonts";

// /en と /ja は同じ1ページ。検索には /en にまとめる
export const metadata: Metadata = {
  alternates: {
    canonical: "/en",
    types: { "text/plain": [{ url: "/llms.txt", title: "LLM-readable profile" }] },
  },
};

export default function Page() {
  return (
    <div className={`onepage ${fontClassName}`}>
      <HomeView paintings={orderPaintings(paintings, PAINTING_ORDER)} />
      <HomeMotion />
    </div>
  );
}
