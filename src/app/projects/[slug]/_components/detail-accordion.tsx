"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";

import { Pager } from "@/components/portfolio/pager";
import { cn } from "@/lib/utils";

export type AccordionItem = { id: string; title: string; body: ReactNode };

/** 한 쪽에 보여 줄 카드 수. 이보다 많으면(4개부터) 페이지 점이 생긴다 */
const PAGE_SIZE = 3;

// ==================== 준비: 쪽 수 계산과 카드가 차례로 떠오르는 지연 ====================
function countPages(itemCount: number) {
  return Math.ceil(itemCount / PAGE_SIZE);
}

function pageOf(index: number) {
  return Math.floor(index / PAGE_SIZE);
}

function riseStyle(index: number) {
  return { "--ry": "12px", "--rdelay": `${(index % PAGE_SIZE) * 0.08}s` } as CSSProperties;
}

// ==================== 조각: 제목 버튼을 누르면 아래로 열리는 카드 ====================
function Chevron({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-500 ease-(--ease-expo) motion-reduce:transition-none",
        open ? "rotate-180 bg-ink text-white" : "bg-[#F5F5F5] text-ink"
      )}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3.5 6L8 10.5L12.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

type AccordionCardProps = {
  item: AccordionItem;
  index: number;
  open: boolean;
  hidden: boolean;
  bodyId: string;
  onToggle: () => void;
};

function AccordionCard({ item, index, open, hidden, bodyId, onToggle }: AccordionCardProps) {
  return (
    <article hidden={hidden} className="rise overflow-clip rounded-[32px] bg-white" style={riseStyle(index)}>
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-5 text-left text-ink tb:p-7 dt:px-8"
        >
          <span className="font-jua text-[24px] leading-[1.2] font-normal tb:text-[30px]">{item.title}</span>
          <Chevron open={open} />
        </button>
      </h3>
      <div
        id={bodyId}
        className={cn(
          "grid transition-[grid-template-rows] duration-500 ease-(--ease-expo) motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="min-h-0 overflow-clip" inert={!open}>
          <div className="px-5 pb-5 tb:px-7 tb:pb-7 dt:px-8 dt:pb-8">{item.body}</div>
        </div>
      </div>
    </article>
  );
}

// ==================== 목록: 접힌 카드들 + (3개보다 많으면) 페이지 점 ====================
/** 카드는 모두 접힌 채로 시작하고 한 번에 하나만 열린다. 쪽을 넘기면 다시 접힌다 */
export function DetailAccordion({ label, items }: { label: string; items: AccordionItem[] }) {
  const baseId = useId();
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const pageCount = countPages(items.length);

  function toggle(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  function changePage(next: number) {
    setPage(next);
    setOpenId(null);
  }

  return (
    <div className="font-suit text-ink">
      <div className="flex flex-col gap-3.5 dt:gap-5">
        {items.map((item, i) => (
          <AccordionCard
            key={item.id}
            item={item}
            index={i}
            open={openId === item.id}
            hidden={pageOf(i) !== page}
            bodyId={`${baseId}-body-${i}`}
            onToggle={() => toggle(item.id)}
          />
        ))}
      </div>
      {pageCount > 1 && (
        <div className="mt-6 dt:mt-7">
          <Pager label={label} count={pageCount} page={page} onGo={changePage} />
        </div>
      )}
    </div>
  );
}
