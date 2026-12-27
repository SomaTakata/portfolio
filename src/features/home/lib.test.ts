import { describe, expect, test } from "bun:test";
import { brandShrink, bugPose, currentId, domain, parsePhrases, period, rideStep } from "./lib";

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
