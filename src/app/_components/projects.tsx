"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";

import { Mascot } from "@/components/portfolio/mascot";
import { PublicImage } from "@/components/portfolio/public-image";
import { SectionTitle } from "@/components/portfolio/section-title";
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  tokenText,
  tokenWidth,
  type ProjectCategory,
  type ProjectKey,
  type RoleOwner,
} from "@/data/projects";
import { usePlayOnReach } from "@/hooks/use-play-on-reach";
import { useViewportSize, type ViewportSize } from "@/hooks/use-viewport-size";

// ==================== 치수: 화면 너비별 ====================
const LAYOUT: Record<
  ViewportSize,
  {
    rowH: number; thumb: number; divL: number; peek: boolean; trackMt: number; trackBox: number; edgeFs: number;
    clawd: number; cols: string; gap: number; gridMt: number; cardPad: number; catFs: number; projFs: number;
  }
> = {
  desktop: { rowH: 76, thumb: 48, divL: 72, peek: true, trackMt: 48, trackBox: 170, edgeFs: 13, clawd: 120, cols: "repeat(3, minmax(0, 1fr))", gap: 20, gridMt: 48, cardPad: 28, catFs: 40, projFs: 17 },
  tablet: { rowH: 64, thumb: 36, divL: 60, peek: true, trackMt: 40, trackBox: 150, edgeFs: 12, clawd: 100, cols: "repeat(3, minmax(0, 1fr))", gap: 14, gridMt: 40, cardPad: 20, catFs: 32, projFs: 15 },
  mobile: { rowH: 72, thumb: 48, divL: 72, peek: false, trackMt: 28, trackBox: 130, edgeFs: 11, clawd: 84, cols: "minmax(0, 1fr)", gap: 14, gridMt: 32, cardPad: 20, catFs: 32, projFs: 17 },
};
type Layout = (typeof LAYOUT)[ViewportSize];

const STAGES = ["기획", "설계", "구현", "테스트", "검토"];
// 단계 칸: 나 = 검정, AI = Clawd 주황, 함께 = 반반
const ROLE_LOOK: Record<RoleOwner, { who: string; bg: string; label: string }> = {
  me: { who: "나", bg: "#202020", label: "직접" },
  both: { who: "함께", bg: "linear-gradient(90deg, #202020 0 50%, #D77757 50% 100%)", label: "AI와 함께" },
  ai: { who: "AI", bg: "#D77757", label: "AI가" },
};
const SHORT_BADGE: Record<string, string> = { "파이널 프로젝트 대상": "대상", "AI 바이브톤 최우수상": "최우수상" };

// 트랙 위 정거장 위치(%): 세 카드의 가운데
const stopPct = (index: number) => (100 / 6) * (index * 2 + 1);

// ==================== 연결: 목록 위 커서를 따라다니는 폴라로이드 ====================
// 커서 위치 → 폴라로이드 위치, 좌우로 움직인 만큼 기울기 (멈추면 제자리 기울기로)
function usePolaroidPointer() {
  const [pointer, setPointer] = useState({ x: 0, y: 0, tilt: -4 });
  const calmRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(calmRef.current), []);

  const follow = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setPointer((prev) => ({ x, y, tilt: Math.max(-12, Math.min(12, (x - prev.x) * 0.8)) - 3 }));
    clearTimeout(calmRef.current);
    calmRef.current = setTimeout(() => setPointer((prev) => ({ ...prev, tilt: -4 })), 140);
  };

  return [pointer, follow] as const;
}

// ==================== 위: AI 활용도 트랙과 그 위를 옮겨 다니는 캐릭터 ====================
function AiTrack({ focus, play, z }: { focus: number; play: boolean; z: Layout }) {
  const category = PROJECT_CATEGORIES[focus];
  const edgeStyle = { fontSize: z.edgeFs };
  return (
    <div aria-hidden="true" className="relative" style={{ marginTop: z.trackMt, height: z.trackBox }}>
      <div className="absolute inset-x-0 bottom-[18px] h-2.5 overflow-hidden rounded-full bg-ink/[0.08]">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#FFC53D_0%,#D77757_100%)] transition-[width] delay-300 duration-[1400ms] ease-expo"
          style={{ width: play ? `${stopPct(focus)}%` : "0%" }}
        />
      </div>
      {PROJECT_CATEGORIES.map((item, i) => (
        <span
          key={item.key}
          className="absolute bottom-[13px] -ml-2.5 size-5 rounded-full bg-white"
          style={{
            left: `${stopPct(i)}%`,
            boxShadow: `0 0 0 3px ${i <= focus && play ? "#D77757" : "rgba(32,32,32,0.12)"}`,
            transform: `scale(${i === focus ? 1.25 : 1})`,
            transition: "box-shadow 0.3s, transform 0.4s cubic-bezier(.34,1.8,.5,1)",
          }}
        />
      ))}
      <span className="absolute -bottom-[18px] left-0 font-semibold text-ink-2" style={edgeStyle}>
        낮음
      </span>
      <span
        className="absolute -bottom-[18px] left-1/2 -translate-x-1/2 font-bold whitespace-nowrap text-clawd-ink"
        style={edgeStyle}
      >
        AI 활용도
      </span>
      <span className="absolute right-0 -bottom-[18px] font-semibold text-ink-2" style={edgeStyle}>
        높음
      </span>
      <div
        className="absolute bottom-[30px]"
        style={{
          left: `${stopPct(focus)}%`,
          width: z.clawd,
          marginLeft: -z.clawd / 2,
          transition: "left 0.8s cubic-bezier(.34,1.3,.5,1)",
        }}
      >
        <Mascot pose="laptop" mood={focus === 2 ? "happy" : "normal"} say={category.say} bubble="top" size={z.clawd} />
      </div>
    </div>
  );
}

