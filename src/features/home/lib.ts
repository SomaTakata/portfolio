// トップページの計算。画面に触らないのでテストできる。

/** "2025.10 - 2025.11" → "2025.10–11" */
export function period(value: string): string {
  if (value.endsWith(" -")) return `${value.slice(0, -2)}–now`;
  const [from, to] = value.split(" - ");
  if (!to) return from;
  const sameYear = to.split(".")[0] === from.split(".")[0];
  return `${from}–${sameYear ? to.split(".")[1] : to}`;
}

export const domain = (url: string) => url.split("/")[2].replace("www.", "");

/** 折ってよい所を | で区切り、{} の中は折らない */
export function parsePhrases(value: string) {
  return value.split("|").map((part) => {
    const nowrap = part.startsWith("{") && part.endsWith("}");
    return { text: nowrap ? part.slice(1, -1) : part, nowrap };
  });
}

type Spot = { id: string; top: number };

/** いまいる場所。about の中では Skills と Experience を区別する */
export function currentId(sections: Spot[], subs: Spot[], scrollY: number, viewportHeight: number): string | null {
  const current = sections.filter((s) => s.top < viewportHeight * 0.5 && scrollY > 40).pop();
  if (!current) return null;
  const sub = current.id === "about" ? subs.filter((s) => s.top < 160).pop() : undefined;
  return (sub ?? current).id;
}

// 右上に残るロゴは、見出しと同じ大きさ
const SMALL = 36;
const TOP = 14;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * 大きな Soma の位置。マウスのない画面では、スクロールに合わせて縮みながら右上へ移る。
 * パソコンでは大きさを変えずに流れて消える。p が 1 なら上の白いぼかしを出す。
 */
export function brandShrink(v: {
  spot: { left: number; top: number };
  scrollY: number;
  /** About の見出しの、いまの画面上の位置 */
  headTop: number;
  clientWidth: number;
  brandWidth: number;
  fontSize: number;
  calm: boolean;
  pc: boolean;
}) {
  const head = v.headTop + v.scrollY;
  if (v.pc) return { x: v.spot.left, y: v.spot.top, s: 1, p: v.scrollY >= head - 32 ? 1 : 0 };
  const k = SMALL / v.fontSize;
  const start = v.spot.top + v.scrollY;
  const natural = start - TOP;
  // About の見出しがロゴのすぐ下に来るまでかけて、ゆっくり縮める
  const way = v.calm ? natural : Math.max(natural, head - TOP - SMALL - 46);
  const p = clamp(v.scrollY / way);
  const end = v.clientWidth - 24 - v.brandWidth * k;
  if (p === 1) return { x: end, y: TOP, s: k, p };
  return v.calm
    ? { x: v.spot.left, y: start - v.scrollY, s: 1, p }
    : { x: v.spot.left + (end - v.spot.left) * p, y: start + (TOP - start) * p, s: 1 + (k - 1) * p, p };
}

/** 花がカーソルへ移る進み具合（0 は「o」の中、1 はカーソル） */
export function rideStep(ride: number, want: number, dt: number, instant: boolean): number {
  if (instant) return want;
  return want ? Math.min(1, ride + dt / 620) : Math.max(0, ride - dt / 520);
}

const CURSOR_SIZE = 46;

/** 移る途中の花。大きさは 100px の箱に対する倍率 */
export function bugPose(v: {
  nest: { left: number; top: number };
  fontSize: number;
  mouse: { x: number; y: number };
  ride: number;
}) {
  const { ride, mouse, fontSize: em } = v;
  const e = ride < 0.5 ? 4 * ride ** 3 : 1 - (2 - 2 * ride) ** 3 / 2;
  const x0 = v.nest.left + 0.35 * em;
  const y0 = v.nest.top + (0.35 - 0.0985) * em;
  const hill = Math.sin(Math.PI * e) * -70;
  return {
    x: x0 + (mouse.x - x0) * e,
    y: y0 + (mouse.y - y0) * e + hill,
    scale: (0.7 * em + (CURSOR_SIZE - 0.7 * em) * e) / 100,
    rotate: 360 * e,
  };
}
