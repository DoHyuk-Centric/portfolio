import { prefersReducedMotion } from "./motion";

const HEADER_HEIGHT = 64;
let glideRaf = 0;

/**
 * 같은 페이지 안의 섹션으로 부드럽게 이동한다. 거리에 맞춘 시간(0.6~1.2초)으로 움직이고,
 * 고정 헤더(64px)에 가리지 않게 그만큼 위에서 멈춘다. id가 "top"이면 맨 위로.
 * 헤더가 따라오지 않는 페이지(프로젝트 상세)는 offset에 0을 넘겨 섹션 윗변에 딱 맞춘다.
 * 대상 섹션이 없으면 false를 돌려준다 (호출한 쪽이 기본 링크 동작에 맡기도록).
 */
export function glideTo(id: string, offset = HEADER_HEIGHT) {
  const node = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !node) return false;

  const doc = document.scrollingElement || document.documentElement;
  const from = window.scrollY;
  const max = doc.scrollHeight - window.innerHeight;
  const to = node
    ? Math.max(0, Math.min(max, node.getBoundingClientRect().top + from - offset))
    : 0;

  cancelAnimationFrame(glideRaf);
  if (prefersReducedMotion()) {
    window.scrollTo(0, to);
    return true;
  }

  const duration = Math.min(1200, 600 + Math.abs(to - from) * 0.12);
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const startedAt = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - startedAt) / duration);
    window.scrollTo(0, from + (to - from) * ease(t));
    if (t < 1) glideRaf = requestAnimationFrame(tick);
  };
  glideRaf = requestAnimationFrame(tick);
  return true;
}
