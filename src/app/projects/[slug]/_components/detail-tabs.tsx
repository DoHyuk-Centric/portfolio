"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type DetailTab = { id: string; label: string; count: number; panel: ReactNode };

// ==================== 준비: 미끄러지는 알약 위치와 방향키로 옮길 탭 ====================
// 탭 폭이 모두 같아서, 알약은 자기 폭만큼씩 옆으로 밀면 된다
function indicatorStyle(count: number, activeIndex: number): CSSProperties {
  return { width: `calc((100% - 12px) / ${count})`, transform: `translateX(${activeIndex * 100}%)` };
}

function nextIndexByKey(key: string, current: number, count: number) {
  if (key === "ArrowRight") return (current + 1) % count;
  if (key === "ArrowLeft") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

// ==================== 방향: 누른 탭 쪽에서 내용이 들어오게 하기 ====================
/** 오른쪽 탭으로 가면 오른쪽에서, 왼쪽 탭으로 가면 왼쪽에서 들어온다 (처음에는 제자리) */
function enterOffset(from: number, to: number) {
  if (to === from) return "0px";
  return to > from ? "28px" : "-28px";
}

// ==================== 전환: 이전 내용이 나간 뒤에 새 내용을 들이기 ====================
/** 나가는 움직임의 길이 (globals.css의 .tab-out과 같은 값) */
const LEAVE_MS = 180;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 고른 탭(selectedIndex)은 바로 바뀌어 알약이 먼저 움직이고,
 * 보이는 패널(shownIndex)은 이전 내용이 나간 뒤에 따라 바뀐다
 */
function useTabSwitch() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [shownIndex, setShownIndex] = useState(0);
  const [offset, setOffset] = useState("0px");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function showAfterLeave(next: number) {
    window.clearTimeout(timer.current);
    if (prefersReducedMotion()) return setShownIndex(next);
    timer.current = window.setTimeout(() => setShownIndex(next), LEAVE_MS);
  }

  function select(next: number) {
    if (next === selectedIndex) return;
    setOffset(enterOffset(shownIndex, next));
    setSelectedIndex(next);
    showAfterLeave(next);
  }

  return { selectedIndex, shownIndex, leaving: selectedIndex !== shownIndex, offset, select };
}

// ==================== 높이: 탭마다 다른 패널 높이를 끊기지 않게 잇기 ====================
/** 고른 패널의 높이를 재서 돌려준다. 패널을 감싼 틀에 이 높이를 주면 탭을 바꿀 때 높이가 미끄러지듯 바뀐다 */
function usePanelHeight(activeIndex: number) {
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const panel = panelRefs.current[activeIndex];
    if (!panel) return;
    // 이미지가 늦게 뜨거나 화면 폭이 바뀌어도 다시 잰다
    const observer = new ResizeObserver(() => setHeight(panel.offsetHeight));
    observer.observe(panel);
    return () => observer.disconnect();
  }, [activeIndex]);

  return { panelRefs, height };
}

// ==================== 조각: 탭 버튼 한 개 ====================
type TabButtonProps = {
  tab: DetailTab;
  selected: boolean;
  baseId: string;
  /** 카드 안에 넣는 작은 탭: 가운데에 두고, 글자를 줄이고 개수를 숨긴다 */
  compact: boolean;
  onSelect: () => void;
  buttonRef: (node: HTMLButtonElement | null) => void;
};

function TabButton({ tab, selected, baseId, compact, onSelect, buttonRef }: TabButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      id={`${baseId}-tab-${tab.id}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${tab.id}`}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-transparent px-1 text-[13px] font-bold whitespace-nowrap transition-colors duration-300 tb:px-2",
        compact ? "min-h-[40px] tb:text-[14px]" : "min-h-[48px] tb:min-h-[56px] tb:text-[17px]",
        selected ? "text-white" : "text-ink-2 hover:text-ink"
      )}
    >
      {tab.label}
      {!compact && (
        <span className={cn("hidden font-jua text-[15px] tb:inline", selected ? "text-honey" : "text-ink-4")}>
          {tab.count}
        </span>
      )}
    </button>
  );
}

// ==================== 탭: 트러블슈팅 · 설계 실수 · 기능 구현 · AI 활용을 눌러서 바꿔 본다 ====================
/** 패널은 서버에서 모두 그려 두고, 고른 탭의 패널만 보여 준다 (바뀔 때 이전 내용이 나가고, 높이가 이어지며, 새 내용이 들어옴) */
export function DetailTabs({ tabs, compact = false }: { tabs: DetailTab[]; compact?: boolean }) {
  const baseId = useId();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { selectedIndex, shownIndex, leaving, offset, select } = useTabSwitch();
  const { panelRefs, height } = usePanelHeight(shownIndex);

  function moveByKey(event: KeyboardEvent<HTMLDivElement>) {
    const next = nextIndexByKey(event.key, selectedIndex, tabs.length);
    if (next === null) return;
    event.preventDefault();
    select(next);
    buttonRefs.current[next]?.focus();
  }

  return (
    <div className="font-suit text-ink">
      <div
        role="tablist"
        onKeyDown={moveByKey}
        className={cn("relative grid w-full rounded-full p-1.5", compact ? "mx-auto max-w-[480px] bg-[#F5F5F5]" : "max-w-[760px] bg-white")}
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden
          className="absolute top-1.5 bottom-1.5 left-1.5 rounded-full bg-ink transition-transform duration-500 ease-(--ease-expo) motion-reduce:transition-none"
          style={indicatorStyle(tabs.length, selectedIndex)}
        />
        {tabs.map((tab, i) => (
          <TabButton
            key={tab.id}
            tab={tab}
            selected={i === selectedIndex}
            baseId={baseId}
            compact={compact}
            onSelect={() => select(i)}
            buttonRef={(node) => {
              buttonRefs.current[i] = node;
            }}
          />
        ))}
      </div>
      {/* 틀: 고른 패널의 높이로 미끄러진다. clip이라 안쪽의 sticky는 그대로 동작한다 */}
      <div
        className="overflow-clip transition-[height] duration-600 ease-(--ease-expo) motion-reduce:transition-none"
        style={{ height: height ?? undefined }}
      >
        {tabs.map((tab, i) => (
          <div
            key={tab.id}
            ref={(node) => {
              panelRefs.current[i] = node;
            }}
            role="tabpanel"
            id={`${baseId}-panel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            hidden={i !== shownIndex}
            className={cn(leaving ? "tab-out" : "tab-in", compact ? "pt-4" : "pt-5 dt:pt-7")}
            style={{ "--tx": offset } as CSSProperties}
          >
            {tab.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
