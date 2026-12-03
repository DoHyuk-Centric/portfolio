"use client";

import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "@/lib/motion";

/** 기술 이름 알약이 왼쪽으로 끊임없이 흐르는 줄. 한 벌 길이마다 되감아 이음새가 보이지 않는다. */
export function Marquee({ items, speed = 28 }: { items: string[]; speed?: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(4);

  // ==================== 흐름: 매 프레임 왼쪽으로, 화면을 채울 벌 수 맞추기 ====================
  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;
    let raf = 0;
    let last: number | null = null;
    let offset = 0;
    const tick = (t: number) => {
      const period = track.scrollWidth / copies;
      if (last != null && period > 0) {
        offset = (offset + ((t - last) / 1000) * speed) % period;
        track.style.transform = `translateX(${(-offset).toFixed(1)}px)`;
        const view = track.parentElement?.clientWidth ?? 0;
        const need = Math.max(2, Math.ceil(view / period) + 2);
        if (need > copies) setCopies(need);
      }
      last = t;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [copies, speed]);

  const words = Array.from({ length: copies }, () => items).flat();

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden font-suit [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
    >
      <div ref={trackRef} className="flex w-max items-center py-1 will-change-transform">
        {words.map((text, index) => (
          <span
            key={index}
            className="mr-3 inline-flex h-9 flex-none items-center rounded-full border border-[#E8E8E8] bg-white px-4 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-ink-2"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
