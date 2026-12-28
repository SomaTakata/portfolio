import { flowerFlight } from "@/features/intro/flight";
import { videoSources } from "@/features/intro/video-sources";
import { cutout } from "./cutout";
import {
  artsInView,
  BLINK_MS,
  blinkClose,
  brandShrink,
  bugPose,
  currentId,
  dragTarget,
  introScroll,
  lidPaths,
  needsPaintings,
  rideStep,
} from "./lib";
import { startScatter } from "./scatter";

/**
 * トップページの動き。サーバーが出した要素を直接動かす。
 * 返り値で全部止める。止めたとき登場の途中だったら true を返す。
 */
export function startHome(page: HTMLElement): () => boolean {
  const $ = <T extends Element = HTMLElement>(selector: string) => page.querySelector<T>(selector)!;
  const $$ = <T extends Element = HTMLElement>(selector: string) => [...page.querySelectorAll<T>(selector)];
  const root = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;
  const listen = <K extends keyof WindowEventMap>(
    type: K,
    handler: (event: WindowEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ) => window.addEventListener(type, handler, { signal, ...options });
  const on = <K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    options: AddEventListenerOptions = {},
  ) => element.addEventListener(type, handler, { signal, ...options });

  const menu = $("#menu");
  const tog = $("#tog");
  const home = $("#home");
  const gal = $(".gal");
  const slots = $$(".slot");
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const sections = ["about", "works", "blog", "arts", "contacts"].map((id) => $(`#${id}`));

  // 絵は HTML では lazy。登場の後（登場がなければ load の後）にまとめて読んで、Arts で待たせない
  let asked = false;
  const loadPaintings = () => {
    if (asked) return;
    asked = true;
    for (const image of $$<HTMLImageElement>("#arts img, #mix img")) image.loading = "eager";
  };

  // メニュー
  const mark = () => {
    const spot = (el: Element) => ({ id: el.id, top: el.getBoundingClientRect().top });
    const id = currentId(sections.map(spot), ["#skills", "#experience"].map((s) => spot($(s))), scrollY, innerHeight);
    for (const a of $$<HTMLAnchorElement>(".big a")) {
      if (id && a.hash === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  };
  const open = (value: boolean) => {
    if (value) mark();
    menu.classList.toggle("open", value);
    tog.setAttribute("aria-expanded", String(value));
    $("#lab").textContent = value ? "close" : "menu";
  };
  on(tog, "click", () => open(!menu.classList.contains("open")));
  listen("pointerdown", (e) => {
    if (!menu.contains(e.target as Node)) open(false);
  });
  listen("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      open(false);
      tog.focus();
    }
  });

  const go = (hash: string) => {
    const el = document.getElementById(hash.slice(1));
    if (!el || el === home) scrollTo({ top: 0 });
    else el.scrollIntoView();
  };
  on(page, "click", (e) => {
    const a = (e.target as Element).closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    open(false);
    const hash = a.getAttribute("href")!;
    try {
      history.replaceState(null, "", hash);
    } catch {}
    go(hash);
    fly();
  });
  listen("hashchange", () => {
    go(location.hash);
    fly();
  });

  // 会社名に乗せると、カーソルがその会社のアイコンになる（マウスのときだけ）
  const cur = $(".cur");
  const curImage = cur.firstElementChild as HTMLImageElement;
  const companies = $$(".co[data-i]");
  const icon = (a: HTMLElement) => `/site/icons/${a.dataset.i}.webp`;
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) companies.forEach((a) => (new Image().src = icon(a)));
  const put = (e: PointerEvent) => {
    cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  };
  for (const a of companies) {
    on(a, "pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      curImage.src = icon(a);
      put(e);
      cur.classList.add("on");
    });
    on(a, "pointermove", put);
    on(a, "pointerleave", () => cur.classList.remove("on"));
  }

  // 大きな Soma と、パソコンでカーソルに乗り移る花
  const brand = $("#brand");
  const spot = $("#spot");
  const veil = $(".veil");
  const pc = matchMedia("(hover:hover) and (pointer:fine) and (min-width:701px)");
  const bug = $(".bug");
  const nest = $(".brand .o");
  let mouse: { x: number; y: number } | null = null;
  let ride = 0;
  let then = 0;
  let loop = 0;
  const hop = (now: number) => {
    loop = 0;
    const want = pc.matches && mouse && !root.classList.contains("intro") && scrollY > innerHeight * 0.1 ? 1 : 0;
    const dt = then ? Math.min(50, now - then) : 16;
    then = now;
    ride = rideStep(ride, want, dt, calm.matches || !pc.matches);
    root.classList.toggle("away", ride > 0);
    root.classList.toggle("ridden", ride > 0.92);
    if (ride > 0 && mouse) {
      const { x, y, scale, rotate } = bugPose({
        nest: nest.getBoundingClientRect(),
        fontSize: parseFloat(getComputedStyle(brand).fontSize),
        mouse,
        ride,
      });
      bug.style.transform = `translate(${x}px,${y}px) scale(${scale}) rotate(${rotate}deg)`;
    }
    if (ride !== want) loop = requestAnimationFrame(hop);
    else then = 0;
  };
  const wake = () => {
    loop ||= requestAnimationFrame(hop);
  };
  listen(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      mouse = { x: e.clientX, y: e.clientY };
      const target = e.target as Element;
      bug.classList.toggle("on-link", !!target.closest?.("a,button"));
      bug.classList.toggle("gone", !!target.closest?.(".co[data-i]"));
      wake();
    },
    { passive: true },
  );
  on(root, "pointerleave", () => bug.classList.add("gone"));
  // まばたき。上まぶたが下りて閉じきり、ふわっと開く。花びらも少し弾む
  const lids = new Map<Element, number>();
  const bounces = new Map<Element, Animation>();
  const lid = (eye: Element, close: number) => {
    const shut = eye.querySelector<SVGElement>(".shut")!;
    const paths = lidPaths(close);
    // inherit にして、花がカーソルへ移って隠れている間は、まぶただけが残らないようにする
    shut.style.visibility = paths ? "inherit" : "";
    if (!paths) return;
    for (const name of ["lash", "skin", "under", "hair"] as const) {
      shut.querySelector(`.${name}`)!.setAttribute("d", paths[name]);
    }
    shut.querySelector<SVGElement>(".under")!.style.opacity = String(paths.underOpacity);
  };
  const blink = (eye: Element) => {
    cancelAnimationFrame(lids.get(eye)!);
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.max(0, now - start);
      lid(eye, blinkClose(t));
      if (t < BLINK_MS) lids.set(eye, requestAnimationFrame(frame));
    };
    lids.set(eye, requestAnimationFrame(frame));
    if (calm.matches) return;
    bounces.get(eye)?.cancel();
    // scale は transform と別なので、登場やカーソルの動きとぶつからない
    bounces.set(
      eye,
      eye.parentElement!.animate(
        { scale: ["1 1", "1.05 .93", "1.05 .93", ".975 1.035", "1 1"], offset: [0, 0.2, 0.32, 0.7, 1] },
        { duration: 480, easing: "ease-out" },
      ),
    );
  };
  const stopBlink = () => {
    lids.forEach((frame, eye) => {
      cancelAnimationFrame(frame);
      lid(eye, 0);
    });
    bounces.forEach((animation) => animation.cancel());
  };
  listen("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || ride <= 0) return;
    blink(bug.querySelector("svg")!);
  });
  // 縮んだ花は小さくて狙いにくいので、名前のどこを押してもまばたきする。
  // click なので、指を置いただけやスクロールでは動かない
  const eye = $(".brand .fl svg");
  on(brand, "click", () => blink(eye));
  const fly = () => {
    wake();
    const { x, y, s, p } = brandShrink({
      spot: spot.getBoundingClientRect(),
      scrollY,
      headTop: $("#about h2").getBoundingClientRect().top,
      clientWidth: root.clientWidth,
      brandWidth: brand.offsetWidth,
      fontSize: parseFloat(getComputedStyle(brand).fontSize),
      calm: calm.matches,
      pc: pc.matches,
    });
    brand.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    veil.classList.toggle("on", p === 1);
    const gallery = gal.getBoundingClientRect();
    menu.classList.toggle("arts", artsInView(gallery, innerHeight));
    // 読み終わる前に Arts へ来たら、待たずに読む
    if (needsPaintings(location.hash, gallery, innerHeight)) loadPaintings();
  };
  let queued = 0;
  const ask = () => {
    queued ||= requestAnimationFrame(() => {
      queued = 0;
      fly();
    });
  };
  listen("scroll", ask, { passive: true });
  listen("resize", ask);

  // 絵
  const num = $("#num");
  const prev = $<HTMLButtonElement>("#prev");
  const next = $<HTMLButtonElement>("#next");
  const step = () => slots[0].offsetWidth;
  const at = () => Math.round(gal.scrollLeft / step());
  const paint = () => {
    const x = gal.scrollLeft / step();
    const n = at();
    slots.forEach((s, i) => s.style.setProperty("--z", String(1 - 0.12 * Math.min(1, Math.abs(i - x)))));
    num.textContent = `${n + 1} / ${slots.length}`;
    prev.disabled = !n;
    next.disabled = n === slots.length - 1;
  };
  // goal は行き先の番号。動いている途中に続けて押しても、押した数だけ進む
  let goal = 0;
  let last = 0;
  let settling: ReturnType<typeof setTimeout>;
  // マウスでつかんでいる間の状態
  let held: { x: number; left: number; from: number; v: number; px: number; pt: number } | null = null;
  let dragged = false;
  const to = (i: number) => {
    goal = Math.max(0, Math.min(slots.length - 1, i));
    if (goal !== last) face();
    gal.scrollTo({ left: goal * step(), behavior: calm.matches ? "instant" : "smooth" });
    settle();
  };
  const settle = () => {
    clearTimeout(settling);
    settling = setTimeout(() => {
      if (held) return;
      gal.classList.remove("drag");
      goal = at();
      if (goal === last) return;
      last = goal;
      face();
      $("#say").textContent = `絵 ${last + 1} / ${slots.length}`;
    }, 180);
  };
  on(
    gal,
    "scroll",
    () => {
      paint();
      settle();
    },
    { passive: true },
  );

  // マウスでつかんで送る（指は元のスクロールのまま）
  on(gal, "dragstart", (e) => e.preventDefault());
  on(gal, "pointerdown", (e) => {
    dragged = false;
    if (e.pointerType !== "mouse" || e.button) return;
    held = { x: e.clientX, left: gal.scrollLeft, from: at(), v: 0, px: e.clientX, pt: e.timeStamp };
  });
  listen("pointermove", (e) => {
    if (!held) return;
    const d = e.clientX - held.x;
    if (!dragged) {
      if (Math.abs(d) < 6) return;
      // 裏の文を選んでいるときは送らない
      if ((e.target as Element).closest?.(".linen") && String(getSelection())) {
        held = null;
        return;
      }
      dragged = true;
      gal.classList.add("drag");
      face();
    }
    const dt = Math.max(1, e.timeStamp - held.pt);
    held.v = 0.6 * held.v + (0.4 * (held.px - e.clientX)) / dt;
    held.px = e.clientX;
    held.pt = e.timeStamp;
    gal.scrollLeft = held.left - d;
  });
  const drop = (e: PointerEvent) => {
    if (!held) return;
    const h = held;
    held = null;
    if (dragged) to(dragTarget({ from: h.from, position: gal.scrollLeft / step(), velocity: h.v, idle: e.timeStamp - h.pt }));
  };
  listen("pointerup", drop);
  listen("pointercancel", drop);
  on(
    gal,
    "click",
    (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true },
  );

  // 真ん中の絵を押すと、キャンバスごと回って裏が見える。押した側が奥へ行く。途中で押しても続きから回る
  const spins = slots.map((slot) => ({
    a: 0,
    v: 0,
    goal: 0,
    id: 0,
    sheet: slot.querySelector<HTMLElement>(".sheet")!,
    front: slot.querySelector<HTMLElement>(".front")!,
    back: slot.querySelector<HTMLElement>(".back")!,
    edges: [...slot.querySelectorAll<HTMLElement>(".edge")],
    // 見える面になったらフォーカスを移す先
    target: null as HTMLElement | null,
  }));
  type Spin = (typeof spins)[number];
  // 角度に合わせて、見える面・厚み・影を決める
  const pose = (o: Spin) => {
    const r = (o.a * Math.PI) / 180;
    const sin = Math.abs(Math.sin(r));
    const behind = Math.cos(r) < 0;
    const flat = sin < 0.002;
    o.sheet.style.transform =
      flat && !behind ? "" : `translateZ(${-sin * o.sheet.offsetWidth * 0.55}px) rotateY(${o.a}deg)`;
    o.sheet.style.setProperty("--sh", (sin * 0.3).toFixed(3));
    o.front.style.visibility = behind ? "hidden" : "visible";
    o.back.style.visibility = behind ? "visible" : "hidden";
    for (const edge of o.edges) edge.style.visibility = flat ? "hidden" : "visible";
    // 隠れた面にはフォーカスできないので、見えてから移す
    if (o.target && o.target === (behind ? o.back : o.front)) {
      o.target.focus({ preventScroll: true });
      o.target = null;
    }
  };
  // 目標の角度までばねで回す
  const run = (o: Spin) => {
    if (calm.matches) {
      o.a = o.goal;
      o.v = 0;
      pose(o);
      return;
    }
    if (o.id) return;
    let was = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - was) / 1000);
      was = now;
      for (let k = 0; k < 4; k++) {
        o.v += (((o.goal - o.a) * 62 - o.v * 12.2) * dt) / 4;
        o.a += (o.v * dt) / 4;
      }
      if (Math.abs(o.goal - o.a) < 0.08 && Math.abs(o.v) < 1) {
        o.a = o.goal % 360;
        o.goal = o.a;
        o.v = 0;
        o.id = 0;
      } else o.id = requestAnimationFrame(frame);
      pose(o);
    };
    o.id = requestAnimationFrame(frame);
  };
  const turn = (i: number, value: boolean, focus = false, dir = 1) => {
    const o = spins[i];
    slots[i].classList.toggle("flip", value);
    gal.classList.toggle("read", !!gal.querySelector(".flip"));
    o.goal = value ? Math.round(o.a / 360) * 360 + 180 * dir : Math.round((o.goal + 180 * dir) / 360) * 360;
    o.back.inert = !value;
    o.front.inert = value;
    o.front.setAttribute("aria-expanded", String(value));
    o.target = focus ? (value ? o.back : o.front) : null;
    run(o);
  };
  const face = () => slots.forEach((slot, i) => slot.classList.contains("flip") && turn(i, false));
  // 左半分を押したら -1。キーで押したときは 1
  const side = (e: MouseEvent, el: Element) => {
    const box = el.getBoundingClientRect();
    return e.detail && e.clientX < box.left + box.width / 2 ? -1 : 1;
  };
  slots.forEach((slot, i) => {
    const { front, back } = spins[i];
    on(front, "click", (e) => (at() === i ? turn(i, true, true, side(e, slot)) : to(i)));
    on(back, "click", (e) => {
      if (!String(getSelection())) turn(i, false, true, side(e, slot));
    });
    on(back, "keydown", (e) => {
      if (!["Escape", "Enter", " "].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      turn(i, false, true);
    });
  });
  // 初めて見えたとき、最初の絵が少しだけ振り向いて、裏があると知らせる
  let peek: ReturnType<typeof setTimeout>;
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      const o = spins[0];
      if (calm.matches || at() || o.goal || o.id) return;
      peek = setTimeout(() => {
        if (o.id || o.goal || at()) return;
        o.v = -190;
        run(o);
      }, 350);
    },
    { threshold: 0.75 },
  );
  seen.observe(slots[0]);
  on(gal, "keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) {
      e.preventDefault();
      to(goal + d);
    }
  });
  on(prev, "click", () => to(goal - 1));
  on(next, "click", () => to(goal + 1));
  listen("resize", paint);
  paint();
  const stopScatter = startScatter(page, {
    slots,
    leave: () => {
      face();
      return at();
    },
    jump: (i) => {
      last = goal = i;
      gal.classList.add("drag");
      gal.scrollTo({ left: i * step(), behavior: "instant" });
      paint();
      settle();
    },
  });
  // 裏返しを止めて、サーバーが出した形に戻す
  const stopGallery = () => {
    seen.disconnect();
    clearTimeout(peek);
    clearTimeout(settling);
    gal.classList.remove("drag", "read");
    spins.forEach((o, i) => {
      cancelAnimationFrame(o.id);
      slots[i].classList.remove("flip");
      slots[i].style.removeProperty("--z");
      o.sheet.removeAttribute("style");
      for (const el of [o.front, o.back, ...o.edges]) el.style.removeProperty("visibility");
      o.front.inert = false;
      o.back.inert = true;
      o.front.setAttribute("aria-expanded", "false");
    });
  };

  if (location.hash && location.hash !== "#home") {
    // 文字の読み込みで高さが変わるので、触られていなければ読み込み後に位置を合わせ直す
    let touched = false;
    for (const type of ["pointerdown", "wheel", "touchstart", "keydown"] as const) {
      listen(type, () => (touched = true), { once: true, passive: true });
    }
    go(location.hash);
    document.fonts?.ready.then(() => {
      if (!touched && !signal.aborted) go(location.hash);
    });
  }
  fly();
  if (!root.classList.contains("intro")) {
    if (document.readyState === "complete") loadPaintings();
    else listen("load", loadPaintings);
  }
  const stopBloom = bloom();

  // 花が咲き、花だけが飛んで Soma の「o」になる。返り値は途中で止める関数
  function bloom(): () => void {
    const stage = $(".stage");
    // head が始めた動画の取得。一度だけ使う（開発時の2回目や、戻ってきたときは自分で取る）
    const early = window.__bloom;
    window.__bloom = undefined;
    // head が再読み込みで止めた位置の復元を戻す。ブラウザは load の直後に復元するので、
    // その前に戻すと、早く飛ばした人が前の位置へ飛ばされる。少し後まで待つ
    const restore = () => {
      const auto = () =>
        setTimeout(() => {
          history.scrollRestoration = "auto";
        }, 500);
      if (document.readyState === "complete") auto();
      else window.addEventListener("load", auto, { once: true });
    };
    if (!root.classList.contains("intro")) {
      early?.controller.abort();
      restore();
      stage.hidden = true;
      return () => {};
    }
    const video = stage.querySelector("video")!;
    const stem = $(".stem");
    const flower = $(".brand .fl");
    const [s, m, a] = $$(".brand b");
    const canvas = stage.querySelector("canvas")!;
    const film = cutout(video, canvas);
    if (film) stage.classList.add("cut");
    else canvas.hidden = true;
    const shown: Element = film ? canvas : video;

    const animations: Animation[] = [];
    const download = new AbortController();
    const skip = new AbortController();
    let guard: ReturnType<typeof setTimeout>;
    let url: string | undefined;
    let over = false;
    let flying = false;

    const end = () => {
      if (over) return;
      over = true;
      clearTimeout(guard);
      download.abort();
      early?.controller.abort();
      skip.abort();
      video.ontimeupdate = video.onended = video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      if (url) URL.revokeObjectURL(url);
      animations.forEach((animation) => animation.cancel());
      film?.stop();
      restore();
    };
    const land = () => {
      if (over) return;
      root.classList.remove("intro");
      end();
      stage.hidden = true;
      film?.release();
      loadPaintings();
    };

    // 再読み込みは、いちばん上から。Chrome は manual にしても前の位置へ戻すことがある。
    // history.scrollRestoration は開発時の二重実行で auto に戻るので、ここでは読まない
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const reloaded = navigation?.type === "reload";
    const toTop = () => {
      scrollTo({ top: 0, behavior: "instant" });
      fly();
    };
    if (reloaded) {
      history.scrollRestoration = "manual";
      if (scrollY > 0) toTop();
    }

    if (scrollY > 10) {
      land();
      return end;
    }

    const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = el.animate(frames, { fill: "both", ...options });
      animations.push(animation);
      return animation;
    };
    const move = () => {
      if (over || flying) return;
      flying = true;
      clearTimeout(guard);
      // 飛ぶ動きが止まっても、中身は必ず出す
      guard = setTimeout(land, 3000);
      video.pause();
      const box = flower.getBoundingClientRect();
      const { scale: q, dx, dy } = flowerFlight(stage.getBoundingClientRect(), box);
      const at = (x: number, y: number, k: number, d: number) => `translate(${x}px,${y}px) scale(${k}) rotate(${d}deg)`;
      play(flower, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      play(shown, [{ opacity: 1 }, { opacity: 0 }], { delay: 140, duration: 1 });
      play(stem, [{ opacity: 0 }, { opacity: 1 }], { delay: 120, duration: 1 });
      play(stem, [{ transform: "none" }, { transform: "scale(1,1.03)", offset: 0.25 }, { transform: "scale(.6,0)" }], {
        delay: 330,
        duration: 520,
        easing: "ease-in",
      });
      play(
        flower,
        [
          { transform: at(dx, dy, q, 0), easing: "ease-out" },
          { transform: at(dx, dy - 0.05 * box.height, q * 1.04, 10), offset: 0.28, easing: "cubic-bezier(.6,0,.25,1)" },
          { transform: at(0, 0, 0.92, -372), offset: 0.8, easing: "ease-out" },
          { transform: at(0, 0, 1.05, -358), offset: 0.9, easing: "ease-in-out" },
          { transform: at(0, 0, 1, -360) },
        ],
        { delay: 140, duration: 1250 },
      );
      const slide = (el: Element, x: number) =>
        play(el, [{ opacity: 0, transform: `translateX(${x}em)` }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: "none" }], {
          delay: 960,
          duration: 520,
          easing: "cubic-bezier(.2,1.35,.4,1)",
        });
      slide(s, 0.3);
      slide(m, -0.3);
      slide(a, -0.3).onfinish = land;
    };

    // 静的アセットは Range に 200 を返し、iOS の Safari は <video src=URL> を再生できない。
    // 丸ごと取得して blob の URL で渡す
    const sources = videoSources((type) => video.canPlayType(type));
    const load = async () => {
      try {
        const src = sources.shift()!;
        const get = async () => {
          const response = await fetch(src, { signal: download.signal });
          if (!response.ok) throw new Error(String(response.status));
          return response.arrayBuffer();
        };
        const data = await (early?.src === src ? early.data : get());
        if (over) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob([data], { type: "video/mp4" }));
        video.src = url;
        video.muted = true;
        video.defaultPlaybackRate = video.playbackRate = 1.7;
        video.play().catch((error: DOMException) => {
          // 読めない動画は onerror で扱う
          if (!over && error.name !== "AbortError" && error.name !== "NotSupportedError") land();
        });
      } catch {
        land();
      }
    };
    video.ontimeupdate = () => {
      if (video.currentTime > 4.35) move();
    };
    video.onended = move;
    video.onerror = () => (sources.length ? load() : land());
    for (const type of ["pointerdown", "keydown", "wheel"] as const) {
      window.addEventListener(type, land, { passive: true, signal: skip.signal });
    }
    // 回線が遅いと head が登場をやめる
    window.addEventListener("intro:give-up", land, { signal: skip.signal });
    window.addEventListener(
      "scroll",
      () => {
        const action = introScroll(reloaded, scrollY);
        if (action === "land") land();
        else if (action === "top") toTop();
      },
      { passive: true, signal: skip.signal },
    );
    guard = setTimeout(() => {
      if (video.currentTime < 0.1) land();
      else guard = setTimeout(move, 3500);
    }, 3500);
    load();
    return end;
  }

  return () => {
    const introPending = root.classList.contains("intro");
    controller.abort();
    stopBloom();
    stopScatter();
    menu.classList.remove("arts");
    stopGallery();
    cancelAnimationFrame(loop);
    cancelAnimationFrame(queued);
    bug.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    stopBlink();
    // 他のページに残すと、カーソルが消えたままになる
    root.classList.remove("intro", "away", "ridden");
    return introPending;
  };
}
