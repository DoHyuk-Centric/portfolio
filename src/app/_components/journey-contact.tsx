"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { GithubIcon } from "@/components/portfolio/github-icon";
import { Marquee } from "@/components/portfolio/marquee";
import { Mascot } from "@/components/portfolio/mascot";
import { SectionTitle } from "@/components/portfolio/section-title";
import { useDrip } from "@/hooks/use-drip";
import { usePlayOnReach } from "@/hooks/use-play-on-reach";
import { useViewportSize, type ViewportSize } from "@/hooks/use-viewport-size";
import { dropTransform, fallingDrops, GOO_FILTER_VALUES, type DropSpec } from "@/lib/goo-drops";

const EMAIL = "gkdh9400@gmail.com";
const GITHUB_URL = "https://github.com/DoHyuk-Centric";

const TIMELINE = [
  { date: "2017.03", title: "세명대학교 컴퓨터학부", note: "2022.02 졸업" },
  { date: "2022.03", title: "ROTC 60기 임관", note: "2024.06 육군 중위 전역" },
  { date: "2025.12", title: "멋쟁이사자처럼 프론트엔드 부트캠프", note: "2026.07 수료" },
  { date: "2026.09", title: "AI 바이브톤 최우수상", note: "팀장 · 레시피 원가 산출 서비스 레시비" },
  { date: "2026.10", title: "샤이닝인포 인턴", note: "FE 개발자 · 2026.11 인턴십 수료" },
];

const STACK = ["TypeScript", "React", "Next.js", "Tailwind", "Zustand", "Supabase", "TanStack Query", "PostgreSQL", "Sentry", "Shiki", "npm"];

// 물방울 3개: 복사 버튼 아래로 끈적하게 떨어진다
const COPY_DROPS: DropSpec[] = [
  { d: 15, dx: -4, dy: 34, delay: 0 },
  { d: 10, dx: 6, dy: 52, delay: 0.1 },
  { d: 7, dx: -1, dy: 68, delay: 0.2 },
];

const BUDDY_SIZE: Record<ViewportSize, number> = { desktop: 300, tablet: 240, mobile: 180 };

// ==================== 동작: 이메일을 복사하고 2초 동안 '복사됨' 보여 주기 ====================
function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return [copied, copy] as const;
}

