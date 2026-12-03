"use client";

import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "@/lib/motion";

// ==================== 흐름: 목표 값으로 부드럽게 따라가기 (play · value가 바뀌면 다시) ====================
function useEasedValue(target: number, play: boolean) {
  const [shown, setShown] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!play) return;
    let raf = 0;
    const tick = () => {
      const gap = target - currentRef.current;
      const settled = prefersReducedMotion() || Math.abs(gap) < 0.05;
      currentRef.current = settled ? target : currentRef.current + gap * 0.08;
      setShown(currentRef.current);
      if (!settled) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, play]);

  return shown;
}

/** 원형 게이지: 값(%)만큼 파란 호가 차오르고 가운데 숫자가 따라 올라간다 */
export function RingGauge({
  value,
  label,
  size,
  play,
}: {
  value: number;
  label: string;
  size: number;
  play: boolean;
}) {
  const shown = useEasedValue(Math.max(0, Math.min(100, value)), play);
  const stroke = size >= 160 ? 5 : size >= 72 ? 8 : 10;
  const r = 50 - stroke / 2 - 1;
  const circumference = 2 * Math.PI * r;

  return (
    <div
      role="img"
      aria-label={`${label} ${value}%`}
      className="relative text-ink"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" className="block -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#E8E8E8" strokeWidth={stroke} />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#0090FF"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference.toFixed(2)}
          strokeDashoffset={(circumference * (1 - shown / 100)).toFixed(2)}
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center font-semibold tracking-[-0.04em] tabular-nums"
        style={{ fontSize: Math.round(size * (size >= 160 ? 0.26 : 0.3)) }}
      >
        {Math.round(shown)}
        <span className="ml-[0.06em] text-[0.45em] text-ink-2">%</span>
      </span>
    </div>
  );
}
