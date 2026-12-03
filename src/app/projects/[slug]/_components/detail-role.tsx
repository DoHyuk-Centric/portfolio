import type { DetailGroup, DetailLeadItem } from "@/data/project-details";
import { cn } from "@/lib/utils";

const twoDigits = (index: number) => String(index + 1).padStart(2, "0");

/** 섹션 제목 (+ 주황 소제목) */
export function DetailHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="font-suit text-ink">
      <h2 className="m-0 font-jua text-[40px] leading-[1.05] font-normal tracking-[-0.02em] tb:text-[48px] dt:text-[64px]">
        {title}
      </h2>
      {sub && <p className="mt-3 mb-0 text-[17px] font-bold text-clawd-ink">{sub}</p>}
    </div>
  );
}

/** 역할 카드: 검은 카드 안에 맡은 일 묶음 (Tech Lead · PM · FE) */
export function DetailLead({ title, items }: { title: string; items: DetailLeadItem[] }) {
  return (
    <div className="rounded-[32px] bg-ink p-5 font-suit text-[#EEEEEE] tb:p-7 dt:p-8">
      <span className="font-jua text-[40px] leading-none text-white">{title}</span>
      <div className="mt-5 grid grid-cols-1 gap-3 tb:grid-cols-2 dt:grid-cols-4">
        {items.map((lead, i) => (
          <div key={lead.title} className="rounded-[20px] bg-white p-[22px] text-ink">
            <span className="font-jua text-[20px] text-clawd">{twoDigits(i)}</span>
            <b className="mt-2 block text-[17px] font-bold">{lead.title}</b>
            <span className="mt-2.5 flex flex-col gap-1">
              {lead.items.map((line) => (
                <span key={line} className="text-[13px] leading-[1.5] text-ink-2">
                  {line}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 마지막 줄이 비지 않도록 마지막 카드가 남은 칸을 채운다 (태블릿 2열 · 데스크톱 3열)
function lastCardSpan(count: number) {
  return cn(
    count % 2 === 1 && "tb:col-span-full",
    count % 3 === 1 ? "dt:col-span-full" : count % 3 === 2 ? "dt:col-span-2" : "dt:col-auto"
  );
}

/** 기능 묶음: 번호 · 이름 · 위치 · 기술 알약 */
export function DetailFeatureGroups({ groups }: { groups: DetailGroup[] }) {
  return (
    <div className="grid grid-cols-1 gap-3.5 font-suit text-ink tb:grid-cols-2 dt:grid-cols-3 dt:gap-5">
      {groups.map((group, i) => (
        <div
          key={group.title}
          className={cn("rounded-3xl bg-white px-[26px] py-6", i === groups.length - 1 && lastCardSpan(groups.length))}
        >
          <span className="flex items-baseline gap-2.5">
            <span className="font-jua text-[24px] text-clawd">{twoDigits(i)}</span>
            <b className="text-[20px] font-bold tracking-[-0.01em]">{group.title}</b>
          </span>
          {group.where && <span className="mt-1 block text-[12px] font-semibold text-ink-3">{group.where}</span>}
          <span className="mt-3.5 flex flex-wrap gap-1.5">
            {group.items.map((item) => (
              <span key={item} className="inline-flex min-h-[30px] items-center rounded-full bg-[#F5F5F5] px-3 text-[13px] font-semibold">
                {item}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}