// ==================== 카드 조각: AI 미터 · 단계별 담당 칸 ====================
function AiMeter({ level, play, cardIndex }: { level: number; play: boolean; cardIndex: number }) {
  return (
    <span className="inline-flex h-[30px] items-center gap-2 rounded-full bg-apricot px-3 text-[13px] font-bold text-clawd-ink">
      AI
      <span className="inline-flex gap-1">
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            className="h-2 w-4 rounded-full"
            style={{
              background: play && k < level ? "#D77757" : "#F2D9CE",
              transition: `background 0.3s ${(0.5 + cardIndex * 0.1 + k * 0.12).toFixed(2)}s`,
            }}
          />
        ))}
      </span>
    </span>
  );
}

// 고른 카드는 칸이 차례로 톡 튀어나온다
function RoleCells({ roles, play, on, cardIndex }: { roles: RoleOwner[]; play: boolean; on: boolean; cardIndex: number }) {
  const label = roles.map((role, k) => `${STAGES[k]} ${ROLE_LOOK[role].label}`).join(", ");
  return (
    <div role="img" aria-label={label} className="mt-[18px] grid grid-cols-5 gap-1.5">
      {roles.map((role, k) => {
        const delay = `${((on ? 0 : 0.4 + cardIndex * 0.1) + k * 0.07).toFixed(2)}s`;
        return (
          <span key={k} className="flex flex-col items-stretch gap-1.5">
            <span
              className="grid h-[30px] place-items-center rounded-[10px] text-[12px] font-bold tracking-[-0.01em] text-white"
              style={{
                background: ROLE_LOOK[role].bg,
                transform: `scale(${play ? (on ? 1.04 : 1) : 0.6})`,
                opacity: play ? 1 : 0,
                transition: `transform 0.45s cubic-bezier(.34,1.8,.5,1) ${delay}, opacity 0.3s ${delay}`,
              }}
            >
              {ROLE_LOOK[role].who}
            </span>
            <span className="text-center text-[12px] text-ink-3">{STAGES[k]}</span>
          </span>
        );
      })}
    </div>
  );
}

