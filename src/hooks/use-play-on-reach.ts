"use client";

import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "@/lib/motion";

/**
 * 섹션이 화면의 70% 선에 닿으면 등장 연출을 한 번 재생한다.
 * earlyPx를 주면 화면 아래 그만큼 떨어져 있을 때 미리 재생한다 (Hero 기둥에 덮인 뒤 바로 보이도록).
 */
export function usePlayOnReach<T extends HTMLElement>(earlyPx?: number) {
  const ref = useRef<T>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (play) return;
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const node = ref.current;
        if (!node) return;
        const line =
          earlyPx == null ? window.innerHeight * 0.7 : window.innerHeight + earlyPx;
        if (prefersReducedMotion() || node.getBoundingClientRect().top < line) setPlay(true);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [play, earlyPx]);

  return [ref, play] as const;
}
