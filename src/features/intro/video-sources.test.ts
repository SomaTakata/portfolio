import { describe, expect, test } from "bun:test";
import { videoSources } from "./video-sources";

describe("videoSources", () => {
  test("HEVC first with H.264 as the one retry", () => {
    for (const answer of ["probably", "maybe"] as const) {
      expect(videoSources(() => answer)).toEqual(["/intro/bloom-v1.mp4", "/intro/bloom-720-v1.mp4"]);
    }
  });
  test("H.264 only when HEVC cannot be played", () => {
    expect(videoSources(() => "")).toEqual(["/intro/bloom-720-v1.mp4"]);
  });
  test("asks about the HEVC codec string", () => {
    const asked: string[] = [];
    videoSources((type) => (asked.push(type), ""));
    expect(asked).toEqual(['video/mp4; codecs="hvc1.1.6.L120.90"']);
  });
});
