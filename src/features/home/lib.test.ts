import { describe, expect, test } from "bun:test";
import { artsInView, BLINK_MS, blinkClose, introScroll, lidPaths, needsPaintings, brandShrink, bugPose, currentId, domain, dragTarget, mod, outside, parsePhrases, period, rideStep, scatterLayout, wrapNear } from "./lib";
import { paintings } from "@/features/paintings/manifest";

describe("period", () => {
  test.each([
    ["2026.9 - 2026.10", "2026.9–10"],
    ["2026.8", "2026.8"],
    ["2025.10 -", "2025.10–now"],
    ["2023.11 - 2024.1", "2023.11–2024.1"],
  ])("%s -> %s", (from, to) => expect(period(from)).toBe(to));
});

test("domain drops www.", () => {
  expect(domain("https://www.ibm.com/jp-ja/careers")).toBe("ibm.com");
  expect(domain("https://zenn.dev/a/b")).toBe("zenn.dev");
});

describe("parsePhrases", () => {
  test("splits at | and marks {..} as unbreakable", () => {
    expect(parsePhrases("芝浦最大サークル|{『しばよこ』誕生秘話}")).toEqual([
      { text: "芝浦最大サークル", nowrap: false },
      { text: "『しばよこ』誕生秘話", nowrap: true },
    ]);
  });
});

describe("currentId (いまいる場所)", () => {
  const sections = (about: number, works: number) => [
    { id: "about", top: about },
    { id: "works", top: works },
  ];
  const subs = (skills: number, experience: number) => [
    { id: "skills", top: skills },
    { id: "experience", top: experience },
  ];
  test("nothing near the top of the page", () => {
    expect(currentId(sections(300, 2000), subs(700, 900), 40, 664)).toBeNull();
  });
  test("last section above the middle of the screen", () => {
    expect(currentId(sections(-900, 331), subs(-400, -200), 900, 664)).toBe("works");
    expect(currentId(sections(-900, 332), subs(400, 700), 900, 664)).toBe("about");
  });
  test("skills and experience inside about", () => {
    expect(currentId(sections(-300, 900), subs(159, 500), 500, 664)).toBe("skills");
    expect(currentId(sections(-600, 900), subs(-100, 100), 800, 664)).toBe("experience");
    expect(currentId(sections(-100, 900), subs(160, 500), 300, 664)).toBe("about");
  });
});

const base = {
  spot: { left: 24, top: 200 },
  scrollY: 0,
  headTop: 600,
  clientWidth: 390,
  brandWidth: 342,
  fontSize: 128,
  calm: false,
  pc: false,
};

describe("brandShrink (ロゴが右上へ縮む)", () => {
  test("starts on the big spot", () => {
    expect(brandShrink(base)).toEqual({ x: 24, y: 200, s: 1, p: 0 });
  });
  test("ends at the top right with a 36px font", () => {
    const k = 36 / 128;
    expect(brandShrink({ ...base, spot: { left: 24, top: -800 }, scrollY: 1000, headTop: -400 })).toEqual({
      x: 390 - 24 - 342 * k,
      y: 14,
      s: k,
      p: 1,
    });
  });
  test("shrinks until the About heading comes under the logo", () => {
    // 道のりは max(200 - 14, 600 - 14 - 36 - 46) = 504
    const half = brandShrink({ ...base, spot: { left: 24, top: 200 - 252 }, scrollY: 252, headTop: 600 - 252 });
    expect(half.p).toBe(0.5);
    expect(half.y).toBe(200 + (14 - 200) * 0.5);
  });
  test("reduced motion keeps the size until it reaches the top", () => {
    const r = brandShrink({ ...base, calm: true, spot: { left: 24, top: 100 }, scrollY: 100, headTop: 500 });
    expect([r.x, r.y, r.s]).toEqual([24, 100, 1]);
  });
});

