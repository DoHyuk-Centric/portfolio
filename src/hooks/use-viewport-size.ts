"use client";

import { useSyncExternalStore } from "react";

export type ViewportSize = "desktop" | "tablet" | "mobile";

function readSize(): ViewportSize {
  const width = window.innerWidth;
  return width >= 1100 ? "desktop" : width >= 720 ? "tablet" : "mobile";
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/**
 * 화면 너비 구간 (인계서 5절: desktop ≥ 1100 · tablet ≥ 720 · mobile).
 * 캐릭터 크기처럼 CSS로 못 바꾸는 치수에만 쓴다. 서버에서는 desktop으로 그린다.
 */
export function useViewportSize(): ViewportSize {
  return useSyncExternalStore(subscribe, readSize, () => "desktop");
}
