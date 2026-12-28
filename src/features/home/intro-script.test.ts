import { describe, expect, test } from "bun:test";
import { videoSources } from "@/features/intro/video-sources";
import { INTRO_SCRIPT } from "./intro-script";

type Options = { hash?: string; reduced?: boolean; type?: string | null; search?: string; hevc?: boolean; elapsed?: number };

function run(pathname: string, { hash = "", reduced = false, type = "navigate", search = "", hevc = false, elapsed = 100 }: Options = {}) {
  const classes = new Set<string>();
  const urls: string[] = [];
  const history = {
    state: null,
    scrollRestoration: "auto",
    replaceState: (_state: unknown, _title: string, url: string) => urls.push(url),
  };
  const timers: { handler: () => void; delay: number }[] = [];
  const fetched: { src: string; signal: AbortSignal }[] = [];
  const events: string[] = [];
  const video = { currentTime: 0 };
  const window: { __bloom?: Window["__bloom"]; dispatchEvent: (event: Event) => void } = {
    dispatchEvent: (event) => events.push(event.type),
  };
  new Function("window", "location", "matchMedia", "document", "history", "performance", "setTimeout", "fetch", INTRO_SCRIPT)(
    window,
    { pathname, hash, search },
    () => ({ matches: reduced }),
    {
      documentElement: {
        classList: {
          add: (name: string) => classes.add(name),
          remove: (name: string) => classes.delete(name),
          contains: (name: string) => classes.has(name),
        },
      },
      createElement: () => ({ canPlayType: () => (hevc ? "probably" : "") }),
      querySelector: () => video,
    },
    history,
    { getEntriesByType: () => (type ? [{ type }] : []), now: () => elapsed },
    (handler: () => void, delay: number) => timers.push({ handler, delay }),
    (src: string, { signal }: { signal: AbortSignal }) => {
      fetched.push({ src, signal });
      return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) });
    },
  );
  return {
    intro: classes.has("intro"),
    classes,
    url: urls[0],
    history,
    timers,
    fetched,
    events,
    video,
    bloom: window.__bloom,
    later: () => timers.forEach(({ handler }) => handler()),
  };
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
    page.later();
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

describe("the video starts before the page script", () => {
  test.each([true, false])("the same first choice as videoSources (hevc: %p)", async (hevc) => {
    const page = run("/en", { hevc });
    const [first] = videoSources(() => (hevc ? "probably" : ""));
    expect(page.fetched.map((f) => f.src)).toEqual([first]);
    expect(page.bloom?.src).toBe(first);
    expect(await page.bloom?.data).toHaveProperty("byteLength", 1);
  });
  test("nothing is fetched without the intro", () => {
    for (const page of [run("/en/resume"), run("/en", { hash: "#works" }), run("/en", { reduced: true })]) {
      expect(page.fetched).toHaveLength(0);
      expect(page.timers).toHaveLength(0);
    }
  });
});

describe("slow network", () => {
  test("4 seconds after opening, if the flower has not started, the page is shown", () => {
    const page = run("/en", { elapsed: 1500 });
    expect(page.timers.map((t) => t.delay)).toEqual([2500]);
    page.later();
    expect(page.classes.has("intro")).toBe(false);
    expect(page.fetched[0].signal.aborted).toBe(true);
    // 画面のスクリプトが動いていれば、登場をやめる
    expect(page.events).toEqual(["intro:give-up"]);
  });
  test("a playing flower is left alone", () => {
    const page = run("/en");
    page.video.currentTime = 0.5;
    page.later();
    expect(page.classes.has("intro")).toBe(true);
    expect(page.fetched[0].signal.aborted).toBe(false);
  });
});
