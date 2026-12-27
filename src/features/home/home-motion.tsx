"use client";

import { useEffect, useRef } from "react";
import { startHome } from "./motion";

export function HomeMotion() {
  const introPending = useRef(false);
  useEffect(() => {
    // 開発時は effect が「実行 → 片付け → 実行」になるので、外した intro を戻す
    if (introPending.current) document.documentElement.classList.add("intro");
    const stop = startHome(document.querySelector<HTMLElement>(".onepage")!);
    return () => {
      introPending.current = stop();
    };
  }, []);
  return null;
}
