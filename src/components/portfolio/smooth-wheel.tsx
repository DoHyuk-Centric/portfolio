"use client";

import { useEffect } from "react";

import { prefersReducedMotion } from "@/lib/motion";

/**
 * 페이지(메인 · 프로젝트 상세)의 휠 스크롤을 부드럽게 만든다. 휠 한 번에 바로 튀지 않고,
 * 목표 위치까지 매 프레임 12%씩 다가가며 멈춘다.
 * 키보드 · 터치 · 스크롤바 · 메뉴 이동은 그대로 두고, 그때는 목표를 현재 위치로 맞춘다.
 */
export function SmoothWheel() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const maxScrollY = () => {
      const doc = document.scrollingElement || document.documentElement;
      return doc.scrollHeight - window.innerHeight;
    };
    const wheel = { target: window.scrollY, current: window.scrollY, raf: 0, self: false };

    // ==================== 이동: 목표까지 매 프레임 12%씩 다가가기 ====================
    const step = () => {
      wheel.current += (wheel.target - wheel.current) * 0.12;
      if (Math.abs(wheel.target - wheel.current) < 0.5) wheel.current = wheel.target;
      wheel.self = true;
      window.scrollTo(0, wheel.current);
      wheel.raf = wheel.current === wheel.target ? 0 : requestAnimationFrame(step);
    };

    // ==================== 입력: 휠은 목표만 옮기고, 다른 스크롤은 목표를 현재 위치로 ====================
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (!wheel.raf) {
        wheel.current = window.scrollY;
        wheel.target = window.scrollY;
      }
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1;
      wheel.target = Math.max(0, Math.min(maxScrollY(), wheel.target + event.deltaY * unit));
      if (!wheel.raf) wheel.raf = requestAnimationFrame(step);
    };
    const onOtherScroll = () => {
      if (wheel.self) {
        wheel.self = false;
        return;
      }
      if (!wheel.raf) {
        wheel.target = window.scrollY;
        wheel.current = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onOtherScroll, { passive: true });
    return () => {
      cancelAnimationFrame(wheel.raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onOtherScroll);
    };
  }, []);

  return null;
}
