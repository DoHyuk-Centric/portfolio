"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { Mascot } from "@/components/portfolio/mascot";
import { useViewportSize } from "@/hooks/use-viewport-size";
import { clamp01, easeOutCubic } from "@/lib/motion";

const TITLE_LINES = [
  { text: "DoHyuk's", outlined: false },
  { text: "Portfolio", outlined: true },
];

const ICON_LINKS = [
  { key: "github", label: "GitHub", href: "https://github.com/DoHyuk-Centric" },
  { key: "mail", label: "Email", href: "mailto:gkdh9400@gmail.com" },
] as const;

// 노란 세로 기둥 7개가 올라오는 순서 (왼쪽부터 칸마다 몇 번째로 올라오는지)
const COVER_ORDER = [3, 1, 5, 6, 2, 4, 0];
const BUDDY_SIZE = { desktop: 560, tablet: 400, mobile: 260 };

// ==================== 연결: 첫 화면 등장 재생, 고정 구간 스크롤 진행도 ====================
function useIntro(delayMs: number) {
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);
  return intro;
}

// 고정 무대는 화면 높이(100vh)라서, 스크롤 거리 = 래퍼 높이 - 화면 높이
function usePinnedProgress() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const node = wrapRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        setProgress(clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight)));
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
  }, []);

  return [wrapRef, progress] as const;
}

// ==================== 계산: 스크롤하면 노란 기둥이 순서를 섞어 아래에서 올라와 화면을 덮는다 ====================
function coverBars(p: number) {
  const columnWidth = 100 / COVER_ORDER.length;
  return COVER_ORDER.map((rank, i) => {
    // 마지막 기둥이 고정 구간 끝(p = 1)에 딱 닫혀, 덮이자마자 본문이 이어진다
    const t = easeOutCubic(clamp01((p - 0.05 - rank * 0.06) / 0.59));
    return {
      left: `${(i * columnWidth).toFixed(4)}%`,
      width: `${(columnWidth + 0.06).toFixed(4)}%`,
      transform: `translateY(${((1 - t) * 100).toFixed(2)}%)`,
    };
  });
}

// ==================== 화면 조각: 글자 단위로 떠오르는 제목 · 아이콘 링크 · 스크롤 안내 ====================
// 아포스트로피(')는 Jua에서 벌어져 보여서 기울인 꿀 방울(파비콘의 노랑)로 대신 그린다
function HoneyDrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 9 14"
      className="mr-[0.01em] ml-[0.03em] inline-block h-[0.3em] w-[0.19em] overflow-visible align-[0.5em]"
    >
      <path
        d="M4.6 0.8 A3.3 3.3 0 0 1 7.9 4.1 C7.9 7.7 5.7 10.9 3.1 13 A0.95 0.95 0 0 1 1.7 11.9 C2.9 10.5 3.4 9 3.1 7.3 A3.3 3.3 0 0 1 4.6 0.8 Z"
        fill="#FFC53D"
        stroke="#202020"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeroTitle() {
  let charIndex = 0;
  return (
    <h1
      aria-label="DoHyuk's Portfolio"
      className="m-0 font-jua text-[64px] leading-[1.08] font-normal tracking-[-0.02em] tb:text-[96px] dt:text-[128px]"
    >
      {TITLE_LINES.map((line) => (
        <span
          key={line.text}
          aria-hidden="true"
          className="block whitespace-nowrap"
          style={line.outlined ? { color: "transparent", WebkitTextStroke: "2px #202020" } : undefined}
        >
          {line.text.split("").map((char, i) => (
            <span
              key={i}
              className="reveal inline-block whitespace-pre"
              style={
                {
                  "--ry": "0.35em",
                  "--rb": "12px",
                  "--rd": "0.9s",
                  "--rdelay": `${(0.25 + 0.04 * charIndex++).toFixed(2)}s`,
                } as CSSProperties
              }
            >
              {char === "'" ? <HoneyDrop /> : char}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function IconLinks() {
  return (
    <div
      className="reveal mt-8 flex gap-3 tb:mt-12"
      style={{ "--ry": "14px", "--rd": "0.9s", "--rdelay": "0.9s" } as CSSProperties}
    >
      {ICON_LINKS.map((link) => (
        <a
          key={link.key}
          href={link.href}
          aria-label={link.label}
          title={link.label}
          className="inline-flex size-14 items-center justify-center rounded-full border border-[#D9D9D9] bg-white text-ink transition-[background-color,color,border-color,transform] duration-200 ease-expo hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white"
        >
          {link.key === "github" ? (
            <svg width="24" height="24" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          ) : (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
              <path d="M3 7l8.1 5.6a1.6 1.6 0 0 0 1.8 0L21 7" />
            </svg>
          )}
        </a>
      ))}
    </div>
  );
}

function ScrollCue({ hidden }: { hidden: boolean }) {
  return (
    <span
      aria-label="아래로 스크롤"
      className="absolute bottom-7 left-1/2 z-[3] -ml-[9px] box-border flex h-7 w-[18px] justify-center rounded-full border-[1.5px] border-[#BBBBBB] pt-[5px] transition-opacity duration-300"
      style={{ opacity: hidden ? 0 : 1 }}
    >
      <span className="scroll-cue-dot h-1.5 w-[3px] rounded-sm bg-ink-3" />
    </span>
  );
}

// ==================== 인트로: 화면에 고정된 채 스크롤 진행도에 따라 노란 기둥에 덮인다 ====================
export function Hero() {
  const [wrapRef, p] = usePinnedProgress();
  const intro = useIntro(150);
  const size = useViewportSize();
  const drift = clamp01(p / 0.9);

  return (
    <div id="top" ref={wrapRef} className="relative h-[calc(100vh+900px)]">
      <div className="sticky top-0 z-[1] h-screen">
        <div data-play={intro} className="relative h-full overflow-hidden bg-white font-suit text-ink">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(#F0F0F0_1px,transparent_1px),linear-gradient(90deg,#F0F0F0_1px,transparent_1px)] bg-[length:64px_64px] bg-[position:center_top] [mask-image:radial-gradient(ellipse_70%_60%_at_65%_50%,#000_25%,transparent_75%)]"
          />

          <div className="relative z-[2] mx-auto box-border grid h-full max-w-[1240px] grid-cols-1 content-center items-center gap-6 px-4 pt-16 tb:px-7 dt:grid-cols-2 dt:gap-10 dt:px-10 dt:pt-0">
            <div style={{ transform: `translateY(${Math.round(-drift * 80)}px)` }}>
              <HeroTitle />
              <IconLinks />
            </div>
            <div
              className="flex items-center justify-center transition-opacity delay-200 duration-[1100ms] ease-expo"
              style={{ opacity: intro ? 1 : 0, transform: `translateY(${Math.round(-drift * 40)}px)` }}
            >
              {/* 캐릭터는 처음부터 끝까지 앉아서 김이 나는 커피를 들고 있다 */}
              <Mascot pose="coffee" mood="happy" size={BUDDY_SIZE[size]} />
            </div>
          </div>

          {coverBars(p).map((bar, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute top-0 bottom-0 z-[6] bg-paper will-change-transform"
              style={bar}
            />
          ))}

          <ScrollCue hidden={p > 0.04} />
        </div>
      </div>
    </div>
  );
}
