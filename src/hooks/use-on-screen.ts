"use client";

import { useEffect, useRef, useState } from "react";

/** 요소가 화면 근처에 있는지. 화면 밖에서는 매 프레임 애니메이션을 쉬게 하려고 쓴다. */
export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { rootMargin: "200px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, onScreen] as const;
}
