import { describe, expect, test } from "bun:test";
import { firstSentence, splitKeep } from "./text";

describe("firstSentence", () => {
  test("Japanese period", () => {
    expect(firstSentence("時計です。通常表示に加えて。")).toBe("時計です。");
  });
  test("English period followed by a space", () => {
    expect(firstSentence("A web clock. It also does more.")).toBe("A web clock.");
  });
  test("a dot without a following space does not split", () => {
    expect(firstSentence("Built with Next.js for fun.")).toBe("Built with Next.js for fun.");
  });
  test("no terminator returns the whole text", () => {
    expect(firstSentence("作品の説明")).toBe("作品の説明");
    expect(firstSentence("")).toBe("");
  });
  test("whichever terminator comes first wins", () => {
    expect(firstSentence("Hello. こんにちは。")).toBe("Hello.");
    expect(firstSentence("こんにちは。Hello. Bye")).toBe("こんにちは。");
  });
});

describe("splitKeep", () => {
  test("marks the phrases that must not break", () => {
    expect(splitKeep("サークル『しばよこ』誕生", ["しばよこ"])).toEqual([
      { text: "サークル『", keep: false },
      { text: "しばよこ", keep: true },
      { text: "』誕生", keep: false },
    ]);
  });
  test("phrase at both ends and repeated", () => {
    expect(splitKeep("abXab", ["ab"])).toEqual([
      { text: "ab", keep: true },
      { text: "X", keep: false },
      { text: "ab", keep: true },
    ]);
  });
  test("no phrase matches", () => {
    expect(splitKeep("hello", ["x"])).toEqual([{ text: "hello", keep: false }]);
  });
});
