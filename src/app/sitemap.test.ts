import { describe, expect, test } from "bun:test";
import sitemap from "./sitemap";
import { siteConfig } from "@/constants/site.config";

const urls = sitemap().map((entry) => entry.url);

describe("sitemap", () => {
  test("lists every page in both languages", () => {
    for (const locale of ["en", "ja"]) {
      for (const path of ["", "/experience", "/works", "/news", "/skills", "/gallery", "/resume"]) {
        expect(urls).toContain(`${siteConfig.origin}/${locale}${path}`);
      }
    }
  });
  test("no longer lists the activity page", () => {
    expect(urls.some((url) => url.endsWith("/activity"))).toBe(false);
  });
  test("keeps the LLM profiles", () => {
    expect(urls).toContain(`${siteConfig.origin}/llms.txt`);
    expect(urls).toContain(`${siteConfig.origin}/llms-full.txt`);
  });
});
