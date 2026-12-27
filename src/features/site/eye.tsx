"use client";

import { useEffect, useId, useRef } from "react";

const APERTURE =
  "M73 250 C88 224 105 200 125 183 C178 143 245 118 328 132 C370 145 395 178 395 215 C395 300 320 368 235 368 C160 365 95 310 73 250Z";

/** 花の中の目。カーソルを追う。 */
export function Eye({ lookAtCenter = false }: { lookAtCenter?: boolean }) {
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const irisRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const look = (x: number, y: number) => {
      const svg = svgRef.current;
      const iris = irisRef.current;
      if (!svg || !iris) return;
      // 登場の途中は動画の目と重ねるので動かさない
      const phase = svg.closest<HTMLElement>("[data-phase]")?.dataset.phase;
      if (phase && phase !== "done") return;
      const box = svg.getBoundingClientRect();
      const dx = x - box.left - box.width / 2;
      const dy = y - box.top - box.height / 2;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / box.width);
      iris.style.transform = `translate(${(dx / d) * k * 42}px, ${(dy / d) * k * 32}px)`;
    };
    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY);
    window.addEventListener("pointermove", onMove);
    if (lookAtCenter) look(window.innerWidth / 2, window.innerHeight / 2);
    return () => window.removeEventListener("pointermove", onMove);
  }, [lookAtCenter]);

  return (
    <svg ref={svgRef} className="logo-eye" viewBox="-370 -390 1200 1200" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d={APERTURE} />
        </clipPath>
      </defs>
      <path d={APERTURE} fill="#fdb9ab" />
      <g clipPath={`url(#${clipId})`}>
        <g ref={irisRef} className="logo-iris">
          <circle cx="235" cy="190" r="107" fill="#000" />
          <path
            d="M163 178 C158 238 196 265 235 264 C280 262 311 225 305 168 C302 155 294 157 294 170 C290 215 265 235 235 235 C200 235 176 210 169 178 C167 172 163 173 163 178Z"
            fill="#2846cf"
          />
        </g>
      </g>
    </svg>
  );
}
