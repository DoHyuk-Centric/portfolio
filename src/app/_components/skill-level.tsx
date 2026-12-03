"use client";

import { useState, type CSSProperties } from "react";

import { ProjectChip } from "@/components/portfolio/chip";
import { Mascot } from "@/components/portfolio/mascot";
import { RingGauge } from "@/components/portfolio/ring-gauge";
import { SectionTitle } from "@/components/portfolio/section-title";
import { EVIDENCE_PROJECTS, SKILL_GROUPS, TECH_STACK, scoreGroup, type Skill, type SkillGroup } from "@/data/skills";
import { useDrip } from "@/hooks/use-drip";
import { usePlayOnReach } from "@/hooks/use-play-on-reach";
import { useViewportSize, type ViewportSize } from "@/hooks/use-viewport-size";
import { dropTransform, flyingDrops, GOO_FILTER_VALUES, type DropSpec } from "@/lib/goo-drops";

// ==================== 치수: 화면 너비별 (어느 너비에서도 같은 두 열 배치, 크기만 줄인다) ====================
const LAYOUT = {
  desktop: {
    gridMt: 56, gap: 20, radius: 32, listW: 360, listPad: 12, tabH: 56, tabPad: "0 10px 0 20px", tabFs: 16,
    badgeH: 34, badgePad: 14, badgeFs: 17, buddyPad: "72px 0 4px", buddy: 300,
    cardPad: "44px 48px", headDir: "row", headAlign: "flex-end", headGap: 32, headPb: 32, panelTitleFs: 48, descFs: 16, ring: 150,
    skillCols: "minmax(0, 1.3fr) 170px minmax(0, 1fr)", skillGap: 28, skillPadY: 22, skillFs: 17, noteFs: 14,
    dot: 14, dotGap: 6, lvFs: 20, chipJustify: "flex-end", chipCol: "auto",
    pagerMt: 28, pageSize: 40, gooCell: 30, gooDot: 12, gooHead: 18,
    techTitleFs: 40, stackCols: "repeat(2, minmax(0, 1fr))", stackGap: "22px 48px", stackMt: 28,
    stackRow: "124px minmax(0, 1fr) 48px", stackNameCol: "auto", stackFs: 16, stackVFs: 17, barH: 12,
  },
  tablet: {
    gridMt: 44, gap: 16, radius: 28, listW: 250, listPad: 10, tabH: 50, tabPad: "0 8px 0 16px", tabFs: 14,
    badgeH: 30, badgePad: 11, badgeFs: 15, buddyPad: "48px 0 4px", buddy: 200,
    cardPad: "32px 32px", headDir: "row", headAlign: "flex-end", headGap: 20, headPb: 24, panelTitleFs: 40, descFs: 14, ring: 110,
    skillCols: "minmax(0, 1fr) 150px", skillGap: 14, skillPadY: 18, skillFs: 15, noteFs: 13,
    dot: 12, dotGap: 5, lvFs: 17, chipJustify: "flex-start", chipCol: "1 / -1",
    pagerMt: 22, pageSize: 36, gooCell: 28, gooDot: 11, gooHead: 16,
    techTitleFs: 32, stackCols: "repeat(2, minmax(0, 1fr))", stackGap: "16px", stackMt: 22,
    stackRow: "120px minmax(0, 1fr) 40px", stackNameCol: "auto", stackFs: 14, stackVFs: 16, barH: 10,
  },
  mobile: {
    gridMt: 28, gap: 10, radius: 22, listW: 136, listPad: 6, tabH: 40, tabPad: "0 4px 0 10px", tabFs: 12,
    badgeH: 24, badgePad: 7, badgeFs: 12, buddyPad: "28px 0 2px", buddy: 112,
    cardPad: "20px 16px", headDir: "column", headAlign: "flex-start", headGap: 14, headPb: 18, panelTitleFs: 24, descFs: 12, ring: 84,
    skillCols: "minmax(0, 1fr)", skillGap: 8, skillPadY: 14, skillFs: 14, noteFs: 11,
    dot: 10, dotGap: 4, lvFs: 14, chipJustify: "flex-start", chipCol: "auto",
    pagerMt: 16, pageSize: 30, gooCell: 24, gooDot: 9, gooHead: 14,
    techTitleFs: 24, stackCols: "minmax(0, 1fr)", stackGap: "12px", stackMt: 16,
    stackRow: "minmax(0, 1fr) 28px", stackNameCol: "1 / -1", stackFs: 12, stackVFs: 14, barH: 8,
  },
} satisfies Record<ViewportSize, Record<string, string | number>>;

