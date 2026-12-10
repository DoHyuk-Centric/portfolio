import type { CSSProperties } from "react";
import { Frown, Info } from "lucide-react";

import { GithubIcon } from "@/components/portfolio/github-icon";
import { NpmIcon } from "@/components/portfolio/npm-icon";
import { ProjectLogo } from "@/components/portfolio/project-logo";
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
      {hero.logo &&        <ProjectLogo src={hero.logo} size={44} className="rounded-[13px]" />}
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

// 서비스가 떠 있다는 표시: 초록 점 뒤로 같은 색 고리가 퍼져 나간다
// 점과 고리를 한 그림(SVG) 안에 같은 중심으로 그린다. 따로 그리면 고리만 픽셀에 맞춰져 중심이 어긋나 보인다
function LiveDot() {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2.5 flex-none overflow-visible" fill="#46D369">
      <circle cx="5" cy="5" r="5" className="origin-center animate-ping opacity-75 [transform-box:fill-box]" />
      <circle cx="5" cy="5" r="5" />
    </svg>
  );
}

type Brand = "github" | "npm" | null;

function findBrand(href: string): Brand {
  if (href.startsWith("https://github.com/")) return "github";
  if (href.startsWith("https://www.npmjs.com/")) return "npm";
  return null;
}

function BrandMark({ brand }: { brand: Brand }) {
  if (brand === "github") return <GithubIcon size={18} />;
  if (brand === "npm") return <NpmIcon size={18} />;
  return null;
}

// 배포된 서비스로 가는 링크 (이름이 Live인 버튼)
function isLiveLink(link: DetailHeroData["links"][number]) {
  return link.label === "Live";
}

// 화면에 보여 줄 주소: 앞의 https://와 맨 끝의 /를 뗀다
function toShownAddress(href: string) {
  return href.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

// Live 버튼 안: 이름 아래에 그 주소를 작은 글씨로 함께 보여 준다 (초록 점은 두 줄의 왼쪽 가운데)
function LiveLabel({ link }: { link: DetailHeroData["links"][number] }) {
  return (
    <span className="ml-1.5 flex flex-col items-start leading-none">
      <span className="text-[15px] leading-[18px]">{link.label}</span>
      <span className="mt-1 text-[11px] leading-[14px] font-medium opacity-70">{toShownAddress(link.href)}</span>
    </span>
  );
}

function LinkButton({ link }: { link: DetailHeroData["links"][number] }) {
  // GitHub · npm 링크는 브랜드 아이콘을, 배포된 서비스로 가는 버튼은 깜빡이는 초록 점을 앞에 붙인다
  const brand = findBrand(link.href);
  const live = isLiveLink(link);
  const showDot = live || (link.primary && !brand);
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex h-[52px] items-center gap-2 rounded-full border px-6 text-[16px] font-semibold no-underline",
        link.primary ? "border-ink bg-ink text-white" : "border-[#E3E3E3] bg-white text-ink"
      )}
    >
      <BrandMark brand={brand} />
      {showDot && <LiveDot />}
      {live ? <LiveLabel link={link} /> : link.label}
    </a>
  );
}

function LinkButtons({ links }: { links: DetailHeroData["links"] }) {
  if (!links.length) return null;
  return (
    <div className="mt-7 flex flex-wrap gap-2.5">
      {links.map((link) => (
        <LinkButton key={link.href} link={link} />
      ))}
    </div>
  );
}

// 아이콘: 아쉬운 소식은 찡그린 얼굴(sad), 단순 안내는 정보 표시(info)
function Notice({ text, icon }: { text: string; icon: DetailHeroData["noticeIcon"] }) {
  const NoticeIcon = icon === "info" ? Info : Frown;
  return (
    <p role="status" className="mt-3.5 mb-0 flex items-center gap-2 text-[14px] leading-[1.5] font-semibold text-clawd">
      <NoticeIcon aria-hidden="true" size={20} className="flex-none" />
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
      <div className="rise">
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
        {hero.notice && <Notice text={hero.notice} icon={hero.noticeIcon} />}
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
          <p className="mt-2 mb-0 text-[16px] leading-[1.6] text-pretty whitespace-pre-line text-ink-2">{hero.problemSub}</p>
        </div>
      )}
    </section>
  );
}
