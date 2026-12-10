"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { House } from "lucide-react";
import Link from "next/link";

import { useDrip } from "@/hooks/use-drip";
import { glideTo } from "@/lib/glide";
import { dropTransform, fallingDrops, GOO_FILTER_VALUES, type DropSpec } from "@/lib/goo-drops";
import { cn } from "@/lib/utils";

import { PublicImage } from "./public-image";

type HeaderLink = { id: string; label: string };

const MAIN_LINKS: HeaderLink[] = [
  { id: "about", label: "소개" },
  { id: "skills", label: "기술" },
  { id: "projects", label: "프로젝트" },
  { id: "contact", label: "연락하기" },
];

// 물방울 3개: 알약 아래 가운데에서 늘어나다 끊겨 떨어진다
const MENU_DROPS: DropSpec[] = [
  { d: 13, dx: -3, dy: 30, delay: 0 },
  { d: 9, dx: 5, dy: 46, delay: 0.1 },
  { d: 6, dx: -1, dy: 60, delay: 0.2 },
];

type PortfolioHeaderProps = {
  /** 메인 페이지: 화면 위에 고정하고, 섹션 메뉴와 스크롤 진행 막대를 보여 준다. 상세 페이지는 Home 버튼만 둔다 */
  onMain?: boolean;
};

// ==================== 스크롤 진행 막대: 페이지를 내린 만큼 주황 선이 자란다 ====================
function useScrollProgressBar(enabled: boolean) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.scrollingElement || document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(1, doc.scrollTop / max) : 0;
        if (barRef.current) barRef.current.style.width = `${(pct * 100).toFixed(2)}%`;
      });
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [enabled]);

  return barRef;
}

// ==================== 메뉴 하나: 알약 + 누르면 아래로 떨어지는 물방울 ====================
function MenuLink({
  id,
  label,
  active,
  dripT,
  onPick,
}: {
  id: string;
  label: string;
  active: boolean;
  /** 물방울 진행도. 터지는 중이 아니면 null */
  dripT: number | null;
  onPick: (id: string, event: MouseEvent) => void;
}) {
  const cta = id === "contact";
  const height = cta ? 44 : 36;
  const dropColor = cta ? "#202020" : "#FFC53D";
  const drops = dripT == null ? [] : fallingDrops(dripT, MENU_DROPS);

  return (
    <span className={cn("relative inline-flex", cta && "ml-1.5 tb:ml-[18px]")}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 -left-5 h-[120px] w-[calc(100%+40px)]"
        style={{ filter: "url(#hd-goo)", opacity: dripT == null ? 0 : 1 }}
      >
        <span
          className="absolute top-0 left-5 w-[calc(100%-40px)] rounded-full"
          style={{ height, background: dropColor }}
        />
        {drops.map((drop, index) => (
          <span
            key={index}
            className="absolute rounded-full"
            style={{
              left: `calc(50% - ${drop.d / 2}px)`,
              top: height - drop.d / 2 - 3,
              width: drop.d,
              height: drop.d,
              background: dropColor,
              transform: dropTransform(drop),
            }}
          />
        ))}
      </span>
      <Link
        href={`#${id}`}
        onClick={(event) => onPick(id, event)}
        aria-current={active ? "true" : undefined}
        className={cn(
          "relative inline-flex items-center rounded-full whitespace-nowrap transition-colors duration-200",
          cta ? "bg-ink px-3.5 text-white hover:bg-[#3A3A3A] tb:px-5" : "px-2.5 tb:px-3.5",
          !cta && (active ? "bg-honey text-ink" : "text-ink-2 hover:bg-[#F0F0F0] hover:text-ink")
        )}
        style={{ height }}
      >
        {label}
      </Link>
    </span>
  );
}

// ==================== 섹션 메뉴: 메인 페이지의 섹션으로 부드럽게 이동하는 알약들 ====================
function SectionMenu({ links }: { links: HeaderLink[] }) {
  const [active, setActive] = useState("");
  const drip = useDrip();

  const pickLink = (id: string, event: MouseEvent) => {
    setActive(id);
    drip.play(id);
    // 기본 점프를 막고 부드럽게 이동한다
    if (glideTo(id)) event.preventDefault();
  };

  return (
    <nav aria-label="섹션" className="ml-auto flex items-center gap-0.5 text-[13px] font-semibold tb:gap-1.5 tb:text-[14px]">
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <filter id="hd-goo" x="-30%" y="-20%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b" />
            <feColorMatrix in="b" mode="matrix" values={GOO_FILTER_VALUES} />
          </filter>
        </defs>
      </svg>
      {links.map((link) => (
        <MenuLink
          key={link.id}
          id={link.id}
          label={link.label}
          active={active === link.id}
          dripT={drip.burst === link.id ? drip.t : null}
          onPick={pickLink}
        />
      ))}
    </nav>
  );
}

// ==================== 상세 메뉴: 메인으로 돌아가는 Home 아이콘 버튼 하나 ====================
function HomeButton() {
  return (
    <Link
      href="/"
      aria-label="Home"
      title="Home"
      className="ml-auto inline-flex size-11 flex-none items-center justify-center rounded-full bg-ink text-white transition-colors duration-200 hover:bg-[#3A3A3A]"
    >
      <House size={20} strokeWidth={2.2} aria-hidden="true" />
    </Link>
  );
}

// ==================== 헤더: 워드마크 · 메뉴(메인은 섹션, 상세는 Home) · 진행 막대 ====================
export function PortfolioHeader({ onMain = false }: PortfolioHeaderProps) {
  const barRef = useScrollProgressBar(onMain);

  const goHome = (event: MouseEvent) => {
    if (onMain && glideTo("top")) event.preventDefault();
  };

  return (
    <header
      className={cn(
        "top-0 right-0 left-0 z-50 border-b border-[#E8E8E8] bg-white/[0.72] font-suit backdrop-blur-[20px] backdrop-saturate-[180%]",
        onMain ? "fixed" : "relative"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 tb:gap-8 tb:px-7 dt:px-10">
        <Link
          href={onMain ? "#top" : "/"}
          onClick={goHome}
          aria-label="DoHyuk.dev.portfolio 처음으로"
          className="inline-flex items-center gap-[9px] text-ink"
        >
          <PublicImage src="/portfolio/logo.svg" width={34} height={34} className="block size-[34px] flex-none" />
          <span
            aria-hidden="true"
            className="hidden translate-y-[1.5px] font-jua text-[24px] leading-[0.82] tracking-[-0.01em] tb:block dt:text-[32px]"
          >
            DoHyuk.dev<span className="text-ink-3">.portfolio</span>
          </span>
        </Link>

        {onMain ? <SectionMenu links={MAIN_LINKS} /> : <HomeButton />}
      </div>
      {onMain && <div ref={barRef} aria-hidden="true" className="absolute -bottom-px left-0 h-0.5 w-0 bg-clawd" />}
    </header>
  );
}
