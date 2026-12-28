import sharp from "sharp";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Arts } from "./arts";
import { HomeView } from "./home-view";
import type { PaintingNotes } from "./painting-notes";

const paintings = Array.from({ length: 12 }, (_, i) => ({ src: `/gallery-web/${i + 1}.webp`, width: 500, height: 700 }));
const render = (notes: PaintingNotes) => renderToStaticMarkup(<Arts paintings={paintings} notes={notes} />);
const count = (html: string, part: string) => html.split(part).length - 1;

describe("絵の裏", () => {
  test("every painting is a button and has a back, even without text", () => {
    const html = render({});
    expect(count(html, '<button type="button" class="front" aria-expanded="false"')).toBe(12);
    expect(html).toContain('aria-label="絵 2。押すと裏が見えます"');
    expect(count(html, '<div class="back" tabindex="-1" inert=""><div class="linen">')).toBe(12);
    expect(html).toContain('<div class="linen"><p class="no">2</p><p class="sign">Soma</p></div></div><i class="edge"></i><i class="edge"></i>');
    expect(html).not.toContain("<h3");
    expect(html).not.toContain('class="note"');
    expect(html).not.toContain("押すと裏が読めます");
  });
  test("number, title, note with line breaks and places to fold", () => {
    const html = render({ 2: { title: "夜の駅", note: "帰り道に、見た色。\nまた/明日。" } });
    expect(html).toContain(
      '<p class="no">2</p><h3>夜の駅</h3><p class="note">帰り道に、<wbr/>見た色。\nまた<wbr/>明日。</p><p class="sign">Soma</p>',
    );
  });
  test("blank strings count as no text", () => {
    const html = render({ 1: { title: " ", note: "" } });
    expect(html).not.toContain("<h3");
    expect(html).not.toContain('class="note"');
  });
  test("paintings wait in the HTML (lazy); the page turns them eager later", () => {
    const html = render({});
    expect(html.match(/loading="lazy"/g)).toHaveLength(12);
    expect(html.match(/fetchPriority="low"|fetchpriority="low"/g)).toHaveLength(12);
  });
});

describe("HomeView", () => {
  const html = renderToStaticMarkup(<HomeView paintings={paintings} />);
  test("only the two flowers of the intro compete for the first screen", () => {
    const preloads = [...html.matchAll(/<link rel="preload" as="image" href="([^"]+)"/g)].map((m) => m[1]);
    expect(preloads).toHaveLength(2);
    for (const src of preloads) expect(src).toStartWith("/intro/");
    const eager = (html.match(/<img [^>]*>/g) ?? []).filter((img) => !img.includes('loading="lazy"'));
    for (const img of eager) expect(img).toContain('src="/intro/');
  });
  test("the stem is the re-encoded file with the same size (/intro is cached forever)", async () => {
    expect(html).toContain('src="/intro/flower-stem-v2.webp"');
    const file = Bun.file("public/intro/flower-stem-v2.webp");
    expect(file.size).toBeLessThan(100 * 1024);
    const { width, height, hasAlpha } = await sharp("public/intro/flower-stem-v2.webp").metadata();
    expect([width, height, hasAlpha]).toEqual([734, 1334, true]);
  });
  test("keeps the ids of the prototype", () => {
    for (const id of ["home", "about", "skills", "experience", "jobs", "works", "blog", "arts", "contacts", "brand", "spot", "menu", "tog", "lab", "items", "num", "mix", "prev", "next", "say", "field", "unmix"]) {
      expect(html).toContain(`id="${id}"`);
    }
  });
  test("the scattered paintings are a closed dialog outside the page", () => {
    expect(html).toContain(
      '<div class="field" id="field" role="dialog" aria-modal="true" aria-label="散らばった絵" tabindex="-1" hidden="" lang="ja"><div class="word" aria-hidden="true">Arts</div><button type="button" id="unmix">もどす</button></div>',
    );
    expect(html.indexOf('id="field"')).toBeGreaterThan(html.indexOf("</main>"));
  });
  test("the scatter button sits in the menu after the toggle, not under the paintings", () => {
    const bar = html.slice(html.indexOf('<div class="bar">'), html.indexOf('id="say"'));
    expect(bar).not.toContain('id="mix"');
    const menu = html.slice(html.indexOf('<div class="menu" id="menu">'));
    expect(menu.indexOf('id="mix"')).toBeGreaterThan(menu.indexOf('id="tog"'));
    expect(menu).toContain(
      '</button><button type="button" id="mix" lang="ja"><span class="fan" aria-hidden="true"><img src="/gallery-web/2.webp" alt="" loading="lazy"/><img src="/gallery-web/1.webp" alt="" loading="lazy"/><img src="/gallery-web/10.webp" alt="" loading="lazy"/></span>散らす</button></div>',
    );
  });
  test("both flowers have the eyelid for blinking", () => {
    const shut =
      '<use href="#eye"></use><svg class="shut" viewBox="-370 -390 1200 1200"><g clip-path="url(#op)"><path class="skin"></path><path class="under"></path><path class="lash"></path><path class="hair"></path></g></svg></svg>';
    expect(html.split(shut)).toHaveLength(3);
    expect(html).toContain('<clipPath id="op">');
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
