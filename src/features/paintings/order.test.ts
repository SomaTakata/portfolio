import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import path from "node:path";
import { orderPaintings } from "./order";
import { PAINTING_ORDER } from "./painting-order";

const names = (files: { file: string }[]) => files.map((f) => f.file);
const items = (...files: string[]) => files.map((file) => ({ file }));

describe("orderPaintings", () => {
  test("follows the explicit list", () => {
    expect(names(orderPaintings(items("a", "b", "c"), ["c", "a", "b"]))).toEqual(["c", "a", "b"]);
  });
  test("paintings missing from the list come first", () => {
    expect(names(orderPaintings(items("a", "new1", "b", "new2"), ["b", "a"]))).toEqual([
      "new1", "new2", "b", "a",
    ]);
  });
  test("listed files that no longer exist are ignored", () => {
    expect(names(orderPaintings(items("a"), ["gone", "a"]))).toEqual(["a"]);
  });
  test("does not mutate the input", () => {
    const input = items("a", "b");
    orderPaintings(input, ["b", "a"]);
    expect(names(input)).toEqual(["a", "b"]);
  });
});

describe("PAINTING_ORDER", () => {
  test("has no duplicates and only names files in public/gallery", () => {
    const files = new Set(readdirSync(path.join(process.cwd(), "public", "gallery")));
    expect(new Set(PAINTING_ORDER).size).toBe(PAINTING_ORDER.length);
    for (const file of PAINTING_ORDER) expect(files.has(file)).toBe(true);
  });
});
