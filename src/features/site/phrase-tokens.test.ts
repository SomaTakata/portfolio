import { describe, expect, test } from "bun:test";
import { KEEP, phraseTokens } from "./phrase-tokens";

/** 改行できる位置を | で表す */
const shown = (text: string) =>
  phraseTokens(text)
    .map((token) => (token === "break" ? "|" : token.text))
    .join("");
const kept = (text: string) =>
  phraseTokens(text).flatMap((token) => (token !== "break" && token.keep ? [token.text] : []));

describe("phraseTokens", () => {
  test("splits Japanese into phrases", () => {
    expect(shown("高田颯真。プロダクトをつくって、絵を描いています。")).toBe(
      "高田颯真。|プロダクトを|つくって、|絵を|描いています。",
    );
  });
  test("does not split inside a kept phrase", () => {
    expect(shown("主に開発言語として使用")).toBe("主に|開発言語|として|使用");
    expect(shown("【記念すべき第１回】")).toBe("【記念すべき|第１回】");
    expect(shown("エンジニア 3 ヶ月インターンシップ")).toContain("3 ヶ月");
  });
  test("adds a break before a kept phrase inside a long chunk", () => {
    expect(shown("LayerX サマーインターンシップ経験報告書を投稿しました！")).toContain(
      "インターンシップ|経験報告書を|投稿しました！",
    );
    expect(shown("芝浦最大サークル『しばよこ』誕生秘話")).toContain("サークル|『しばよこ』");
  });
  test("never breaks right after an opening bracket or at the start", () => {
    expect(shown("（第１回）")).toBe("（第１回）");
    expect(phraseTokens("しばよこ 代表")[0]).not.toBe("break");
  });
  test("marks kept phrases so they render on one line", () => {
    expect(kept("Chrome 拡張「Mach Scout」を開発")).toEqual(["「Mach Scout」"]);
    expect(kept("株式会社 (AI Innovator Hackathon)")).toEqual(["(AI Innovator Hackathon)"]);
  });
  test("keeps the text itself unchanged", () => {
    const text = "IBM のインターンシップで10チーム中1位、チーム内MVPを受賞しました";
    expect(shown(text).replaceAll("|", "")).toBe(text);
  });
  test("empty text", () => {
    expect(phraseTokens("")).toEqual([]);
  });
  test("every kept phrase is still used by the Japanese messages", async () => {
    const all = JSON.stringify((await import("@/i18n/messages/ja.json")).default);
    for (const phrase of KEEP) expect(all).toContain(phrase);
  });
});
