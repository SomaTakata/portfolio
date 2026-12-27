import { describe, expect, test } from "bun:test";
import sitemap from "./sitemap";
import { siteConfig } from "@/constants/site.config";

const urls = sitemap().map((entry) => entry.url);

describe("sitemap", () => {
  test("lists only the single page, the résumé and the LLM profiles", () => {
    expect(urls.toSorted()).toEqual(
      ["/en", "/en/resume", "/ja", "/ja/resume", "/llms.txt", "/llms-full.txt"]
        .map((path) => `${siteConfig.origin}${path}`)
        .toSorted(),
    );
  });
  test("no longer lists the activity page", () => {
    expect(urls.some((url) => url.endsWith("/activity"))).toBe(false);
  });
  test("keeps the LLM profiles", () => {
    expect(urls).toContain(`${siteConfig.origin}/llms.txt`);
    expect(urls).toContain(`${siteConfig.origin}/llms-full.txt`);
  });
});