// ==================== 카드 조각: 프로젝트 행 (썸네일 · 이름 · 토큰 막대 · 화살표) ====================
function ProjectRow({
  projectKey,
  play,
  delay,
  hover,
  dimmed,
  hideDivider,
  onEnter,
  onLeave,
  z,
}: {
  projectKey: ProjectKey;
  play: boolean;
  delay: number;
  hover: boolean;
  /** 같은 목록의 다른 행에 커서가 있어 흐려진 상태 */
  dimmed: boolean;
  hideDivider: boolean;
  onEnter: () => void;
  onLeave: () => void;
  z: Layout;
}) {
  const project = PROJECTS[projectKey];
  const tokens = tokenText(project.tokens);
  const tokenLabel = project.tokens == null ? "AI 토큰 기록 없음" : `AI 토큰 ${tokens}`;
  const enterDelay = `${dimmed || hover ? 0 : delay.toFixed(2)}s`;

  return (
    <Link
      href={project.href}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      onBlur={onLeave}
      aria-label={[project.name, project.badge, project.desc, tokenLabel].filter(Boolean).join(", ")}
      className="relative box-border grid items-center gap-x-3 rounded-[18px] px-3 text-inherit no-underline"
      style={{
        gridTemplateColumns: `${z.thumb}px minmax(0, 1fr) auto`,
        height: z.rowH,
        opacity: play ? (dimmed ? 0.45 : 1) : 0,
        transform: `translateX(${play ? 0 : -12}px)`,
        transition: `opacity 0.35s ${enterDelay}, transform 0.6s cubic-bezier(.16,1,.3,1) ${enterDelay}`,
      }}
    >
      <span
        className="relative block overflow-hidden rounded-[14px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
        style={{
          width: z.thumb,
          height: z.thumb,
          background: project.icon.bg,
          transform: `rotate(${hover ? -6 : 0}deg) scale(${hover ? 1.08 : 1})`,
          transition: "transform 0.45s cubic-bezier(.34,1.8,.5,1)",
        }}
      >
        <span className="absolute" style={{ inset: project.icon.pad }}>
          <PublicImage
            src={project.icon.src}
            alt=""
            className="block size-full object-contain"
            style={{ imageRendering: project.icon.pixel ? "pixelated" : "auto" }}
          />
        </span>
      </span>
      <span className="block min-w-0">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="min-w-0 truncate font-jua leading-[1.25]" style={{ fontSize: z.projFs }}>
            {project.name}
          </span>
          {project.badge && (
            <span className="inline-flex h-[18px] flex-none items-center rounded-full bg-honey px-[7px] text-[11px] font-bold text-ink">
              {SHORT_BADGE[project.badge] ?? project.badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-ink-3">{project.desc}</span>
      </span>
      <span className="flex items-center gap-2">
        <span className="flex flex-col items-end gap-1">
          <span className="font-jua text-[15px] leading-none" style={{ color: project.tokens == null ? "#B4B4B4" : "#202020" }}>
            {tokens}
          </span>
          <span className="block h-1 w-11 overflow-hidden rounded-full bg-[#F2E6E0]">
            <span
              className="block h-full rounded-full bg-[linear-gradient(90deg,#FFC53D,#D77757)]"
              style={{
                width: `${play ? tokenWidth(project.tokens) : 0}%`,
                transition: `width 1.2s cubic-bezier(.16,1,.3,1) ${delay.toFixed(2)}s`,
              }}
            />
          </span>
        </span>
        <span
          aria-hidden="true"
          className="text-[15px]"
          style={{
            color: hover ? "#D77757" : "#B4B4B4",
            transform: `translateX(${hover ? 4 : 0}px)`,
            transition: "transform 0.3s cubic-bezier(.34,1.56,.64,1), color 0.2s",
          }}
        >
          →
        </span>
      </span>
      <span
        aria-hidden="true"
        className="absolute right-3 bottom-0 h-px bg-[#EDEDED] transition-opacity duration-200"
        style={{ left: z.divL, opacity: hideDivider ? 0 : 1 }}
      />
    </Link>
  );
}

// ==================== 카드 조각: 프로젝트 목록 (끈적한 하이라이트 + 폴라로이드) ====================
function ProjectList({
  keys,
  play,
  cardIndex,
  hoverKey,
  onHover,
  z,
}: {
  keys: ProjectKey[];
  play: boolean;
  cardIndex: number;
  hoverKey: string;
  onHover: (key: string) => void;
  z: Layout;
}) {
  const [pointer, followPointer] = usePolaroidPointer();
  const at = keys.indexOf(hoverKey as ProjectKey);
  const live = at >= 0;
  const pillTop = Math.max(at, 0) * z.rowH;
  const hovered = live ? PROJECTS[keys[at]] : null;

  return (
    <div onMouseMove={followPointer} onMouseLeave={() => onHover("")} className="relative mt-[22px]">
      {/* 하이라이트: 두 덩어리가 시차를 두고 따라와 끈적하게 늘어났다 붙는다 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-300"
        style={{ filter: "url(#pj-goo)", opacity: live ? 1 : 0 }}
      >
        <span
          className="absolute inset-x-0 rounded-[18px] bg-apricot"
          style={{ top: pillTop, height: z.rowH, transition: "top 0.32s cubic-bezier(.34,1.4,.5,1)" }}
        />
        <span
          className="absolute inset-x-2 rounded-[18px] bg-apricot"
          style={{ top: pillTop, height: z.rowH, transition: "top 0.62s cubic-bezier(.16,1,.3,1)" }}
        />
      </div>

      {keys.map((key, n) => (
        <ProjectRow
          key={key}
          projectKey={key}
          play={play}
          delay={0.6 + cardIndex * 0.12 + n * 0.08}
          hover={hoverKey === key}
          dimmed={live && hoverKey !== key}
          hideDivider={n === keys.length - 1 || hoverKey === key || n === at - 1}
          onEnter={() => onHover(key)}
          onLeave={() => onHover("")}
          z={z}
        />
      ))}

      {z.peek && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-[5] box-border w-[184px] origin-[20%_100%] rounded-md bg-white px-2 pt-2 shadow-[0_2px_4px_rgba(0,0,0,0.06),0_24px_40px_-18px_rgba(0,0,0,0.35)]"
          style={{
            opacity: live ? 1 : 0,
            transform: `translate(${pointer.x + 22}px, ${pointer.y - 170}px) rotate(${pointer.tilt}deg) scale(${live ? 1 : 0.4})`,
            transition: "transform 0.42s cubic-bezier(.34,1.45,.5,1), opacity 0.2s",
          }}
        >
          <span className="relative block h-[108px] overflow-hidden rounded-[3px] bg-[#F0F0F0]">
            {keys.map((key) => {
              const project = PROJECTS[key];
              return (
                <span
                  key={key}
                  className="absolute inset-0 grid place-items-center transition-opacity duration-[250ms]"
                  style={{ background: project.tileBg ?? "#F0F0F0", opacity: hoverKey === key ? 1 : 0 }}
                >
                  {project.img ? (
                    <PublicImage
                      src={project.img}
                      alt=""
                      loading="lazy"
                      className="block size-full object-cover object-left-top"
                    />
                  ) : (
                    <span className="font-jua text-[24px] text-white">{project.mark}</span>
                  )}
                </span>
              );
            })}
          </span>
          <span className="box-border block h-[34px] truncate pt-[7px] text-center font-jua text-[14px] text-[#3A3A3A]">
            {hovered ? (hovered.badge ?? hovered.name) : ""}
          </span>
        </div>
      )}
    </div>
  );
}

// ==================== 카테고리 카드 ====================
function CategoryCard({
  category,
  index,
  on,
  play,
  hoverKey,
  onFocusCard,
  onHover,
  z,
}: {
  category: ProjectCategory;
  index: number;
  on: boolean;
  play: boolean;
  hoverKey: string;
  onFocusCard: () => void;
  onHover: (key: string) => void;
  z: Layout;
}) {
  return (
    <article
      aria-label={category.name}
      onMouseEnter={onFocusCard}
      onFocus={onFocusCard}
      onClick={onFocusCard}
      className="relative box-border flex flex-col rounded-[32px] bg-white"
      style={{
        zIndex: on ? 2 : 1,
        padding: z.cardPad,
        boxShadow: on
          ? "0 2px 4px rgba(0,0,0,0.04), 0 30px 50px -28px rgba(168,93,68,0.45)"
          : "0 1px 2px rgba(0,0,0,0.04), 0 22px 44px -26px rgba(0,0,0,0.25)",
        opacity: play ? 1 : 0,
        transform: `translateY(${play ? (on ? -6 : 0) : 32}px) scale(${on ? 1 : 0.985})`,
        transition: `opacity 0.8s cubic-bezier(.16,1,.3,1) ${(0.2 + index * 0.12).toFixed(2)}s, transform 0.6s cubic-bezier(.34,1.3,.5,1), box-shadow 0.3s`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <AiMeter level={category.level} play={play} cardIndex={index} />
        <span className="font-jua text-[15px] text-ink-3">{category.projects.length}개</span>
      </div>
      <h3 className="mt-5 mb-0 font-jua leading-[1.05] font-normal tracking-[-0.01em]" style={{ fontSize: z.catFs }}>
        {category.name}
      </h3>
      <p className="mt-1.5 mb-0 text-[15px] font-bold text-clawd-ink">{category.ko}</p>
      <p className="mt-2.5 mb-0 text-[14px] leading-[1.6] text-ink-2">{category.desc}</p>
      <RoleCells roles={category.roles} play={play} on={on} cardIndex={index} />
      <ProjectList
        keys={category.projects}
        play={play}
        cardIndex={index}
        hoverKey={hoverKey}
        onHover={onHover}
        z={z}
      />
    </article>
  );
}

// ==================== Projects: AI 활용도 트랙 · 카테고리 카드 3장 ====================
export function Projects() {
  const [sectionRef, play] = usePlayOnReach<HTMLElement>();
  const [focus, setFocus] = useState(1);
  const [hoverKey, setHoverKey] = useState("");
  const z = LAYOUT[useViewportSize()];

  return (
    <section
      id="projects"
      ref={sectionRef}
      data-play={play}
      className="scroll-mt-16 bg-paper py-24 font-suit text-ink tb:py-32 dt:py-40"
    >
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <filter id="pj-goo" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
        </defs>
      </svg>
      <div className="mx-auto max-w-[1240px] px-4 tb:px-7 dt:px-10">
        <SectionTitle>Projects</SectionTitle>
        <AiTrack focus={focus} play={play} z={z} />

        <p className="mb-0 text-right text-[12px] text-ink-3" style={{ marginTop: z.gridMt }}>
          AI 토큰 = Claude Code · Codex 누적 사용량 (추정치)
        </p>
        <div className="mt-3.5 grid items-stretch" style={{ gridTemplateColumns: z.cols, gap: z.gap }}>
          {PROJECT_CATEGORIES.map((category, i) => (
            <CategoryCard
              key={category.key}
              category={category}
              index={i}
              on={focus === i}
              play={play}
              hoverKey={hoverKey}
              onFocusCard={() => setFocus(i)}
              onHover={setHoverKey}
              z={z}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
