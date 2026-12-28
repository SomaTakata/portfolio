import { expect, test } from "bun:test";
import { paintings } from "@/features/paintings/manifest";
import { PAINTING_NOTES } from "./painting-notes";

test("all 26 paintings have a title and a note", () => {
  expect(paintings).toHaveLength(26);
  expect(Object.keys(PAINTING_NOTES).map(Number)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
  for (const { title, note } of Object.values(PAINTING_NOTES)) {
    expect(title?.trim()).toBeTruthy();
    expect(note?.trim()).toBeTruthy();
  }
  expect(PAINTING_NOTES[23].title).toBe("心の空白");
});
