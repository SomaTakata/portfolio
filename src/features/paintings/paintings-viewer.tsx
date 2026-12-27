"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { initialWheel, wheelStep } from "./wheel";

export type Painting = { file: string; src: string; width: number; height: number };

/** 1枚ずつ大きく見せる。ホイール・矢印・クリック・スワイプで送る。 */
export function PaintingsViewer({ paintings }: { paintings: Painting[] }) {
  const t = useTranslations("paintings");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(index: number) => void>(() => {});
  const atRef = useRef<() => number>(() => 0);
  const [current, setCurrent] = useState(0);
  const total = paintings.length;

  useEffect(() => {
    const scroller = scrollerRef.current!;
    const frames = scroller.querySelectorAll<HTMLElement>(".gal-frame");
    const step = () => (scroller.firstElementChild as HTMLElement).offsetWidth;
    const at = () => Math.round(scroller.scrollLeft / step());
    const clamp = (i: number) => Math.max(0, Math.min(total - 1, i));

    const paint = () => {
      const position = scroller.scrollLeft / step();
      frames.forEach((frame, i) => {
        const d = Math.min(1, Math.abs(i - position));
        frame.style.transform = `scale(${1 - 0.14 * d})`;
        (frame.lastElementChild as HTMLElement).style.opacity = String(Math.max(0, 1 - d * 2.5));
      });
      setCurrent(at());
    };

    // 端から反対の端へは回り込む。離れた絵へは一気に移る
    const go = (index: number) => {
      const next = (index + total) % total;
      const far = Math.abs(next - at()) > 1;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollTo({ left: next * step(), behavior: far || calm ? "instant" : "smooth" });
    };
    goRef.current = go;
    atRef.current = at;

    let wheel = initialWheel;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const result = wheelStep(wheel, {
        now: performance.now(),
        deltaX: e.deltaX,
        deltaY: e.deltaY,
        deltaMode: e.deltaMode,
      });
      wheel = result.state;
      if (result.step) go(clamp(at() + result.step));
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const direction = {
        ArrowDown: 1,
        ArrowRight: 1,
        PageDown: 1,
        ArrowUp: -1,
        ArrowLeft: -1,
        PageUp: -1,
      }[e.key];
      if (!direction) return;
      e.preventDefault();
      go(clamp(at() + direction));
    };

    paint();
    scroller.addEventListener("scroll", paint, { passive: true });
    scroller.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", paint);
    window.addEventListener("keydown", onKey);
    return () => {
      scroller.removeEventListener("scroll", paint);
      scroller.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", paint);
      window.removeEventListener("keydown", onKey);
    };
  }, [total]);

  return (
    <div
      ref={scrollerRef}
      className="gal-scroller"
      tabIndex={0}
      role="group"
      aria-label={t("label", { count: total })}
    >
      {paintings.map((painting, i) => (
        <div key={painting.file} className="gal-slot">
          <div className="gal-frame">
            <button
              type="button"
              aria-label={t("alt", { number: i + 1 })}
              onClick={() => goRef.current(atRef.current() === i ? i + 1 : i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={painting.src}
                alt=""
                width={painting.width}
                height={painting.height}
                loading={Math.abs(i - current) <= 2 ? "eager" : "lazy"}
                draggable={false}
                style={{ "--ratio": painting.width / painting.height } as React.CSSProperties}
              />
            </button>
            <span className="gal-count">
              {i + 1} / {total}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