describe("パソコン (マウスで幅701px以上)", () => {
  test("the name keeps its size and scrolls away; only the veil follows", () => {
    const at = (scrollY: number) =>
      brandShrink({ ...base, pc: true, spot: { left: 24, top: 200 - scrollY }, scrollY, headTop: 600 - scrollY });
    expect(at(100)).toEqual({ x: 24, y: 100, s: 1, p: 0 });
    expect(at(567).p).toBe(0);
    expect(at(568).p).toBe(1);
  });
  test("the flower takes 620ms to reach the cursor and 520ms to go home", () => {
    expect(rideStep(0, 1, 310, false)).toBe(0.5);
    expect(rideStep(0.9, 1, 620, false)).toBe(1);
    expect(rideStep(1, 0, 260, false)).toBe(0.5);
    expect(rideStep(0, 1, 16, true)).toBe(1);
  });
  test("the flight starts on the o and ends on the cursor, 46px wide", () => {
    const args = { nest: { left: 100, top: 50 }, fontSize: 200, mouse: { x: 900, y: 400 } };
    expect(bugPose({ ...args, ride: 0 })).toMatchObject({ x: 170, scale: 1.4, rotate: 0 });
    expect(bugPose({ ...args, ride: 0 }).y).toBeCloseTo(100.3);
    const end = bugPose({ ...args, ride: 1 });
    expect([end.x, end.scale, end.rotate]).toEqual([900, 0.46, 360]);
    expect(end.y).toBeCloseTo(400);
  });
});

describe("無限に回り込む位置", () => {
  test("mod stays positive", () => {
    expect(mod(7, 5)).toBe(2);
    expect(mod(-1, 5)).toBe(4);
    expect(mod(-10, 5)).toBe(0);
  });
  test("the copy nearest to the middle of the screen is shown", () => {
    // 画面 1000、くり返し 3000。真ん中 500 から ±1500 の中に出る
    expect(wrapNear(500, 1000, 3000)).toBe(500);
    expect(wrapNear(2100, 1000, 3000)).toBe(-900);
    expect(wrapNear(-1100, 1000, 3000)).toBe(1900);
    expect(wrapNear(500 + 3000 * 7 + 20, 1000, 3000)).toBe(520);
  });
});

describe("ドラッグを離したときの行き先", () => {
  const drop = (position: number, velocity = 0, idle = 0, from = 3) => dragTarget({ from, position, velocity, idle });
  test("a small drag moves one painting, a tiny one goes back", () => {
    expect(drop(3.2)).toBe(4);
    expect(drop(2.8)).toBe(2);
    expect(drop(3.1)).toBe(3);
  });
  test("a flick adds at most 1.6", () => {
    expect(drop(3.2, 2)).toBe(4);
    expect(drop(3.2, 100)).toBe(5);
    expect(drop(2.8, -100)).toBe(1);
  });
  test("a flick is ignored after stopping", () => {
    expect(drop(3.1, 100, 91)).toBe(3);
  });
});

describe("散らばりの並び", () => {
  const ratios = paintings.map((p) => p.width / p.height);
  test.each([
    [320, 568],
    [390, 664],
    [390, 750],
    [844, 390],
    [700, 900],
    [1440, 800],
    [1920, 1080],
    [2560, 1440],
  ])("%ix%i: every painting has its own cell and none overlap, also across the seam", (w, h) => {
    const { W, H, places } = scatterLayout(ratios, w, h);
    expect(places).toHaveLength(26);
    expect(new Set(places.map((p) => p.cell)).size).toBe(26);
    // くり返しても画面より大きいので、同じ絵は2つ見えない
    expect(W).toBeGreaterThan(w);
    expect(H).toBeGreaterThan(h);
    const gap = (d: number, size: number) => Math.abs(mod(d + size / 2, size) - size / 2);
    const over: string[] = [];
    places.forEach((a, i) =>
      places.forEach((b, j) => {
        if (j > i && gap(a.x - b.x, W) < (a.w + b.w) / 2 && gap(a.y - b.y, H) < (a.h + b.h) / 2) over.push(`${i}-${j}`);
      }),
    );
    expect(over).toEqual([]);
  });
  test("the same every time", () => {
    expect(scatterLayout(ratios, 390, 664)).toEqual(scatterLayout(ratios, 390, 664));
  });
  test("more paintings than cells make more rows", () => {
    const { places } = scatterLayout(Array(40).fill(0.75), 1440, 800);
    expect(new Set(places.map((p) => p.cell)).size).toBe(40);
  });
});

