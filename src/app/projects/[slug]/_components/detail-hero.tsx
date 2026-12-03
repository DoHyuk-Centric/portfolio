import type { CSSProperties } from "react";
import Link from "next/link";

import { PublicImage } from "@/components/portfolio/public-image";
import type { DetailHeroData } from "@/data/project-details";
import { cn } from "@/lib/utils";

// 메인 Projects의 AI 활용 단계와 같은 이름
const AI_NAMES = ["", "Hand-made", "Pair Coding", "AI-Native"];
const BADGE = "inline-flex h-[30px] items-center rounded-full px-3 text-[13px] font-bold";

// ==================== 조각: 뱃지 줄 · 링크 버튼 · 안내 문구 ====================
function BadgeRow({ hero }: { hero: DetailHeroData }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {hero.logo && (
        <PublicImage
          src={hero.logo}
          width={44}
          height={44}
          className="box-border block size-11 rounded-[13px] bg-white p-[3px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
        />
      )}
      {hero.role && <span className={cn(BADGE, "bg-ink text-white")}>{hero.role}</span>}
      <span className={cn(BADGE, "gap-2 bg-apricot text-clawd-ink")}>
        {AI_NAMES[hero.ai] || "AI-Native"}
        <span className="inline-flex gap-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cn("h-2 w-4 rounded-full", i < hero.ai ? "bg-clawd" : "bg-[#F2C9B8]")} />
          ))}
        </span>
      </span>
      {hero.award && <span className={cn(BADGE, "bg-honey")}>{hero.award}</span>}
      <span className="text-[13px] text-ink-2">{hero.period}</span>
    </div>
  );
}

function LinkButtons({ links }: { links: DetailHeroData["links"] }) {
  if (!links.length) return null;
  return (
    <div className="mt-7 flex flex-wrap gap-2.5">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "inline-flex h-[52px] items-center gap-2 rounded-full border px-6 text-[16px] font-semibold no-underline",
            link.primary ? "border-ink bg-ink text-white" : "border-[#E3E3E3] bg-white text-ink"
          )}
        >
          {link.label}
          {link.primary && <span aria-hidden="true">→</span>}
        </a>
      ))}
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <p role="status" className="mt-3.5 mb-0 flex items-center gap-2 text-[14px] leading-[1.5] font-semibold text-clawd">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D77757" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
        <circle cx="12" cy="12" r="10" />
        <path d="M16 16.5s-1.5-2-4-2-4 2-4 2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

// ==================== 상세 Hero: 소개 → 화면 → 숫자 → 해결하려던 문제 ====================
export function DetailHero({ hero }: { hero: DetailHeroData }) {
  // 긴 제목(12자 넘음)은 한 줄에 들어가도록 글자 크기를 줄인다
  const longTitle = hero.title.length > 12;

  return (
    <section className="mx-auto box-border max-w-[1240px] px-4 pt-12 font-suit text-ink tb:px-7 tb:pt-[72px] dt:px-10 dt:pt-24">
      <Link href="/#projects" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink-2 no-underline">
        ← Projects
      </Link>

      <div className="rise mt-7">
        <BadgeRow hero={hero} />
        <h1
          className={cn(
            "mt-5 mb-0 font-jua leading-[1.05] font-normal tracking-[-0.02em] [overflow-wrap:anywhere]",
            longTitle ? "text-[40px] tb:text-[60px] dt:text-[79px]" : "text-[64px] tb:text-[96px] dt:text-[128px]"
          )}
        >
          {hero.title}
        </h1>
        <p className="mt-3.5 mb-0 text-[20px] leading-[1.4] font-semibold tracking-[-0.02em] tb:text-[24px]">{hero.tagline}</p>
        <LinkButtons links={hero.links} />
        {hero.notice && <Notice text={hero.notice} />}
      </div>

      {hero.shot && (
        <div
          className="rise mt-12 rounded-[32px] bg-white p-2.5 shadow-card tb:p-4"
          style={{ "--ry": "40px", "--rdelay": "0.2s" } as CSSProperties}
        >
          <PublicImage src={hero.shot} alt={hero.shotAlt} className="block h-auto w-full rounded-[20px]" />
        </div>
      )}

      {hero.stats.length > 0 && (
        <div
          className="mt-3.5 grid grid-cols-1 gap-3.5 tb:grid-cols-[repeat(var(--stat-count),minmax(0,1fr))] dt:mt-5 dt:gap-5"
          style={{ "--stat-count": hero.stats.length } as CSSProperties}
        >
          {hero.stats.map((stat) => (
            <div key={stat.label} className="rounded-3xl bg-white px-7 py-6 text-center">
              <span className="block font-jua text-[40px] leading-[1.1] dt:text-[48px]">{stat.value}</span>
              <span className="mt-1.5 block text-[14px] text-ink-2">{stat.label}</span>
            </div>
          ))}
        </div>
      )}

      {hero.problem && (
        <div className="mt-3.5 rounded-3xl bg-white p-5 tb:p-7 dt:mt-5 dt:p-8">
          <p className="m-0 text-[20px] leading-[1.5] font-bold text-balance">{hero.problem}</p>
          <p className="mt-2 mb-0 text-[16px] leading-[1.6] text-pretty text-ink-2">{hero.problemSub}</p>
        </div>
      )}
    </section>
  );
}
