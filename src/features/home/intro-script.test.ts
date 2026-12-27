import { describe, expect, test } from "bun:test";
import { INTRO_SCRIPT } from "./intro-script";

function run(pathname: string, hash = "", reduced = false) {
  const added: string[] = [];
  new Function("location", "matchMedia", "document", INTRO_SCRIPT)(
    { pathname, hash },
    () => ({ matches: reduced }),
    { documentElement: { classList: { add: (name: string) => added.push(name) } } },
  );
  return added.includes("intro");
}

describe("intro head script", () => {
  test("only on the top page", () => {
    for (const path of ["/en", "/ja", "/en/", "/ja/"]) expect(run(path)).toBe(true);
    for (const path of ["/en/resume", "/ja/resume", "/en/nothing", "/"]) expect(run(path)).toBe(false);
  });
  test("not when opened at a section or with reduced motion", () => {
    expect(run("/en", "#works")).toBe(false);
    expect(run("/en", "#home")).toBe(true);
    expect(run("/en", "", true)).toBe(false);
  });
});