test("outside: everything around the dialog up to body, except the cursors and what is already inert", () => {
  type Fake = { name: string; inert: boolean; parentElement: Fake | null; children: Fake[]; matches: (s: string) => boolean };
  const node = (name: string, children: Fake[] = [], inert = false): Fake => {
    const it: Fake = { name, inert, parentElement: null, children, matches: (s) => s.split(",").includes(name) };
    for (const child of children) child.parentElement = it;
    return it;
  };
  const field = node(".field");
  const page = node(".onepage", [node("main"), field, node(".bug"), node(".cur"), node(".menu"), node("was", [], true)]);
  const body = node("body", [node("script"), page, node("announcer")]);
  expect(outside(field, body).map((n) => n.name)).toEqual(["main", ".menu", "announcer"]);
});

test("「散らす」を出すのは、絵の列が画面の中ほどにある間だけ", () => {
  const at = (top: number, bottom: number) => artsInView({ top, bottom }, 1000);
  expect(at(100, 700)).toBe(true);
  expect(at(599, 1199)).toBe(true);
  expect(at(600, 1200)).toBe(false);
  expect(at(-249, 351)).toBe(true);
  expect(at(-250, 350)).toBe(false);
});

describe("まばたき", () => {
  test("開いているときは何も出さない", () => {
    expect(lidPaths(0)).toBeNull();
    expect(lidPaths(0.01)).toBeNull();
  });
  test("閉じきると、まぶたは下の弧まで下り、二重の線とまつげが出る", () => {
    const paths = lidPaths(1)!;
    expect(paths.lash).toBe("M60 238Q238 372 404 222");
    expect(paths.skin).toBe("M60 238Q238 372 404 222V-20H40Z");
    expect(paths.under).toBe("M118 150Q238 226 352 140");
    expect(paths.underOpacity).toBeCloseTo(1);
    expect(paths.hair.match(/M/g)).toHaveLength(3);
  });
  test("半分では、二重の線もまつげもまだない", () => {
    const paths = lidPaths(0.5)!;
    expect(paths.underOpacity).toBe(0);
    expect(paths.hair).toBe("");
  });
  test("時間の始めと終わりは開いていて、間で閉じきる", () => {
    expect(blinkClose(0)).toBe(0);
    expect(blinkClose(-5)).toBe(0);
    expect(blinkClose(95)).toBe(1);
    expect(blinkClose(120)).toBe(1);
    expect(blinkClose(150)).toBe(1);
    expect(blinkClose(BLINK_MS)).toBe(0);
    expect(blinkClose(BLINK_MS + 500)).toBe(0);
    expect(blinkClose(47.5)).toBe(0.75);
    expect(blinkClose(265)).toBeCloseTo(0.5);
  });
});

describe("登場の間のスクロール", () => {
  test("操作されたら、中身を出す", () => {
    expect(introScroll(false, 300)).toBe("land");
  });
  test("再読み込みでは、ブラウザが位置を戻しただけなので、いちばん上へ返す", () => {
    expect(introScroll(true, 3000)).toBe("top");
    expect(introScroll(true, 0)).toBe("stay");
  });
});

test("絵をすぐ読むのは、Arts が画面にあるか、#arts を開いたとき", () => {
  const far = { top: 4800, bottom: 5300 };
  expect(needsPaintings("", far, 750)).toBe(false);
  expect(needsPaintings("#works", far, 750)).toBe(false);
  expect(needsPaintings("#arts", far, 750)).toBe(true);
  expect(needsPaintings("", { top: 749, bottom: 1200 }, 750)).toBe(true);
  expect(needsPaintings("", { top: -400, bottom: 1 }, 750)).toBe(true);
  expect(needsPaintings("", { top: -900, bottom: -100 }, 750)).toBe(false);
});
