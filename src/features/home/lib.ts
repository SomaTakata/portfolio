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

/** 「散らす」を出すのは、絵の列が画面の中ほどにある間だけ */
export const artsInView = (gallery: { top: number; bottom: number }, viewportHeight: number) =>
  gallery.top < viewportHeight * 0.6 && gallery.bottom > viewportHeight * 0.35;

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** period ごとにくり返す位置のうち、画面（幅か高さ size）の真ん中に一番近いもの */
export const wrapNear = (value: number, size: number, period: number) =>
  mod(value - size / 2 + period / 2, period) - period / 2 + size / 2;

/** マウスのドラッグを離したときの行き先の番号。位置は番号の単位、velocity は px/ms、idle は止まっていた ms */
export function dragTarget(v: { from: number; position: number; velocity: number; idle: number }): number {
  const velocity = v.idle > 90 ? 0 : v.velocity;
  const moved = v.position - v.from;
  const n = Math.round(v.position + Math.max(-1.6, Math.min(1.6, velocity * 0.45)));
  return n === v.from && Math.abs(moved) > 0.12 ? n + Math.sign(moved) : n;
}

/** 乱数の代わりに番号から決める（0 以上 1 未満）。並びは毎回同じ */
export function noise(i: number, seed: number): number {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** 散らばった絵の並び。ratios は幅 ÷ 高さ。W と H ごとに同じ並びをくり返す */
export function scatterLayout(ratios: number[], width: number, height: number) {
  const wide = width > height;
  const cols = wide ? 7 : 6;
  let rows = wide ? 4 : 5;
  // 絵が増えて升が足りなければ段を足す。11 の倍数だと下の飛ばし置きが重なる
  while (cols * rows < ratios.length || (cols * rows) % 11 === 0) rows++;
  const base = width < 701 ? Math.min(150, width * 0.36) : Math.min(250, width * 0.155);
  const tall = base * 1.42;
  const cw = Math.max(base * 1.42, (width + base * 1.3) / cols);
  const ch = Math.max(tall * 1.24, (height + tall * 1.2) / rows);
  const places = ratios.map((r, i) => {
    // 升目に1枚ずつ。隣どうしが元の並びにならないよう飛ばして置く
    const cell = (i * 11 + 3) % (cols * rows);
    const col = cell % cols;
    const row = (cell / cols) | 0;
    const w = base * (0.82 + 0.36 * noise(i, 1)) * (r > 1 ? 1.12 : 1);
    const h = w / r;
    return {
      cell,
      w,
      h,
      x: (col + 0.5) * cw + (noise(i, 2) - 0.5) * Math.max(0, cw - w) * 0.7,
      y: (row + 0.5) * ch + ((col % 2) - 0.5) * ch * 0.36 + (noise(i, 3) - 0.5) * Math.max(0, ch - h) * 0.6,
    };
  });
  return { W: cw * cols, H: ch * rows, places };
}

type Branch<T> = { inert: boolean; parentElement: T | null; children: ArrayLike<unknown>; matches: (selector: string) => boolean };

/**
 * node の外にあるもの全部（top まで登った各段の兄弟）。inert にする相手。
 * カーソルの花と会社のアイコンは残す。初めから inert のものは、戻すときに壊さないよう入れない
 */
export function outside<T extends Branch<T>>(node: T, top: T): T[] {
  const found: T[] = [];
  for (let el = node; el !== top && el.parentElement; el = el.parentElement) {
    for (const other of Array.from(el.parentElement.children as ArrayLike<T>)) {
      if (other !== el && !other.inert && !other.matches(".bug,.cur,script,style")) found.push(other);
    }
  }
  return found;
}

/** まばたきの長さ（ms）。閉じる 95、閉じたまま 55、開く 230 */
const CLOSE = 95;
const HOLD = 55;
const OPEN = 230;
export const BLINK_MS = CLOSE + HOLD + OPEN;

/** 押してから t ms たったときの閉じ具合（0 は開いている、1 は閉じきり） */
export function blinkClose(t: number): number {
  if (t <= 0) return 0;
  if (t < CLOSE) return 1 - (1 - t / CLOSE) ** 2;
  if (t < CLOSE + HOLD) return 1;
  const q = Math.min(1, (t - CLOSE - HOLD) / OPEN);
  return 1 - (q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2);
}

/** 閉じ具合 c のまぶた。上まぶたが弧を描いて下りる。開いていれば null */
export function lidPaths(c: number) {
  if (c <= 0.01) return null;
  const mix = (a: number, b: number) => a + (b - a) * c;
  const x0 = 60;
  const y0 = mix(214, 238);
  const x1 = 404;
  const y1 = mix(142, 222);
  const cx = mix(214, 238);
  const cy = mix(26, 372);
  const lash = `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
  // 閉じると、まつげが下に見える
  const k = Math.max(0, (c - 0.6) / 0.4);
  const at = (q: number) => [
    (1 - q) ** 2 * x0 + 2 * q * (1 - q) * cx + q * q * x1,
    (1 - q) ** 2 * y0 + 2 * q * (1 - q) * cy + q * q * y1,
  ];
  const hair = k
    ? [
        [0.24, -24, 30],
        [0.5, 0, 42],
        [0.76, 24, 30],
      ]
        .map(([q, dx, dy]) => {
          const [x, y] = at(q);
          return `M${x} ${y}l${dx * k} ${dy * k}`;
        })
        .join("")
    : "";
  return {
    lash,
    skin: `${lash}V-20H40Z`,
    // 閉じるほど、まぶたの上に二重の線が出る
    under: `M118 ${mix(150, 150)}Q${mix(230, 238)} ${mix(60, 226)} 352 ${mix(110, 140)}`,
    underOpacity: Math.max(0, (c - 0.55) / 0.45),
    hair,
  };
}

/**
 * 登場の間に 'scroll' が来たときにすること。操作なら先に wheel / pointerdown / keydown が来て終わるので、
 * 再読み込みの登場で来るのは、ブラウザが前の位置へ戻したもの
 */
export function introScroll(reloaded: boolean, scrollY: number): "land" | "top" | "stay" {
  if (!reloaded) return "land";
  return scrollY > 0 ? "top" : "stay";
}

/** 絵を今すぐ読むか。ふだんは最初の画面と帯域を取り合わないように後で読む */
export const needsPaintings = (hash: string, gallery: { top: number; bottom: number }, viewportHeight: number) =>
  hash === "#arts" || (gallery.top < viewportHeight && gallery.bottom > 0);
