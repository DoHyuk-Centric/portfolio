import { clamp01, easeOutCubic } from "./motion";

// 끈적한 물방울(goo) 연출: 알약에서 방울 3개가 늘어나다 끊겨 떨어지며 작아진다.
// 방울들은 SVG goo 필터(GOO_FILTER_VALUES) 아래에 두어 알약과 한 덩어리처럼 붙어 보이게 한다.

export const GOO_FILTER_VALUES = "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9";

export type DropSpec = { d: number; dx: number; dy: number; delay: number };
export type Drop = { d: number; x: number; y: number; s: number };

/** 아래로 떨어지는 방울 (헤더 메뉴 · 이메일 복사 버튼). t는 0~1 진행도. */
export function fallingDrops(t: number, specs: DropSpec[]): Drop[] {
  return specs.map((spec) => {
    const k = clamp01((t - spec.delay) / (1 - spec.delay));
    const fall = 0.55 * easeOutCubic(k) + 0.45 * k * k;
    return {
      d: spec.d,
      x: easeOutCubic(k) * spec.dx,
      y: fall * spec.dy,
      s: k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4,
    };
  });
}

/** 옆으로 날아가는 방울 (Skill Level의 Lv 뱃지). */
export function flyingDrops(t: number, specs: DropSpec[]): Drop[] {
  return specs.map((spec) => {
    const k = clamp01((t - spec.delay) / (1 - spec.delay));
    const move = easeOutCubic(k);
    return {
      d: spec.d,
      x: move * spec.dx,
      y: move * spec.dy + k * k * 6,
      s: k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35,
    };
  });
}

export function dropTransform(drop: Drop) {
  return `translate(${drop.x.toFixed(1)}px, ${drop.y.toFixed(1)}px) scale(${drop.s.toFixed(3)})`;
}
