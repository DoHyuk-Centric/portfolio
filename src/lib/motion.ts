// 움직임 계산에 공통으로 쓰는 작은 도구들

export function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** 사용자가 OS에서 "움직임 줄이기"를 켰는지. 브라우저에서만 부른다. */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
