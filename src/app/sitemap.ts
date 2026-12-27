import type { MetadataRoute } from "next";
import { siteConfig } from "@/constants/site.config";
import { defaultLocale, locales } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  // 1ページにまとめたので、#付きの場所は載せない。/ja は canonical が /en なので載せない
  const pages = [
    { url: `${siteConfig.origin}/${defaultLocale}`, priority: 1 },
    ...locales.map((l) => ({ url: `${siteConfig.origin}/${l}/resume`, priority: 0.7 })),
  ];
  return [
    ...pages,
    { url: `${siteConfig.origin}/llms.txt`, priority: 0.5 },
    { url: `${siteConfig.origin}/llms-full.txt`, priority: 0.5 },
  ];
}
