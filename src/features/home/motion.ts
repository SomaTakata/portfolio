import { flowerFlight } from "@/features/intro/flight";
import { videoSources } from "@/features/intro/video-sources";
import { cutout } from "./cutout";
import { brandShrink, bugPose, currentId, rideStep } from "./lib";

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
  // 押すとまばたき
  const blink = (eye: Element) =>
    eye.animate(
      [{ transform: "none" }, { transform: "scaleY(.06)", offset: 0.4 }, { transform: "scaleY(.06)", offset: 0.55 }, { transform: "none" }],
      { duration: 260, easing: "ease-in-out" },
    );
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
    slots.forEach((s, i) => {
      s.style.setProperty("--z", String(1 - 0.12 * Math.min(1, Math.abs(i - x))));
      // 文のない絵は、真ん中にあるときは押せるように見せない
      s.classList.toggle("mid", i === n);
    });
    num.textContent = `${n + 1} / ${slots.length}`;
    prev.disabled = !n;
    next.disabled = n === slots.length - 1;
  };
  const to = (i: number) =>
    gal.scrollTo({
      left: Math.max(0, Math.min(slots.length - 1, i)) * step(),
      behavior: calm.matches ? "instant" : "smooth",
    });
  // 真ん中の絵を押すと裏返って、題名と想いが読める。文のある絵だけに裏がある
  const turn = (slot: HTMLElement, value: boolean, focus = false) => {
    const front = slot.querySelector<HTMLElement>(".front")!;
    const back = slot.querySelector<HTMLElement>(".back");
    if (!back) return;
    slot.classList.toggle("flip", value);
    back.inert = !value;
    front.inert = value;
    front.setAttribute("aria-expanded", String(value));
    if (focus) (value ? back : front).focus({ preventScroll: true });
  };
  let settle: ReturnType<typeof setTimeout>;
  let last = 0;
  on(
    gal,
    "scroll",
    () => {
      paint();
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (at() === last) return;
        last = at();
        slots.forEach((s) => s.classList.contains("flip") && turn(s, false));
        $("#say").textContent = `絵 ${last + 1} / ${slots.length}`;
      }, 250);
    },
    { passive: true },
  );
  slots.forEach((slot, i) => {
    on(slot.querySelector<HTMLElement>(".front")!, "click", () => (at() === i ? turn(slot, true, true) : to(i)));
    const back = slot.querySelector<HTMLElement>(".back");
    if (!back) return;
    on(back, "click", () => {
      if (!String(getSelection())) turn(slot, false, true);
    });
    on(back, "keydown", (e) => {
      if (!["Escape", "Enter", " "].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      turn(slot, false, true);
    });
  });
  on(gal, "keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) {
      e.preventDefault();
      to(at() + d);
    }
  });
  on(prev, "click", () => to(at() - 1));
  on(next, "click", () => to(at() + 1));
  listen("resize", paint);
  paint();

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
  const stopBloom = bloom();

  // 花が咲き、花だけが飛んで Soma の「o」になる。返り値は途中で止める関数
  function bloom(): () => void {
    const stage = $(".stage");
    if (!root.classList.contains("intro")) {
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
      skip.abort();
      video.ontimeupdate = video.onended = video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      if (url) URL.revokeObjectURL(url);
      animations.forEach((animation) => animation.cancel());
      film?.stop();
    };
    const land = () => {
      if (over) return;
      root.classList.remove("intro");
      end();
      stage.hidden = true;
      film?.release();
    };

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
        const response = await fetch(sources.shift()!, { signal: download.signal });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.arrayBuffer();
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
    for (const type of ["pointerdown", "keydown", "wheel", "scroll"] as const) {
      window.addEventListener(type, land, { passive: true, signal: skip.signal });
    }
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
    clearTimeout(settle);
    cancelAnimationFrame(loop);
    cancelAnimationFrame(queued);
    bug.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    eye.getAnimations().forEach((animation) => animation.cancel());
    // 他のページに残すと、カーソルが消えたままになる
    root.classList.remove("intro", "away", "ridden");
    return introPending;
  };
}
