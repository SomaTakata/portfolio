import { describe, expect, test } from "bun:test";
import { initialWheel, wheelStep, type WheelInput } from "./wheel";

// 連続した入力を流して、出た「1枚送り」を集める
function run(inputs: WheelInput[]) {
  let state = initialWheel;
  const steps: number[] = [];
  for (const input of inputs) {
    const result = wheelStep(state, input);
    state = result.state;
    if (result.step) steps.push(result.step);
  }
  return steps;
}
const at = (now: number, deltaY: number, deltaX = 0, deltaMode = 0): WheelInput => ({
  now, deltaX, deltaY, deltaMode,
});

describe("wheelStep", () => {
  test("one mouse notch moves one painting", () => {
    expect(run([at(1000, 100)])).toEqual([1]);
    expect(run([at(1000, -100)])).toEqual([-1]);
  });
  test("a trackpad stream within 900ms moves only one", () => {
    const stream = Array.from({ length: 50 }, (_, i) => at(1000 + i * 16, 12));
    expect(run(stream)).toEqual([1]);
  });
  test("small deltas accumulate up to the threshold", () => {
    expect(run([at(1000, 10), at(1016, 10)])).toEqual([]);
    expect(run([at(1000, 10), at(1016, 10), at(1032, 10)])).toEqual([1]);
  });
  test("a pause longer than 160ms starts a new gesture", () => {
    expect(run([at(1000, 100), at(1200, 100)])).toEqual([1, 1]);
  });
  test("a gesture that never pauses moves again after 900ms", () => {
    const stream = Array.from({ length: 80 }, (_, i) => at(1000 + i * 16, 12));
    expect(run(stream)).toEqual([1, 1]);
  });
  test("the dominant axis is used", () => {
    expect(run([at(1000, 5, -80)])).toEqual([-1]);
  });
  test("line based deltas are scaled", () => {
    expect(run([at(1000, 1, 0, 1)])).toEqual([1]);
  });
});
