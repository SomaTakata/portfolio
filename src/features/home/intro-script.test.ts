import { describe, expect, test } from "bun:test";
import { INTRO_SCRIPT } from "./intro-script";

function run(pathname: string, { hash = "", reduced = false, type = "navigate" as string | null, search = "" } = {}) {
  const added: string[] = [];
  const urls: string[] = [];
  const history = {
    state: null,
    scrollRestoration: "auto",
    replaceState: (_state: unknown, _title: string, url: string) => urls.push(url),
  };
  const later: (() => void)[] = [];
  new Function("location", "matchMedia", "document", "history", "performance", "addEventListener", "setTimeout", INTRO_SCRIPT)(
    { pathname, hash, search },
    () => ({ matches: reduced }),
    { documentElement: { classList: { add: (name: string) => added.push(name) } } },
    history,
    { getEntriesByType: () => (type ? [{ type }] : []) },
    (_type: string, handler: () => void) => later.push(handler),
    (handler: () => void) => handler(),
  );
  return { intro: added.includes("intro"), url: urls[0], history, load: () => later.forEach((handler) => handler()) };
}

describe("intro head script", () => {
  test("only on the top page", () => {
    for (const path of ["/en", "/ja", "/en/", "/ja/"]) expect(run(path).intro).toBe(true);
    for (const path of ["/en/resume", "/ja/resume", "/en/nothing", "/"]) {
      expect(run(path).intro).toBe(false);
      expect(run(path, { type: "reload" }).history.scrollRestoration).toBe("auto");
    }
  });
  test("not when opened at a section or with reduced motion", () => {
    expect(run("/en", { hash: "#works" }).intro).toBe(false);
    expect(run("/en", { hash: "#works" }).url).toBeUndefined();
    expect(run("/en", { hash: "#home" }).intro).toBe(true);
    expect(run("/en", { reduced: true }).intro).toBe(false);
    expect(run("/en", { hash: "#works", type: null }).intro).toBe(false);
  });
  test("a reload always starts at the top with the flower", () => {
    const page = run("/ja", { hash: "#arts", type: "reload", search: "?a=1" });
    expect(page.intro).toBe(true);
    expect(page.url).toBe("/ja?a=1");
    // 位置の復元は止めたまま。戻すのは登場を終えた側（motion.ts）
    expect(page.history.scrollRestoration).toBe("manual");
    page.load();
    expect(page.history.scrollRestoration).toBe("manual");
  });
  test("a reload with reduced motion keeps the place", () => {
    const page = run("/ja", { hash: "#arts", type: "reload", reduced: true });
    expect(page.intro).toBe(false);
    expect(page.url).toBeUndefined();
    expect(page.history.scrollRestoration).toBe("auto");
  });
  test("going back keeps the place", () => {
    const page = run("/ja", { type: "back_forward" });
    expect(page.history.scrollRestoration).toBe("auto");
  });
});
