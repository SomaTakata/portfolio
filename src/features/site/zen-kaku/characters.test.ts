import { expect, test } from "bun:test";
import { pageCharacters } from "./characters";

const FIX =
  "Zen Kaku の小さいフォントに無い文字があります。次で作り直してコミットしてください（元の ttf の置き場所は scripts/subset-zen-kaku.mjs の先頭）:\n  bun scripts/subset-zen-kaku.mjs <ttf のあるフォルダ>\n足りない文字";

test("the characters cover the back of the paintings, hidden texts and texts set by JS", () => {
  const characters = pageCharacters();
  for (const c of "絵再読込散らすもどす心の空白履歴書←→–’　ペ見大きを") expect(characters).toContain(c);
  expect(characters).not.toContain("\n");
});

test("every character of the pages is in the subset font", async () => {
  const subset = new Set(await Bun.file(`${import.meta.dir}/chars.txt`).text());
  const missing = [...pageCharacters()].filter((c) => !subset.has(c)).join("");
  expect(missing, `${FIX}: ${missing}`).toBe("");
});

test("the small font always comes before the split Google font", async () => {
  for (const file of ["features/home/home.css", "features/site/site.css"]) {
    const css = await Bun.file(`src/${file}`).text();
    const all = css.match(/var\(--font-zen-kaku\)/g) ?? [];
    const ordered = css.match(/var\(--font-zen-kaku-used\),\s*var\(--font-zen-kaku\)/g) ?? [];
    expect(all.length).toBeGreaterThan(0);
    expect(ordered).toHaveLength(all.length);
  }
});