type Layout = (typeof LAYOUT)[ViewportSize];
type ScoredGroup = SkillGroup & { lv: number; score: number };

const CARD = "box-border bg-white shadow-card";
const SKILLS_PER_PAGE = 5;

// 물방울 3개: 뱃지 오른쪽 끝에서 끈적하게 늘어나다 끊겨 날아가며 작아진다
const BADGE_DROPS: DropSpec[] = [
  { d: 16, dx: 36, dy: -4, delay: 0 },
  { d: 11, dx: 54, dy: 6, delay: 0.08 },
  { d: 8, dx: 68, dy: -1, delay: 0.16 },
];

// 분야 이름 끝 글자의 받침으로 '은/는'을 고른다 (한글이 아니면 '는')
function topicParticle(name: string) {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return "는";
  return code % 28 ? "은" : "는";
}

function revealCard(delay: string) {
  return { "--rdelay": delay } as CSSProperties;
}

// ==================== 왼쪽: 분야 탭 목록 + 평균 레벨을 알려 주는 캐릭터 ====================
function AreaTabs({
  groups,
  selected,
  dripKey,
  dripT,
  onPick,
  z,
}: {
  groups: ScoredGroup[];
  selected: ScoredGroup;
  dripKey: string;
  dripT: number;
  onPick: (key: string) => void;
  z: Layout;
}) {
  return (
    <div
      role="tablist"
      aria-label="기술 분야"
      className={`${CARD} reveal col-start-1 row-start-1 flex flex-col`}
      style={{ padding: z.listPad, borderRadius: z.radius, ...revealCard("0.15s") }}
    >
      {groups.map((group) => {
        const on = group.key === selected.key;
        const drops = dripKey === group.key ? flyingDrops(dripT, BADGE_DROPS) : null;
        return (
          <button
            key={group.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onPick(group.key)}
            className={`mb-1 flex w-full cursor-pointer items-center gap-1.5 rounded-full border-0 text-left font-semibold tracking-[-0.02em] whitespace-nowrap transition-[background-color,color,transform] duration-200 ${
              on ? "scale-[1.02] bg-ink text-white" : "bg-transparent text-ink hover:bg-[#F0F0F0]"
            }`}
            style={{ height: z.tabH, padding: z.tabPad, fontSize: z.tabFs }}
          >
            <span className="min-w-0 flex-1 overflow-hidden text-ellipsis">{group.name}</span>
            <span className="relative inline-flex flex-none">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-5 left-0 h-[calc(100%+40px)] w-[calc(100%+80px)]"
                style={{ filter: "url(#sk-goo)", opacity: drops ? 1 : 0 }}
              >
                <span className="absolute top-5 left-0 h-[calc(100%-40px)] w-[calc(100%-80px)] rounded-full bg-honey" />
                {drops?.map((drop, i) => (
                  <span
                    key={i}
                    className="absolute rounded-full bg-honey"
                    style={{
                      left: `calc(100% - 80px - ${drop.d / 2}px)`,
                      top: `calc(50% - ${drop.d / 2}px)`,
                      width: drop.d,
                      height: drop.d,
                      transform: dropTransform(drop),
                    }}
                  />
                ))}
              </span>
              <span
                className={`relative inline-flex flex-none items-center rounded-full font-jua text-ink transition-colors duration-200 ${
                  on ? "bg-honey" : "bg-[#F0F0F0]"
                }`}
                style={{ height: z.badgeH, padding: `0 ${z.badgePad}px`, fontSize: z.badgeFs }}
              >
                Lv.{group.lv}
              </span>
            </span>
          </button>
        );
      })}
      <div className="mt-auto flex justify-center" style={{ padding: z.buddyPad }}>
        {/* 예: '실시간 채팅은 평균 Lv.4입니다!' */}
        <Mascot
          pose="search"
          say={`${selected.name}${topicParticle(selected.name)} 평균 Lv.${selected.lv}입니다!`}
          size={z.buddy}
        />
      </div>
    </div>
  );
}