// ==================== Journey: 지나온 길 타임라인 (선이 위에서 아래로 그려진다) ====================
function Timeline({ play }: { play: boolean }) {
  const last = TIMELINE.length - 1;
  return (
    <ol className="relative m-0 mt-8 box-border list-none rounded-3xl border border-black/[0.06] bg-white px-0 py-2 tb:mt-12">
      <span aria-hidden="true" className="absolute top-10 bottom-10 left-[27px] w-0.5 rounded-sm bg-[#F0F0F0] tb:left-[47px]">
        <span
          className="block w-full rounded-sm bg-clawd transition-[height] delay-300 duration-[1800ms] ease-expo"
          style={{ height: play ? "100%" : "0%" }}
        />
      </span>
      {TIMELINE.map((step, i) => {
        const delay = `${(0.3 + i * 0.12).toFixed(2)}s`;
        return (
          <li
            key={step.date}
            className="relative grid grid-cols-[56px_minmax(0,1fr)] items-start py-[22px] pr-5 tb:grid-cols-[96px_110px_minmax(0,1fr)] tb:pr-8"
            style={{
              opacity: play ? 1 : 0,
              transform: `translateY(${play ? 0 : 16}px)`,
              transition: `opacity 0.7s cubic-bezier(.16,1,.3,1) ${delay}, transform 0.7s cubic-bezier(.16,1,.3,1) ${delay}`,
            }}
          >
            <span
              aria-hidden="true"
              className="mt-1 box-border size-3.5 justify-self-center rounded-full border-2 shadow-[0_0_0_4px_#FFFFFF] max-tb:row-span-2"
              style={{ borderColor: i === last ? "#D77757" : "#BBBBBB", background: i === last ? "#D77757" : "#FFFFFF" }}
            />
            <span className="text-[14px] font-semibold text-ink-2 tabular-nums max-tb:mb-1">{step.date}</span>
            <span className="max-tb:col-start-2">
              <b className="block text-[17px] font-semibold tracking-[-0.01em]">{step.title}</b>
              <span className="mt-1 block text-[14px] text-ink-2">{step.note}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// ==================== Contact: 어두운 카드 · 이메일 복사 버튼 · 인사하는 캐릭터 ====================
function CopyButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  const drip = useDrip();
  const bursting = drip.burst === "copy";
  const drops = bursting ? fallingDrops(drip.t, COPY_DROPS) : [];

  return (
    <span className="group relative inline-flex">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 -left-5 h-[140px] w-[calc(100%+40px)]"
        style={{ filter: "url(#ab-goo)", opacity: bursting ? 1 : 0 }}
      >
        <span className="absolute top-0 left-5 h-[52px] w-[calc(100%-40px)] rounded-full bg-[#EEEEEE] group-hover:bg-white" />
        {drops.map((drop, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#EEEEEE] group-hover:bg-white"
            style={{
              left: `calc(50% - ${drop.d / 2}px)`,
              top: 52 - drop.d / 2 - 3,
              width: drop.d,
              height: drop.d,
              transform: dropTransform(drop),
            }}
          />
        ))}
      </span>
      <button
        type="button"
        onClick={() => {
          onCopy();
          drip.play("copy");
        }}
        aria-label={copied ? "이메일 복사됨" : "이메일 복사"}
        className="relative inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#EEEEEE] px-6 font-[inherit] text-[16px] font-semibold whitespace-nowrap text-[#111111] transition-colors duration-200 group-hover:bg-white"
      >
        {copied ? <Check size={18} strokeWidth={2.2} aria-hidden="true" /> : <Copy size={18} strokeWidth={2.2} aria-hidden="true" />}
        <span>{copied ? "복사됨" : "이메일"}</span>
      </button>
    </span>
  );
}

function ContactCard() {
  const [copied, copy] = useCopyEmail();
  const size = useViewportSize();

  return (
    <div
      id="contact"
      className="mt-4 box-border grid scroll-mt-20 grid-cols-1 items-end gap-10 rounded-[32px] bg-[#111111] p-7 text-[#EEEEEE] tb:p-12 dt:grid-cols-[minmax(0,1fr)_auto] dt:p-16"
    >
      <div className="flex flex-col justify-between gap-8 self-stretch">
        <h2 className="m-0 font-jua text-[64px] leading-[1.05] font-normal tracking-[-0.02em] text-white dt:text-[96px]">
          Contact
        </h2>
        <div>
          <p className="m-0 text-[20px] font-semibold tracking-[-0.02em] tb:text-[24px]">연락을 기다리고 있습니다!</p>
          <p className="mt-3 mb-0 text-[17px] font-semibold tracking-[-0.02em] [overflow-wrap:anywhere] text-ink-4 select-all tb:text-[20px]">
            {EMAIL}
          </p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-5">
        <Mascot
          pose={copied ? "cheer" : "wave"}
          mood="happy"
          say={copied ? "복사되었습니다!" : "안녕하세요!"}
          bubble="left"
          size={BUDDY_SIZE[size]}
          tone="dark"
        />
        <div className="flex gap-3">
          <svg aria-hidden="true" width="0" height="0" className="absolute">
            <defs>
              <filter id="ab-goo" x="-30%" y="-20%" width="160%" height="160%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" />
                <feColorMatrix in="b" mode="matrix" values={GOO_FILTER_VALUES} />
              </filter>
            </defs>
          </svg>
          <CopyButton copied={copied} onCopy={copy} />
          <a
            href={GITHUB_URL}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-[#3A3A3A] bg-transparent px-6 text-[16px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#EEEEEE] no-underline transition-[background-color,transform] duration-200 ease-expo hover:-translate-y-px hover:bg-[#2A2A2A]"
          >
            <GithubIcon size={18} />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </div>
  );
}

// ==================== Journey · Contact: 타임라인 → 연락 카드 → 기술 이름 띠 ====================
export function JourneyContact() {
  const [sectionRef, play] = usePlayOnReach<HTMLElement>();

  return (
    <section
      id="journey"
      ref={sectionRef}
      data-play={play}
      className="scroll-mt-16 bg-paper pt-24 font-suit text-ink tb:pt-32 dt:pt-40"
    >
      <div className="mx-auto max-w-[1240px] px-4 tb:px-7 dt:px-10">
        <SectionTitle>Journey</SectionTitle>
        <Timeline play={play} />
        <ContactCard />
      </div>
      <div className="mt-16 py-6">
        <Marquee items={STACK} speed={28} />
      </div>
    </section>
  );
}
