"use client";

import type { CSSProperties, ReactNode } from "react";

import type { ProjectRetro } from "@/data/project-retros";
import { usePlayOnReach } from "@/hooks/use-play-on-reach";
import { cn } from "@/lib/utils";

type Lesson = { regret: string; next: string };

// ==================== 준비: 아쉬운 점과 다음에는을 한 쌍으로 묶기 ====================
// 데이터의 아쉬운 점 i번째는 다음에는 i번째와 짝이다 (그 일을 겪고 내린 다짐)
function toLessons(retro: ProjectRetro): Lesson[] {
  return retro.regret.map((regret, i) => ({ regret, next: retro.next[i] ?? "" }));
}

// 줄이 위에서부터 차례로 떠오르도록 지연을 준다
function revealDelay(step: number) {
  return { "--ry": "16px", "--rdelay": `${step * 0.07}s` } as CSSProperties;
}

// ==================== 조각: 묶음 한 칸 (왼쪽 이름표 · 오른쪽 줄 목록) ====================
const ROW = "reveal border-t border-[#EFEFEF] py-4 first:border-t-0 first:pt-0 last:pb-0";

function RetroGroup({ label, step, children }: { label: string; step: number; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-4 border-t border-[#E4E4E4] py-6 first:border-t-0 first:pt-0 last:pb-0 dt:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] dt:gap-10 dt:py-8">
      <h3 className="reveal m-0 font-jua text-[22px] leading-[1.3] font-normal tb:text-[26px]" style={revealDelay(step)}>
        {label}
      </h3>
      <ul className="m-0 list-none p-0">{children}</ul>
    </section>
  );
}

// ==================== 조각: 잘한 점 (핵심 구절만 진하게 보이는 문장) ====================
const KEY_PHRASE = /\*\*(.+?)\*\*/g;

// '**구절**'을 기준으로 문장을 나눈다. 홀수 번째 조각이 핵심 구절이다
function splitKeyPhrases(text: string) {
  return text.split(KEY_PHRASE).map((part, i) => ({ part, key: i % 2 === 1 }));
}

function hasKeyPhrase(text: string) {
  return text.includes("**");
}

function GoodRow({ text, step }: { text: string; step: number }) {
  return (
    <li
      className={cn(
        ROW,
        "text-[16px] leading-[1.65] tracking-[-0.01em] tb:text-[17px]",
        hasKeyPhrase(text) ? "font-medium text-ink-3" : "font-semibold text-ink"
      )}
      style={revealDelay(step)}
    >
      {splitKeyPhrases(text).map(({ part, key }, i) =>
        key ? (
          <strong key={i} className="font-bold text-ink">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </li>
  );
}

// ==================== 조각: 다음에는 (겪은 일을 진하게 위에, 다짐을 작게 아래에) ====================
function LessonRow({ lesson, step }: { lesson: Lesson; step: number }) {
  return (
    <li className={cn(ROW, "flex flex-col gap-1.5 tracking-[-0.01em]")} style={revealDelay(step)}>
      <p className="m-0 text-[16px] leading-[1.65] font-bold text-ink tb:text-[17px]">
        <span className="sr-only">아쉬운 점: </span>
        {lesson.regret}
      </p>
      <p className="m-0 text-[14px] leading-[1.65] font-medium text-ink-3 tb:text-[15px]">
        <span className="sr-only">다음에는: </span>
        {lesson.next}
      </p>
    </li>
  );
}

// ==================== 회고: 잘한 점과 아쉬운 점 → 다음에는을 한 장에 ====================
/** 화면에 닿으면 줄이 차례로 떠오른다. 아쉬운 점은 그 일로 내린 다짐과 한 줄에 짝지어 보여 준다 */
export function DetailRetro({ retro }: { retro: ProjectRetro }) {
  const [cardRef, play] = usePlayOnReach<HTMLElement>();
  const lessons = toLessons(retro);
  const lessonStart = retro.good.length + 1;

  return (
    <article ref={cardRef} data-play={play} className="rounded-[32px] bg-white p-5 font-suit text-ink tb:p-7 dt:p-10">
      <RetroGroup label="잘한 점" step={0}>
        {retro.good.map((text, i) => (
          <GoodRow key={text} text={text} step={i + 1} />
        ))}
      </RetroGroup>
      <RetroGroup label="다음에는" step={lessonStart}>
        {lessons.map((lesson, i) => (
          <LessonRow key={lesson.regret} lesson={lesson} step={lessonStart + i + 1} />
        ))}
      </RetroGroup>
    </article>
  );
}