// ==================== 오른쪽: 선택한 분야의 세부 기술 (한 페이지 5개) ====================
// 5칸 점: 레벨만큼 파란색으로, 70ms 간격으로 톡톡 커지며 채워진다
function LevelDots({ lv, play, baseDelay, z }: { lv: number; play: boolean; baseDelay: number; z: Layout }) {
  return (
    <span role="img" aria-label={`Lv.${lv}`} className="flex items-center" style={{ gap: z.dotGap }}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className="rounded-full"
          style={{
            width: z.dot,
            height: z.dot,
            background: i < lv ? "#0090FF" : "#E8E8E8",
            transform: `scale(${play ? 1 : 0.4})`,
            transition: `background 0.3s, transform 0.45s cubic-bezier(.34,1.8,.5,1) ${(baseDelay + i * 0.07).toFixed(2)}s`,
          }}
        />
      ))}
      <span className="ml-2 font-jua text-ink" style={{ fontSize: z.lvFs }}>
        Lv.{lv}
      </span>
    </span>
  );
}

function SkillRow({ skill, play, index, z }: { skill: Skill; play: boolean; index: number; z: Layout }) {
  return (
    <li
      className="grid items-center border-b border-[#F0F0F0]"
      style={{ gridTemplateColumns: z.skillCols, gap: z.skillGap, padding: `${z.skillPadY}px 0` }}
    >
      <span>
        <span className="block font-semibold tracking-[-0.01em]" style={{ fontSize: z.skillFs }}>
          {skill.name}
        </span>
        <span className="mt-1 block text-ink-2" style={{ fontSize: z.noteFs }}>
          {skill.note}
        </span>
      </span>
      <LevelDots lv={skill.lv} play={play} baseDelay={0.4 + index * 0.08} z={z} />
      <span className="flex flex-wrap gap-1.5" style={{ justifyContent: z.chipJustify, gridColumn: z.chipCol }}>
        {skill.ev.map((key) => (
          <ProjectChip key={key} {...EVIDENCE_PROJECTS[key]} />
        ))}
      </span>
    </li>
  );
}

