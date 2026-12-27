import { describe, expect, test } from "bun:test";
import { firstSentence } from "./text";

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
