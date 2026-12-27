"use client";

import { useEffect, useRef, useState } from "react";
import { flowerFlight } from "./flight";

type Phase = "pending" | "playing" | "done";

// 再読み込みまで残る。サイト内でトップへ戻ったときは流さない。
let played = false;

/**
 * 花が咲いてロゴの「o」になる登場。子はロゴ（data-logo を持つ要素）。
 * サーバーでは "pending"（ロゴは CSS で隠し、JS が来なければ時間で出す）。
 */
export function Intro({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>(() => (played ? "done" : "pending"));
  const skipped = useRef(phase === "done");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (skipped.current || !root) return;
    played = true;

    const part = (name: string) => root.querySelector<HTMLElement>(`[data-logo="${name}"]`)!;
    const s = part("s");
    const flower = part("flower");
    const ma = part("ma");
    const stage = root.querySelector<HTMLElement>(".intro-stage");
    const video = stage?.querySelector("video");
    const stem = stage?.querySelector<HTMLElement>(".intro-stem");

    const animations: Animation[] = [];
    let guard: ReturnType<typeof setTimeout>;
    let flying = false;
    let over = false;

    const off = () => {
      clearTimeout(guard);
      window.removeEventListener("pointerdown", land);
      window.removeEventListener("keydown", land);
    };

    function land() {
      if (over) return;
      over = true;
      off();
      video?.pause();
      // アニメを外す前に表示側へ切り替えて、空白の1コマを作らない
      root!.dataset.phase = "done";
      animations.forEach((a) => a.cancel());
      setPhase("done");
    }

    // CSS の時限表示や reduced-motion でもう見えているなら、流さない
    if (
      !stage ||
      !video ||
      !stem ||
      getComputedStyle(s).opacity !== "0" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      land();
      return;
    }

    const fly = () => {
      if (over || flying) return;
      flying = true;
      clearTimeout(guard);
      video.pause();

      const box = flower.getBoundingClientRect();
      const { scale, dx, dy } = flowerFlight(stage.getBoundingClientRect(), box);
      const at = (x: number, y: number, q: number, r: number) =>
        `translate(${x}px, ${y}px) scale(${q}) rotate(${r}deg)`;
      const animate = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
        const animation = el.animate(frames, { fill: "both", ...options });
        animations.push(animation);
        return animation;
      };

      animate(flower, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      animate(video, [{ opacity: 1 }, { opacity: 0 }], { delay: 140, duration: 1 });
      animate(stem, [{ opacity: 0 }, { opacity: 1 }], { delay: 120, duration: 1 });
      animate(
        stem,
        [{ transform: "none" }, { transform: "scale(1, 1.03)", offset: 0.25 }, { transform: "scale(0.6, 0)" }],
        { delay: 330, duration: 520, easing: "ease-in" },
      );
      animate(
        flower,
        [
          { transform: at(dx, dy, scale, 0), easing: "ease-out" },
          { transform: at(dx, dy - 0.05 * box.height, scale * 1.04, 10), offset: 0.28, easing: "cubic-bezier(.6,0,.25,1)" },
          { transform: at(0, 0, 0.92, -372), offset: 0.8, easing: "ease-out" },
          { transform: at(0, 0, 1.05, -358), offset: 0.9, easing: "ease-in-out" },
          { transform: at(0, 0, 1, -360) },
        ],
        { delay: 140, duration: 1250 },
      );
      const slideOut = (el: Element, x: number) =>
        animate(
          el,
          [
            { opacity: 0, transform: `translateX(${x}em)` },
            { opacity: 1, offset: 0.3 },
            { opacity: 1, transform: "none" },
          ],
          { delay: 960, duration: 520, easing: "cubic-bezier(.2,1.35,.4,1)" },
        );
      slideOut(s, 0.3);
      slideOut(ma, -0.3).onfinish = land;
    };

    root.dataset.phase = "playing";
    setPhase("playing");

    video.ontimeupdate = () => {
      if (video.currentTime > 4.35) fly();
    };
    video.onended = fly;
    video.onerror = land;
    // <source> を使うと読み込み失敗は最後の source に届く。hydration より前に失敗していることもある
    const lastSource = video.querySelector("source:last-of-type");
    lastSource?.addEventListener("error", land);
    window.addEventListener("pointerdown", land);
    window.addEventListener("keydown", land);

    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      land();
    } else {
      video.muted = true;
      video.playbackRate = 1.7;
      video.currentTime = 0;
      guard = setTimeout(() => {
        if (video.currentTime < 0.1) land();
        else guard = setTimeout(fly, 3500);
      }, 2500);
      video.play()?.catch((error: DOMException) => {
        if (error.name !== "AbortError") land();
      });
    }

    return () => {
      over = true;
      off();
      lastSource?.removeEventListener("error", land);
      video.ontimeupdate = video.onended = video.onerror = null;
      video.pause();
      animations.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div ref={rootRef} className="intro" data-phase={phase}>
      <noscript>
        <style>{`.intro [data-logo]{opacity:1!important;animation:none!important}`}</style>
      </noscript>
      {phase !== "done" && (
        <div className="intro-stage" aria-hidden="true">
          <video autoPlay muted playsInline preload="auto">
            <source src="/intro/bloom-v1.mp4" type='video/mp4; codecs="hvc1.1.6.L120.90"' />
            <source src="/intro/bloom-720-v1.mp4" type="video/mp4" />
          </video>
          <div className="intro-stem">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/intro/flower-stem-v1.webp" alt="" />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
