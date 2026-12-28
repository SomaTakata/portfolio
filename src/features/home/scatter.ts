import { mod, noise, outside, scatterLayout, wrapNear } from "./lib";

type Gallery = {
  slots: HTMLElement[];
  /** 裏を閉じて、いま真ん中にある絵の番号を返す */
  leave: () => number;
  /** 戻り先の絵へ、動きなしで送る */
  jump: (i: number) => void;
};

/**
 * 「散らす」を押すと絵が散らばり、上下左右どこまでも動かせる。端まで行くと反対側から出てくる。
 * 返り値で全部止めて、DOM をサーバーが出した形に戻す。
 */
export function startScatter(page: HTMLElement, { slots, leave, jump }: Gallery): () => void {
  const $ = <T extends Element = HTMLElement>(selector: string) => page.querySelector<T>(selector)!;
  const controller = new AbortController();
  const { signal } = controller;
  const on = <K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ) => element.addEventListener(type, handler, { signal, ...options });

  const field = $("#field");
  const mix = $("#mix");
  const unmix = $("#unmix");
  const say = $("#say");
  const calm = matchMedia("(prefers-reduced-motion:reduce)");

  type Picture = { el: HTMLButtonElement; ratio: number; x: number; y: number; w: number; h: number };
  let pics: Picture[] | undefined;
  let others: HTMLElement[] = [];
  let open = false;
  let id = 0;
  let was = 0;
  let hide: ReturnType<typeof setTimeout>;
  // x, y は並びのずれ。k は散らばり具合（0 は元の絵の上、1 は散らばりきり）
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let W = 0;
  let H = 0;
  let k = 0;
  let kv = 0;
  let want = 0;
  let home = { x: 0, y: 0, w: 0 };
  let top = 0;
  let hold: { id: number; x: number; y: number; ox: number; oy: number; log: [number, number, number][] } | null = null;
  let moved = false;
  let drift = true;
  let aim: { x: number; y: number } | null = null;

  const plan = () => {
    const layout = scatterLayout(
      pics!.map((p) => p.ratio),
      innerWidth,
      innerHeight,
    );
    ({ W, H } = layout);
    layout.places.forEach(({ x, y, w, h }, i) => {
      const p = pics![i];
      Object.assign(p, { x, y, w, h });
      p.el.style.width = `${w}px`;
      p.el.style.height = `${h}px`;
    });
  };
  const make = () =>
    slots.map((slot, i) => {
      const image = slot.querySelector<HTMLImageElement>(".front img")!;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pic";
      el.setAttribute("aria-label", `絵 ${i + 1} を大きく見る`);
      const copy = new Image();
      copy.src = image.src;
      copy.alt = "";
      copy.draggable = false;
      el.appendChild(copy);
      field.insertBefore(el, unmix);
      on(el, "click", () => close(i));
      // キーで移った絵は、画面の真ん中へ連れてくる
      on(el, "focus", () => {
        if (!el.matches(":focus-visible") || !want) return;
        drift = false;
        vx = vy = 0;
        const p = pics![i];
        const dx = mod(p.x + x + W / 2 - innerWidth / 2, W) - W / 2;
        const dy = mod(p.y + y + H / 2 - innerHeight / 2, H) - H / 2;
        aim = { x: x - dx, y: y - dy };
      });
      const ratio = Number(image.getAttribute("width")) / Number(image.getAttribute("height"));
      return { el, ratio, x: 0, y: 0, w: 0, h: 0 };
    });
  const draw = () => {
    pics!.forEach((p, i) => {
      // 画面の真ん中から見て一番近い位置に出す。少しずつ遅れて動く
      const px = wrapNear(p.x + x, innerWidth, W);
      const py = wrapNear(p.y + y, innerHeight, H);
      const late = 0.22 * noise(i, 4);
      const e = want ? Math.max(0, (k - late) / (1 - late)) : k;
      const cx = home.x + (px - home.x) * e;
      const cy = home.y + (py - home.y) * e;
      const from = home.w / p.w;
      const s = from + (1 - from) * Math.min(1.05, e);
      p.el.style.transform = `translate(${cx - p.w / 2}px,${cy - p.h / 2}px) scale(${s})`;
      p.el.style.zIndex = i === top && k < 0.97 ? "50" : "1";
      p.el.style.opacity = String(i === top ? 1 : Math.min(1, e * 5));
    });
  };
  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - was) / 1000);
    was = now;
    if (calm.matches) k = want;
    else
      for (let n = 0; n < 4; n++) {
        kv += (((want - k) * (want ? 58 : 90) - kv * (want ? 12.5 : 19)) * dt) / 4;
        k += (kv * dt) / 4;
      }
    if (aim) {
      const q = calm.matches ? 1 : 1 - Math.exp(-dt * 9);
      x += (aim.x - x) * q;
      y += (aim.y - y) * q;
      if (Math.abs(aim.x - x) + Math.abs(aim.y - y) < 0.5) aim = null;
    } else if (!hold) {
      x += vx * dt;
      y += vy * dt;
      const f = Math.exp(-dt * 2.6);
      vx *= f;
      vy *= f;
      if (drift && !calm.matches && want) {
        x -= 14 * dt;
        y -= 9 * dt;
      }
    }
    draw();
    if (!want && k < 0.004 && Math.abs(kv) < 0.1) {
      done();
      return;
    }
    id = requestAnimationFrame(tick);
  };
  const rect = (i: number) => {
    const b = slots[i].querySelector(".front img")!.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width };
  };
  const release = () => {
    others.forEach((el) => (el.inert = false));
    others = [];
  };
  const show = () => {
    if (open) return;
    open = true;
    clearTimeout(hide);
    top = leave();
    pics ??= make();
    home = rect(top);
    k = kv = vx = vy = 0;
    want = 1;
    drift = true;
    aim = null;
    field.hidden = false;
    plan();
    // 今の絵が、散らばったあとも真ん中の近くに残る
    x = innerWidth / 2 - pics[top].x;
    y = innerHeight / 2 - pics[top].y;
    draw();
    void field.offsetWidth;
    field.classList.add("on", "out");
    others = outside<HTMLElement>(field, document.body);
    others.forEach((el) => (el.inert = true));
    field.focus({ preventScroll: true });
    was = performance.now();
    id = requestAnimationFrame(tick);
  };
  const close = (i: number) => {
    if (!want) return;
    want = 0;
    top = i;
    vx = vy = 0;
    hold = aim = null;
    field.classList.remove("out", "grab");
    jump(i);
    home = rect(i);
    say.textContent = `絵 ${i + 1} / ${slots.length}`;
  };
  const done = () => {
    cancelAnimationFrame(id);
    k = 0;
    draw();
    open = false;
    release();
    field.classList.remove("on");
    hide = setTimeout(
      () => {
        field.hidden = true;
      },
      calm.matches ? 0 : 290,
    );
    mix.focus({ preventScroll: true });
  };

  on(mix, "click", show);
  on(unmix, "click", () => close(top));
  on(field, "dragstart", (e) => e.preventDefault());
  on(field, "pointerdown", (e) => {
    if (!e.isPrimary || e.button || !want) return;
    moved = false;
    if ((e.target as Element).closest("#unmix")) return;
    drift = false;
    aim = null;
    vx = vy = 0;
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: x, oy: y, log: [[e.timeStamp, e.clientX, e.clientY]] };
  });
  on(field, "pointermove", (e) => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x;
    const dy = e.clientY - hold.y;
    if (!moved) {
      if (Math.hypot(dx, dy) < 6) return;
      moved = true;
      field.setPointerCapture(e.pointerId);
      field.classList.add("grab");
    }
    x = hold.ox + dx;
    y = hold.oy + dy;
    hold.log.push([e.timeStamp, e.clientX, e.clientY]);
    while (hold.log.length > 2 && e.timeStamp - hold.log[0][0] > 90) hold.log.shift();
  });
  // 離したときの勢いで流れ続ける
  const up = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return;
    const first = hold.log[0];
    const last = hold.log[hold.log.length - 1];
    hold = null;
    field.classList.remove("grab");
    if (moved && e.type === "pointerup" && e.timeStamp - last[0] < 80) {
      const dt = Math.max(16, last[0] - first[0]) / 1000;
      const cap = (v: number) => Math.max(-3200, Math.min(3200, v));
      vx = cap((last[1] - first[1]) / dt);
      vy = cap((last[2] - first[2]) / dt);
      if (calm.matches) vx = vy = 0;
    }
  };
  on(field, "pointerup", up);
  on(field, "pointercancel", up);
  on(
    field,
    "click",
    (e) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true },
  );
  on(
    field,
    "wheel",
    (e) => {
      e.preventDefault();
      if (!want) return;
      drift = false;
      aim = null;
      const m = e.deltaMode === 1 ? 16 : 1;
      x -= e.deltaX * m;
      y -= e.deltaY * m;
    },
    { passive: false },
  );
  on(field, "keydown", (e) => {
    const d = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
    if (d) {
      e.preventDefault();
      drift = false;
      const o: { x: number; y: number } = aim ?? { x, y };
      aim = { x: o.x + d[0] * 160, y: o.y + d[1] * 160 };
    } else if ([" ", "PageDown", "PageUp", "Home", "End"].includes(e.key) && e.target === field) {
      e.preventDefault();
    }
  });
  window.addEventListener(
    "keydown",
    (e) => {
      if (open && e.key === "Escape") {
        e.preventDefault();
        close(top);
      }
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (open && want) plan();
    },
    { signal },
  );

  return () => {
    controller.abort();
    cancelAnimationFrame(id);
    clearTimeout(hide);
    release();
    pics?.forEach((p) => p.el.remove());
    field.classList.remove("on", "out", "grab");
    field.hidden = true;
  };
}
