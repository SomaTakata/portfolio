import { describe, expect, test } from "bun:test";
import { redirects } from "./redirects";

const find = (path: string) => redirects.find((r) => r.source === `/:locale(en|ja)/${path}`);

describe("redirects", () => {
  test.each([
    ["experience", "experience"],
    ["works", "works"],
    ["news", "blog"],
    ["skills", "skills"],
    ["gallery", "arts"],
  ])("old page /%s goes to #%s temporarily", (from, to) => {
    expect(find(from)).toEqual({
      source: `/:locale(en|ja)/${from}`,
      destination: `/:locale#${to}`,
      permanent: false,
    });
  });
  test("activity stays as before and resume is not redirected", () => {
    expect(find("activity")).toEqual({ source: "/:locale(en|ja)/activity", destination: "/:locale", permanent: true });
    expect(find("resume")).toBeUndefined();
    expect(redirects).toHaveLength(6);
  });
});