// 페이지 점: 회색 점들 위로 노란 덩어리가 현재 칸으로 미끄러진다 (머리 · 꼬리 시차로 늘어났다 붙음)
function Pager({
  name,
  count,
  page,
  onGo,
  z,
}: {
  name: string;
  count: number;
  page: number;
  onGo: (page: number) => void;
  z: Layout;
}) {
  const first = page === 0;
  const last = page === count - 1;
  const arrowClass =
    "grid place-items-center rounded-full border border-[#E8E8E8] bg-white p-0 text-ink shadow-[0_2px_6px_-3px_rgba(0,0,0,0.2)] transition-opacity duration-200";
  const arrowStyle = (off: boolean): CSSProperties => ({
    width: z.pageSize,
    height: z.pageSize,
    opacity: off ? 0.25 : 1,
    cursor: off ? "default" : "pointer",
  });
  // 장식 레이어가 12px 바깥으로 넓어서 +12
  const headOffset = 12 + (z.gooCell - z.gooHead) / 2;
  const dotOffset = 12 + (z.gooCell - z.gooDot) / 2;
  const headStyle = (transition: string): CSSProperties => ({
    left: headOffset,
    top: headOffset,
    width: z.gooHead,
    height: z.gooHead,
    transform: `translateX(${page * z.gooCell}px)`,
    transition,
  });

  return (
    <nav
      aria-label={`${name} 세부 기술 페이지`}
      className="flex items-center justify-center gap-3.5"
      style={{ marginTop: z.pagerMt }}
    >
      <button
        type="button"
        aria-label="이전 페이지"
        aria-disabled={first}
        onClick={() => !first && onGo(page - 1)}
        className={arrowClass}
        style={arrowStyle(first)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3.5 5.5 8 10 12.5" />
        </svg>
      </button>
      <span className="relative inline-flex">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 -left-3 h-[calc(100%+24px)] w-[calc(100%+24px)]"
          style={{ filter: "url(#sk-goo-pager)" }}
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#E0E0E0]"
              style={{ left: dotOffset + i * z.gooCell, top: dotOffset, width: z.gooDot, height: z.gooDot }}
            />
          ))}
          <span className="absolute rounded-full bg-honey" style={headStyle("transform 0.75s cubic-bezier(.6,0,.2,1)")} />
          <span className="absolute rounded-full bg-honey" style={headStyle("transform 0.45s cubic-bezier(.5,0,.3,1)")} />
        </span>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1}페이지`}
            aria-current={i === page ? "page" : undefined}
            onClick={() => onGo(i)}
            className="relative cursor-pointer rounded-full border-0 bg-transparent p-0"
            style={{ width: z.gooCell, height: z.gooCell }}
          />
        ))}
      </span>
      <button
        type="button"
        aria-label="다음 페이지"
        aria-disabled={last}
        onClick={() => !last && onGo(page + 1)}
        className={arrowClass}
        style={arrowStyle(last)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </button>
    </nav>
  );
}

function SkillPanel({
  group,
  page,
  onGo,
  play,
  z,
}: {
  group: ScoredGroup;
  page: number;
  onGo: (page: number) => void;
  play: boolean;
  z: Layout;
}) {
  const pageCount = Math.ceil(group.skills.length / SKILLS_PER_PAGE);
  const pages = Array.from({ length: pageCount }, (_, i) =>
    group.skills.slice(i * SKILLS_PER_PAGE, (i + 1) * SKILLS_PER_PAGE)
  );

  return (
    <div
      role="tabpanel"
      aria-label={group.name}
      className={`${CARD} reveal col-start-2 row-start-1 min-w-0`}
      style={{ padding: z.cardPad, borderRadius: z.radius, ...revealCard("0.25s") }}
    >
      <div
        className="flex justify-between border-b border-[#F0F0F0]"
        style={{
          flexDirection: z.headDir as CSSProperties["flexDirection"],
          alignItems: z.headAlign,
          gap: z.headGap,
          paddingBottom: z.headPb,
        }}
      >
        <div className="min-w-0">
          <h3 className="m-0 font-jua leading-[1.1] font-normal tracking-[-0.01em]" style={{ fontSize: z.panelTitleFs }}>
            {group.name}
          </h3>
          <p className="mt-2.5 mb-0 max-w-[30em] leading-[1.6] text-ink-2" style={{ fontSize: z.descFs }}>
            {group.desc}
          </p>
        </div>
        <div className="flex-none">
          <RingGauge value={group.score} label={group.name} size={z.ring} play={play} />
        </div>
      </div>

      {/* 페이지마다 목록을 겹쳐 두고 현재 페이지만 보이게 해, 페이지를 넘겨도 카드 높이가 그대로다 */}
      <div className="grid items-start">
        {pages.map((skills, pageIndex) => (
          <ul
            key={pageIndex}
            aria-hidden={pageIndex !== page}
            className="col-start-1 row-start-1 m-0 list-none p-0"
            style={{ visibility: pageIndex === page ? "visible" : "hidden" }}
          >
            {skills.map((skill, i) => (
              <SkillRow key={skill.name} skill={skill} play={play && pageIndex === page} index={i} z={z} />
            ))}
          </ul>
        ))}
      </div>

      {pageCount > 1 && <Pager name={group.name} count={pageCount} page={page} onGo={onGo} z={z} />}
    </div>
  );
}

// ==================== 아래: Tech Stack 막대 ====================
function TechStack({ play, z }: { play: boolean; z: Layout }) {
  return (
    <div
      className={`${CARD} reveal col-span-2 row-start-2 min-w-0`}
      style={{ padding: z.cardPad, borderRadius: z.radius, ...revealCard("0.35s") }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <h3 className="m-0 font-jua font-normal tracking-[-0.01em]" style={{ fontSize: z.techTitleFs }}>
          Tech Stack
        </h3>
        <span className="text-ink-3" style={{ fontSize: z.noteFs }}>
          프로젝트에서 직접 다룬 정도 · 예시 값
        </span>
      </div>
      <div className="grid" style={{ gridTemplateColumns: z.stackCols, gap: z.stackGap, marginTop: z.stackMt }}>
        {TECH_STACK.map(([name, value], i) => (
          <div
            key={name}
            className="grid items-center gap-x-3.5 gap-y-1.5"
            style={{ gridTemplateColumns: z.stackRow, fontSize: z.stackFs }}
          >
            <span className="font-semibold" style={{ gridColumn: z.stackNameCol }}>
              {name}
            </span>
            <span className="overflow-hidden rounded-full bg-[#F0F0F0]" style={{ height: z.barH }}>
              <span
                className="block h-full rounded-full bg-[#0090FF]"
                style={{
                  width: `${play ? value : 0}%`,
                  transition: `width 1.1s cubic-bezier(.16,1,.3,1) ${(0.2 + i * 0.06).toFixed(2)}s`,
                }}
              />
            </span>
            <span className="text-right font-jua text-ink" style={{ fontSize: z.stackVFs }}>
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GooFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <filter id="sk-goo" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values={GOO_FILTER_VALUES} />
        </filter>
        <filter id="sk-goo-pager" x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </defs>
    </svg>
  );
}

// ==================== Skill Level: 분야 탭 · 세부 기술 · Tech Stack ====================
const GROUPS: ScoredGroup[] = SKILL_GROUPS.map((group) => ({ ...group, ...scoreGroup(group) }));

export function SkillLevel() {
  const [sectionRef, play] = usePlayOnReach<HTMLElement>();
  const [selectedKey, setSelectedKey] = useState("chat");
  const [page, setPage] = useState(0);
  const drip = useDrip();
  const z = LAYOUT[useViewportSize()];
  const selected = GROUPS.find((group) => group.key === selectedKey) ?? GROUPS[0];

  // 분야 고르기 → 첫 페이지로, Lv 뱃지에서 물방울이 떨어져 나감
  const pickArea = (key: string) => {
    setSelectedKey(key);
    setPage(0);
    drip.play(key);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      data-play={play}
      className="scroll-mt-16 bg-paper py-24 font-suit text-ink tb:py-32 dt:py-40"
    >
      <GooFilters />
      <div className="mx-auto max-w-[1240px] px-4 tb:px-7 dt:px-10">
        <SectionTitle>Skill Level</SectionTitle>
        <div
          className="grid grid-rows-[auto_auto] items-stretch"
          style={{ gridTemplateColumns: `${z.listW}px minmax(0, 1fr)`, gap: z.gap, marginTop: z.gridMt }}
        >
          <AreaTabs groups={GROUPS} selected={selected} dripKey={drip.burst} dripT={drip.t} onPick={pickArea} z={z} />
          <SkillPanel group={selected} page={page} onGo={setPage} play={play} z={z} />
          <TechStack play={play} z={z} />
        </div>
      </div>
    </section>
  );
}
