import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Arts } from "./arts";
import { HomeView } from "./home-view";
import type { PaintingNotes } from "./painting-notes";
import { PAINTING_NOTES } from "./painting-notes";

const paintings = [1, 2, 3].map((n) => ({ src: `/gallery-web/${n}.webp`, width: 500, height: 700 }));
const render = (notes: PaintingNotes) => renderToStaticMarkup(<Arts paintings={paintings} notes={notes} />);

describe("絵の裏の出し分け", () => {
  test("no text: nothing flips, no button, no hint, no placeholder", () => {
    const html = render({});
    expect(html.match(/<div class="front">/g)).toHaveLength(3);
    expect(html).not.toContain('class="front" aria');
    expect(html).not.toContain('class="back"');
    expect(html).not.toContain("押す");
    expect(html).not.toContain("ここに入ります");
    expect(html).toContain('alt="絵 2"');
  });
  test("only the painting with text flips, and the hint appears", () => {
    const html = render({ 2: { note: "夜に描いた。" } });
    expect(html.match(/<button type="button" class="front"/g)).toHaveLength(1);
    expect(html.match(/class="back"/g)).toHaveLength(1);
    expect(html).toContain("夜に描いた。");
    expect(html).toContain("押すと裏が読めます");
    expect(html).not.toContain("<h3");
    expect(html).not.toContain("タイトル</");
  });
  test("blank strings count as no text", () => {
    expect(render({ 1: { title: " ", note: "" } })).not.toContain('class="back"');
  });
  test("nothing is written yet", () => {
    expect(Object.keys(PAINTING_NOTES)).toHaveLength(0);
  });
  test("images load eagerly at low priority", () => {
    const html = render({});
    expect(html).not.toContain('loading="lazy"');
    expect(html.match(/fetchPriority="low"|fetchpriority="low"/g)).toHaveLength(3);
  });
});

describe("HomeView", () => {
  const html = renderToStaticMarkup(<HomeView paintings={paintings} />);
  test("keeps the ids of the prototype", () => {
    for (const id of ["home", "about", "skills", "experience", "jobs", "works", "blog", "arts", "contacts", "brand", "spot", "menu", "tog", "lab", "items", "num", "prev", "next", "say"]) {
      expect(html).toContain(`id="${id}"`);
    }
  });
  test("the flower for the cursor is there", () => {
    expect(html).toContain('class="bug" aria-hidden="true"');
  });
  test("a work without a link is not an anchor", () => {
    expect(html).toContain('<div class="item"><div><h3>Mita!</h3>');
    expect(html).toContain('href="https://manabicode-site.vercel.app/"');
  });
  test("languages of the sections", () => {
    expect(html).toContain('id="about" lang="en"');
    for (const id of ["works", "blog", "arts", "contacts"]) expect(html).toContain(`id="${id}" lang="ja"`);
    expect(html).toContain('aria-label="メニュー" lang="ja"');
  });
  test("resume is a relative link and there is no prototype text", () => {
    expect(html).toContain('href="/resume/soma-takata-resume-ja.pdf"');
    expect(html).not.toContain("試作");
  });
});
