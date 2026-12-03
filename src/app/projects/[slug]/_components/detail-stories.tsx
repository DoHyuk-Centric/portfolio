import type { DetailStory, DetailTrouble } from "@/data/project-details";
import { cn } from "@/lib/utils";

const twoDigits = (index: number) => String(index + 1).padStart(2, "0");
const CARD = "rounded-[32px] bg-white p-5 tb:p-7 dt:p-8";
const NUMBER = "font-jua text-[40px] leading-none text-clawd";

// ==================== AI 활용과 핵심 구조: 기능마다 결과 · AI 활용 단계 · 핵심 코드 ====================
function AiSteps({ steps }: { steps: string[][] }) {
  return (
    <ol className="mt-3 mb-0 list-none p-0">
      {steps.map(([who, stage, text], k) => (
        <li key={k} className="grid grid-cols-[28px_minmax(0,1fr)] gap-2.5 border-t border-[#F3F3F3] py-2.5">
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full font-jua text-[13px] text-white",
              who === "AI" ? "bg-clawd" : "bg-ink"
            )}
          >
            {k + 1}
          </span>
          <span className="block">
            <b className="block text-[14px] font-bold">
              {who} · {stage}
            </b>
            <span className="mt-[3px] block text-[13px] leading-[1.6] text-ink-2">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function StoryCard({ story, index }: { story: DetailStory; index: number }) {
  return (
    <article className={CARD}>
      <div className="flex flex-wrap items-baseline gap-3.5">
        <span className={NUMBER}>{twoDigits(index)}</span>
        <h3 className="m-0 font-jua text-[26px] leading-[1.15] font-normal tb:text-[32px]">{story.title}</h3>
      </div>
      {story.lead && <p className="mt-2.5 mb-0 max-w-[760px] text-[16px] leading-[1.6] text-ink-2">{story.lead}</p>}
      {story.results.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {story.results.map((result) => (
            <span key={result.k} className="inline-flex flex-wrap items-baseline gap-2 rounded-full bg-apricot px-3.5 py-2">
              <span className="font-jua text-[20px]">{result.v}</span>
              <span className="text-[13px] font-bold text-clawd-ink">{result.k}</span>
            </span>
          ))}
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 gap-6 dt:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="m-0 text-[14px] font-bold text-clawd-ink">AI 활용</p>
          <AiSteps steps={story.ai} />
        </div>
        <div className="min-w-0">
          <p className="m-0 text-[14px] font-bold text-clawd-ink">
            핵심 구조 및 코드 <span className="font-normal text-ink-3">{story.file}</span>
          </p>
          <pre className="mt-3 mb-0 overflow-x-auto rounded-[20px] bg-[#111111] px-[22px] py-5 font-code text-[12.5px] leading-[1.7] whitespace-pre text-[#EEEEEE]">
            {story.code}
          </pre>
        </div>
      </div>
    </article>
  );
}

export function DetailStories({ heading, items }: { heading: string; items: DetailStory[] }) {
  return (
    <div className="font-suit text-ink">
      <p className="m-0 text-[15px] font-bold">{heading}</p>
      <div className="mt-3.5 flex flex-col gap-3.5 dt:gap-5">
        {items.map((story, i) => (
          <StoryCard key={story.title} story={story} index={i} />
        ))}
      </div>
    </div>
  );
}

// ==================== 트러블슈팅: 문제 → 원인 → 해결 → 결과 + 지표 카드 ====================
function TroubleCard({ trouble, index }: { trouble: DetailTrouble; index: number }) {
  return (
    <article className={cn(CARD, "grid grid-cols-1 gap-6 dt:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]")}>
      <div>
        <div className="flex items-baseline gap-3">
          <span className={NUMBER}>{twoDigits(index)}</span>
          <h3 className="m-0 font-jua text-[26px] leading-[1.2] font-normal tb:text-[32px]">{trouble.title}</h3>
        </div>
        <ol className="mt-[18px] mb-0 list-none p-0">
          {trouble.steps.map(([tag, text]) => (
            <li key={tag} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-t border-[#F3F3F3] py-3">
              <span
                className={cn(
                  "inline-flex justify-center self-start rounded-full py-1 text-[12px] font-bold",
                  tag === "원인" || tag === "결과" ? "bg-honey" : "bg-[#F0F0F0]"
                )}
              >
                {tag}
              </span>
              <span className="text-[14px] leading-[1.65] text-[#3A3A3A]">{text}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col justify-center rounded-3xl bg-[#111111] p-7 text-[#EEEEEE]">
        <span className="text-[13px] font-semibold text-ink-4">{trouble.metricLabel}</span>
        <span className="mt-2.5 block font-jua text-[48px] leading-none text-honey dt:text-[64px]">{trouble.metric}</span>
        <span className="mt-2.5 block text-[14px] leading-[1.6]">{trouble.metricNote}</span>
      </div>
    </article>
  );
}

export function DetailTroubles({ items }: { items: DetailTrouble[] }) {
  return (
    <div className="flex flex-col gap-3.5 font-suit text-ink dt:gap-5">
      {items.map((trouble, i) => (
        <TroubleCard key={trouble.title} trouble={trouble} index={i} />
      ))}
    </div>
  );
}
