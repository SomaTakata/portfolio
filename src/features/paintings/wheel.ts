// ホイールやトラックパッドの「1回の操作」で絵を1枚だけ送る判定。

export type WheelInput = {
  now: number;
  deltaX: number;
  deltaY: number;
  deltaMode: number;
};

export type WheelState = {
  last: number;
  moved: number;
  sum: number;
  held: boolean;
};

export const initialWheel: WheelState = {
  last: -Infinity,
  moved: -Infinity,
  sum: 0,
  held: false,
};

/** 入力がこれだけ途切れたら次の操作とみなす */
const GAP = 160;
/** 途切れなくても、これだけ経てばもう1枚送る */
const REPEAT = 900;
const THRESHOLD = 30;

export function wheelStep(
  state: WheelState,
  { now, deltaX, deltaY, deltaMode }: WheelInput,
): { state: WheelState; step: -1 | 0 | 1 } {
  let { sum, held, moved } = state;
  if (now - state.last > GAP || (held && now - moved > REPEAT)) {
    sum = 0;
    held = false;
  }
  if (held) return { state: { last: now, moved, sum, held }, step: 0 };

  const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
  sum += delta * (deltaMode ? 30 : 1);
  if (Math.abs(sum) < THRESHOLD) {
    return { state: { last: now, moved, sum, held }, step: 0 };
  }
  return {
    state: { last: now, moved: now, sum, held: true },
    step: sum > 0 ? 1 : -1,
  };
}
