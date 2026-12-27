import { describe, expect, test } from "bun:test";
import { flowerFlight } from "./flight";

describe("flowerFlight", () => {
  test("places the logo flower over the flower in the video frame", () => {
    // 動画は 1080x1920。花の中心は (521, 620)、幅は 924
    const stage = { left: 0, top: 0, width: 1080 };
    const flower = { left: 100, top: 200, width: 462, height: 462 };
    expect(flowerFlight(stage, flower)).toEqual({
      scale: 2,
      dx: 521 - 100 - 231,
      dy: 620 - 200 - 231,
    });
  });
  test("follows the stage position and size", () => {
    const stage = { left: 40, top: 10, width: 540 };
    const flower = { left: 0, top: 0, width: 231, height: 231 };
    expect(flowerFlight(stage, flower)).toEqual({
      scale: 2,
      dx: 40 + 260.5 - 115.5,
      dy: 10 + 310 - 115.5,
    });
  });
});
