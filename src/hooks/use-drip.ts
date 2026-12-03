"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DRIP_MS = 900;

/**
 * 물방울 연출의 진행도 시계. play(key)를 부르면 0.9초 동안 t가 0 → 1로 흐르고,
 * 그동안 burst에 어떤 대상이 터지는 중인지(key)가 들어 있다.
 */
export function useDrip() {
  const [drip, setDrip] = useState({ burst: "", t: 0 });
  const rafRef = useRef(0);

  const play = useCallback((key: string) => {
    cancelAnimationFrame(rafRef.current);
    const startedAt = performance.now();
    setDrip({ burst: key, t: 0 });
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / DRIP_MS);
      if (t < 1) {
        setDrip({ burst: key, t });
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDrip({ burst: "", t: 0 });
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return { burst: drip.burst, t: drip.t, play };
}
