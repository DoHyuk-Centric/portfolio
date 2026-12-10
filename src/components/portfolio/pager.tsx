"use client";

import { useId, type CSSProperties } from "react";

import { useViewportSize, type ViewportSize } from "@/hooks/use-viewport-size";

type PagerProps = { label: string; count: number; page: number; onGo: (page: number) => void };

// 화살표 지름 · 점 한 칸 폭 · 회색 점 지름 · 노란 덩어리 지름
const SIZES: Record<ViewportSize, { arrow: number; cell: number; dot: number; head: number }> = {
  desktop: { arrow: 40, cell: 30, dot: 12, head: 18 },
  tablet: { arrow: 36, cell: 28, dot: 11, head: 16 },
  mobile: { arrow: 30, cell: 24, dot: 9, head: 14 },
};

const ARROW_CLASS =
  "grid place-items-center rounded-full border border-[#E8E8E8] bg-white p-0 text-ink shadow-[0_2px_6px_-3px_rgba(0,0,0,0.2)] transition-opacity duration-200";

// ==================== 조각: 이전 · 다음 화살표 ====================
type ArrowProps = { label: string; path: string; off: boolean; size: number; onClick: () => void };

function ArrowButton({ label, path, off, size, onClick }: ArrowProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off}
      onClick={() => !off && onClick()}
      className={ARROW_CLASS}
      style={{ width: size, height: size, opacity: off ? 0.25 : 1, cursor: off ? "default" : "pointer" }}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </button>
  );
}

// ==================== 조각: 끈적하게 붙는 효과를 내는 필터 ====================
function GooFilter({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <filter id={id} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </defs>
    </svg>
  );
}

// ==================== 페이지 점: 화살표 사이에서 노란 덩어리가 현재 칸으로 미끄러진다 ====================
/** 회색 점들 위로 노란 덩어리가 머리 · 꼬리 시차로 늘어났다 붙는다 */
export function Pager({ label, count, page, onGo }: PagerProps) {
  const gooId = useId();
  const size = SIZES[useViewportSize()];
  // 장식 레이어가 12px 바깥으로 넓어서 +12
  const headOffset = 12 + (size.cell - size.head) / 2;
  const dotOffset = 12 + (size.cell - size.dot) / 2;
  const headStyle = (transition: string): CSSProperties => ({
    left: headOffset,
    top: headOffset,
    width: size.head,
    height: size.head,
    transform: `translateX(${page * size.cell}px)`,
    transition,
  });

  return (
    <nav aria-label={label} className="flex items-center justify-center gap-3.5">
      <GooFilter id={gooId} />
      <ArrowButton label="이전 페이지" path="M10 3.5 5.5 8 10 12.5" off={page === 0} size={size.arrow} onClick={() => onGo(page - 1)} />
      <span className="relative inline-flex">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 -left-3 h-[calc(100%+24px)] w-[calc(100%+24px)]"
          style={{ filter: `url(#${gooId})` }}
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#E0E0E0]"
              style={{ left: dotOffset + i * size.cell, top: dotOffset, width: size.dot, height: size.dot }}
            />
          ))}
          <span className="absolute rounded-full bg-honey" style={headStyle("transform 0.75s cubic-bezier(.6,0,.2,1)")} />
          <span className="absolute rounded-full bg-honey" style={headStyle("transform 0.45s cubic-bezier(.5,0,.3,1)")} />
        </span>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1}페이지`}
            aria-current={i === page ? "page" : undefined}
            onClick={() => onGo(i)}
            className="relative cursor-pointer rounded-full border-0 bg-transparent p-0"
            style={{ width: size.cell, height: size.cell }}
          />
        ))}
      </span>
      <ArrowButton label="다음 페이지" path="M6 3.5 10.5 8 6 12.5" off={page === count - 1} size={size.arrow} onClick={() => onGo(page + 1)} />
    </nav>
  );
}
